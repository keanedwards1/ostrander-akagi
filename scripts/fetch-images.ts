/**
 * Downloads every photo in content/photos.ts, applies one shared grade so the
 * set reads as a single body of work, and writes:
 *   public/images/<key>.jpg       (max 2400px, EXIF stripped)
 *   content/photo-meta.json       (width, height, tiny blur placeholder)
 *
 * Usage: node scripts/fetch-images.ts [rawDir]
 * rawDir defaults to the OS temp dir; originals are kept there between runs.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { photos } from "../content/photos.ts";

const root = path.resolve(import.meta.dirname, "..");
const rawDir = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "fogline-raw"));
const outDir = path.join(root, "public/images");
fs.mkdirSync(rawDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const UA = { "User-Agent": "fogline-site-build/1.0 (static site image fetcher)" };

async function resolveUrl(download: string): Promise<string> {
  // Wikimedia throttles original files; request a standard cached thumbnail size instead.
  const commons = download.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w)\/(\w\w)\/(.+)$/);
  if (commons) {
    const [, a, ab, name] = commons;
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${name}/3840px-${name}`;
  }
  if (!download.includes("unsplash.com/photos/")) return download;
  // Official download endpoint: redirects to the CDN file (and counts the download).
  const r = await fetch(download, { redirect: "manual", headers: UA });
  const loc = r.headers.get("location");
  if (!loc) throw new Error(`Unsplash download failed (${r.status}) for ${download}`);
  const u = new URL(loc);
  u.searchParams.set("w", "3000");
  u.searchParams.delete("dl");
  return u.toString();
}

async function fetchRaw(key: string, download: string) {
  const file = path.join(rawDir, `${key}.raw`);
  if (fs.existsSync(file) && fs.statSync(file).size > 10_000) return file;
  const url = await resolveUrl(download);
  for (let attempt = 1; attempt <= 6; attempt++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) {
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      return file;
    }
    if (r.status === 429) await new Promise((res) => setTimeout(res, 15000 * attempt));
    else throw new Error(`${key}: HTTP ${r.status}`);
  }
  throw new Error(`${key}: rate limited`);
}

/** The house grade: slightly muted colour, softened contrast, lifted blacks. */
const grade = (img: sharp.Sharp) =>
  img
    .rotate() // honour EXIF orientation before it is stripped
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .modulate({ saturation: 0.82, brightness: 1.0 })
    .linear(0.93, 9) // contrast 0.93, lift blacks ~9/255 for a matte, printed feel
    .recomb([
      // a whisper of cool neutral: pull red slightly, keep greens and blues
      [0.98, 0.02, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.02, 0.98],
    ]);

const meta: Record<string, { width: number; height: number; blur: string }> = {};

for (const p of photos) {
  process.stdout.write(`${p.key.padEnd(18)} `);
  const raw = await fetchRaw(p.key, p.download);
  const out = path.join(outDir, `${p.key}.jpg`);
  const info = await grade(sharp(raw))
    .jpeg({ quality: 84, mozjpeg: true, progressive: true })
    .toFile(out);
  const tiny = await grade(sharp(raw)).resize(16).jpeg({ quality: 50 }).toBuffer();
  meta[p.key] = {
    width: info.width,
    height: info.height,
    blur: `data:image/jpeg;base64,${tiny.toString("base64")}`,
  };
  console.log(`${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}kB`);
  await new Promise((res) => setTimeout(res, 300)); // be polite to the CDNs
}

fs.writeFileSync(path.join(root, "content/photo-meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\n${photos.length} photos written to public/images`);

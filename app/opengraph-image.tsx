import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { lettering, mark } from "@/components/brand/drawings";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const src = await readFile(join(process.cwd(), "public/images/pasture-house.jpg"));
  // Photo plate above, basalt title block below — the site's own drawing-sheet idiom.
  const PLATE_H = 430;
  const bg = await sharp(src).resize(1200, PLATE_H, { fit: "cover", position: "attention" }).jpeg({ quality: 82 }).toBuffer();
  const vellum = "#f5f4ef";
  const muted = "#a8a69e";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#161715" }}>
        <img src={`data:image/jpeg;base64,${bg.toString("base64")}`} width={1200} height={PLATE_H} alt="" />
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 56px", borderTop: "1px solid rgba(255,255,255,0.25)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <svg width={92} height={92} viewBox={mark.viewBox}>
              {[mark.ridge, ...mark.house, ...mark.fog].map((d, i) => (
                <path key={i} d={d} fill="none" stroke={vellum} strokeWidth={i === 0 ? 1.4 : 1.9} strokeLinecap="round" />
              ))}
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {lettering.map((line, li) => {
                const [, , w, h] = line.viewBox.split(" ").map(Number);
                return (
                  <svg key={li} width={(w * 36) / h} height={36} viewBox={line.viewBox}>
                    {line.paths.map((d, i) => (
                      <path key={i} d={d} fill="none" stroke={vellum} strokeWidth={1.25} strokeLinecap="round" />
                    ))}
                  </svg>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", color: muted, fontSize: 20, letterSpacing: 2.5, textTransform: "uppercase" }}>
            <span>Architects in Marin County</span>
            <span style={{ marginTop: 8 }}>&amp; San Francisco</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

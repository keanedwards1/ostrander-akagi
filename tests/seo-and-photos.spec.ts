import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import meta from "../content/photo-meta.json" with { type: "json" };
import { photos } from "../content/photos";

test("every photo has alt text, a credit, a licence, a source and a file", () => {
  for (const p of photos) {
    expect(p.alt.length, p.key).toBeGreaterThan(20);
    expect(p.author.length, p.key).toBeGreaterThan(1);
    expect(p.license, p.key).toBeTruthy();
    expect(p.sourcePage, p.key).toMatch(/^https:\/\/(unsplash\.com|www\.pexels\.com|commons\.wikimedia\.org)\//);
    expect(fs.existsSync(path.join(process.cwd(), "public/images", `${p.key}.jpg`)), p.key).toBe(true);
    expect((meta as Record<string, unknown>)[p.key], p.key).toBeTruthy();
  }
});

test("no unlisted images are shipped", () => {
  const keys = new Set(photos.map((p) => `${p.key}.jpg`));
  const files = fs.readdirSync(path.join(process.cwd(), "public/images"));
  expect(files.filter((f) => !keys.has(f))).toEqual([]);
});

test("homepage has the essential SEO tags and valid JSON-LD", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Ostrander Akagi Architects \| Residential Architecture in Marin County/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Sausalito/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /\/images\/pasture-house\.jpg/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const parsed = ld.flatMap((t) => [JSON.parse(t)].flat());
  expect(parsed.some((d) => Array.isArray(d["@type"]) && d["@type"].includes("ProfessionalService"))).toBe(true);
});

test("robots, sitemap and manifest are served", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap:");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/work/pasture-house");
  expect(sitemap).toContain("/journal/board-formed-concrete");
  expect(sitemap).toContain("/drawings");
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});

test("unknown routes return 404", async ({ request }) => {
  expect((await request.get("/work/not-a-project")).status()).toBe(404);
  expect((await request.get("/journal/nope")).status()).toBe(404);
  expect((await request.get("/work/pasture-house/extra")).status()).toBe(404);
  expect((await request.get("/nope")).status()).toBe(404);
  expect((await request.get("/work/pasture-house")).status()).toBe(200);
});

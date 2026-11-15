# Ostrander Akagi Architects

Concept website for **Ostrander Akagi Architects**, an invented residential studio in Sausalito designing houses across Marin County and San Francisco. Built with Next.js 16 (App Router, Cache Components) and Tailwind CSS v4, ready for Vercel.

> Everything about the firm is fictional: name, people, projects, quotes, address (no street number), phone (reserved 555-01xx range), email and domain (reserved `.example` TLD). The photographs show real buildings by other designers. Replace them before this site represents a real practice.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm test             # Playwright: axe a11y on every route, menu, form, SEO, photos (desktop + mobile)
npm run lint
node scripts/contrast.ts   # WCAG contrast of every colour pair
```

Run `npx playwright install chromium` once before the first test run.

## Routes

| Route | What it is |
|---|---|
| `/` | Homepage. Sections: hero plate with title block · studio statement and hand-drawn section · selected work · Six Marins (microclimates) · approach (sticky plate) · material schedule · client voice · journal · closing CTA |
| `/work` | Project index with type filter |
| `/work/[slug]` | 5 case studies (Pasture, Gable, Garden, Ribbon, Redwood) |
| `/studio` | Principles, people, careers |
| `/approach` | Phases, services, FAQ (with FAQPage schema) |
| `/journal`, `/journal/[slug]` | 3 articles written for local search intent |
| `/drawings` | Drawing set for the Hillside House: site plan, two floor plans, elevations, section, details, perspective |
| `/contact` | **The single CTA destination:** "Begin a project" brief form |
| `/privacy`, `/accessibility`, `/credits` | Legal, accessibility statement, photo credits |
| `not-found` | Designed 404 (real 404 status via `proxy.ts`) |
| `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `opengraph-image` | Generated metadata routes |

## Where things live

- `content/site.ts`: name, phone, email, address, towns, CTA. **Rename the firm here.**
- `content/projects.ts`, `content/journal.ts`: all project and article copy.
- `content/photos.ts`: the single photo manifest (source, author, licence, alt text, focal point). It drives `/credits`, and tests fail if anything is missing.
- `scripts/fetch-images.ts`: downloads every photo, applies the shared colour grade (muted, matte, slightly cool) and writes `public/images/*` and `content/photo-meta.json` (sizes and blur placeholders). Run `npm run images`.
- `scripts/draw-set.ts` + `scripts/sheet-kit.ts`: the Hillside House drawing set (7 sheets) generated from one model of the house, drafted to US construction-document conventions. Writes `public/sheets/*.json` (fetched lazily by `<SheetDrawing/>`), `public/sheets/*.svg` (no-JS fallback) and `components/brand/sheet-index.ts`. Run `npm run drawings` after editing.
- `scripts/draw-logo.ts`: the seeded pen engine that draws the logo mark, and the "OSTRANDER AKAGI" architect's lettering. It writes `components/brand/drawings.ts`, the favicon, the apple icon and `public/brand/*`.
- `app/globals.css`: design tokens (plan-set palette, fluid type scale, grid) and component classes.

## Design system

- **Palette:** vellum `#F5F4EF`, paper `#FBFAF7`, ink `#121212`, graphite `#55554F`, bay green `#2F4A3A` (accent and focus), basalt `#161715`. Every text pair passes WCAG AA, most at 7:1 or better.
- **Type:** Inter Tight (display and body) with IBM Plex Mono for sheet labels. A fluid `clamp()` scale on a ~1.25 ratio, from 12px labels to a 148px display.
- **Motif:** an architectural drawing set. Sheet numbers (A-100…), title blocks, hairline rules, crop marks on hover, and a faint 12-column drafting grid.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. `https://ostranderakagi.com`. Required for correct canonicals, sitemap and Open Graph. |
| `RESEND_API_KEY` | Sends project briefs by email via Resend. Without it, briefs are logged to the server console. |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Recipient, and a verified sender address. |

`robots.txt` disallows indexing on Vercel preview deployments automatically.

## Before launch

- [ ] Real name, domain, email, phone, address and CA architect licence number in `content/site.ts`
- [ ] Real project photography and copy (the current photos are licensed stock of other designers' buildings)
- [ ] Real people and testimonials (current ones are placeholders)
- [ ] Privacy notice reviewed by counsel (CCPA/CPRA)
- [ ] Resend (or similar) configured and a test brief received
- [ ] Vercel Analytics / Speed Insights, Google Search Console, Google Business Profile
- [ ] Consider town landing pages (`/marin/[town]`) and a CMS (Sanity) if the studio will edit content itself

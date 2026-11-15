/**
 * Pen-drawing engine for the Fogline identity.
 *
 * Every line is drawn the way an architect drafts by hand: each stroke is its
 * own line, ends overshoot their corners, and the pen wanders very slightly
 * (seeded noise, so output is stable between runs).
 *
 * Writes:
 *   components/brand/drawings.ts   path data consumed by <Logo/> and <SectionSketch/>
 *   app/icon.svg                   favicon (Next.js file convention)
 *   app/apple-icon.png             180×180 touch icon
 *   public/brand/*.svg             standalone files for press / social use
 *
 * Usage: node scripts/draw-logo.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

type Pt = [number, number];

// ── Seeded randomness ───────────────────────────────────────────────────────
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 1-D value noise in [-1, 1]. */
function noise1D(seed: number) {
  const r = rng(seed);
  const lattice = Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = lattice[((i % 256) + 256) % 256];
    const b = lattice[(((i + 1) % 256) + 256) % 256];
    return a + (b - a) * u;
  };
}

const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

// ── Geometry helpers ────────────────────────────────────────────────────────
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const norm = (a: Pt): Pt => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};

/** Resample a polyline at roughly `step` spacing, keeping its vertices. */
function resample(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const d = len(sub(b, a));
    const n = Math.max(1, Math.round(d / step));
    for (let k = 1; k <= n; k++) out.push(add(a, mul(sub(b, a), k / n)));
  }
  return out;
}

/** Catmull-Rom spline through points → cubic Bézier path data. */
function smoothPath(p: Pt[]): string {
  if (p.length < 2) return "";
  let d = `M${fmt(p[0][0])} ${fmt(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1 = add(p1, mul(sub(p2, p0), 1 / 6));
    const c2 = sub(p2, mul(sub(p3, p1), 1 / 6));
    d += `C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return d;
}

type PenOpts = {
  /** Perpendicular wander, in drawing units. */
  wobble?: number;
  /** How far straight strokes run past their end points. */
  overshoot?: number;
  /** Sample spacing; smaller = more detail in the wander. */
  step?: number;
  /** Noise frequency along the stroke. */
  freq?: number;
};

let strokeSeed = 1;

/** Draw one pen stroke through `pts`. Returns SVG path data. */
function pen(pts: Pt[], o: PenOpts = {}): string {
  const { wobble = 0.3, overshoot = 0, step = 1.2, freq = 0.18 } = o;
  const seed = strokeSeed++ * 7919;
  const r = rng(seed);
  const n = noise1D(seed);
  let line = pts.slice();
  if (overshoot > 0 && line.length >= 2) {
    const s0 = norm(sub(line[0], line[1]));
    const e0 = norm(sub(line[line.length - 1], line[line.length - 2]));
    line = [
      add(pts[0], mul(s0, overshoot * (0.35 + r() * 0.9))),
      ...pts,
      add(pts[pts.length - 1], mul(e0, overshoot * (0.35 + r() * 0.9))),
    ];
  }
  const samples = resample(line, step);
  let s = r() * 50;
  const out: Pt[] = samples.map((p, i) => {
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const t = norm(sub(next, prev));
    const nrm: Pt = [-t[1], t[0]];
    if (i > 0) s += len(sub(p, prev));
    // taper the wander toward the ends so strokes start and land cleanly
    const edge = Math.min(1, i / 3, (samples.length - 1 - i) / 3);
    return add(p, mul(nrm, n(s * freq) * wobble * (0.4 + 0.6 * edge)));
  });
  return smoothPath(out);
}

/** Hand-drawn ellipse / arc. Angles in degrees, 0 = east, clockwise (SVG y-down). */
function arcPts(cx: number, cy: number, rx: number, ry: number, from: number, to: number, seg = 28): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = ((from + ((to - from) * i) / seg) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

/** A gentle wave, used for fog lines. */
function wavePts(x0: number, x1: number, y: number, amp: number, waves: number, phase = 0): Pt[] {
  const pts: Pt[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI * 2 * waves + phase) * amp]);
  }
  return pts;
}

// ── The mark: ridge, gable, fog ─────────────────────────────────────────────
function drawMark(scale = 1) {
  strokeSeed = 11;
  const w = (n: number) => n * scale;
  const ridge = pen(
    [
      [3, 33.5], [9, 31.2], [15, 27.4], [20, 23.6], [24.5, 20.6], [28, 19.2], [30.6, 20.1],
      [33.2, 18.4], [36.6, 16.6], [40, 17.2], [44.5, 20.4], [50.5, 25], [56, 28.8], [61, 31.4],
    ],
    { wobble: w(0.32), step: 1.4, freq: 0.22 },
  );
  const house = [
    pen([[22.4, 40.8], [22.1, 52.6]], { wobble: w(0.22), overshoot: w(1.3) }),
    pen([[41.6, 40.6], [41.9, 52.2]], { wobble: w(0.22), overshoot: w(1.2) }),
    pen([[19.2, 42.6], [32, 28.8]], { wobble: w(0.26), overshoot: w(1.1) }),
    pen([[32, 28.8], [44.9, 42.3]], { wobble: w(0.26), overshoot: w(1.3) }),
    // a single tall slot window, the studio's signature opening
    pen([[35.6, 43.6], [35.5, 52.3]], { wobble: w(0.18), overshoot: w(0.4) }),
  ];
  const fog = [
    pen(wavePts(5, 59, 49, 1.1, 1.6, 0.6), { wobble: w(0.28), step: 1.3 }),
    pen(wavePts(30, 60, 55.4, 0.8, 1.1, 2.1), { wobble: w(0.26), step: 1.3 }),
  ];
  return { viewBox: "0 0 64 64", ridge, house, fog };
}

// ── Architect's lettering ───────────────────────────────────────────────────
type Glyph = { w: number; strokes: (x: number) => Pt[][]; arcs?: (x: number) => Pt[][] };
const H = 14; // cap height
const BAR = 6.1; // crossbars sit just above centre, in the drafting tradition
const glyphs: Record<string, Glyph> = {
  F: {
    w: 7.6,
    strokes: (x) => [
      [[x, 0], [x, H]],
      [[x, 0], [x + 7.6, 0]],
      [[x, BAR], [x + 6, BAR]],
    ],
  },
  O: { w: 12.4, strokes: () => [], arcs: (x) => [arcPts(x + 6.2, H / 2, 6.2, 7.05, -100, 268, 36)] },
  G: {
    w: 12,
    strokes: (x) => [
      [[x + 12.1, 7.9], [x + 7.6, 7.9]],
      [[x + 12.1, 7.9], [x + 12.1, 13.2]],
    ],
    // open C: starts at the upper right, sweeps over the top and round to the right middle
    arcs: (x) => [arcPts(x + 6.1, H / 2, 6.1, 7.05, -42, -356, 34)],
  },
  L: {
    w: 7.4,
    strokes: (x) => [
      [[x, 0], [x, H]],
      [[x, H], [x + 7.4, H]],
    ],
  },
  I: { w: 0, strokes: (x) => [[[x, 0], [x, H]]] },
  N: {
    w: 10,
    strokes: (x) => [
      [[x, H], [x, 0]],
      [[x, 0], [x + 10, H]],
      [[x + 10, H], [x + 10, 0]],
    ],
  },
  E: {
    w: 7.6,
    strokes: (x) => [
      [[x, 0], [x, H]],
      [[x, 0], [x + 7.6, 0]],
      [[x, BAR], [x + 6.2, BAR]],
      [[x, H], [x + 7.6, H]],
    ],
  },
};

function drawWord(word: string, tracking = 6.2) {
  strokeSeed = 301;
  const paths: string[] = [];
  let x = 1.5;
  for (const ch of word) {
    const g = glyphs[ch];
    for (const s of g.strokes(x)) paths.push(pen(s, { wobble: 0.16, overshoot: 0.85, step: 1, freq: 0.3 }));
    for (const a of g.arcs?.(x) ?? []) paths.push(pen(a, { wobble: 0.18, step: 0.9, freq: 0.3 }));
    x += g.w + tracking;
  }
  const width = x - tracking + 1.5;
  return { viewBox: `0 -1.6 ${fmt(width)} ${H + 3.2}`, width, height: H + 3.2, paths };
}

// ── The hillside section sketch ─────────────────────────────────────────────
function drawSection() {
  strokeSeed = 900;
  const lines: { d: string; kind: "major" | "minor" | "hatch" | "fog" | "dash" }[] = [];
  const L = (d: string, kind: (typeof lines)[number]["kind"] = "major") => lines.push({ d, kind });

  // Ground: a Marin hillside falling to the right
  const ground: Pt[] = [
    [0, 150], [60, 156], [120, 166], [180, 182], [240, 196], [300, 214], [360, 236], [420, 252],
    [480, 270], [540, 292], [600, 310],
  ];
  const groundY = (x: number) => {
    for (let i = 1; i < ground.length; i++) {
      if (x <= ground[i][0]) {
        const [x0, y0] = ground[i - 1];
        const [x1, y1] = ground[i];
        return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      }
    }
    return ground[ground.length - 1][1];
  };

  // Building envelope (the house is cut into the slope, never sitting on it)
  const ux0 = 196; // uphill wall, where the ground meets the upper floor
  const uFloor = groundY(ux0); // ≈ 186
  const step = 300; // retaining wall between the two levels
  const lx1 = 452; // downhill wall
  const lFloor = groundY(lx1) - 6; // lower floor sits just above grade on the downhill side
  const uRoofL = uFloor - 70;
  const uRoofR = uFloor - 84;
  const ux1 = 352;

  // ground, interrupted by the building
  L(pen(ground.filter((p) => p[0] < ux0).concat([[ux0, uFloor]]), { wobble: 0.9, step: 4, freq: 0.06 }));
  L(pen([[lx1, groundY(lx1)], ...ground.filter((p) => p[0] > lx1)], { wobble: 0.9, step: 4, freq: 0.06 }));
  // excavation line: under the upper slab, down the retaining wall, under the lower slab
  const cut: Pt[] = [[ux0, uFloor + 8], [step, uFloor + 8], [step, lFloor + 8], [lx1, lFloor + 8]];
  L(pen(cut, { wobble: 0.5, step: 3 }));
  // earth hatching: natural grade outside, and beneath the cut
  for (let x = 8; x < 600; x += 11) {
    if (x >= ux0 - 4 && x <= lx1 + 4) continue;
    const y = groundY(x) + 4;
    L(pen([[x, y], [x - 7, y + 9]], { wobble: 0.25, step: 2 }), "hatch");
  }
  for (let x = ux0 + 6; x < step; x += 10) L(pen([[x, uFloor + 12], [x - 6, uFloor + 20]], { wobble: 0.2 }), "hatch");
  for (let x = step + 8; x < lx1; x += 10) L(pen([[x, lFloor + 12], [x - 6, lFloor + 20]], { wobble: 0.2 }), "hatch");
  for (let y = uFloor + 16; y < lFloor; y += 10) L(pen([[step - 4, y], [step - 10, y + 7]], { wobble: 0.2 }), "hatch");

  // Upper volume (living): shed roof rising toward the view
  L(pen([[ux0, uFloor + 8], [ux0, uRoofL]], { overshoot: 4, wobble: 0.5 }));
  L(pen([[ux0 - 16, uRoofL + 2.4], [ux1 + 24, uRoofR - 2]], { overshoot: 3, wobble: 0.6 }));
  L(pen([[ux0 - 14, uRoofL + 7.4], [ux1 + 22, uRoofR + 3.4]], { overshoot: 2, wobble: 0.5 }), "minor");
  L(pen([[ux1, uRoofR + 3], [ux1, uFloor]], { overshoot: 3, wobble: 0.5 }));
  L(pen([[ux0, uFloor], [lx1 + 52, uFloor]], { overshoot: 4, wobble: 0.5 }));
  for (const gx of [304, 328]) L(pen([[gx, uRoofR + 5], [gx, uFloor - 2]], { wobble: 0.3 }), "minor");

  // Lower volume (sleeping), stepping down the slope; its roof is the terrace
  L(pen([[step, uFloor], [step, lFloor + 8]], { overshoot: 2, wobble: 0.45 }));
  L(pen([[lx1, uFloor], [lx1, lFloor + 8]], { overshoot: 4, wobble: 0.5 }));
  L(pen([[step, lFloor], [lx1, lFloor]], { overshoot: 4, wobble: 0.5 }));
  for (const gx of [408, 430]) L(pen([[gx, uFloor + 4], [gx, lFloor - 2]], { wobble: 0.3 }), "minor");
  // terrace rail
  L(pen([[lx1 + 48, uFloor], [lx1 + 48, uFloor - 18]], { wobble: 0.3, overshoot: 1 }), "minor");
  L(pen([[ux1 + 30, uFloor - 18], [lx1 + 50, uFloor - 18]], { wobble: 0.3, overshoot: 2 }), "minor");

  // A person on the terrace, for scale
  const px = 484, py = uFloor;
  L(pen(arcPts(px, py - 33, 2.8, 3, 0, 360, 12), { wobble: 0.1, step: 0.6 }), "minor");
  L(pen([[px, py - 30], [px, py - 13]], { wobble: 0.15 }), "minor");
  L(pen([[px, py - 13], [px - 3.5, py]], { wobble: 0.15 }), "minor");
  L(pen([[px, py - 13], [px + 3.5, py]], { wobble: 0.15 }), "minor");
  L(pen([[px - 6, py - 24], [px + 6, py - 22]], { wobble: 0.15 }), "minor");

  // A redwood up-slope and a coast live oak down-slope
  const rx = 64, ry = groundY(64);
  L(pen([[rx, ry], [rx + 1, ry - 136]], { wobble: 0.5, overshoot: 4 }));
  for (let i = 0; i < 9; i++) {
    const y = ry - 20 - i * 12.5;
    const spread = 30 - i * 3;
    L(pen([[rx - spread, y + 9], [rx, y - 2], [rx + spread, y + 8]], { wobble: 0.7, step: 3 }), "minor");
  }
  const ox = 552, oy = groundY(552);
  L(pen([[ox, oy], [ox - 2, oy - 36], [ox - 14, oy - 52]], { wobble: 0.5 }));
  L(pen([[ox - 2, oy - 36], [ox + 12, oy - 50]], { wobble: 0.5 }));
  const canopy: Pt[] = [];
  for (let i = 0; i <= 30; i++) {
    const a = (Math.PI * 2 * i) / 30;
    const r = 28 + Math.sin(i * 2.3) * 3.5;
    canopy.push([ox + Math.cos(a) * r * 1.35, oy - 66 + Math.sin(a) * r * 0.72]);
  }
  L(pen(canopy, { wobble: 0.9, step: 4, freq: 0.15 }), "minor");

  // Fog rolling in from the west
  L(pen(wavePts(0, 240, 66, 4, 1.4, 0.4), { wobble: 1, step: 4 }), "fog");
  L(pen(wavePts(24, 280, 82, 3, 1.2, 1.7), { wobble: 1, step: 4 }), "fog");
  L(pen(wavePts(0, 170, 97, 3, 0.9, 2.6), { wobble: 1, step: 4 }), "fog");

  // Winter sun: a long dashed ray into the upper glazing
  const hit: Pt = [316, 148];
  L(pen([[590, 2], hit], { wobble: 0.3, step: 6 }), "dash");
  L(pen(arcPts(hit[0], hit[1], 58, 58, -28, 0, 8), { wobble: 0.2, step: 3 }), "minor");
  L(pen([[hit[0], hit[1]], [hit[0] + 64, hit[1]]], { wobble: 0.15 }), "minor");

  // Floor-to-floor dimension
  const dx = 150;
  L(pen([[dx - 12, uFloor], [ux0 - 8, uFloor]], { wobble: 0.2 }), "minor");
  L(pen([[dx - 12, lFloor], [step - 8, lFloor]], { wobble: 0.2 }), "minor");
  L(pen([[dx, uFloor], [dx, lFloor]], { wobble: 0.2, overshoot: 4 }), "minor");
  for (const y of [uFloor, lFloor]) L(pen([[dx - 5, y + 5], [dx + 5, y - 5]], { wobble: 0.1 }), "minor");

  return {
    viewBox: "0 0 600 330",
    lines,
    labels: [
      { x: dx - 8, y: (uFloor + lFloor) / 2 + 3, text: "11′-0″", anchor: "end" },
      { x: 470, y: 14, text: "WINTER SUN 28°", anchor: "end" },
      { x: 288, y: 85, text: "MARINE LAYER", anchor: "start" },
      { x: ox, y: 322, text: "COAST LIVE OAK", anchor: "middle" },
      { x: rx + 40, y: ry - 128, text: "REDWOOD", anchor: "start" },
    ],
  };
}

// ── Write outputs ───────────────────────────────────────────────────────────
const root = path.resolve(import.meta.dirname, "..");
const mark = drawMark();
const word = drawWord("FOGLINE");
const section = drawSection();

const ts = `// Generated by scripts/draw-logo.ts — do not edit by hand.
export const mark = ${JSON.stringify(mark)} as const;
export const wordmark = ${JSON.stringify(word)} as const;
export const section = ${JSON.stringify(section)} as const;
`;
fs.mkdirSync(path.join(root, "components/brand"), { recursive: true });
fs.writeFileSync(path.join(root, "components/brand/drawings.ts"), ts);

const ink = "#121212";
const vellum = "#F5F4EF";
const markPaths = (stroke: string, sw: number) =>
  [mark.ridge, ...mark.house, ...mark.fog]
    .map((d, i) => `<path d="${d}" stroke="${stroke}" stroke-width="${i === 0 ? sw * 0.8 : sw}"/>`)
    .join("");
const g = (inner: string) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;

const markSvg = (stroke: string, sw = 1.7) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.viewBox}">${g(markPaths(stroke, sw))}</svg>`;

// Favicon: heavier strokes on a vellum tile so it reads at 16px in any tab colour
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${vellum}"/><g transform="translate(-1.5 -4) scale(1.05)">${g(
  [...mark.house.slice(0, 4), mark.fog[0], mark.ridge]
    .map((d, i) => `<path d="${d}" stroke="${ink}" stroke-width="${i === 5 ? 2.6 : 3.6}"/>`)
    .join(""),
)}</g></svg>`;

const wordSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${word.viewBox}">${g(
  word.paths.map((d) => `<path d="${d}" stroke="${ink}" stroke-width="0.95"/>`).join(""),
)}</svg>`;

const lockupW = 64 + 18 + word.width * 2.1;
const lockupSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fmt(lockupW)} 64">${g(markPaths(ink, 1.7))}<g transform="translate(82 ${fmt(32 - (word.height * 2.1) / 2 + 1.6 * 2.1)}) scale(2.1)">${g(
  word.paths.map((d) => `<path d="${d}" stroke="${ink}" stroke-width="0.95"/>`).join(""),
)}</g></svg>`;

fs.mkdirSync(path.join(root, "public/brand"), { recursive: true });
fs.writeFileSync(path.join(root, "public/brand/fogline-mark.svg"), markSvg(ink));
fs.writeFileSync(path.join(root, "public/brand/fogline-wordmark.svg"), wordSvg);
fs.writeFileSync(path.join(root, "public/brand/fogline-lockup.svg"), lockupSvg);
fs.writeFileSync(path.join(root, "app/icon.svg"), iconSvg);
await sharp(Buffer.from(iconSvg.replace('rx="12"', 'rx="0"')))
  .resize(180, 180)
  .png()
  .toFile(path.join(root, "app/apple-icon.png"));
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(root, "public/brand/icon-512.png"));
await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(path.join(root, "public/brand/icon-192.png"));

console.log("mark, wordmark, section, icons written");

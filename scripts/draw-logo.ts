/**
 * Pen-drawing engine for the Ostrander Akagi identity.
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
type Glyph = { w: number; strokes?: (x: number) => Pt[][]; arcs?: (x: number) => Pt[][] };
const H = 14; // cap height
const BAR = 6.1; // crossbars sit just above centre, in the drafting tradition
const glyphs: Record<string, Glyph> = {
  O: { w: 12.4, arcs: (x) => [arcPts(x + 6.2, H / 2, 6.2, 7.05, -100, 268, 36)] },
  S: {
    w: 9,
    // one continuous stroke: upper bowl anticlockwise, lower bowl clockwise
    arcs: (x) => [
      arcPts(x + 4.5, 3.55, 4.4, 3.55, -28, -270, 20).concat(arcPts(x + 4.5, 10.45, 4.5, 3.55, -90, 152, 22).slice(1)),
    ],
  },
  T: {
    w: 9,
    strokes: (x) => [
      [[x, 0], [x + 9, 0]],
      [[x + 4.5, 0], [x + 4.5, H]],
    ],
  },
  R: {
    w: 8.4,
    strokes: (x) => [
      [[x, 0], [x, H]],
      [[x + 4.2, 6.5], [x + 8.4, H]],
    ],
    arcs: (x) => [[[x, 0], [x + 4.6, 0], ...arcPts(x + 4.6, 3.25, 3.4, 3.25, -90, 90, 14).slice(1), [x, 6.5]]],
  },
  A: {
    w: 10,
    strokes: (x) => [
      [[x, H], [x + 5, 0]],
      [[x + 5, 0], [x + 10, H]],
      [[x + 2.2, 9.3], [x + 7.8, 9.3]],
    ],
  },
  N: {
    w: 10,
    strokes: (x) => [
      [[x, H], [x, 0]],
      [[x, 0], [x + 10, H]],
      [[x + 10, H], [x + 10, 0]],
    ],
  },
  D: {
    w: 9.4,
    strokes: (x) => [[[x, 0], [x, H]]],
    arcs: (x) => [[[x, 0], [x + 3.8, 0], ...arcPts(x + 3.8, 7, 5.6, 7, -90, 90, 24).slice(1), [x, H]]],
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
  K: {
    w: 8.6,
    strokes: (x) => [
      [[x, 0], [x, H]],
      [[x + 8.6, 0], [x + 0.3, 8.4]],
      [[x + 3.3, 5.5], [x + 8.6, H]],
    ],
  },
  G: {
    w: 12,
    strokes: (x) => [
      [[x + 12.1, 7.9], [x + 7.6, 7.9]],
      [[x + 12.1, 7.9], [x + 12.1, 13.2]],
    ],
    arcs: (x) => [arcPts(x + 6.1, H / 2, 6.1, 7.05, -42, -356, 34)],
  },
  I: { w: 0, strokes: (x) => [[[x, 0], [x, H]]] },
};

function drawWord(word: string, seed: number, tracking = 5.2) {
  strokeSeed = seed;
  const paths: string[] = [];
  let x = 1.5;
  for (const ch of word) {
    if (ch === " ") {
      x += 9;
      continue;
    }
    const g = glyphs[ch];
    if (!g) throw new Error(`No glyph for "${ch}"`);
    for (const s of g.strokes?.(x) ?? []) paths.push(pen(s, { wobble: 0.15, overshoot: 0.8, step: 1, freq: 0.3 }));
    for (const a of g.arcs?.(x) ?? []) paths.push(pen(a, { wobble: 0.16, step: 0.9, freq: 0.3 }));
    x += g.w + tracking;
  }
  const width = x - tracking + 1.5;
  return { viewBox: `0 -1.6 ${fmt(width)} ${H + 3.2}`, width, height: H + 3.2, paths };
}

// ── Building section A–A ────────────────────────────────────────────────────
/*
 * A hand-drafted building section at 1/8" = 1'-0" (8 units = 1 ft), drawn to
 * real drafting conventions: graded line weights, solid poché for everything
 * cut, a dashed existing grade, earth hatching, grid bubbles, level datums,
 * dimension strings, notes with leaders and a drawing title.
 */
type Kind = "cut" | "beyond" | "light" | "hatch" | "grid" | "dash" | "fog" | "glass" | "poche";
type Line = { d: string; kind: Kind };
type Label = { x: number; y: number; text: string; anchor: "start" | "middle" | "end"; size?: number; weight?: number; at: number };

function drawSection() {
  strokeSeed = 900;
  const lines: Line[] = [];
  const labels: Label[] = [];
  const L = (d: string, kind: Kind) => lines.push({ d, kind });
  const T = (x: number, y: number, text: string, anchor: Label["anchor"] = "start", size = 7, weight = 500) =>
    labels.push({ x, y, text, anchor, size, weight, at: lines.length }); // `at`: position in the drawing order
  // straightedge line: nearly true, crossing slightly at the ends like hand drafting
  const rule = (a: Pt, b: Pt, kind: Kind, over = 2.2) => L(pen([a, b], { wobble: 0.12, overshoot: over, step: 3 }), kind);
  const poly = (pts: Pt[]) =>
    L(`M${pts.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join("L")}Z`, "poche");
  const rect = (x0: number, y0: number, x1: number, y1: number) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

  const FT = 8;
  const gA = 196, gB = 326, gC = 456, gD = 516; // structural grid
  const L1 = 300; // lower level 0'-0"
  const L2 = L1 - 11 * FT; // 212 — upper level +11'-0"
  const t = 9; // slab depth
  const roofL = L2 - 12 * FT; // 116 at grid A
  const roofR = roofL - 14; // shed roof rises toward the view
  const roofAt = (x: number) => roofL + ((roofR - roofL) * (x - gA)) / (gC - gA);

  // ── Ground ───────────────────────────────────────────────────────────────
  const grade = (x: number) => {
    const base = x < gA ? L2 + 2 - (gA - x) * 0.17 : x < gD ? L2 + 2 + (x - gA) * 0.29 : L1 + 4 + (x - gD) * 0.3;
    return base + Math.sin(x / 37) * 1.6;
  };
  const gradePts = (x0: number, x1: number): Pt[] => {
    const pts: Pt[] = [];
    for (let x = x0; x <= x1; x += 6) pts.push([x, grade(x)]);
    pts.push([x1, grade(x1)]);
    return pts;
  };
  L(pen(gradePts(0, gA), { wobble: 0.35, step: 3, freq: 0.08 }), "cut");
  L(pen(gradePts(gD, 720), { wobble: 0.35, step: 3, freq: 0.08 }), "cut");
  L(pen(gradePts(gA, gD), { wobble: 0.2, step: 3 }), "dash"); // existing grade, removed
  // earth hatching in a band beneath grade
  const hatchBand = (x0: number, x1: number, top: (x: number) => number) => {
    for (let x = x0 + 4; x < x1; x += 6.5) L(pen([[x, top(x) + 1.5], [x - 7, top(x) + 9.5]], { wobble: 0.08, step: 3 }), "hatch");
  };
  hatchBand(0, gA - 6, grade);
  hatchBand(gD + 8, 720, grade);

  // ── Concrete: footings, retaining wall, slab on grade (cut = poché) ──────
  rect(gA - 10, L2 + t, gA + 16, L2 + t + 12); // footing at A
  rect(gB - 8, L2 + t, gB, L1 + t); // board-formed retaining wall at B
  rect(gB - 26, L1 + t, gB + 12, L1 + t + 12); // its footing
  rect(gB, L1, gD + 4, L1 + t); // lower slab on grade
  rect(gD - 14, L1 + t, gD + 8, L1 + t + 12); // footing at D
  hatchBand(gA + 18, gB - 28, () => L2 + t);
  hatchBand(gB + 14, gD - 16, () => L1 + t);
  for (let y = L2 + t + 16; y < L1; y += 8) L(pen([[gB - 10, y], [gB - 17, y + 7]], { wobble: 0.08 }), "hatch");

  // ── Upper level slab (stair opening between 350 and 442) ─────────────────
  const sTop = 350, sBot = 442;
  rect(gA, L2, sTop, L2 + t);
  rect(sBot, L2, gD + 4, L2 + t);

  // ── Upper volume walls ───────────────────────────────────────────────────
  const clerestoryTop = roofAt(gA) + 4, clerestoryBot = clerestoryTop + 22;
  rect(gA, clerestoryBot, gA + 6, L2); // uphill timber wall (cut)
  rect(gA, roofAt(gA) + 2, gA + 6, clerestoryTop); // header above clerestory
  rule([gA + 1.5, clerestoryTop], [gA + 1.5, clerestoryBot], "glass", 0);
  rule([gA + 4.5, clerestoryTop], [gA + 4.5, clerestoryBot], "glass", 0);
  // downhill wall at C: full-height glass between a head and a sill
  const headC = roofAt(gC) + 13;
  rect(gC - 2, roofAt(gC) + 2, gC + 4, headC);
  rule([gC, headC], [gC, L2], "glass", 0);
  rule([gC + 2.5, headC], [gC + 2.5, L2], "glass", 0);
  rule([gC - 2, (headC + L2) / 2], [gC + 4, (headC + L2) / 2], "glass", 0); // transom bar
  // roof: deep overhang to the south shades summer sun, admits winter sun
  const ovL = gA - 26, ovR = gC + 50;
  poly([
    [ovL, roofAt(ovL)],
    [ovR, roofAt(ovR)],
    [ovR, roofAt(ovR) + 11],
    [ovL, roofAt(ovL) + 11],
  ]);
  rule([ovL - 1, roofAt(ovL) - 2.5], [ovR + 1, roofAt(ovR) - 2.5], "beyond", 1.5); // standing seam line

  // ── Lower volume: glazing at D, terrace guard above ──────────────────────
  rule([gD, L2 + t], [gD, L1], "glass", 0);
  rule([gD + 2.5, L2 + t], [gD + 2.5, L1], "glass", 0);
  rule([gD - 1, L2 - 28], [gD - 1, L2], "glass", 0); // glass guard, 42"
  rule([gD + 1.5, L2 - 28], [gD + 1.5, L2], "glass", 0);
  rule([gD - 3, L2 - 28], [gD + 4, L2 - 28], "cut", 0); // cap

  // ── Stair: 12 risers between levels, cut profile + stringer ──────────────
  const risers = 12, rise = (L1 - L2) / risers, run = (sBot - sTop) / risers;
  const stair: Pt[] = [[sTop, L2]];
  for (let i = 0; i < risers; i++) {
    const x = sTop + i * run, y = L2 + i * rise;
    stair.push([x, y + rise], [x + run, y + rise]);
  }
  L(pen(stair, { wobble: 0.05, step: 2 }), "cut");
  rule([sTop, L2 + t], [sBot - run, L1], "cut", 0); // stringer underside
  rule([sTop + 2, L2 - 28], [sBot - 4, L1 - 28], "light", 0); // handrail
  rule([sTop, L2], [sTop, L2 - 28], "beyond", 0); // guard post at the opening

  // ── Beyond: kitchen, pendants, bed — light lines ─────────────────────────
  const counter = (x0: number, x1: number, h: number, base: number) => {
    rule([x0, base], [x0, base - h], "light", 0);
    rule([x1, base], [x1, base - h], "light", 0);
    rule([x0 - 2, base - h], [x1 + 2, base - h], "light", 0);
  };
  counter(222, 284, 24, L2); // kitchen island, 36"
  for (const px of [238, 268]) {
    rule([px, roofAt(px) + 11], [px, L2 - 50], "light", 0);
    L(pen(arcPts(px, L2 - 50, 4, 3, 180, 360, 8), { wobble: 0 }), "light");
  }
  counter(462, 506, 14, L1); // bed
  rule([462, L1 - 14], [462, L1 - 28], "light", 0); // headboard
  rule([406, roofAt(406) + 11], [406, L2], "light", 0); // beyond: mullion of side window

  // ── Landscape: redwood uphill, coast live oak downhill (elevation, light) ─
  const rx = 46, ry = grade(46);
  rule([rx, ry], [rx + 1, ry - 150], "beyond", 4);
  for (let i = 0; i < 10; i++) {
    const y = ry - 22 - i * 13;
    const spread = 25 - i * 2.1;
    L(pen([[rx - spread, y + 9], [rx, y - 2], [rx + spread, y + 8]], { wobble: 0.5, step: 3 }), "light");
  }
  const ox = 590, oy = grade(590);
  L(pen([[ox, oy], [ox - 2, oy - 30], [ox - 13, oy - 46]], { wobble: 0.4 }), "beyond");
  L(pen([[ox - 2, oy - 30], [ox + 12, oy - 44]], { wobble: 0.4 }), "beyond");
  const canopy: Pt[] = [];
  for (let i = 0; i <= 34; i++) {
    const a = (Math.PI * 2 * i) / 34;
    const r = 24 + Math.sin(i * 2.3) * 2.6;
    canopy.push([ox + Math.cos(a) * r * 1.45, oy - 60 + Math.sin(a) * r * 0.7]);
  }
  L(pen(canopy, { wobble: 0.7, step: 4, freq: 0.15 }), "light");

  // ── Climate: marine layer and the two solstice suns ──────────────────────
  L(pen(wavePts(0, 168, 52, 3.5, 1.3, 0.4), { wobble: 0.8, step: 4 }), "fog");
  L(pen(wavePts(12, 186, 66, 3, 1.1, 1.8), { wobble: 0.8, step: 4 }), "fog");
  L(pen(wavePts(0, 120, 80, 2.5, 0.8, 2.6), { wobble: 0.8, step: 4 }), "fog");
  rule([128, 96], [176, 96], "light", 0);
  L(pen([[171, 93], [176, 96], [171, 99]], { wobble: 0 }), "light");
  T(64, 40, "MARINE LAYER", "start", 6.5);
  T(128, 106, "PREVAILING WIND", "start", 5.5);

  const tip: Pt = [ovR, roofAt(ovR) + 11];
  const winterSlope = Math.tan((28 * Math.PI) / 180);
  const land: Pt = [tip[0] - (L2 - tip[1]) / winterSlope, L2];
  const wStart: Pt = [700, tip[1] - (700 - tip[0]) * winterSlope];
  L(`M${fmt(wStart[0])} ${fmt(wStart[1])}L${fmt(land[0])} ${fmt(land[1])}`, "dash");
  const summerSlope = Math.tan((76 * Math.PI) / 180);
  const sStart: Pt = [tip[0] + (tip[1] - 8) / summerSlope, 8];
  const sEnd: Pt = [tip[0] - 14 / summerSlope, tip[1] + 14];
  L(`M${fmt(sStart[0])} ${fmt(sStart[1])}L${fmt(sEnd[0])} ${fmt(sEnd[1])}`, "dash");
  L(pen(arcPts(land[0], land[1], 30, 30, -28, 0, 8), { wobble: 0 }), "light");
  T(land[0] + 33, land[1] - 12, "28°", "start", 6);
  T(706, wStart[1] + 12, "WINTER SOLSTICE 28°", "end", 6);
  T(sStart[0] + 6, 12, "SUMMER SOLSTICE 76°", "start", 6);

  // ── Grid bubbles ─────────────────────────────────────────────────────────
  const grids: [string, number][] = [["A", gA], ["B", gB], ["C", gC], ["D", gD]];
  for (const [g, x] of grids) {
    L(pen(arcPts(x, 120 - 104, 7, 7, 0, 360, 20), { wobble: 0 }), "light");
    L(`M${x} 23V392`, "grid");
    T(x, 18.6, g, "middle", 7, 600);
  }

  // ── Level datums (right) ─────────────────────────────────────────────────
  const datum = (y: number, name: string, value: string) => {
    L(`M${gD + 26} ${y}H704`, "grid");
    L(pen(arcPts(668, y, 4, 4, 0, 360, 16), { wobble: 0 }), "light");
    L(`M668 ${y}L668 ${y - 4}A4 4 0 0 1 672 ${y}Z`, "poche");
    L(`M668 ${y}L668 ${y + 4}A4 4 0 0 1 664 ${y}Z`, "poche");
    T(676, y - 2.5, name, "start", 6, 600);
    T(676, y + 8, value, "start", 6);
  };
  datum(roofAt(gC) - 1, "ROOF", "+23′-0″");
  datum(L2, "LEVEL 2", "+11′-0″");
  datum(L1, "LEVEL 1", "0′-0″");

  // ── Dimensions ───────────────────────────────────────────────────────────
  const tick = (x: number, y: number) => rule([x - 3, y + 3], [x + 3, y - 3], "beyond", 0);
  const dx = 548;
  rule([dx, L1], [dx, roofAt(gC)], "light", 3);
  for (const y of [L1, L2, roofAt(gC)]) tick(dx, y);
  T(dx - 3, (L1 + L2) / 2 + 2, "11′-0″", "end", 6);
  T(dx - 3, (L2 + roofAt(gC)) / 2 + 2, "12′-0″", "end", 6);
  const dy = 384;
  rule([gA, dy], [gD, dy], "light", 3);
  for (const x of [gA, gB, gC, gD]) tick(x, dy);
  T((gA + gB) / 2, dy - 3, "16′-3″", "middle", 6);
  T((gB + gC) / 2, dy - 3, "16′-3″", "middle", 6);
  T((gC + gD) / 2, dy - 3, "7′-6″", "middle", 6);

  // ── Room names and notes with leaders ────────────────────────────────────
  T(250, 150, "LIVING / KITCHEN", "start", 6.5, 600);
  T(468, 252, "BEDROOM", "start", 6.5, 600);
  T(486, 200, "TERRACE", "middle", 6.5, 600);
  const note = (text: string, tx: number, ty: number, to: Pt, anchor: Label["anchor"] = "start") => {
    const lx = anchor === "end" ? tx + 2 : tx - 2;
    rule([lx, ty - 2.5], to, "light", 0);
    L(pen(arcPts(to[0], to[1], 1.2, 1.2, 0, 360, 8), { wobble: 0 }), "poche");
    T(tx, ty, text, anchor, 5.8);
  };
  note("STANDING SEAM ROOF, CLASS A", 252, 88, [300, roofAt(300) + 2]);
  note("CEDAR RAINSCREEN", 146, 152, [gA, 170], "end");
  note("CLERESTORY", 146, 128, [gA + 3, (clerestoryTop + clerestoryBot) / 2], "end");
  note("BOARD-FORMED CONC. RETAINING WALL", 250, 332, [gB - 8, 292]);
  note("COAST LIVE OAK", 632, 240, [ox + 22, oy - 64]);
  note("REDWOOD", 12, 246, [rx + 2, ry - 34]);

  // ── Drawing title ────────────────────────────────────────────────────────
  L(pen(arcPts(14, 414, 9.5, 9.5, 0, 360, 24), { wobble: 0 }), "beyond");
  L("M4.5 414H23.5", "light");
  T(14, 411.5, "1", "middle", 6.5, 600);
  T(14, 420.5, "A-301", "middle", 3.9);
  T(30, 412, "SECTION A-A", "start", 9, 600);
  L("M30 416H310", "cut");
  T(30, 425, "HILLSIDE HOUSE, MILL VALLEY", "start", 6);
  T(310, 425, "SCALE 1/8″ = 1′-0″", "end", 6);

  return { viewBox: "0 0 720 432", lines, labels };
}

// ── Write outputs ───────────────────────────────────────────────────────────
const root = path.resolve(import.meta.dirname, "..");
const mark = drawMark();
const line1 = drawWord("OSTRANDER", 301);
const line2 = drawWord("AKAGI", 401);
const wordmark = drawWord("OSTRANDER AKAGI", 501);
const section = drawSection();

const ts = `// Generated by scripts/draw-logo.ts — do not edit by hand.
export const mark = ${JSON.stringify(mark)} as const;
/** Two-line lockup lettering. */
export const lettering = ${JSON.stringify([line1, line2])} as const;
/** Single-line lettering for the footer signature. */
export const wordmark = ${JSON.stringify(wordmark)} as const;
export const section = ${JSON.stringify(section)} as const;
`;
fs.mkdirSync(path.join(root, "components/brand"), { recursive: true });
fs.writeFileSync(path.join(root, "components/brand/drawings.ts"), ts);

const ink = "#121212";
const vellum = "#F5F4EF";
const g = (inner: string) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
const markPaths = (stroke: string, sw: number) =>
  [mark.ridge, ...mark.house, ...mark.fog]
    .map((d, i) => `<path d="${d}" stroke="${stroke}" stroke-width="${i === 0 ? sw * 0.8 : sw}"/>`)
    .join("");

/** Lockup geometry shared with components/brand/Logo.tsx */
const CAP = 21; // cap height of the lettering, in mark units
const s = CAP / H;
const lineGap = 9;
const textTop = (64 - (CAP * 2 + lineGap)) / 2;
const textX = 64 + 14;
const lockupW = textX + Math.max(line1.width, line2.width) * s;
const letterG = (l: typeof line1, y: number, stroke: string) =>
  `<g transform="translate(${textX} ${fmt(y)}) scale(${fmt(s)})">${g(
    l.paths.map((d) => `<path d="${d}" stroke="${stroke}" stroke-width="1.3"/>`).join(""),
  )}</g>`;
const lockupSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fmt(lockupW)} 64">${g(markPaths(ink, 1.7))}${letterG(line1, textTop, ink)}${letterG(line2, textTop + CAP + lineGap, ink)}</svg>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${vellum}"/><g transform="translate(-1.5 -4) scale(1.05)">${g(
  [...mark.house.slice(0, 4), mark.fog[0], mark.ridge]
    .map((d, i) => `<path d="${d}" stroke="${ink}" stroke-width="${i === 5 ? 2.6 : 3.6}"/>`)
    .join(""),
)}</g></svg>`;

fs.mkdirSync(path.join(root, "public/brand"), { recursive: true });
for (const f of ["fogline-mark.svg", "fogline-wordmark.svg", "fogline-lockup.svg"]) {
  const old = path.join(root, "public/brand", f);
  if (fs.existsSync(old)) fs.unlinkSync(old);
}
fs.writeFileSync(path.join(root, "public/brand/mark.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.viewBox}">${g(markPaths(ink, 1.7))}</svg>`);
fs.writeFileSync(path.join(root, "public/brand/lockup.svg"), lockupSvg);
fs.writeFileSync(path.join(root, "app/icon.svg"), iconSvg);
await sharp(Buffer.from(iconSvg.replace('rx="12"', 'rx="0"'))).resize(180, 180).png().toFile(path.join(root, "app/apple-icon.png"));
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(root, "public/brand/icon-512.png"));
await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(path.join(root, "public/brand/icon-192.png"));

console.log("mark, lettering, section, icons written");

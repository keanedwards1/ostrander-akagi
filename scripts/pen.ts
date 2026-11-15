/**
 * Pen-drawing engine shared by the logo and the drawing set: every line is a
 * separate stroke with seeded wobble and overshooting ends, like hand drafting.
 */
export type Pt = [number, number];

// ── Seeded randomness ───────────────────────────────────────────────────────
export function rng(seed: number) {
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
export function noise1D(seed: number) {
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

let scale = 100;
/** Coordinate precision: 2 decimals for the logo, 1 for large drawings. */
export const setPrecision = (decimals: number) => {
  scale = 10 ** decimals;
};
export const fmt = (n: number) => (Math.round(n * scale) / scale).toString();

// ── Geometry helpers ────────────────────────────────────────────────────────
export const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
export const len = (a: Pt) => Math.hypot(a[0], a[1]);
export const norm = (a: Pt): Pt => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};

/** Resample a polyline at roughly `step` spacing, keeping its vertices. */
export function resample(pts: Pt[], step: number): Pt[] {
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
export function smoothPath(p: Pt[]): string {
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
/** Reset the stroke counter so a drawing renders identically on every run. */
export const setSeed = (n: number) => {
  strokeSeed = n;
};

/** Draw one pen stroke through `pts`. Returns SVG path data. */
export function pen(pts: Pt[], o: PenOpts = {}): string {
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
export function arcPts(cx: number, cy: number, rx: number, ry: number, from: number, to: number, seg = 28): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = ((from + ((to - from) * i) / seg) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

/** A gentle wave, used for fog lines. */
export function wavePts(x0: number, x1: number, y: number, amp: number, waves: number, phase = 0): Pt[] {
  const pts: Pt[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI * 2 * waves + phase) * amp]);
  }
  return pts;
}


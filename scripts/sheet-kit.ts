/**
 * Drafting toolkit for the Hillside House drawing set. Every sheet is built
 * from these helpers so line weights, symbols and annotation match across the
 * set. Units: drawing units in a 720 × 448 sheet.
 */
import { arcPts, fmt, pen, rng, setSeed, type Pt } from "./pen.ts";

export type Kind =
  | "cut" // heaviest: profile of anything the plane cuts
  | "beyond" // medium: edges seen beyond the cut / elevation outlines
  | "light" // annotation, furniture, leaders, dimension lines
  | "hatch" // earth and material hatching
  | "grid" // dash-dot grid and datum lines
  | "dash" // hidden / existing / above
  | "pl" // property line (long dash, two short)
  | "glass" // glazing lines
  | "insul" // batt insulation symbol
  | "poche" // solid fill
  | "tone" // light tone fill (concrete)
  | "stipple" // aggregate stipple (fill)
  | "mask"; // paper-coloured fill that hides what is behind (perspective)

export type Line = { d: string; kind: Kind };
export type Label = {
  x: number;
  y: number;
  text: string;
  anchor: "start" | "middle" | "end";
  size: number;
  weight: number;
  rotate?: number;
  /** Position in the drawing order, so the label appears with what it annotates. */
  at: number;
};
export type Sheet = { id: string; title: string; viewBox: string; lines: Line[]; labels: Label[] };

const FRACTIONS: Record<number, string> = { 0: "", 0.25: "¼", 0.5: "½", 0.75: "¾" };

/** Feet-inches to the nearest quarter inch: 14′-0″, 7′-6″, -2′-0″. */
export const ftIn = (feet: number) => {
  const sign = feet < -1e-6 ? "-" : "";
  const q = Math.round(Math.abs(feet) * 12 * 4) / 4;
  const f = Math.floor(q / 12 + 1e-9);
  const inch = q - f * 12;
  const whole = Math.floor(inch + 1e-9);
  return `${sign}${f}′-${whole}${FRACTIONS[Math.round((inch - whole) * 4) / 4] ?? ""}″`;
};

export function createSheet(seed: number) {
  setSeed(seed);
  const r = rng(seed * 7 + 3);
  const lines: Line[] = [];
  const labels: Label[] = [];

  const L = (d: string, kind: Kind) => {
    if (d) lines.push({ d, kind });
  };
  const T = (x: number, y: number, text: string, anchor: Label["anchor"] = "start", size = 6, weight = 500, rotate?: number) =>
    labels.push({ x, y, text, anchor, size, weight, at: lines.length, ...(rotate ? { rotate } : {}) });
  /** Width of a run of label text (IBM Plex Mono advance ≈ 0.6em plus tracking). */
  const tw = (text: string, size: number) => text.length * size * 0.66;

  const P = (pts: Pt[]) => pts.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join("L");
  /** Straight-edge line: true, crossing slightly at the ends like hand drafting. */
  const rule = (a: Pt, b: Pt, kind: Kind, over = 2) => L(pen([a, b], { wobble: 0.1, overshoot: over, step: 14 }), kind);
  const polyline = (pts: Pt[], kind: Kind) => L(`M${P(pts)}`, kind);
  const poly = (pts: Pt[], kind: Kind = "poche") => L(`M${P(pts)}Z`, kind);
  const rect = (x0: number, y0: number, x1: number, y1: number, kind: Kind = "poche") =>
    poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], kind);
  const circle = (cx: number, cy: number, rad: number) =>
    `M${fmt(cx - rad)} ${fmt(cy)}a${fmt(rad)} ${fmt(rad)} 0 1 0 ${fmt(rad * 2)} 0a${fmt(rad)} ${fmt(rad)} 0 1 0 ${fmt(-rad * 2)} 0`;
  /** Outline of a rectangle with ruled edges in the given weight. */
  const box = (x0: number, y0: number, x1: number, y1: number, kind: Kind = "cut", over = 0) => {
    rule([x0, y0], [x1, y0], kind, over);
    rule([x1, y0], [x1, y1], kind, over);
    rule([x1, y1], [x0, y1], kind, over);
    rule([x0, y1], [x0, y0], kind, over);
  };

  // ── Materials ──────────────────────────────────────────────────────────────
  /** Cut concrete: tone, aggregate stipple and a cut outline. */
  const concrete = (x0: number, y0: number, x1: number, y1: number, density = 10, outline = true) => {
    rect(x0, y0, x1, y1, "tone");
    let d = "";
    const n = Math.round((Math.abs(x1 - x0) * Math.abs(y1 - y0)) / density);
    for (let i = 0; i < n; i++) {
      const x = Math.min(x0, x1) + 0.6 + r() * (Math.abs(x1 - x0) - 1.2);
      const y = Math.min(y0, y1) + 0.6 + r() * (Math.abs(y1 - y0) - 1.2);
      d += r() < 0.2 ? `M${fmt(x)} ${fmt(y)}l1.2 0l-0.6 -1Z` : `M${fmt(x)} ${fmt(y)}h0.5v0.5h-0.5Z`;
    }
    L(d, "stipple");
    if (outline) box(x0, y0, x1, y1, "cut");
  };
  /** Concrete tone and stipple inside an arbitrary polygon (no outline). */
  const concretePoly = (pts: Pt[], density = 7) => {
    poly(pts, "tone");
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const inside = (x: number, y: number) => {
      let c = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    let d = "";
    const n = Math.round(((x1 - x0) * (y1 - y0)) / density);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      if (inside(x, y)) d += `M${fmt(x)} ${fmt(y)}h0.5v0.5h-0.5Z`;
    }
    L(d, "stipple");
  };
  const gravel = (x0: number, x1: number, y0: number, y1: number, rad = 0.55) => {
    let d = "";
    for (let y = y0 + rad * 1.8; y < y1 - rad; y += rad * 3.4)
      for (let x = x0 + rad * 1.8 + ((y * 7) % (rad * 3.6)); x < x1 - rad; x += rad * 3.8)
        d += circle(x + r() * rad * 0.5, y + r() * rad * 0.5, rad * (0.85 + r() * 0.5));
    L(d, "light");
  };
  /** Earth hatch: short 45° strokes in a band under a ground line. */
  const earth = (x0: number, x1: number, top: (x: number) => number, depth = 8, step = 5.5) => {
    let d = "";
    for (let x = x0 + 4; x < x1; x += step) {
      const y = top(x) + 1.2;
      d += `M${fmt(x)} ${fmt(y)}l${fmt(-depth * 0.75)} ${fmt(depth)}`;
    }
    L(d, "hatch");
  };
  /** 45° hatch clipped to a rectangle (earth, backfill). */
  const hatchRect = (x0: number, y0: number, x1: number, y1: number, s = 5) => {
    let d = "";
    const h = y1 - y0;
    for (let c = x0 - h; c < x1; c += s) {
      let ax = c, ay = y1, bx = c + h, by = y0;
      if (ax < x0) { ay -= x0 - ax; ax = x0; }
      if (bx > x1) { by += bx - x1; bx = x1; }
      if (ax < bx) d += `M${fmt(ax)} ${fmt(ay)}L${fmt(bx)} ${fmt(by)}`;
    }
    L(d, "hatch");
  };
  /** Batt insulation zigzag between two parallel faces a(s) and b(s), s ∈ [0,1]. */
  const batt = (a: (s: number) => Pt, b: (s: number) => Pt, steps: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++) pts.push(i % 2 ? b(i / steps) : a(i / steps));
    polyline(pts, "insul");
  };
  /** Continuous framing member cut in section: box with an X. */
  const lumber = (x0: number, y0: number, x1: number, y1: number) => {
    box(x0, y0, x1, y1, "cut");
    L(`M${fmt(x0)} ${fmt(y0)}L${fmt(x1)} ${fmt(y1)}M${fmt(x1)} ${fmt(y0)}L${fmt(x0)} ${fmt(y1)}`, "light");
  };
  /** Glass seen in elevation: a few diagonal reflection strokes. */
  const glassTone = (x0: number, y0: number, x1: number, y1: number) => {
    const w = x1 - x0, h = y1 - y0;
    let d = "";
    for (const f of [0.18, 0.26, 0.62]) {
      const sx = x0 + w * f, len = Math.min(h * 0.5, w * 0.35);
      d += `M${fmt(sx)} ${fmt(y0 + h * 0.62)}l${fmt(len * 0.5)} ${fmt(-len)}`;
    }
    L(d, "light");
  };
  /** Break line (zigzag) across a member. */
  const breakLine = (a: Pt, b: Pt) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const nx = -dy / l, ny = dx / l;
    polyline(
      [a, [mx - dx * 0.04 + nx * 3, my - dy * 0.04 + ny * 3], [mx + dx * 0.04 - nx * 3, my + dy * 0.04 - ny * 3], b],
      "light",
    );
  };

  // ── Symbols ────────────────────────────────────────────────────────────────
  const leaderFrom = (x0: number, x1: number, y: number, to: Pt): Pt => {
    // start at the end of the text block nearest the target
    if (to[0] >= x1) return [x1 + 2, y];
    if (to[0] <= x0) return [x0 - 2, y];
    return to[0] - x0 < x1 - to[0] ? [x0 - 2, y] : [x1 + 2, y];
  };
  /** Note with a dot-ended leader. */
  const note = (textLines: string[], tx: number, ty: number, to: Pt | null, anchor: Label["anchor"] = "start", size = 5.6) => {
    const w = Math.max(...textLines.map((t) => tw(t, size)));
    const x0 = anchor === "end" ? tx - w : anchor === "middle" ? tx - w / 2 : tx;
    if (to) {
      const from = leaderFrom(x0, x0 + w, ty - size * 0.35, to);
      rule(from, to, "light", 0);
      L(circle(to[0], to[1], 1.1), "poche");
    }
    textLines.forEach((t, i) => T(tx, ty + i * (size + 1.9), t, anchor, size));
  };
  const gridBubble = (x: number, y: number, label: string, rad = 7) => {
    L(circle(x, y, rad), "beyond");
    T(x, y + rad * 0.34, label, "middle", rad, 600);
  };
  /** Window type tag (hexagon) with leader. */
  const windowTag = (cx: number, cy: number, text: string, to?: Pt) => {
    const hx: Pt[] = [];
    for (let i = 0; i < 6; i++) hx.push([cx + 6 * Math.cos((Math.PI / 3) * i), cy + 6 * Math.sin((Math.PI / 3) * i)]);
    poly(hx, "mask");
    L(`M${P(hx)}Z`, "beyond");
    if (to) {
      const dx = to[0] - cx, dy = to[1] - cy, dl = Math.hypot(dx, dy);
      rule([cx + (dx / dl) * 6, cy + (dy / dl) * 6], to, "light", 0);
    }
    T(cx, cy + 1.9, text, "middle", 5, 600);
  };
  /** Door tag: small circle with number. */
  const doorTag = (cx: number, cy: number, text: string) => {
    L(circle(cx, cy, 5), "beyond");
    T(cx, cy + 1.7, text, "middle", 4.2, 600);
  };
  const roomTag = (cx: number, y: number, name: string, num: string, size = 6.5) => {
    T(cx, y, name, "middle", size, 600);
    box(cx - 9, y + 3, cx + 9, y + 11, "light");
    T(cx, y + 9.3, num, "middle", 5.5);
  };
  /** Detail callout: dashed boundary, split bubble with detail number and sheet. */
  const detailCallout = (cx: number, cy: number, rad: number, bx: number, by: number, num: string, sheet: string) => {
    L(circle(cx, cy, rad), "dash");
    L(circle(bx, by, 8), "beyond");
    L(`M${fmt(bx - 8)} ${fmt(by)}H${fmt(bx + 8)}`, "light");
    const dx = cx - bx, dy = cy - by, dl = Math.hypot(dx, dy);
    rule([bx + (dx / dl) * 8, by + (dy / dl) * 8], [cx - (dx / dl) * rad, cy - (dy / dl) * rad], "light", 0);
    T(bx, by - 1.8, num, "middle", 5.5, 600);
    T(bx, by + 5.6, sheet, "middle", 3.6);
  };
  /** Section cut mark: heavy end line, bubble, and arrow pointing the view direction. */
  const sectionMark = (x: number, y: number, dir: [number, number], num: string, sheet: string) => {
    L(circle(x, y, 8), "beyond");
    L(`M${fmt(x - 8)} ${fmt(y)}H${fmt(x + 8)}`, "light");
    // arrowhead on the bubble, toward the view
    const [ux, uy] = dir;
    const tip: Pt = [x + ux * 14, y + uy * 14];
    poly([tip, [x + ux * 7 - uy * 6, y + uy * 7 + ux * 6], [x + ux * 7 + uy * 6, y + uy * 7 - ux * 6]], "poche");
    T(x, y - 1.8, num, "middle", 5.5, 600);
    T(x, y + 5.6, sheet, "middle", 3.6);
  };
  /** Level datum: dash-dot line, quartered target, name and elevation. */
  const datum = (y: number, xFrom: number, xTarget: number, name: string, value: string) => {
    L(`M${fmt(xFrom)} ${fmt(y)}H${fmt(xTarget - 4)}`, "grid");
    L(circle(xTarget, y, 4), "beyond");
    L(`M${fmt(xTarget)} ${fmt(y)}V${fmt(y - 4)}A4 4 0 0 1 ${fmt(xTarget + 4)} ${fmt(y)}Z`, "poche");
    L(`M${fmt(xTarget)} ${fmt(y)}V${fmt(y + 4)}A4 4 0 0 1 ${fmt(xTarget - 4)} ${fmt(y)}Z`, "poche");
    T(xTarget + 8, y - 2.5, name, "start", 6, 600);
    T(xTarget + 8, y + 8, value, "start", 6);
  };
  const tick = (x: number, y: number) => L(`M${fmt(x - 3)} ${fmt(y + 3)}L${fmt(x + 3)} ${fmt(y - 3)}`, "beyond");
  /** Horizontal dimension string; values given in feet per segment. */
  const hdim = (y: number, xs: number[], unitsPerFt: number, size = 5.8) => {
    rule([xs[0], y], [xs[xs.length - 1], y], "light", 3);
    xs.forEach((x) => tick(x, y));
    for (let i = 0; i < xs.length - 1; i++) T((xs[i] + xs[i + 1]) / 2, y - 2.5, ftIn((xs[i + 1] - xs[i]) / unitsPerFt), "middle", size);
  };
  /** Vertical dimension string; text rotated to read from the right. */
  const vdim = (x: number, ys: number[], unitsPerFt: number, size = 5.8) => {
    rule([x, ys[0]], [x, ys[ys.length - 1]], "light", 3);
    ys.forEach((y) => tick(x, y));
    for (let i = 0; i < ys.length - 1; i++)
      T(x - 2.5, (ys[i] + ys[i + 1]) / 2, ftIn(Math.abs(ys[i] - ys[i + 1]) / unitsPerFt), "middle", size, 500, -90);
  };
  /** Drawing title: split bubble, title, rule, written scale and project. */
  const title = (x: number, y: number, num: string, sheet: string, name: string, scale: string, width = 270, project = "") => {
    L(circle(x + 10, y, 10), "beyond");
    L(`M${fmt(x)} ${fmt(y)}H${fmt(x + 20)}`, "light");
    T(x + 10, y - 2.4, num, "middle", 6.5, 600);
    T(x + 10, y + 6.6, sheet, "middle", 3.8);
    T(x + 26, y - 2, name, "start", 9, 600);
    L(`M${fmt(x + 26)} ${fmt(y + 2)}H${fmt(x + 26 + width)}`, "cut");
    T(x + 26, y + 12, scale, "start", 6);
    if (project) T(x + 26 + width, y + 12, project, "end", 6);
  };
  /** Graphic scale bar with alternating segments. */
  const scaleBar = (x: number, y: number, unitsPerFt: number, marks: number[], unit = "FEET") => {
    for (let i = 0; i < marks.length - 1; i++) {
      const a = x + marks[i] * unitsPerFt, b = x + marks[i + 1] * unitsPerFt;
      rect(a, y, b, y + 3, i % 2 ? "light" : "poche");
    }
    marks.forEach((m) => T(x + m * unitsPerFt, y + 10, String(m), "middle", 5.2));
    T(x + marks[marks.length - 1] * unitsPerFt + 6, y + 10, unit, "start", 5.2);
  };
  const northArrow = (x: number, y: number) => {
    L(circle(x, y, 11), "beyond");
    poly([[x, y - 11], [x - 4.5, y + 6], [x, y + 3], [x + 4.5, y + 6]], "poche");
    T(x, y - 14, "N", "middle", 7, 600);
  };

  return {
    r,
    L,
    T,
    tw,
    rule,
    polyline,
    poly,
    rect,
    circle,
    box,
    concrete,
    concretePoly,
    gravel,
    earth,
    hatchRect,
    batt,
    lumber,
    glassTone,
    breakLine,
    note,
    gridBubble,
    windowTag,
    doorTag,
    roomTag,
    detailCallout,
    sectionMark,
    datum,
    tick,
    hdim,
    vdim,
    title,
    scaleBar,
    northArrow,
    arcPts,
    pen,
    done: (id: string, name: string, viewBox = "0 0 720 448"): Sheet => ({ id, title: name, viewBox, lines, labels }),
  };
}

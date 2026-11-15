/**
 * Hillside House, Mill Valley: a complete small drawing set generated from one
 * model of the house, so plans, elevations, section, details, site plan and
 * perspective all agree.
 *
 *   A-001 Site plan            A-201 Exterior elevations   A-501 Details
 *   A-101 Level 1 plan         A-301 Building section      A-901 Perspective
 *   A-102 Level 2 plan
 *
 * Model (feet): X runs north → south (grid A = 0 … D = 40), Y runs west → east
 * (grid 1 = 0 … 3 = 28), Z is height above LEVEL 1. North is uphill.
 *
 * Writes components/brand/drawing-set.ts. Usage: node scripts/draw-set.ts
 */
import fs from "node:fs";
import path from "node:path";
import { setPrecision, type Pt } from "./pen.ts";

setPrecision(1);
import { createSheet, ftIn, type Sheet } from "./sheet-kit.ts";

// ── The house ──────────────────────────────────────────────────────────────
const H = {
  A: 0, B: 16.25, C: 32.5, D: 40,
  G1: 0, G2: 14, G3: 28,
  L1: 0, L2: 11,
  ROOF_C: 25, // top of roof at grid C
  SLOPE: 0.75 / 12,
  ROOF_T: 1.375,
  OV_N: 3, OV_S: 6, OV_EW: 1.5,
  EXT: 0.75, // exterior stud wall
  CONC: 1, // concrete wall
  PART: 0.375, // partition
  SLAB2: 1, // 12" structural slab
  SLAB1: 0.5, // 6" slab on grade
  FTG: 1.5,
  STAIR_Y0: 1, STAIR_Y1: 4.5,
  STAIR_X0: 17.25,
  RISERS: 18,
  TREAD: 10 / 12,
  ELEV_L1: 401.0, // site datum for LEVEL 1, feet above sea level
};
const STAIR_X1 = H.STAIR_X0 + (H.RISERS - 1) * H.TREAD; // 31'-5"
const roofTopZ = (X: number) => H.ROOF_C - (H.C - X) * H.SLOPE;
const roofBotZ = (X: number) => roofTopZ(X) - H.ROOF_T;
/** Natural (existing) grade, feet above LEVEL 1. */
const gradeZ = (X: number) => {
  const base = X < 0 ? 10.75 - 0.17 * X : X < H.D ? 10.75 - 0.29 * X : -0.5 - 0.3 * (X - H.D);
  return base - (Math.sin((196 + 8 * X) / 37) * 1.4) / 8;
};
/** Finished grade along the side walls: backfilled level with LEVEL 2 to grid B, then down the concrete wall. */
const finishGradeZ = (X: number) => {
  if (X <= -6) return gradeZ(X);
  if (X <= -1) return gradeZ(-6) + ((X + 6) / 5) * (10.6 - gradeZ(-6));
  if (X <= H.B) return 10.6;
  if (X <= H.D) return 10.6 - ((X - H.B) / (H.D - H.B)) * 11.1;
  return gradeZ(X);
};

const sheets: Sheet[] = [];

// ── A-301 Building section (cut through the stair at Y = 2'-9", looking east) ─
function section() {
  const k = createSheet(301);
  const FT = 8;
  const ox = 196, oy = 300; // grid A, LEVEL 1
  const x = (X: number) => ox + X * FT;
  const y = (Z: number) => oy - Z * FT;
  const gA = x(H.A), gB = x(H.B), gC = x(H.C), gD = x(H.D);
  const L1 = y(H.L1), L2 = y(H.L2);
  const t2 = H.SLAB2 * FT, t1 = H.SLAB1 * FT, ftg = H.FTG * FT;
  const roofTop = (px: number) => y(roofTopZ((px - ox) / FT));
  const roofBot = (px: number) => y(roofBotZ((px - ox) / FT));
  const grade = (px: number) => y(gradeZ((px - ox) / FT));
  const gradePts = (x0: number, x1: number): Pt[] => {
    const pts: Pt[] = [];
    for (let px = x0; px <= x1; px += 6) pts.push([px, grade(px)]);
    pts.push([x1, grade(x1)]);
    return pts;
  };
  const ovL = x(-H.OV_N), ovR = x(H.C + H.OV_S);
  const sTop = x(H.STAIR_X0), sBot = x(STAIR_X1);
  const rise = (L1 - L2) / H.RISERS, tread = H.TREAD * FT;

  // ground
  k.L(k.pen(gradePts(0, gA), { wobble: 0.3, step: 3, freq: 0.08 }), "cut");
  k.L(k.pen(gradePts(gD, 720), { wobble: 0.3, step: 3, freq: 0.08 }), "cut");
  k.L(k.pen(gradePts(gA, gD), { wobble: 0.15, step: 3 }), "dash");
  k.earth(0, gA - 12, grade);
  k.earth(gD + 10, 720, grade);

  // gravel and subgrade under slabs on grade
  k.gravel(gA + 17, gB - 8, L2 + t2, L2 + t2 + 3.4);
  k.gravel(gB + 13, gD - 15, L1 + t1, L1 + t1 + 3.4);
  k.earth(gA + 18, gB - 30, () => L2 + t2 + 3.4);
  k.earth(gB + 14, gD - 16, () => L1 + t1 + 3.4);

  // concrete
  k.concrete(gA - 10, L2 + t2, gA + 16, L2 + t2 + ftg);
  k.concrete(gA, L2, sTop, L2 + t2);
  k.concrete(sBot, L2, gD + 4, L2 + t2);
  k.concrete(gB - H.CONC * FT, L2 + t2, gB, L1 + t1);
  k.concrete(gB - 28, L1 + t1, gB + 12, L1 + t1 + ftg);
  k.concrete(gB, L1, gD + 4, L1 + t1);
  k.concrete(gD - 14, L1 + t1, gD + 8, L1 + t1 + ftg);

  // waterproofing, drain mat and perforated drain behind the retaining wall
  k.rule([gB - 9.3, L2 + t2 + 2], [gB - 9.3, L1 + t1], "dash", 0);
  k.gravel(gB - 20, gB - 10, L2 + t2 + 22, L1 + t1);
  k.L(k.circle(gB - 33, L1 + t1 + 7, 2.8), "cut");
  k.L(`${k.circle(gB - 34, L1 + t1 + 6.2, 0.4)}${k.circle(gB - 32, L1 + t1 + 7.8, 0.4)}`, "poche");
  for (let py = L2 + t2 + 18; py < L1 - 6; py += 6.5) k.L(k.pen([[gB - 22, py], [gB - 29, py + 7]], { wobble: 0.05 }), "hatch");

  // stud wall at A with clerestory
  const ext = H.EXT * FT;
  const clerTop = roofBot(gA) + 3, clerBot = clerTop + 20;
  k.rule([gA, L2], [gA, clerBot], "cut", 1.5);
  k.rule([gA + ext, L2], [gA + ext, clerBot], "cut", 1.5);
  k.rule([gA - 1, clerBot], [gA + ext + 1, clerBot], "cut", 0);
  k.batt((s) => [gA + 0.9, L2 - s * (L2 - clerBot)], (s) => [gA + ext - 0.9, L2 - s * (L2 - clerBot)], 34);
  k.rule([gA, roofBot(gA)], [gA, clerTop], "cut", 0);
  k.rule([gA + ext, roofBot(gA + ext)], [gA + ext, clerTop], "cut", 0);
  k.rule([gA - 1, clerTop], [gA + ext + 1, clerTop], "cut", 0);
  k.rule([gA + 2.2, clerTop], [gA + 2.2, clerBot], "glass", 0);
  k.rule([gA + 3.8, clerTop], [gA + 3.8, clerBot], "glass", 0);

  // sliding doors at C
  const headC = roofBot(gC) + 6;
  k.rule([gC - 2, roofBot(gC)], [gC - 2, headC], "cut", 0);
  k.rule([gC + 4, roofBot(gC)], [gC + 4, headC], "cut", 0);
  k.rule([gC - 3, headC], [gC + 5, headC], "cut", 0);
  k.rule([gC, headC], [gC, L2], "glass", 0);
  k.rule([gC + 2, headC], [gC + 2, L2], "glass", 0);
  k.rule([gC - 3, L2 - 1], [gC + 5, L2 - 1], "cut", 0);

  // roof assembly
  k.rule([ovL, roofTop(ovL)], [ovR, roofTop(ovR)], "cut", 1.5);
  k.rule([ovL, roofBot(ovL)], [ovR, roofBot(ovR)], "cut", 1.5);
  k.rule([ovL, roofTop(ovL)], [ovL, roofBot(ovL)], "cut", 0);
  k.rule([ovR, roofTop(ovR)], [ovR, roofBot(ovR)], "cut", 0);
  k.rule([ovL - 0.5, roofTop(ovL) - 1.8], [ovR + 0.5, roofTop(ovR) - 1.8], "beyond", 0);
  const bx = (s: number) => gA + ext + s * (gC - gA - ext - 2);
  k.batt((s) => [bx(s), roofTop(bx(s)) + 2.4], (s) => [bx(s), roofBot(bx(s)) - 1.4], 120);

  // glazing at D, terrace guard
  k.rule([gD, L2 + t2], [gD, L1], "glass", 0);
  k.rule([gD + 2, L2 + t2], [gD + 2, L1], "glass", 0);
  k.rule([gD - 1, L1 - 1], [gD + 3, L1 - 1], "cut", 0);
  k.rule([gD + 1, L2 - 28], [gD + 1, L2], "glass", 0);
  k.rule([gD + 3, L2 - 28], [gD + 3, L2], "glass", 0);
  k.rule([gD - 0.5, L2 - 28], [gD + 4.5, L2 - 28], "cut", 0);

  // stair: 18 R @ 7 5/16", 17 T @ 10"
  const stair: Pt[] = [[sTop, L2]];
  for (let i = 0; i < H.RISERS; i++) {
    const px = sTop + i * tread, py = L2 + (i + 1) * rise;
    stair.push([px, py]);
    if (i < H.RISERS - 1) stair.push([px + tread, py]);
  }
  k.L(k.pen(stair, { wobble: 0.03, step: 2 }), "cut");
  const m = rise / tread;
  k.rule([sTop, L2 + t2 + 2], [sTop + (L1 - (L2 + t2 + 2)) / m, L1], "cut", 0);
  k.rule([sTop + 1, L2 - 22.7], [sBot - 1, L1 - 22.7 - rise], "light", 0);
  k.rule([sBot + 1, L2 - 28], [sBot + 1, L2], "glass", 0);
  k.rule([sBot + 3, L2 - 28], [sBot + 3, L2], "glass", 0);
  k.rule([sBot - 0.5, L2 - 28], [sBot + 4.5, L2 - 28], "cut", 0);

  // beyond: island, pendants, bed, interior partitions
  const counter = (x0: number, x1: number, h: number, base: number) => {
    k.rule([x0, base], [x0, base - h], "light", 0);
    k.rule([x1, base], [x1, base - h], "light", 0);
    k.rule([x0 - 2, base - h], [x1 + 2, base - h], "light", 0);
  };
  counter(x(3.25), x(11), 24, L2);
  for (const X of [5.25, 9]) {
    k.rule([x(X), roofBot(x(X))], [x(X), L2 - 52], "light", 0);
    k.L(k.pen(k.arcPts(x(X), L2 - 52, 4, 3, 180, 360, 8), { wobble: 0 }), "light");
  }
  counter(x(33.25), x(39), 14, L1);
  k.rule([x(33.25), L1 - 14], [x(33.25), L1 - 26], "light", 0);
  k.rule([x(26), L1], [x(26), L2 + t2], "beyond", 0); // partition beyond, with door
  k.rule([x(26) + 0.5, L1 - 54], [x(26) + 0.5, L1], "light", 0);

  // grid and levels
  for (const [g, X] of [["A", H.A], ["B", H.B], ["C", H.C], ["D", H.D]] as const) {
    k.gridBubble(x(X), 16, g);
    k.L(`M${x(X)} 23V408`, "grid");
  }
  const ROOF = y(H.ROOF_C);
  k.datum(ROOF, gD + 30, 668, "T.O. ROOF", "+" + ftIn(H.ROOF_C));
  k.datum(L2, gD + 30, 668, "LEVEL 2", "+" + ftIn(H.L2));
  k.datum(L1, gD + 30, 668, "LEVEL 1", ftIn(0));
  k.vdim(560, [L1, L2, ROOF], FT);
  k.vdim(574, [L1, ROOF], FT);
  k.hdim(388, [gA, gB, gC, gD], FT);
  k.hdim(400, [gA, gD], FT);

  // tags and notes
  k.roomTag(332, 136, "LIVING / KITCHEN", "201");
  k.roomTag(486, 186, "TERRACE", "202");
  k.roomTag(484, 244, "BEDROOM", "101");
  k.windowTag(484, 150, "W1", [gC + 2, 158]);
  k.windowTag(536, 262, "W2", [gD + 2, 262]);
  k.windowTag(222, 136, "W3", [gA + 3, (clerTop + clerBot) / 2]);
  const sx = 410;
  k.rule([sx + 34, roofTop(sx + 34) - 6], [sx, roofTop(sx) - 6], "light", 0);
  k.poly([[sx, roofTop(sx) - 6], [sx + 4.5, roofTop(sx) - 7.9], [sx + 4.2, roofTop(sx) - 4.5]], "poche");
  k.T(sx + 17, roofTop(sx + 17) - 9, "SLOPE ¾″:12″", "middle", 5.4);

  k.note(["STANDING SEAM MTL. ROOF, CLASS A ASSY.", "R-38 BATT INSUL. BETWEEN RAFTERS"], 214, 70, [300, roofTop(300) + 2]);
  k.note(["CEDAR RAINSCREEN ON", "2x6 STUD WALL, R-21 BATT"], 178, 166, [gA + 1, 176], "end");
  k.note(["FIN. GRADE"], 22, 172, [64, grade(64)]);
  k.note(["(E) GRADE"], 214, 262, [282, grade(282)]);
  k.note(["BOARD-FORMED CONC.", "RETAINING WALL"], 230, 290, [gB - 8, 282]);
  k.note(["WATERPROOFING & DRAIN MAT,", "4″ PERF. DRAIN IN GRAVEL"], 166, 330, [gB - 33, L1 + t1 + 7]);
  k.note(["4″ GRAVEL & 15 MIL", "VAPOR RETARDER"], 452, 346, [430, L1 + t1 + 2]);
  k.note(["12″ CONC. SLAB"], 214, 246, [240, L2 + t2 / 2]);
  k.note(["18 R @ 7 5⁄16″", "17 T @ 10″, HR @ 34″"], 338, 274, null);
  k.detailCallout(ovL + 9, roofTop(ovL) + 6, 13, 146, 118, "2", "A-501");
  k.detailCallout(gB - 14, L1 + t1 + 6, 22, 372, 356, "3", "A-501");

  k.title(4, 428, "1", "A-301", "BUILDING SECTION", "SCALE: 1/8″ = 1′-0″", 270, "LOOKING EAST");
  k.scaleBar(330, 425, FT, [0, 4, 8, 16]);
  sheets.push(k.done("A-301", "Building section"));
}

// ── Plans ──────────────────────────────────────────────────────────────────
type PlanOpts = { level: 1 | 2 };
function plan({ level }: PlanOpts) {
  const k = createSheet(level === 1 ? 101 : 102);
  const FT = 8;
  const ox = 236, oy = 62; // grid 1 (west) at ox; grid A (north) at oy
  const x = (Y: number) => ox + Y * FT;
  const y = (X: number) => oy + X * FT;
  const [g1, g2, g3] = [x(H.G1), x(H.G2), x(H.G3)];
  const [gA, gB, gC, gD] = [y(H.A), y(H.B), y(H.C), y(H.D)];
  const ext = H.EXT * FT, conc = H.CONC * FT, part = H.PART * FT;

  /** Stud wall in plan: two lines with a light tone; gaps leave openings. */
  const studWall = (x0: number, y0: number, x1: number, y1: number) => {
    k.rect(x0, y0, x1, y1, "tone");
    k.box(x0, y0, x1, y1, "cut");
  };
  /** Window in plan: jamb lines, three glass lines and sill. */
  const windowV = (y0: number, y1: number, xA: number, xB: number) => {
    k.rule([xA, y0], [xB, y0], "cut", 0);
    k.rule([xA, y1], [xB, y1], "cut", 0);
    const mid = (xA + xB) / 2;
    for (const o of [-1, 0, 1]) k.rule([mid + o, y0], [mid + o, y1], "glass", 0);
  };
  /** Swing door: leaf drawn open 90° with its arc. hinge, closed-end, and swing side. */
  const door = (hinge: Pt, close: Pt, side: 1 | -1) => {
    const dx = close[0] - hinge[0], dy = close[1] - hinge[1];
    const w = Math.hypot(dx, dy);
    const nx = (-dy / w) * side, ny = (dx / w) * side;
    const open: Pt = [hinge[0] + nx * w, hinge[1] + ny * w];
    k.rule(hinge, open, "beyond", 0);
    const a0 = (Math.atan2(dy, dx) * 180) / Math.PI, a1 = (Math.atan2(ny, nx) * 180) / Math.PI;
    let sweep = a1 - a0;
    if (sweep > 180) sweep -= 360;
    if (sweep < -180) sweep += 360;
    k.L(k.pen(k.arcPts(hinge[0], hinge[1], w, w, a0, a0 + sweep, 12), { wobble: 0 }), "light");
  };

  // grid
  for (const [g, X] of [["A", H.A], ["B", H.B], ["C", H.C], ["D", H.D]] as const) {
    k.gridBubble(150, y(X), g);
    k.L(`M157 ${y(X)}H${x(H.G3) + 46}`, "grid");
  }
  for (const [g, Y] of [["1", H.G1], ["2", H.G2], ["3", H.G3]] as const) {
    k.gridBubble(x(Y), 18, g);
    k.L(`M${x(Y)} 25V${y(H.D) + 40}`, "grid");
  }

  if (level === 2) {
    // roof overhang above
    k.box(x(-H.OV_EW), y(-H.OV_N), x(H.G3 + H.OV_EW), y(H.C + H.OV_S), "dash", 0);
    // exterior stud walls; entry door gap in the north wall (Y 19-22)
    studWall(g1, gA, g3, gA + ext); // north, split for entry below
    k.rect(x(19) + 0.5, gA - 0.5, x(22) - 0.5, gA + ext + 0.5, "mask");
    k.rule([x(19), gA], [x(19), gA + ext], "cut", 0);
    k.rule([x(22), gA], [x(22), gA + ext], "cut", 0);
    door([x(22), gA + ext], [x(19), gA + ext], -1);
    studWall(g1, gA, g1 + ext, gC);
    studWall(g3 - ext, gA, g3, gC);
    // west window over the stair (X 21-29)
    k.rect(g1 - 0.5, y(21), g1 + ext + 0.5, y(29), "mask");
    windowV(y(21), y(29), g1, g1 + ext);
    // sliding doors at C, full width, four panels
    k.rule([g1, gC], [g3, gC], "cut", 0);
    k.rule([g1, gC + 2.5], [g3, gC + 2.5], "glass", 0);
    const pw = (g3 - g1 - 2 * ext) / 4;
    for (let i = 0; i < 4; i++) {
      const a = g1 + ext + i * pw, off = i % 2 ? 1.2 : -1.2;
      k.rule([a, gC + 1.25 + off], [a + pw + 2, gC + 1.25 + off], "glass", 0);
    }
    // powder room
    studWall(x(6), y(0) + ext, x(6) + part, y(5));
    studWall(g1 + ext, y(5), x(6) + part, y(5) + part);
    k.rect(x(6) - 0.5, y(1.5), x(6) + part + 0.5, y(4), "mask");
    door([x(6) + part, y(4)], [x(6) + part, y(1.5)], 1);
    // stair opening with guard
    const s0 = y(H.STAIR_X0), s1 = y(STAIR_X1), sy0 = x(H.STAIR_Y0), sy1 = x(H.STAIR_Y1);
    for (let i = 0; i < H.RISERS - 1; i++) k.rule([sy0, s0 + i * H.TREAD * FT], [sy1, s0 + i * H.TREAD * FT], "light", 0);
    k.rule([sy1, s0], [sy1, s1], "beyond", 0);
    k.rule([sy1 + 1.5, s0], [sy1 + 1.5, s1], "beyond", 0);
    k.rule([sy0, s1], [sy1 + 1.5, s1], "beyond", 0);
    k.rule([sy0, s1 + 1.5], [sy1 + 1.5, s1 + 1.5], "beyond", 0);
    k.rule([(sy0 + sy1) / 2, s0 + 4], [(sy0 + sy1) / 2, s1 - 8], "light", 0);
    k.poly([[(sy0 + sy1) / 2, s1 - 4], [(sy0 + sy1) / 2 - 2.5, s1 - 10], [(sy0 + sy1) / 2 + 2.5, s1 - 10]], "poche");
    k.T((sy0 + sy1) / 2, s0 - 3, "DN", "middle", 5.2, 600);
    k.note(["18 R"], sy1 + 5, (s0 + s1) / 2, null, "start", 5.2);
    // kitchen
    k.box(x(6), gA + ext, x(16), y(3), "beyond", 0); // counter along the north wall
    k.box(x(10.2), y(1.2), x(11.8), y(2.5), "light", 0); // sink
    for (const [cy, cx] of [[1.5, 13.6], [1.5, 14.8], [2.4, 13.6], [2.4, 14.8]] as const) k.L(k.circle(x(cx), y(cy), 1.3), "light");
    k.box(x(9), y(3.25), x(13), y(11), "beyond", 0); // island
    for (const X of [5.25, 9]) k.L(k.circle(x(11), y(X), 1.6), "light"); // pendants above
    // dining and living
    k.box(x(12), y(15), x(16), y(21), "light", 0);
    for (const X of [16, 18, 20]) {
      k.box(x(10.6), y(X) - 3, x(11.6), y(X) + 3, "light", 0);
      k.box(x(16.4), y(X) - 3, x(17.4), y(X) + 3, "light", 0);
    }
    k.box(x(23), y(19), x(26.5), y(29), "light", 0);
    k.box(x(18.5), y(22), x(21.5), y(26), "light", 0);
    // terrace and guard
    k.rule([x(-0.25), gC], [x(-0.25), gD], "glass", 0);
    k.rule([x(28.25), gC], [x(28.25), gD], "glass", 0);
    k.rule([g1, gD], [g3, gD], "glass", 0);
    k.rule([g1, gD - 1.5], [g3, gD - 1.5], "glass", 0);
    // clerestory above
    k.rule([g1 + ext, gA + ext + 2], [g3 - ext, gA + ext + 2], "dash", 0);
    // notes and tags
    k.roomTag(x(20), y(12), "LIVING / KITCHEN", "201");
    k.roomTag(x(14), y(36), "TERRACE", "202");
    k.roomTag(x(20.5), y(4.5), "ENTRY", "203");
    k.roomTag(x(3.1), y(2.2), "PWDR.", "204", 5.4);
    k.doorTag(x(20.5), gA - 9, "1");
    k.windowTag(x(H.G3) + 22, y(C_MID), "W1", [x(H.G3) - 2, gC + 1]);
    k.windowTag(x(-3), y(25), "W4", [g1, y(25)]);
    k.note(["CLERESTORY ABOVE (W3)"], x(7.5), gA - 5, null, "start", 5);
    k.note(["ROOF OVERHANG ABOVE"], x(28.5) + 6, y(-2.2), null, "start", 5);
    k.note(["1/2″ TEMP. GLASS GUARD,", "42″ A.F.F."], x(28) + 10, y(38.5), [x(28.25), y(37.5)]);
    k.note(["GUARD @ 42″"], x(7), y(30.4), [x(4.5) + 1.5, y(29)]);
    sectionMarks(k, x(2.75), y(-1.7), y(41.6));
  } else {
    // concrete walls: retaining wall at B, west and east walls of the lower level
    k.concrete(g1, gB - conc, g3, gB);
    k.concrete(g1, gB, g1 + conc, gD);
    k.concrete(g3 - conc, gB, g3, gD);
    // glazing at D with mullions
    k.rule([g1 + conc, gD], [g3 - conc, gD], "cut", 0);
    k.rule([g1 + conc, gD - 2.5], [g3 - conc, gD - 2.5], "cut", 0);
    for (const o of [-0.8, 0.8]) k.rule([g1 + conc, gD - 1.25 + o], [g3 - conc, gD - 1.25 + o], "glass", 0);
    for (const Y of [7.5, 14, 20.5]) k.rule([x(Y), gD - 2.5], [x(Y), gD], "cut", 0);
    // partitions
    studWall(x(4.5), gB, x(4.5) + part, y(STAIR_X1)); // stair wall
    studWall(x(4.5), y(26), x(27), y(26) + part); // mech / bedroom
    k.rect(x(6), y(26) - 0.5, x(9), y(26) + part + 0.5, "mask");
    door([x(9), y(26) + part], [x(6), y(26) + part], 1);
    studWall(x(18), y(26) + part, x(18) + part, gD - 2.5); // bedroom / bath + closet
    k.rect(x(18) - 0.5, y(28), x(18) + part + 0.5, y(30.5), "mask");
    door([x(18) + part, y(30.5)], [x(18) + part, y(28)], 1);
    studWall(x(18) + part, y(31), g3 - conc, y(31) + part); // closet / bath
    k.rect(x(22), y(31) - 0.5, x(24.5), y(31) + part + 0.5, "mask");
    door([x(24.5), y(31)], [x(22), y(31)], -1);
    // stair up with break line
    const s0 = y(H.STAIR_X0), s1 = y(STAIR_X1), sy0 = x(H.STAIR_Y0), sy1 = x(H.STAIR_Y1);
    for (let i = 0; i < H.RISERS - 1; i++) {
      const py = s0 + i * H.TREAD * FT;
      if (py > y(23.5)) k.rule([sy0, py], [sy1, py], "beyond", 0);
      else k.rule([sy0, py], [sy1, py], "dash", 0);
    }
    k.breakLine([sy0 - 2, y(23.2) + 6], [sy1 + 2, y(23.2) - 6]);
    k.rule([(sy0 + sy1) / 2, s1 - 4], [(sy0 + sy1) / 2, y(24)], "light", 0);
    k.poly([[(sy0 + sy1) / 2, y(24) - 4], [(sy0 + sy1) / 2 - 2.5, y(24) + 2], [(sy0 + sy1) / 2 + 2.5, y(24) + 2]], "poche");
    k.T((sy0 + sy1) / 2, s1 + 8, "UP", "middle", 5.2, 600);
    k.note(["18 R"], sy1 + 5, y(28.5), null, "start", 5.2);
    // furniture and fixtures
    k.box(x(8.5), y(33.25), x(13.5), y(39), "light", 0); // bed
    k.rule([x(8.5), y(34.2)], [x(13.5), y(34.2)], "light", 0);
    k.box(x(7), y(33.25), x(8.2), y(34.6), "light", 0);
    k.box(x(13.8), y(33.25), x(15), y(34.6), "light", 0);
    k.box(x(20), y(37.4), x(26.9), y(39.6), "light", 0); // tub along the glass
    k.box(x(20.4), y(37.8), x(26.5), y(39.2), "light", 0);
    k.box(x(22), y(31.4), x(26), y(33), "light", 0); // vanity
    k.L(k.pen(k.arcPts(x(24), y(32.2), 0.7 * FT, 0.5 * FT, 0, 360, 16), { wobble: 0 }), "light");
    k.box(x(18.4), y(32.4), x(19.3), y(34), "light", 0); // toilet
    k.L(k.pen(k.arcPts(x(20.2), y(33.2), 0.9 * FT, 0.7 * FT, 0, 360, 16), { wobble: 0 }), "light");
    k.rule([x(22.7), y(26.6)], [x(22.7), y(30.8)], "dash", 0); // closet rod
    k.rule([x(23.4), y(26.6)], [x(23.4), y(30.8)], "light", 0); // shelf
    k.L(k.circle(x(7.5), y(20), 1.2 * FT), "beyond"); // water heater
    k.box(x(13), y(16.4), x(16), y(17.1), "beyond", 0); // panel
    // tags and notes
    k.roomTag(x(11), y(29.5), "BEDROOM", "101");
    k.roomTag(x(23), y(34.4), "BATH", "102", 6);
    k.roomTag(x(22), y(28.6), "CLOSET", "103", 5.4);
    k.roomTag(x(14), y(20), "MECH. / STOR.", "104", 6);
    k.windowTag(x(H.G3) + 22, y(36), "W2", [x(H.G3) - 2, gD - 1]);
    k.note(["12″ BOARD-FORMED", "CONC. RETAINING WALL"], x(H.G3) + 12, gB - 14, [g3 - 4, gB - 4]);
    k.note(["OBSCURE GLAZING @ BATH"], x(H.G3) + 12, gD + 18, [x(24), gD + 1]);
    k.note(["WATER HEATER"], x(4.5) + 6, y(17.6), [x(6.5), y(19)], "start", 5);
    k.note(["ELEC. PANEL"], x(17.5), y(19.6), [x(15.5), y(17.1)], "start", 5);
    // upper level above, dashed
    k.box(g1, gA, g3, gC, "dash", 0);
    k.note(["LEVEL 2 ABOVE"], x(2), gA + 10, null, "start", 5);
    sectionMarks(k, x(2.75), y(10), y(41.6));
  }

  // dimensions
  k.hdim(y(H.D) + 32, [g1, g2, g3], FT);
  k.hdim(y(H.D) + 44, [g1, g3], FT);
  k.vdim(x(H.G3) + 58, level === 2 ? [gA, gB, gC, gD] : [gB, gC, gD], FT);
  k.vdim(x(H.G3) + 72, level === 2 ? [gA, gD] : [gB, gD], FT);
  k.northArrow(650, 70);
  const name = level === 2 ? "LEVEL 2 PLAN" : "LEVEL 1 PLAN";
  k.title(14, 454, "1", level === 2 ? "A-102" : "A-101", name, "SCALE: 1/8″ = 1′-0″", 190);
  k.scaleBar(500, 451, FT, [0, 4, 8, 16]);
  sheets.push(k.done(level === 2 ? "A-102" : "A-101", level === 2 ? "Level 2 plan" : "Level 1 plan", "0 0 720 476"));
}
const C_MID = H.C;
/** Section cut line 1/A-301 at Y = 2'-9", viewing east; marks at both ends. */
function sectionMarks(k: ReturnType<typeof createSheet>, px: number, yTop: number, yBot: number) {
  k.L(`M${px} ${yTop + 9}V${yTop + 26}M${px} ${yBot - 26}V${yBot - 9}`, "cut");
  k.sectionMark(px, yTop, [1, 0], "1", "A-301");
  k.sectionMark(px, yBot, [1, 0], "1", "A-301");
}

// ── A-201 Exterior elevations: south and west ──────────────────────────────
function elevations() {
  const k = createSheet(201);
  const FT = 8;
  const y = (Z: number) => 318 - Z * FT;
  const xs = (Y: number) => 96 + (Y + H.OV_EW) * FT; // south: west on the left
  const xw = (X: number) => 400 + (X + H.OV_N) * FT; // west: north on the left

  // shared datums across both elevations, targets at the right
  for (const [Z, name, val] of [
    [H.ROOF_C, "T.O. ROOF", "+" + ftIn(H.ROOF_C)],
    [H.L2, "LEVEL 2", "+" + ftIn(H.L2)],
    [H.L1, "LEVEL 1", ftIn(0)],
  ] as const) k.datum(y(Z), 90, 756, name, val);

  // ── South elevation ──────────────────────────────────────────────────────
  const gS = y(-0.5);
  k.rule([xs(-4), gS], [xs(32), gS], "cut", 0);
  k.earth(xs(-4), xs(32), () => gS);
  for (const [g, Y] of [["1", H.G1], ["2", H.G2], ["3", H.G3]] as const) {
    k.gridBubble(xs(Y), 38, g);
    k.L(`M${xs(Y)} 45V${gS + 20}`, "grid");
  }
  // roof fascia and standing seam edge
  const fT = y(roofTopZ(H.C + H.OV_S)), fB = y(roofBotZ(H.C + H.OV_S));
  k.box(xs(-H.OV_EW), fT, xs(H.G3 + H.OV_EW), fB, "beyond");
  k.rule([xs(-H.OV_EW) - 0.5, fT - 1.6], [xs(H.G3 + H.OV_EW) + 0.5, fT - 1.6], "light", 0);
  // upper level, set back at C: corner walls with siding and four sliding panels
  const uB = y(H.L2), uT = y(roofBotZ(H.C));
  for (const [a, b] of [[0, H.EXT], [H.G3 - H.EXT, H.G3]]) {
    k.box(xs(a), uT, xs(b), uB, "beyond");
    k.L(`M${xs((a + b) / 2)} ${uT}V${uB}`, "light");
  }
  const head = uT + 6;
  k.box(xs(H.EXT), head, xs(H.G3 - H.EXT), uB, "beyond");
  const pw = (H.G3 - 2 * H.EXT) / 4;
  for (let i = 0; i < 4; i++) {
    const a = H.EXT + i * pw;
    if (i) k.rule([xs(a), head], [xs(a), uB], "beyond", 0);
    k.glassTone(xs(a), head, xs(a + pw), uB);
  }
  // L2 slab edge, glass guard
  k.concrete(xs(0), y(H.L2), xs(H.G3), y(H.L2 - H.SLAB2), 9, false);
  k.box(xs(0), y(H.L2), xs(H.G3), y(H.L2 - H.SLAB2), "beyond");
  const gT = y(H.L2 + 3.5);
  k.box(xs(0), gT, xs(H.G3), y(H.L2), "glass");
  k.rule([xs(0) - 1, gT], [xs(H.G3) + 1, gT], "beyond", 0);
  k.glassTone(xs(0), gT, xs(H.G3), y(H.L2));
  // lower level: concrete end walls with form lines, glazing between
  for (const [a, b] of [[0, H.CONC], [H.G3 - H.CONC, H.G3]]) {
    k.concrete(xs(a), y(H.L2 - H.SLAB2), xs(b), gS, 9, false);
    k.box(xs(a), y(H.L2 - H.SLAB2), xs(b), gS, "beyond");
    for (let Z = 0.25; Z < H.L2 - H.SLAB2; Z += 0.75) k.L(`M${xs(a)} ${y(Z)}H${xs(b)}`, "light");
  }
  const lT = y(H.L2 - H.SLAB2), lB = y(0);
  k.box(xs(H.CONC), lT, xs(H.G3 - H.CONC), lB, "beyond");
  let prev = H.CONC;
  for (const Y of [7.5, 14, 20.5, H.G3 - H.CONC]) {
    if (Y < H.G3 - H.CONC) {
      k.rule([xs(Y) - 0.8, lT], [xs(Y) - 0.8, lB], "beyond", 0);
      k.rule([xs(Y) + 0.8, lT], [xs(Y) + 0.8, lB], "beyond", 0);
    }
    k.glassTone(xs(prev), lT, xs(Y), lB);
    prev = Y;
  }
  for (let px = xs(20.5) + 4; px < xs(H.G3 - H.CONC) - 2; px += 4) k.L(`M${px} ${lT + 2}V${lB - 2}`, "hatch"); // obscure glazing
  k.rule([xs(H.CONC) - 1, lB], [xs(H.G3 - H.CONC) + 1, lB], "cut", 0);
  // tags and notes
  k.windowTag(xs(14), y(16.5), "W1");
  k.windowTag(xs(10.75), y(5), "W2");
  k.note(["STANDING SEAM", "MTL. FASCIA"], 80, fT - 6, [xs(-1), fT + 2], "end", 5);
  k.note(["ALUM.-CLAD WOOD", "SLIDING DOORS"], 80, y(19.4), [xs(1.6), y(18.6)], "end", 5);
  k.note(["1/2″ TEMP.", "GLASS GUARD"], 80, y(13.6), [xs(0.4), y(12.8)], "end", 5);
  k.note(["BOARD-FORMED", "CONC. WALL"], 80, y(6.2), [xs(0.5), y(5.4)], "end", 5);
  k.note(["OBSCURE GLASS @ BATH"], xs(17), gS + 54, [xs(24), y(1.2)], "start", 5);
  k.hdim(gS + 26, [xs(0), xs(14), xs(28)], FT);
  k.hdim(gS + 38, [xs(0), xs(28)], FT);
  k.title(70, 452, "1", "A-201", "SOUTH ELEVATION", "SCALE: 1/8″ = 1′-0″", 230);

  // ── West elevation ───────────────────────────────────────────────────────
  const fg = (X: number) => y(finishGradeZ(X));
  const fgPts = (a: number, b: number): Pt[] => {
    const pts: Pt[] = [];
    for (let X = a; X <= b; X += 0.75) pts.push([xw(X), fg(X)]);
    return pts;
  };
  k.L(k.pen(fgPts(-6, 46), { wobble: 0.2, step: 3 }), "cut");
  k.earth(xw(-6), xw(46), (px) => fg((px - 400) / FT - H.OV_N));
  const egPts: Pt[] = [];
  for (let X = 0; X <= H.D; X += 1) egPts.push([xw(X), y(gradeZ(X))]);
  k.L(k.pen(egPts, { wobble: 0.15, step: 3 }), "dash");
  for (const [g, X] of [["A", H.A], ["B", H.B], ["C", H.C], ["D", H.D]] as const) {
    k.gridBubble(xw(X), 38, g);
    k.L(`M${xw(X)} 45V${y(-3) + 22}`, "grid");
  }
  // roof rake
  const rk = (X: number): Pt => [xw(X), y(roofTopZ(X))];
  const rb = (X: number): Pt => [xw(X), y(roofBotZ(X))];
  k.poly([rk(-H.OV_N), rk(H.C + H.OV_S), rb(H.C + H.OV_S), rb(-H.OV_N)], "mask");
  k.rule(rk(-H.OV_N), rk(H.C + H.OV_S), "beyond", 1);
  k.rule(rb(-H.OV_N), rb(H.C + H.OV_S), "beyond", 1);
  k.rule(rk(-H.OV_N), rb(-H.OV_N), "beyond", 0);
  k.rule(rk(H.C + H.OV_S), rb(H.C + H.OV_S), "beyond", 0);
  k.rule([rk(-H.OV_N)[0], rk(-H.OV_N)[1] - 1.6], [rk(H.C + H.OV_S)[0], rk(H.C + H.OV_S)[1] - 1.6], "light", 0);
  // upper west wall: vertical cedar siding, window W4
  const wallTop = (X: number) => y(roofBotZ(X));
  k.rule([xw(0), y(H.L2)], [xw(0), wallTop(0)], "beyond", 0);
  k.rule([xw(H.C), y(H.L2)], [xw(H.C), wallTop(H.C)], "beyond", 0);
  let sd = "";
  for (let X = 0.5; X < H.C; X += 0.5) {
    if (X > 20.8 && X < 29.2) {
      sd += `M${xw(X)} ${y(H.L2)}V${y(12.8)}M${xw(X)} ${y(19.2)}V${wallTop(X)}`;
    } else sd += `M${xw(X)} ${y(H.L2)}V${wallTop(X)}`;
  }
  k.L(sd, "light");
  k.box(xw(21), y(19), xw(29), y(13), "beyond");
  k.rule([xw(25), y(19)], [xw(25), y(13)], "beyond", 0);
  k.glassTone(xw(21), y(19), xw(25), y(13));
  k.glassTone(xw(25), y(19), xw(29), y(13));
  k.rule([xw(20.7), y(13)], [xw(29.3), y(13)], "beyond", 0);
  // slab edge and the lower concrete wall above finish grade
  k.box(xw(0), y(H.L2), xw(H.D), y(H.L2 - H.SLAB2), "beyond");
  const wallPts: Pt[] = [[xw(H.B), y(H.L2 - H.SLAB2)], [xw(H.D), y(H.L2 - H.SLAB2)], [xw(H.D), fg(H.D)]];
  for (let X = H.D; X >= H.B; X -= 0.75) wallPts.push([xw(X), fg(X)]);
  k.concretePoly(wallPts, 10);
  let fl = "";
  for (let Z = 0; Z < H.L2 - H.SLAB2; Z += 0.75) {
    let X0 = H.B;
    while (X0 < H.D && finishGradeZ(X0) > Z) X0 += 0.1;
    if (X0 < H.D) fl += `M${fmt2(xw(X0))} ${y(Z)}H${xw(H.D)}`;
  }
  k.L(fl, "light");
  k.rule([xw(H.D), y(H.L2 - H.SLAB2)], [xw(H.D), fg(H.D)], "beyond", 0);
  // glass guard side panel on the terrace, glazing edges at C and D
  k.box(xw(H.C), y(H.L2 + 3.5), xw(H.D), y(H.L2), "glass");
  k.glassTone(xw(H.C), y(H.L2 + 3.5), xw(H.D), y(H.L2));
  k.rule([xw(H.C) - 1, y(H.L2 + 3.5)], [xw(H.D) + 1, y(H.L2 + 3.5)], "beyond", 0);
  // tags and notes
  k.windowTag(xw(25), y(21.5), "W4");
  k.note(["STANDING SEAM MTL. ROOF,", "SLOPE ¾″:12″"], xw(6), 66, [xw(10), y(roofTopZ(10)) + 2]);
  k.note(["CEDAR RAINSCREEN, VERT. 1x6 T&G"], xw(12), 92, [xw(14), y(17.5)]);
  k.note(["BOARD-FORMED CONC."], xw(36), y(-3.4), [xw(33), y(3.5)], "end");
  k.note(["FIN. GRADE"], xw(-3), y(14), [xw(-1.5), fg(-1.5)], "end", 5);
  k.note(["(E) GRADE"], xw(14), y(2.4), [xw(20), y(gradeZ(20))], "end");
  k.note(["1/2″ TEMP. GLASS GUARD"], xw(39.5), y(17.8), [xw(37), y(13.4)], "end");
  k.hdim(y(-3) + 26, [xw(H.A), xw(H.B), xw(H.C), xw(H.D)], FT);
  k.hdim(y(-3) + 38, [xw(H.A), xw(H.D)], FT);
  k.title(396, 452, "2", "A-201", "WEST ELEVATION", "SCALE: 1/8″ = 1′-0″", 310);
  sheets.push(k.done("A-201", "Exterior elevations", "0 0 812 476"));
}
const fmt2 = (n: number) => (Math.round(n * 10) / 10).toString();

// ── A-001 Site plan ────────────────────────────────────────────────────────
function sitePlan() {
  const k = createSheet(1);
  const U = 3.2; // 1" = 20'-0"
  const x = (Y: number) => 282 + Y * U;
  const y = (X: number) => 198 + X * U;
  const PL = { n: -40, s: 70, w: -40, e: 70 };

  // street
  k.rule([x(-60), y(-43)], [x(92), y(-43)], "cut", 0);
  k.L(`M${x(-60)} ${y(-49)}H${x(92)}`, "dash");
  k.T(x(15), y(-47.2), "RIDGE ROAD", "middle", 6, 600);
  // property lines with bearings and distances
  k.poly([[x(PL.w), y(PL.n)], [x(PL.e), y(PL.n)], [x(PL.e), y(PL.s)], [x(PL.w), y(PL.s)]], "mask");
  k.L(`M${x(PL.w)} ${y(PL.n)}H${x(PL.e)}V${y(PL.s)}H${x(PL.w)}Z`, "pl");
  k.T(x(15), y(PL.n) - 3, "N 89°42′10″ E   110.00′", "middle", 5);
  k.T(x(15), y(PL.s) + 8, "S 89°42′10″ W   110.00′", "middle", 5);
  k.T(x(PL.e) + 3, y(15), "S 00°17′50″ E   110.00′", "middle", 5, 500, 90);
  k.T(x(PL.w) - 3, y(15), "N 00°17′50″ W   110.00′", "middle", 5, 500, -90);
  // setbacks
  k.L(`M${x(PL.w)} ${y(-15)}H${x(PL.e)}M${x(PL.w)} ${y(50)}H${x(PL.e)}M${x(-30)} ${y(PL.n)}V${y(PL.s)}M${x(60)} ${y(PL.n)}V${y(PL.s)}`, "dash");
  k.T(x(46), y(-16.2), "25′ FRONT SETBACK", "start", 4.2);
  k.T(x(-1), y(49), "20′ REAR SETBACK", "start", 4.2);
  k.T(x(-31), y(30), "10′-0″ SIDE SETBACK", "middle", 4.4, 500, -90);
  k.T(x(61.4), y(30), "10′-0″ SIDE SETBACK", "middle", 4.4, 500, 90);

  // existing contours (2 ft), broken under the building
  const solve = (e: number) => {
    let lo = -60, hi = 90;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (H.ELEV_L1 + gradeZ(mid) > e) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  for (let e = 392; e <= 418; e += 2) {
    const X0 = solve(e);
    const major = e % 10 === 0;
    let d = "";
    let pen = false;
    for (let Y = -46; Y <= 76; Y += 2) {
      const X = X0 + 1.6 * Math.sin(Y / 13 + e * 0.7);
      const inside = X > -H.OV_N - 1 && X < H.D + 1 && Y > -H.OV_EW - 1 && Y < H.G3 + H.OV_EW + 1;
      if (inside) {
        pen = false;
        continue;
      }
      d += `${pen ? "L" : "M"}${fmt2(x(Y))} ${fmt2(y(X))}`;
      pen = true;
    }
    k.L(d, major ? "beyond" : "dash");
    if (e % 4 === 0) k.T(x(66), y(X0 + 1.6 * Math.sin(66 / 13 + e * 0.7)) - 1.6, String(e), "middle", 4.2);
  }
  // trees
  const tree = (X: number, Y: number, rad: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 28; i++) {
      const a = (Math.PI * 2 * i) / 28;
      const rr = rad * (1 + 0.08 * Math.sin(i * 2.7));
      pts.push([x(Y) + Math.cos(a) * rr * U, y(X) + Math.sin(a) * rr * U]);
    }
    k.L(k.pen(pts, { wobble: 0.6, step: 3 }), "light");
    k.L(`M${x(Y) - 2.5} ${y(X)}H${x(Y) + 2.5}M${x(Y)} ${y(X) - 2.5}V${y(X) + 2.5}`, "light");
  };
  tree(55, 48, 13);
  tree(22, 52, 9);
  tree(58, -20, 11);
  for (const [X, Y] of [[-26, -24], [-30, -18], [-21, -19], [-24, -12]] as const) tree(X, Y, 4);
  k.note(["(E) 30″ COAST LIVE OAK", "TO REMAIN, PROTECT"], x(77), y(60), [x(54), y(55)]);
  k.note(["(E) 18″ OAK TO REMAIN"], x(77), y(24), [x(58), y(22)]);
  k.note(["(E) REDWOOD GROVE"], x(-44), y(-30), [x(-27), y(-25)], "end");
  k.note(["(E) 24″ OAK"], x(-44), y(58), [x(-29), y(58)], "end");

  // driveway, parking and walk
  k.L(`M${x(34)} ${y(-43)}V${y(-12)}H${x(52)}V${y(-4)}H${x(30)}V${y(-12)}M${x(44)} ${y(-43)}V${y(-12)}`, "beyond");
  let pv = "";
  for (let X = -40; X < -12; X += 2.5) pv += `M${x(34)} ${y(X)}H${x(44)}`;
  k.L(pv, "light");
  k.L(`M${x(30)} ${y(-8)}H${x(19)}V${y(0)}M${x(22)} ${y(0)}V${y(-4)}H${x(30)}`, "beyond"); // walk to the entry
  k.note(["(N) PERMEABLE PAVER", "DRIVEWAY & PARKING"], x(28), y(-27), [x(34), y(-26)], "end");

  // house: roof plan with standing seams and slope
  k.poly([[x(-H.OV_EW), y(-H.OV_N)], [x(H.G3 + H.OV_EW), y(-H.OV_N)], [x(H.G3 + H.OV_EW), y(H.C + H.OV_S)], [x(-H.OV_EW), y(H.C + H.OV_S)]], "mask");
  k.box(x(-H.OV_EW), y(-H.OV_N), x(H.G3 + H.OV_EW), y(H.C + H.OV_S), "cut");
  let seams = "";
  for (let Y = 0.5; Y < H.G3 + H.OV_EW; Y += 1.5) seams += `M${fmt2(x(Y))} ${y(-H.OV_N)}V${y(H.C + H.OV_S)}`;
  k.L(seams, "light");
  k.rect(x(H.G1), y(H.C + H.OV_S), x(H.G3), y(H.D), "mask");
  k.box(x(H.G1), y(H.C + H.OV_S), x(H.G3), y(H.D), "beyond");
  k.rule([x(H.G1), y(H.D) - 1.2], [x(H.G3), y(H.D) - 1.2], "glass", 0);
  k.rect(x(5), y(6), x(23), y(25), "mask");
  k.T(x(14), y(10.5), "HILLSIDE HOUSE", "middle", 6, 600);
  k.T(x(14), y(14.4), "2 STORIES", "middle", 4.6);
  k.T(x(14), y(18.2), "F.F. LEVEL 2 = 412.00′", "middle", 4.6);
  k.T(x(14), y(21.6), "F.F. LEVEL 1 = 401.00′", "middle", 4.6);
  k.rule([x(14), y(30)], [x(14), y(25.6)], "light", 0);
  k.poly([[x(14), y(25)], [x(14) - 2, y(26.6)], [x(14) + 2, y(26.6)]], "poche");
  k.T(x(15.2), y(29.4), "SLOPE ¾″:12″", "start", 4.4);

  // dimensions from property lines to the building
  const dimV = (Y: number, X0: number, X1: number) => {
    k.rule([x(Y), y(X0)], [x(Y), y(X1)], "light", 2);
    k.tick(x(Y), y(X0));
    k.tick(x(Y), y(X1));
    k.T(x(Y) - 2.5, (y(X0) + y(X1)) / 2, ftIn(X1 - X0), "middle", 5, 500, -90);
  };
  const dimH = (X: number, Y0: number, Y1: number) => {
    k.rule([x(Y0), y(X)], [x(Y1), y(X)], "light", 2);
    k.tick(x(Y0), y(X));
    k.tick(x(Y1), y(X));
    k.T((x(Y0) + x(Y1)) / 2, y(X) - 2.5, ftIn(Y1 - Y0), "middle", 5);
  };
  dimV(8, PL.n, -H.OV_N);
  dimV(8, H.D, PL.s);
  dimH(30, PL.w, H.G1);
  dimH(30, H.G3, PL.e);

  // project data
  const dx = 560, dy = 72;
  k.box(dx, dy, dx + 146, dy + 104, "light");
  k.T(dx + 6, dy + 11, "PROJECT DATA", "start", 6, 600);
  k.L(`M${dx} ${dy + 15}H${dx + 146}`, "light");
  const rows = [
    ["LOT AREA", "12,100 SF"],
    ["BUILDING FOOTPRINT", "1,120 SF"],
    ["LOT COVERAGE", "9.3%"],
    ["FLOOR AREA, LEVEL 1", "665 SF"],
    ["FLOOR AREA, LEVEL 2", "910 SF"],
    ["TOTAL FLOOR AREA", "1,575 SF"],
    ["BUILDING HEIGHT", "25′-0″"],
    ["OCCUPANCY / TYPE", "R-3 / V-B"],
    ["FIRE SPRINKLERS", "NFPA 13D"],
  ];
  rows.forEach(([a, b], i) => {
    k.T(dx + 6, dy + 26 + i * 9, a, "start", 4.8);
    k.T(dx + 140, dy + 26 + i * 9, b, "end", 4.8);
  });
  k.T(dx, dy + 116, "PLACEHOLDER DATA FOR A CONCEPT SET.", "start", 4.2);

  k.northArrow(650, 230);
  k.T(650, 254, "TRUE NORTH", "middle", 4.6);
  k.title(14, 452, "1", "A-001", "SITE PLAN", "SCALE: 1″ = 20′-0″", 190);
  k.scaleBar(300, 449, U, [0, 10, 20, 40]);
  sheets.push(k.done("A-001", "Site plan", "0 0 720 476"));
}

// ── A-501 Details ──────────────────────────────────────────────────────────
function details() {
  const k = createSheet(501);

  // Detail 2: eave at grid A, 1" = 1'-0" (64 units/ft)
  {
    const u = 64 / 12; // per inch
    const X = (xi: number) => 304 - xi * u; // xi: inches outward from the sheathing face
    const Y = (zi: number) => 150 - zi * u; // zi: inches above top of plate
    const rafterTop = 11.25, sheathTop = rafterTop + 0.625;
    // studs and plates
    k.lumber(X(-0.5), Y(-1.5), X(-6), Y(0));
    k.lumber(X(-0.5), Y(-3), X(-6), Y(-1.5));
    k.rule([X(-0.5), Y(-3)], [X(-0.5), Y(-30)], "beyond", 0);
    k.rule([X(-6), Y(-3)], [X(-6), Y(-30)], "beyond", 0);
    k.batt((s) => [X(-1.2), Y(-4 - s * 26)], (s) => [X(-5.3), Y(-4 - s * 26)], 20);
    // sheathing, battens, cedar siding
    k.rect(X(0), Y(-30), X(-0.5), Y(-0.75), "tone");
    k.box(X(0), Y(-30), X(-0.5), Y(-0.75), "cut");
    for (let zi = -29; zi < -2; zi += 8) k.lumber(X(0.75), Y(zi), X(0), Y(zi + 1.5));
    k.rect(X(1.5), Y(-30), X(0.75), Y(-0.75), "tone");
    k.box(X(1.5), Y(-30), X(0.75), Y(-0.75), "cut");
    // interior gypsum
    k.box(X(-6), Y(-30), X(-6.625), Y(0), "cut");
    k.box(X(-6.625), Y(0), X(-12), Y(-0.625), "cut");
    // rafter in elevation with frieze blocking and batts
    k.box(X(-12), Y(0), X(34.5), Y(rafterTop), "beyond");
    k.lumber(X(0), Y(0), X(-1.5), Y(9.25));
    k.batt((s) => [X(-7 - s * 4.5), Y(0.8)], (s) => [X(-7 - s * 4.5), Y(rafterTop - 0.8)], 8);
    // sheathing, underlayment, standing seam with drip
    k.rect(X(-12), Y(rafterTop), X(36), Y(sheathTop), "tone");
    k.box(X(-12), Y(rafterTop), X(36), Y(sheathTop), "cut");
    k.rule([X(-12), Y(sheathTop + 0.15)], [X(36.5), Y(sheathTop + 0.15)], "light", 0);
    k.polyline([[X(-12), Y(sheathTop + 0.5)], [X(36.6), Y(sheathTop + 0.5)], [X(36.6), Y(sheathTop - 1.5)], [X(37), Y(sheathTop - 1.8)]], "cut");
    // fascia and soffit with continuous vent
    k.lumber(X(36), Y(0), X(34.5), Y(rafterTop));
    k.rect(X(34.5), Y(-0.75), X(1.5), Y(0), "tone");
    k.box(X(34.5), Y(-0.75), X(6), Y(0), "cut");
    k.box(X(3), Y(-0.75), X(1.5), Y(0), "cut");
    k.L(`M${X(6)} ${Y(-0.4)}H${X(3)}`, "dash");
    // break lines
    k.breakLine([X(-13), Y(rafterTop + 3)], [X(-13), Y(-2)]);
    k.breakLine([X(3), Y(-31)], [X(-8), Y(-31)]);
    // notes: exterior on the left, interior below the ceiling
    const nx = 98;
    k.note(["STANDING SEAM MTL. ROOF"], nx, 60, [X(30), Y(sheathTop + 0.5)], "end", 5);
    k.note(["SELF-ADHERED UNDERLAYMENT"], nx, 70, [X(26), Y(sheathTop + 0.15)], "end", 5);
    k.note(["5/8″ PLY SHEATHING"], nx, 80, [X(22), Y(sheathTop - 0.3)], "end", 5);
    k.note(["2x12 RAFTERS", "@ 16″ O.C."], nx, 104, [X(28), Y(7)], "end", 5);
    k.note(["2x12 CEDAR FASCIA", "W/ MTL. DRIP EDGE"], nx, 128, [X(35.3), Y(4)], "end", 5);
    k.note(["1x4 T&G CEDAR SOFFIT"], nx, 162, [X(22), Y(-0.4)], "end", 5);
    k.note(["CONT. SOFFIT VENT"], nx, 172, [X(4.5), Y(-0.4)], "end", 5);
    k.note(["1x6 CEDAR SIDING ON", "3/4″ RAINSCREEN BATTENS"], nx + 128, 214, [X(1.1), Y(-14)], "end", 5);
    k.note(["1/2″ PLY SHEATHING & WRB"], nx + 128, 242, [X(0.2), Y(-22)], "end", 5);
    k.note(["R-38 BATT INSUL."], 330, 74, [X(-9), Y(6)], "start", 5);
    k.note(["5/8″ GWB CEILING"], 352, 172, [X(-10), Y(-0.3)], "start", 5);
    k.note(["(2) 2x6 TOP PLATE"], 352, 186, [X(-5), Y(-2)], "start", 5);
    k.note(["2x6 STUDS @ 16″ O.C.,", "R-21 BATT INSUL."], 352, 218, [X(-3.3), Y(-16)], "start", 5);
    k.hdim(Y(-6), [X(36), X(0)], 64);
    k.title(24, 346, "2", "A-501", "EAVE DETAIL", "SCALE: 1″ = 1′-0″", 270);
  }

  // Detail 3: retaining wall at footing, 1/2" = 1'-0" (32 units/ft)
  {
    const u = 32 / 12;
    const X = (xi: number) => 556 + xi * u; // xi: inches from the earth face of the wall
    const Y = (zi: number) => 236 - zi * u; // zi: inches above top of footing
    // backfill and subgrade
    k.hatchRect(X(-44), Y(54), X(-13.6), Y(8), 6);
    k.hatchRect(X(-44), Y(0), X(-30), Y(-24), 6);
    k.hatchRect(X(-30), Y(-18), X(30), Y(-24), 6);
    k.hatchRect(X(30), Y(-4), X(66), Y(-14), 6);
    // footing and wall
    k.concrete(X(-30), Y(-18), X(30), Y(0), 6);
    k.concrete(X(0), Y(0), X(12), Y(54), 6);
    k.L(`M${X(4)} ${Y(0)}V${Y(-1.5)}H${X(8)}V${Y(0)}`, "dash"); // keyway
    // rebar: verticals with hooks, horizontals as dots, footing bars
    k.polyline([[X(2.5), Y(54)], [X(2.5), Y(-14.5)], [X(-26), Y(-14.5)]], "beyond");
    k.rule([X(9.5), Y(54)], [X(9.5), Y(-14.5)], "beyond", 0);
    k.rule([X(-27), Y(-15.2)], [X(27), Y(-15.2)], "beyond", 0);
    let bars = "";
    for (const zi of [6, 18, 30, 42]) bars += k.circle(X(3.6), Y(zi), 1.2) + k.circle(X(8.4), Y(zi), 1.2);
    for (let xi = -24; xi <= 24; xi += 12) bars += k.circle(X(xi), Y(-13.8), 1.2);
    k.L(bars, "poche");
    // interior: slab on gravel and vapor retarder
    k.concrete(X(12), Y(0), X(66), Y(6), 6);
    k.gravel(X(30), X(66), Y(0), Y(-4), 1);
    k.rule([X(30), Y(0.2)], [X(66), Y(0.2)], "dash", 0);
    k.L(`M${X(12.4)} ${Y(0)}V${Y(6)}`, "light");
    // earth side: membrane, drain mat, drain rock, perforated drain in fabric
    k.rule([X(-0.6), Y(0)], [X(-0.6), Y(54)], "cut", 0);
    k.L(`M${X(-1.6)} ${Y(1)}V${Y(54)}`, "dash");
    k.gravel(X(-13), X(-2), Y(8), Y(54), 1.1);
    k.gravel(X(-28), X(-2), Y(0), Y(8), 1.1);
    k.L(k.circle(X(-21), Y(3), 2.6 * u), "mask");
    k.L(k.circle(X(-21), Y(3), 2.6 * u), "cut");
    let holes = "";
    for (const a of [0.4, 1.4, 2.4, 3.4, 4.4, 5.4]) holes += k.circle(X(-21) + Math.cos(a) * 1.4 * u, Y(3) + Math.sin(a) * 1.4 * u, 0.5);
    k.L(holes, "poche");
    k.L(`M${X(-29)} ${Y(0)}V${Y(8.4)}H${X(-13.6)}V${Y(54)}`, "dash"); // filter fabric
    k.breakLine([X(-2), Y(56)], [X(14), Y(56)]);
    k.breakLine([X(67), Y(8)], [X(67), Y(-6)]);
    // notes
    k.note(["12″ BOARD-FORMED CONC. WALL"], 600, 88, [X(10), Y(46)], "start", 5);
    k.note(["#5 @ 12″ O.C. VERT. EA. FACE"], 600, 98, [X(9.5), Y(38)], "start", 5);
    k.note(["#4 @ 12″ O.C. HORIZ."], 600, 108, [X(8.4), Y(30)], "start", 5);
    k.note(["6″ CONC. SLAB, ISOLATION JT."], 600, 176, [X(40), Y(3)], "start", 5);
    k.note(["15 MIL VAPOR RETARDER", "OVER 4″ GRAVEL"], 600, 196, [X(54), Y(0.2)], "start", 5);
    k.note(["WATERPROOFING MEMBRANE"], 512, 70, [X(-0.6), Y(50)], "end", 5);
    k.note(["DRAINAGE MAT"], 512, 80, [X(-1.6), Y(44)], "end", 5);
    k.note(["3/4″ DRAIN ROCK", "IN FILTER FABRIC"], 512, 90, [X(-8), Y(40)], "end", 5);
    k.note(["4″ PERF. DRAIN TO", "DAYLIGHT, 1% MIN."], 456, 292, [X(-21), Y(-1)], "end", 5);
    k.note(["CONC. FTG. W/ #5 @ 12″", "O.C. BOT., 3″ CLR."], 646, 286, [X(24), Y(-12)], "start", 5);
    k.hdim(Y(-24) + 16, [X(-30), X(0), X(12), X(30)], 32);
    k.vdim(X(30) + 14, [Y(-18), Y(0)], 32);
    k.title(404, 346, "3", "A-501", "RETAINING WALL AT FOOTING", "SCALE: 1/2″ = 1′-0″", 300);
  }
  sheets.push(k.done("A-501", "Details", "0 0 720 372"));
}

// ── A-901 Perspective, hand-drawn two-point ────────────────────────────────
function perspective() {
  const k = createSheet(901);
  type V3 = [number, number, number];
  const cam: V3 = [86, -34, -5]; // downhill, south-west, eye just above grade
  const target: V3 = [16, 18, -5];
  const fx0 = target[0] - cam[0], fy0 = target[1] - cam[1];
  const fl = Math.hypot(fx0, fy0);
  const f: V3 = [fx0 / fl, fy0 / fl, 0];
  const rt: V3 = [f[1], -f[0], 0];
  const F = 560, CX = 360, CY = 378;
  const proj = (p: V3): Pt => {
    const d: V3 = [p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]];
    const z = d[0] * f[0] + d[1] * f[1];
    const xr = d[0] * rt[0] + d[1] * rt[1];
    return [CX + (F * xr) / z, CY - (F * d[2]) / z];
  };
  const depth = (p: V3) => Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const sketch = (a: V3, b: V3, kind: "cut" | "beyond" | "light" = "beyond", over = 4) =>
    k.L(k.pen([proj(a), proj(b)], { wobble: 0.35, overshoot: over, step: 4, freq: 0.12 }), kind);

  // horizon and vanishing-point construction lines
  const vpX = proj([cam[0] - 1e4, cam[1], cam[2]]); // lines parallel to X
  const vpY = proj([cam[0], cam[1] + 1e4, cam[2]]); // lines parallel to Y
  k.L(k.pen([[0, CY], [720, CY]], { wobble: 0.4, step: 6 }), "light");
  const toward = (p: Pt, vp: Pt, ext: number, back = 30): string => {
    const dx = vp[0] - p[0], dy = vp[1] - p[1], dl = Math.hypot(dx, dy);
    const a: Pt = [p[0] - (dx / dl) * back, p[1] - (dy / dl) * back];
    const b: Pt = [p[0] + (dx / dl) * ext, p[1] + (dy / dl) * ext];
    return k.pen([a, b], { wobble: 0.3, step: 6 });
  };

  type Face = { pts: V3[]; n: V3; draw?: (q: Pt[]) => void };
  const quadLines = (q: Pt[], count: number, along: 0 | 1, kind: "light" | "hatch" = "light", from = 0, to = 1) => {
    // lines across a projected quad, interpolating between opposite edges
    let d = "";
    for (let i = 1; i < count; i++) {
      const t = from + ((to - from) * i) / count;
      const a: Pt = along ? lerp(q[0], q[3], t) : lerp(q[0], q[1], t);
      const b: Pt = along ? lerp(q[1], q[2], t) : lerp(q[3], q[2], t);
      d += `M${fmt2(a[0])} ${fmt2(a[1])}L${fmt2(b[0])} ${fmt2(b[1])}`;
    }
    k.L(d, kind);
  };
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const faces: Face[] = [];
  const RT = (X: number) => roofTopZ(X), RB = (X: number) => roofBotZ(X);
  const xo0 = -H.OV_N, xo1 = H.C + H.OV_S, yo0 = -H.OV_EW, yo1 = H.G3 + H.OV_EW;
  // roof: soffit (underside), south fascia, west rake
  faces.push({
    pts: [[xo0, yo0, RB(xo0)], [xo1, yo0, RB(xo1)], [xo1, yo1, RB(xo1)], [xo0, yo1, RB(xo0)]],
    n: [0, 0, -1],
    draw: (q) => quadLines(q, 46, 1, "hatch"),
  });
  faces.push({ pts: [[xo1, yo0, RB(xo1)], [xo1, yo1, RB(xo1)], [xo1, yo1, RT(xo1)], [xo1, yo0, RT(xo1)]], n: [1, 0, 0] });
  faces.push({ pts: [[xo0, yo0, RB(xo0)], [xo1, yo0, RB(xo1)], [xo1, yo0, RT(xo1)], [xo0, yo0, RT(xo0)]], n: [0, -1, 0] });
  // upper volume: west wall with siding and W4, south glazing
  faces.push({
    pts: [[0, 0, H.L2], [H.C, 0, H.L2], [H.C, 0, RB(H.C)], [0, 0, RB(0)]],
    n: [0, -1, 0],
    draw: (q) => {
      quadLines(q, 44, 0, "light");
      const w = [lerp(lerp(q[0], q[1], 21 / 32.5), lerp(q[3], q[2], 21 / 32.5), 0.18), lerp(lerp(q[0], q[1], 29 / 32.5), lerp(q[3], q[2], 29 / 32.5), 0.18)];
      const w2 = [lerp(lerp(q[0], q[1], 29 / 32.5), lerp(q[3], q[2], 29 / 32.5), 0.68), lerp(lerp(q[0], q[1], 21 / 32.5), lerp(q[3], q[2], 21 / 32.5), 0.68)];
      const win = [w[0], w[1], w2[0], w2[1]];
      k.poly(win, "mask");
      k.L(k.pen([...win, win[0]], { wobble: 0.3, step: 3 }), "beyond");
      quadLines(win, 9, 0, "hatch");
    },
  });
  faces.push({
    pts: [[H.C, 0, H.L2], [H.C, H.G3, H.L2], [H.C, H.G3, RB(H.C)], [H.C, 0, RB(H.C)]],
    n: [1, 0, 0],
    draw: (q) => {
      quadLines(q, 4, 0, "light");
      quadLines(q, 14, 0, "hatch", 0.02, 0.98);
    },
  });
  // lower volume: west concrete wall (above finish grade), south glazing, slab edge
  const wallTri: V3[] = [[H.B, 0, H.L2 - H.SLAB2]];
  for (let X = H.B; X <= H.D; X += 1) wallTri.push([X, 0, Math.min(finishGradeZ(X), H.L2 - H.SLAB2)]);
  wallTri.push([H.D, 0, H.L2 - H.SLAB2]);
  faces.push({
    pts: wallTri,
    n: [0, -1, 0],
    draw: () => {
      // board-form lines at constant height, from where they meet grade to the corner
      let d = "";
      for (let Z = 0.75; Z < H.L2 - H.SLAB2; Z += 0.75) {
        let X0 = H.B;
        while (X0 < H.D && finishGradeZ(X0) > Z) X0 += 0.1;
        if (X0 >= H.D) continue;
        const a = proj([X0, 0, Z]), b = proj([H.D, 0, Z]);
        d += `M${fmt2(a[0])} ${fmt2(a[1])}L${fmt2(b[0])} ${fmt2(b[1])}`;
      }
      k.L(d, "light");
    },
  });
  faces.push({ pts: [[H.A, 0, H.L2 - H.SLAB2], [H.D, 0, H.L2 - H.SLAB2], [H.D, 0, H.L2], [H.A, 0, H.L2]], n: [0, -1, 0] });
  faces.push({
    pts: [[H.D, 0, finishGradeZ(H.D)], [H.D, H.G3, finishGradeZ(H.D)], [H.D, H.G3, H.L2], [H.D, 0, H.L2]],
    n: [1, 0, 0],
    draw: (q) => {
      quadLines(q, 4, 0, "light");
      quadLines(q, 30, 0, "hatch", 0.05, 0.95);
    },
  });
  // terrace guard (glass): drawn as outlines only
  const guards: V3[][] = [
    [[H.C, 0, H.L2], [H.D, 0, H.L2], [H.D, 0, H.L2 + 3.5], [H.C, 0, H.L2 + 3.5]],
    [[H.D, 0, H.L2], [H.D, H.G3, H.L2], [H.D, H.G3, H.L2 + 3.5], [H.D, 0, H.L2 + 3.5]],
  ];

  // painter's order: far faces first; back faces skipped
  const visible = faces.filter((fc) => {
    const c = fc.pts[0];
    return fc.n[0] * (cam[0] - c[0]) + fc.n[1] * (cam[1] - c[1]) + fc.n[2] * (cam[2] - c[2]) > 0;
  });
  const centroid = (pts: V3[]): V3 => [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length) as V3;
  visible.sort((a, b) => depth(centroid(b.pts)) - depth(centroid(a.pts)));
  for (const fc of visible) {
    const q = fc.pts.map(proj);
    k.poly(q, "mask");
    fc.draw?.(q);
    for (let i = 0; i < fc.pts.length; i++) {
      const a = fc.pts[i], b = fc.pts[(i + 1) % fc.pts.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.6 || fc.pts.length === 4) sketch(a, b, "beyond", 3);
    }
  }
  for (const g of guards) {
    for (let i = 0; i < 4; i++) sketch(g[i], g[(i + 1) % 4], "light", 2);
  }
  // finish grade along the west face, and ground lines toward the vanishing points
  const fgp: Pt[] = [];
  for (let X = -10; X <= 60; X += 2) fgp.push(proj([X, -0.5, finishGradeZ(X)]));
  k.L(k.pen(fgp, { wobble: 0.5, step: 4 }), "cut");
  // the hillside: natural-grade profiles on lines west of the house, and grass strokes
  for (const Y of [-8, -16]) {
    const g: Pt[] = [];
    for (let X = 0; X <= 56; X += 3) g.push(proj([X, Y, gradeZ(X) - 0.4]));
    k.L(k.pen(g, { wobble: 0.6, step: 5 }), "light");
  }
  for (const p of [proj([H.D, 0, finishGradeZ(H.D)]), proj([H.D, H.G3, finishGradeZ(H.D)]), proj([xo1, yo0, RT(xo1)]), proj([xo0, yo0, RT(xo0)]), proj([H.D, 0, H.L2])])
    k.L(toward(p, vpY, 160, 20), "light");
  for (const p of [proj([xo1, yo0, RT(xo1)]), proj([H.D, 0, finishGradeZ(H.D)]), proj([xo1, yo0, RB(xo1)]), proj([H.D, 0, H.L2])])
    k.L(toward(p, vpX, 180, 24), "light");
  for (const v of [proj([xo1, yo0, RT(xo1)]), proj([H.D, 0, finishGradeZ(H.D)])]) k.L(k.pen([[v[0], v[1] - 30], [v[0], v[1] + 40]], { wobble: 0.3, step: 6 }), "light");
  k.L(`M${fmt2(vpX[0])} ${CY - 4}V${CY + 4}M${fmt2(vpY[0])} ${CY - 4}V${CY + 4}`, "light");
  k.T(Math.max(8, Math.min(712, vpX[0])), CY - 6, "VP", "middle", 5);
  k.T(Math.max(8, Math.min(712, vpY[0])), CY - 6, "VP", "middle", 5);
  k.title(14, 452, "1", "A-901", "PERSPECTIVE FROM THE SOUTHWEST", "NOT TO SCALE · HAND SKETCH", 300);
  sheets.push(k.done("A-901", "Perspective", "0 0 720 476"));
}

sitePlan();
section();
plan({ level: 1 });
plan({ level: 2 });
elevations();
details();
perspective();

// ── Write ──────────────────────────────────────────────────────────────────
/*
 * Sheets are served as static files and fetched only when a drawing nears the
 * viewport, so their (large) path data never weighs down page HTML or JS:
 *   public/sheets/<id>.json   data for <SheetDrawing/> to draw and animate
 *   public/sheets/<id>.svg    static fallback (no-JS) and for sharing
 *   components/brand/sheet-index.ts   ids, titles and viewBoxes (tiny)
 */
const order = ["A-001", "A-101", "A-102", "A-201", "A-301", "A-501", "A-901"];
sheets.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public/sheets");
fs.mkdirSync(outDir, { recursive: true });
const W: Record<string, number> = { cut: 1.5, beyond: 0.85, light: 0.45, hatch: 0.4, grid: 0.4, dash: 0.6, pl: 0.9, glass: 0.4, insul: 0.35 };
const DASH: Record<string, string> = { dash: "4 3", grid: "12 3 2 3", pl: "16 3 2 3 2 3" };
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
for (const sh of sheets) {
  fs.writeFileSync(path.join(outDir, `${sh.id}.json`), JSON.stringify({ viewBox: sh.viewBox, lines: sh.lines, labels: sh.labels }));
  const body = sh.lines
    .map((l) => {
      if (l.kind === "poche" || l.kind === "stipple") return `<path d="${l.d}" fill="#121212"/>`;
      if (l.kind === "tone") return `<path d="${l.d}" fill="#121212" fill-opacity="0.12"/>`;
      if (l.kind === "mask") return `<path d="${l.d}" fill="#fbfaf7"/>`;
      return `<path d="${l.d}" fill="none" stroke="#121212" stroke-width="${W[l.kind]}"${DASH[l.kind] ? ` stroke-dasharray="${DASH[l.kind]}"` : ""}/>`;
    })
    .join("");
  const text = sh.labels
    .map(
      (t) =>
        `<text x="${t.x}" y="${t.y}" text-anchor="${t.anchor}" font-size="${t.size}" font-weight="${t.weight}"${t.rotate ? ` transform="rotate(${t.rotate} ${t.x} ${t.y})"` : ""}>${esc(t.text)}</text>`,
    )
    .join("");
  fs.writeFileSync(
    path.join(outDir, `${sh.id}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sh.viewBox}"><rect width="100%" height="100%" fill="#fbfaf7"/><g stroke-linecap="round" stroke-linejoin="round">${body}</g><g fill="#121212" font-family="IBM Plex Mono, Menlo, monospace" letter-spacing="0.4">${text}</g></svg>`,
  );
}
fs.writeFileSync(
  path.join(root, "components/brand/sheet-index.ts"),
  `// Generated by scripts/draw-set.ts — do not edit by hand.\nexport const sheetIndex = ${JSON.stringify(sheets.map((s) => ({ id: s.id, title: s.title, viewBox: s.viewBox })))} as const;\nexport type SheetId = (typeof sheetIndex)[number]["id"];\n`,
);
const stale = path.join(root, "components/brand/drawing-set.ts");
if (fs.existsSync(stale)) fs.unlinkSync(stale);
console.log(sheets.map((s) => `${s.id} ${s.lines.length} lines`).join("\n"));

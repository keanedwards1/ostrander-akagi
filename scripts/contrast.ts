/**
 * Prints the WCAG contrast ratio of every text/background pair the design
 * uses, and exits non-zero if any falls below its required minimum.
 * Usage: node scripts/contrast.ts
 */
const t = {
  vellum: "#f5f4ef",
  paper: "#fbfaf7",
  ink: "#121212",
  graphite: "#55554f",
  bay: "#2f4a3a",
  basalt: "#161715",
  fog: "#e9e7e1",
  fogMuted: "#a8a69e",
  error: "#9b2c1f",
  errorBg: "#f6e9e4",
  control: "#85837a",
};

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum, where it's used]
const pairs: [keyof typeof t, keyof typeof t, number, string][] = [
  ["ink", "vellum", 4.5, "body and headings"],
  ["ink", "paper", 4.5, "text on paper panels"],
  ["graphite", "vellum", 4.5, "secondary text, labels"],
  ["graphite", "paper", 4.5, "secondary text on paper"],
  ["bay", "vellum", 4.5, "accent text, focus ring"],
  ["vellum", "ink", 4.5, "primary button"],
  ["vellum", "bay", 4.5, "primary button hover"],
  ["fog", "basalt", 4.5, "footer and dark bands"],
  ["fogMuted", "basalt", 4.5, "muted text on dark"],
  ["error", "paper", 4.5, "form errors"],
  ["ink", "errorBg", 4.5, "error summary"],
  ["control", "paper", 3, "form field and chip borders (non-text UI, 1.4.11)"],
  ["control", "vellum", 3, "filter button borders (non-text UI, 1.4.11)"],
];

let failed = false;
for (const [fg, bg, min, use] of pairs) {
  const r = ratio(t[fg], t[bg]);
  const ok = r >= min;
  if (!ok) failed = true;
  console.log(`${ok ? "pass" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${fg} on ${bg} — ${use}`);
}
process.exit(failed ? 1 : 0);

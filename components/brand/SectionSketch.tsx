import { Reveal } from "@/components/Reveal";
import { section } from "./drawings";

/**
 * Line-weight hierarchy, as on a real drawing set:
 * cut profile (heaviest) › beyond › light (furniture, leaders, dims) › hatch/grid.
 * Poché (solid fill) marks everything the section plane cuts through.
 */
const WEIGHT = { cut: 1.7, beyond: 0.9, light: 0.5, hatch: 0.45, grid: 0.4, dash: 0.7, fog: 0.7, glass: 0.45, poche: 0 } as const;
const DRAWN = new Set(["cut", "beyond", "light", "hatch", "fog", "glass"]);

/**
 * Hand-drafted building section. Each line draws itself in sequence when the
 * drawing scrolls into view; fills, dashed lines and text fade in after.
 * It is fully visible by default (no JS, reduced motion, or already on screen).
 */
export function SectionSketch({ className = "", title }: { className?: string; title: string }) {
  const n = section.lines.filter((l) => DRAWN.has(l.kind)).length;
  let i = 0;
  return (
    <Reveal mode="draw" threshold={0.25} className={className}>
      <svg viewBox={section.viewBox} role="img" aria-label={title} className="h-auto w-full overflow-visible">
        <g strokeLinecap="round" strokeLinejoin="round">
          {section.lines.map((l, k) => {
            if (l.kind === "poche") {
              return (
                <path
                  key={k}
                  d={l.d}
                  fill="currentColor"
                  className="pen-fade"
                  style={{ ["--pen-delay" as string]: "1500ms" } as React.CSSProperties}
                />
              );
            }
            if (!DRAWN.has(l.kind)) {
              return (
                <path
                  key={k}
                  d={l.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={WEIGHT[l.kind]}
                  strokeDasharray={l.kind === "grid" ? "12 3 2 3" : "5 4"}
                  className="pen-fade"
                  style={{ ["--pen-delay" as string]: "1800ms" } as React.CSSProperties}
                />
              );
            }
            const order = i++;
            return (
              <path
                key={k}
                d={l.d}
                fill="none"
                stroke="currentColor"
                pathLength={1}
                strokeWidth={WEIGHT[l.kind]}
                opacity={l.kind === "fog" ? 0.45 : 1}
                style={
                  {
                    ["--pen-delay" as string]: `${Math.round((order / n) * 1400)}ms`,
                    // half of each transition travels the off-path part of the dash pattern
                    ["--pen-dur" as string]: l.kind === "cut" ? "1600ms" : "1000ms",
                  } as React.CSSProperties
                }
              />
            );
          })}
        </g>
        <g
          className="pen-fade"
          fill="currentColor"
          aria-hidden="true"
          style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em", ["--pen-delay" as string]: "2000ms" } as React.CSSProperties}
        >
          {section.labels.map((t, k) => (
            <text key={k} x={t.x} y={t.y} textAnchor={t.anchor} fontSize={t.size} fontWeight={t.weight}>
              {t.text}
            </text>
          ))}
        </g>
      </svg>
    </Reveal>
  );
}

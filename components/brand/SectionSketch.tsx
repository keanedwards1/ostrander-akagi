import { Reveal } from "@/components/Reveal";
import { section } from "./drawings";

/**
 * Line-weight hierarchy, as on a real drawing set:
 * cut profile (heaviest) › beyond › light (furniture, leaders, dims) › hatch/grid.
 * Poché (solid fill) marks everything the section plane cuts through.
 */
const WEIGHT = { cut: 1.7, beyond: 0.9, light: 0.5, hatch: 0.45, grid: 0.4, dash: 0.7, fog: 0.7, glass: 0.45, poche: 0 } as const;
const DRAWN = new Set(["cut", "beyond", "light", "hatch", "fog", "glass"]);
const SPREAD = 1600; // ms across which the elements start, in drawing order

/**
 * Hand-drafted building section. The whole drawing comes together in one
 * sequence from a blank sheet: lines, fills, dashed lines and every label start
 * at their place in the drawing order.
 * Fully visible without JS, under reduced motion, or if anything fails.
 */
export function SectionSketch({ className = "", title }: { className?: string; title: string }) {
  const n = section.lines.length;
  return (
    <Reveal mode="draw" threshold={0.25} className={className}>
      <svg viewBox={section.viewBox} role="img" aria-label={title} className="h-auto w-full overflow-visible">
        <g strokeLinecap="round" strokeLinejoin="round">
          {section.lines.map((l, k) => {
            const delay = `${Math.round((k / n) * SPREAD)}ms`;
            if (l.kind === "poche") {
              return (
                <path key={k} d={l.d} fill="currentColor" className="pen-fade" style={{ ["--pen-delay" as string]: delay } as React.CSSProperties} />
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
                  style={{ ["--pen-delay" as string]: delay } as React.CSSProperties}
                />
              );
            }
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
                    ["--pen-delay" as string]: delay,
                    // half of each transition travels the off-path part of the dash pattern
                    ["--pen-dur" as string]: l.kind === "cut" ? "2000ms" : "1300ms",
                  } as React.CSSProperties
                }
              />
            );
          })}
        </g>
        <g fill="currentColor" aria-hidden="true" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
          {section.labels.map((t, k) => (
            <text
              key={k}
              x={t.x}
              y={t.y}
              textAnchor={t.anchor}
              fontSize={t.size}
              fontWeight={t.weight}
              className="pen-fade"
              // each note appears with the part of the drawing it was written beside
              style={{ ["--pen-delay" as string]: `${Math.round((t.at / n) * SPREAD)}ms` } as React.CSSProperties}
            >
              {t.text}
            </text>
          ))}
        </g>
      </svg>
    </Reveal>
  );
}

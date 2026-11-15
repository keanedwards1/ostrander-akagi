import { Reveal } from "@/components/Reveal";
import { section } from "./drawings";

const WEIGHT = { major: 1.5, minor: 0.95, hatch: 0.75, fog: 1, dash: 1 } as const;

/**
 * Hand-drawn hillside section. Each line draws itself in sequence when the
 * drawing scrolls into view; with reduced motion it simply appears.
 */
export function SectionSketch({ className = "", title }: { className?: string; title: string }) {
  const n = section.lines.length;
  return (
    <Reveal mode="draw" threshold={0.3} className={className}>
      <svg viewBox={section.viewBox} role="img" aria-label={title} className="h-auto w-full overflow-visible">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {section.lines.map((l, i) => (
            <path
              key={i}
              d={l.d}
              pathLength={l.kind === "dash" ? undefined : 1}
              className={l.kind === "dash" ? "dash" : undefined}
              strokeWidth={WEIGHT[l.kind]}
              strokeDasharray={l.kind === "dash" ? "5 6" : undefined}
              opacity={l.kind === "fog" ? 0.45 : l.kind === "hatch" ? 0.7 : 1}
              style={
                {
                  ["--pen-delay" as string]: `${Math.round((i / n) * 1600)}ms`,
                  // half of each transition travels the off-path part of the dash pattern
                  ["--pen-dur" as string]: l.kind === "major" ? "2000ms" : "1300ms",
                } as React.CSSProperties
              }
            />
          ))}
        </g>
        <g className="fill-graphite" style={{ font: "500 8.5px var(--font-mono)", letterSpacing: "0.08em" }} aria-hidden="true">
          {section.labels.map((t) => (
            <text key={t.text} x={t.x} y={t.y} textAnchor={t.anchor as "start" | "middle" | "end"}>
              {t.text}
            </text>
          ))}
        </g>
      </svg>
    </Reveal>
  );
}

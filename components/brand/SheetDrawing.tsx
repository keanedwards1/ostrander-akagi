"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { sheetIndex, type SheetId } from "./sheet-index";

export type { SheetId };

type Line = { d: string; kind: string };
type Label = { x: number; y: number; text: string; anchor: "start" | "middle" | "end"; size: number; weight: number; rotate?: number; at: number };
type SheetData = { viewBox: string; lines: Line[]; labels: Label[] };

/**
 * One sheet of the Hillside House drawing set.
 *
 * The path data lives in /public/sheets/<id>.json and is fetched only as the
 * drawing nears the viewport, so it never weighs down the page's HTML or JS.
 * The sheet's aspect ratio is reserved up front (no layout shift), and without
 * JavaScript a static SVG of the same sheet is shown instead.
 *
 * Line-weight hierarchy as on a real set: cut › beyond › light › hatch/grid.
 * Once loaded and in view, the sheet draws itself in one sequence: strokes
 * draw, fills and annotation fade in at their place in the drawing order. It
 * redraws each time it comes back into view.
 */
const WEIGHT: Record<string, number> = {
  cut: 1.5,
  beyond: 0.85,
  light: 0.45,
  hatch: 0.4,
  grid: 0.4,
  dash: 0.6,
  pl: 0.9,
  glass: 0.4,
  insul: 0.35,
};
const DASH: Record<string, string> = { dash: "4 3", grid: "12 3 2 3", pl: "16 3 2 3 2 3" };
const DRAWN = new Set(["cut", "beyond", "light", "hatch", "glass", "insul"]);
const SPREAD = 1600;
const cache = new Map<string, Promise<SheetData>>();
const load = (id: string) => {
  if (!cache.has(id)) cache.set(id, fetch(`/sheets/${id}.json`).then((r) => r.json() as Promise<SheetData>));
  return cache.get(id)!;
};

export function SheetDrawing({
  id,
  title,
  className = "",
  replay = true,
}: {
  id: SheetId;
  title: string;
  className?: string;
  /** redraw from blank each time the sheet comes back into view */
  replay?: boolean;
}) {
  const meta = sheetIndex.find((s) => s.id === id)!;
  const [, , w, h] = meta.viewBox.split(" ").map(Number);
  const box = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<SheetData | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let alive = true;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load(id).then((d) => alive && setData(d));
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [id]);

  const n = data?.lines.length ?? 1;
  const delay = (i: number) => ({ ["--pen-delay" as string]: `${Math.round((i / n) * SPREAD)}ms` }) as React.CSSProperties;

  return (
    <div ref={box} className={className} style={{ aspectRatio: `${w} / ${h}` }}>
      {data ? (
        <Reveal mode="draw" threshold={0.2} replay={replay} className="h-full w-full">
          <svg viewBox={data.viewBox} role="img" aria-label={title} className="h-full w-full overflow-visible">
            <g strokeLinecap="round" strokeLinejoin="round">
              {data.lines.map((l, i) => {
                if (l.kind === "poche" || l.kind === "stipple")
                  return <path key={i} d={l.d} fill="currentColor" className="pen-fade" style={delay(i)} />;
                if (l.kind === "tone")
                  return <path key={i} d={l.d} fill="currentColor" fillOpacity={0.12} className="pen-fade" style={delay(i)} />;
                if (l.kind === "mask")
                  return <path key={i} d={l.d} fill="var(--color-paper)" className="pen-fade" style={delay(i)} />;
                if (!DRAWN.has(l.kind))
                  return (
                    <path
                      key={i}
                      d={l.d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={WEIGHT[l.kind]}
                      strokeDasharray={DASH[l.kind]}
                      className="pen-fade"
                      style={delay(i)}
                    />
                  );
                return (
                  <path
                    key={i}
                    d={l.d}
                    fill="none"
                    stroke="currentColor"
                    pathLength={1}
                    strokeWidth={WEIGHT[l.kind]}
                    style={
                      {
                        ...delay(i),
                        // half of each transition travels the off-path part of the dash pattern
                        ["--pen-dur" as string]: l.kind === "cut" ? "1800ms" : "1200ms",
                      } as React.CSSProperties
                    }
                  />
                );
              })}
            </g>
            <g fill="currentColor" aria-hidden="true" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
              {data.labels.map((t, i) => (
                <text
                  key={i}
                  x={t.x}
                  y={t.y}
                  textAnchor={t.anchor}
                  fontSize={t.size}
                  fontWeight={t.weight}
                  transform={t.rotate ? `rotate(${t.rotate} ${t.x} ${t.y})` : undefined}
                  className="pen-fade"
                  style={delay(t.at)}
                >
                  {t.text}
                </text>
              ))}
            </g>
          </svg>
        </Reveal>
      ) : (
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/sheets/${id}.svg`} alt={title} width={w} height={h} className="h-full w-full" />
        </noscript>
      )}
    </div>
  );
}

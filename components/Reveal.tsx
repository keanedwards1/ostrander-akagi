"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

type Phase = "idle" | "armed" | "on";

/**
 * Scroll-triggered entrance. The phase lives in React state (not a manually
 * toggled class), so parent re-renders can never strand content hidden.
 *
 * - mode "reveal": fades and lifts in (CSS hides `.reveal` until `.is-visible`;
 *   `.no-js` keeps it visible without scripts).
 * - mode "draw": pen lines draw themselves. Hidden ONLY while `.is-armed`, so
 *   the drawing is fully visible on the server, without JS, and if anything fails.
 */
export function Reveal({
  as: Tag = "div",
  className = "",
  delay = 0,
  children,
  mode = "reveal",
  threshold = 0.15,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  children: ReactNode;
  mode?: "reveal" | "draw";
  threshold?: number;
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduced) {
      const id = requestAnimationFrame(() => setPhase("on"));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setPhase("on");
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    // Draw mode: arm (hide) first, and only start observing once the armed
    // state has painted, so the drawing always plays from blank as one sequence.
    let raf = 0;
    if (mode === "draw") {
      raf = requestAnimationFrame(() => {
        setPhase("armed");
        raf = requestAnimationFrame(() => {
          raf = requestAnimationFrame(() => io.observe(el));
        });
      });
    } else {
      io.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [mode, threshold]);

  const base = mode === "draw" ? "pen-draw" : "reveal";
  const state = phase === "on" ? (mode === "draw" ? "is-drawn" : "is-visible") : phase === "armed" ? "is-armed" : "";
  return (
    <Tag
      ref={ref}
      className={`${base} ${state} ${className}`}
      style={delay ? ({ ["--reveal-delay" as string]: `${delay}ms` } as React.CSSProperties) : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

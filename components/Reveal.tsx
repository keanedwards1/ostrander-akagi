"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

type Phase = "idle" | "on";

const EASE = "cubic-bezier(0.22, 0.61, 0.24, 1)";
const ms = (el: Element, name: string, fallback: number) => {
  const v = (el as HTMLElement).style?.getPropertyValue(name).trim();
  return v ? parseFloat(v) : fallback;
};

/**
 * Plays the pen drawing as one sequence with the Web Animations API. Each
 * element carries its own --pen-delay / --pen-dur; `fill: "backwards"` holds it
 * hidden through its delay, and the `.is-drawn` class holds the finished state.
 */
function playDrawing(root: HTMLElement) {
  root.querySelectorAll("path[pathLength]").forEach((p) => {
    p.animate([{ strokeDashoffset: 2 }, { strokeDashoffset: 0 }], {
      duration: ms(p, "--pen-dur", 1400),
      delay: ms(p, "--pen-delay", 0),
      easing: EASE,
      fill: "backwards",
    });
  });
  root.querySelectorAll(".pen-fade").forEach((f) => {
    f.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 500,
      delay: ms(f, "--pen-delay", 0),
      easing: "ease",
      fill: "backwards",
    });
  });
}

/**
 * Scroll-triggered entrance. The phase lives in React state (not a manually
 * toggled class), so parent re-renders can never strand content hidden.
 *
 * - mode "reveal": fades and lifts in (CSS hides `.reveal` until `.is-visible`;
 *   `.no-js` keeps it visible without scripts).
 * - mode "draw": pen lines draw themselves. CSS hides them from first paint
 *   until `.is-drawn` (`.no-js` and reduced motion show them drawn).
 * - replay: once the element has left the viewport completely it resets to
 *   hidden, so it plays again each time it comes back into view.
 */
export function Reveal({
  as: Tag = "div",
  className = "",
  delay = 0,
  children,
  mode = "reveal",
  threshold = 0.15,
  replay = false,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  children: ReactNode;
  mode?: "reveal" | "draw";
  threshold?: number;
  replay?: boolean;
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
    let shown = false;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (!shown && e.isIntersecting && e.intersectionRatio >= threshold) {
          shown = true;
          if (!replay) io.disconnect();
          if (mode === "draw") playDrawing(el);
          setPhase("on");
        } else if (shown && replay && !e.isIntersecting) {
          // fully out of view: reset, so the next entrance plays from blank
          shown = false;
          el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
          setPhase("idle");
        }
      },
      { threshold: replay ? [0, threshold] : threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, threshold, replay]);

  const base = mode === "draw" ? "pen-draw" : "reveal";
  const state = phase === "on" ? (mode === "draw" ? "is-drawn" : "is-visible") : "";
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

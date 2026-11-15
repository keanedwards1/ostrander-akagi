"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Adds `is-visible` (or `is-drawn` for pen drawings) once the element scrolls
 * into view. Content is visible by default without JS and under reduced motion.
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
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = mode === "draw" ? "is-drawn" : "is-visible";
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add(on);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add(on);
            io.disconnect();
          }
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, threshold]);

  const base = mode === "draw" ? "pen-draw" : "reveal";
  return (
    <Tag
      ref={ref}
      className={`${base} ${className}`}
      style={delay ? ({ ["--reveal-delay" as string]: `${delay}ms` } as React.CSSProperties) : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

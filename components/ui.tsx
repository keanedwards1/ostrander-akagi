import type { ReactNode } from "react";

export function Arrow({ className = "size-4", direction = "right" }: { className?: string; direction?: "right" | "down" | "up-right" }) {
  const rotate = direction === "down" ? 90 : direction === "up-right" ? -45 : 0;
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ transform: rotate ? `rotate(${rotate}deg)` : undefined }}
    >
      <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/**
 * The plan-set title strip that opens every section:
 *   A-200 ─────── Selected work ─────── 05 projects
 * A decorative eyebrow; each section still owns its real <h2>.
 */
export function SectionHead({
  sheet,
  title,
  meta,
  id,
  as: Tag = "p",
  tone = "light",
}: {
  sheet: string;
  title: ReactNode;
  meta?: ReactNode;
  id?: string;
  as?: "p" | "h1" | "h2";
  tone?: "light" | "dark";
}) {
  const rule = tone === "dark" ? "border-white/20" : "border-rule-strong";
  const muted = tone === "dark" ? "text-fog-muted" : "text-graphite";
  return (
    <div className={`grid-12 items-baseline border-t pt-4 ${rule}`}>
      <p className={`label col-span-1 md:col-span-2 ${muted}`} aria-hidden="true">
        {sheet}
      </p>
      <Tag id={id} className="label col-span-3 md:col-span-6">
        {title}
      </Tag>
      {meta ? <p className={`label col-span-4 mt-1 md:col-span-4 md:mt-0 md:text-right ${muted}`}>{meta}</p> : null}
    </div>
  );
}

export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>;
}

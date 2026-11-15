import { lettering, mark, wordmark } from "./drawings";

type Props = {
  className?: string;
  /** Show only the drawn mark. */
  markOnly?: boolean;
  title?: string;
};

// Lockup geometry (in the mark's 64-unit space); mirrors scripts/draw-logo.ts.
const CAP = 21;
const LETTER_H = 14;
const S = CAP / LETTER_H;
const LINE_GAP = 9;
const TEXT_TOP = (64 - (CAP * 2 + LINE_GAP)) / 2;
const TEXT_X = 64 + 14;
const LOCKUP_W = TEXT_X + Math.max(...lettering.map((l) => l.width)) * S;

/**
 * The Ostrander Akagi lockup: a hand-drawn mark (Tam ridge, gable, fog) beside
 * two lines of architect's lettering. Strokes use currentColor.
 */
export function Logo({ className, markOnly = false, title }: Props) {
  const width = markOnly ? 64 : LOCKUP_W;
  return (
    <svg
      viewBox={`0 0 ${width.toFixed(2)} 64`}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={mark.ridge} strokeWidth={1.55} />
        {mark.house.map((d, i) => (
          <path key={`h${i}`} d={d} strokeWidth={2.1} />
        ))}
        {mark.fog.map((d, i) => (
          <path key={`f${i}`} d={d} strokeWidth={1.9} />
        ))}
      </g>
      {!markOnly &&
        lettering.map((line, li) => (
          <g
            key={li}
            transform={`translate(${TEXT_X} ${(TEXT_TOP + li * (CAP + LINE_GAP)).toFixed(2)}) scale(${S.toFixed(4)})`}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {line.paths.map((d, i) => (
              <path key={i} d={d} strokeWidth={1.3} />
            ))}
          </g>
        ))}
    </svg>
  );
}

/** Oversized single-line wordmark for the footer signature. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={wordmark.viewBox} className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {wordmark.paths.map((d, i) => (
          <path key={i} d={d} strokeWidth={0.42} />
        ))}
      </g>
    </svg>
  );
}

import { mark, wordmark } from "./drawings";

type Props = {
  className?: string;
  /** Show only the drawn mark. */
  markOnly?: boolean;
  title?: string;
};

/**
 * The Fogline lockup: a hand-drawn mark (Tam ridge, gable, fog) and
 * architect's lettering. Strokes use currentColor so it works on any ground.
 */
export function Logo({ className, markOnly = false, title }: Props) {
  const [, , ww, wh] = wordmark.viewBox.split(" ").map(Number);
  // Lay the word out beside the mark at ~44% of the mark's height.
  const wordScale = (64 * 0.36) / wh;
  const gap = 15;
  const width = markOnly ? 64 : 64 + gap + ww * wordScale;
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
      {!markOnly && (
        <g
          transform={`translate(${64 + gap} ${(32 - (wh * wordScale) / 2 + 1.6 * wordScale + 1).toFixed(2)}) scale(${wordScale.toFixed(4)})`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {wordmark.paths.map((d, i) => (
            <path key={i} d={d} strokeWidth={1.45} />
          ))}
        </g>
      )}
    </svg>
  );
}

/** Oversized wordmark for the footer signature. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={wordmark.viewBox} className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {wordmark.paths.map((d, i) => (
          <path key={i} d={d} strokeWidth={0.42} vectorEffect="none" />
        ))}
      </g>
    </svg>
  );
}

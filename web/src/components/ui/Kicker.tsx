import type { CSSProperties } from "react";

/**
 * The small label above a heading. Inside a <Reveal> it types itself out, a letter at a time, as it comes into view.
 * Screen readers get the plain words once.
 */
export function Kicker({ children }: { children: string }) {
  return (
    <span className="kicker">
      <span className="sr">{children}</span>
      <span className="type" aria-hidden="true">
        {[...children].map((letter, i) => (
          <i key={i} style={{ ["--i" as string]: i } as CSSProperties}>
            {letter}
          </i>
        ))}
      </span>
    </span>
  );
}

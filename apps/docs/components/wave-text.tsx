import type { CSSProperties, ElementType, ReactNode } from "react";
import "./wave-text.css";

/**
 * Docs-only: text that ripples as one continuous sine wave. Pass any string; it is split into letters at render time,
 * and each letter sits at its own point on the wave, so at any moment the whole string traces a sine curve and the
 * curve travels along the line forever (there is no resting state to start from). `cycles` is how many full waves fit
 * along the string. Screen readers get the plain text, and the motion stops for people who prefer reduced motion.
 * Tune it with the CSS variables in wave-text.css, or per instance through `style` (e.g. style={{ "--wave-rise":
 * "0.3em" }}).
 */
export function WaveText({
  children,
  as: Tag = "span",
  cycles = 1,
  className,
  style,
}: {
  children: string;
  as?: ElementType;
  /** Full waves along the whole string. @default 1 */
  cycles?: number;
  className?: string;
  style?: CSSProperties;
}): ReactNode {
  let index = 0;
  const words = children.split(/\s+/).filter(Boolean);
  const letterCount = words.reduce((total, word) => total + Array.from(word).length, 0);

  return (
    <Tag
      data-wave-text=""
      className={className}
      style={{ "--wave-step": `${(360 * cycles) / Math.max(letterCount, 1)}deg`, ...style } as CSSProperties}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span data-wave-word="">
              {Array.from(word).map((letter) => (
                <span key={index} data-wave-letter="" style={{ "--wave-index": index++ } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </Tag>
  );
}

import { Component, Fragment, type ReactNode } from "react";

interface SplitTextProps {
  text: string;
  /** Index offset so several split blocks can share one stagger sequence. */
  start?: number;
  className?: string;
  /** Rendered after the words, inside the same accessible label. */
  suffix?: ReactNode;
  /** Observe for viewport entry. The hero opts out and waits for the intro instead. */
  reveal?: boolean;
}

/**
 * Splits copy into masked words. The full string stays available to assistive
 * technology and crawlers through aria-label and a visually hidden copy.
 */
export class SplitText extends Component<SplitTextProps> {
  override render() {
    const { text, start = 0, className = "", reveal = true } = this.props;
    const words = text.split(" ");
    return (
      <span className={`split ${className}`.trim()} data-reveal={reveal ? "split" : undefined}>
        <span className="sr-only">{text}</span>
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span className="split__word" aria-hidden="true">
              <span className="split__inner" style={{ ["--i" as string]: start + i }}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
        {this.props.suffix}
      </span>
    );
  }
}

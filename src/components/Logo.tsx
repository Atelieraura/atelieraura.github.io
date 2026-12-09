import { Component } from "react";

import { BrandMark, Lockup, Wordmark, type LockupKind } from "../brand/geometry";

export type LogoVariant = "mark" | LockupKind;

interface LogoProps {
  variant?: LogoVariant;
  /** Draw the strokes on when the logo first appears. */
  draw?: boolean;
  className?: string;
  /** Hide from assistive tech when the logo sits beside a text label. */
  decorative?: boolean;
}

/**
 * The Atelier Aura mark. Strokes use currentColor, stepping down in opacity,
 * with one Diamond point. Colors come from CSS so the logo follows the theme.
 */
export class Logo extends Component<LogoProps> {
  private mark(transform?: string) {
    const { draw = false } = this.props;
    const light = BrandMark.light;
    return (
      <g className={draw ? "logo__mark logo__mark--draw" : "logo__mark"} transform={transform}>
        <g fill="none" stroke="currentColor" strokeWidth={BrandMark.stroke} strokeLinecap="butt" strokeLinejoin="miter">
          {BrandMark.strokes.map((s) => (
            <path key={s.d} d={s.d} pathLength={1} strokeOpacity={s.opacity} />
          ))}
        </g>
        <circle className="logo__light" cx={light.cx} cy={light.cy} r={light.r} />
      </g>
    );
  }

  override render() {
    const { variant = "mark", className = "", decorative = false } = this.props;
    const aria = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Atelier Aura" };

    if (variant === "mark") {
      return (
        <svg className={`logo logo--mark ${className}`.trim()} viewBox="0 0 120 120" {...aria}>
          {this.mark()}
        </svg>
      );
    }

    const layout = Lockup.layout(variant);
    return (
      <svg
        className={`logo logo--${variant} ${className}`.trim()}
        viewBox={layout.viewBox}
        width={layout.width}
        height={layout.height}
        {...aria}
      >
        {this.mark(layout.markTransform)}
        <path
          className="logo__word"
          d={layout.wordPath}
          transform={layout.wordTransform}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </svg>
    );
  }
}

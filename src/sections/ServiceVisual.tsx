import { Component } from "react";

import { BrandMark } from "../brand/geometry";
import type { Service } from "../content/copy";

/**
 * Four small SVG scenes, one per service. Each loops with pure CSS keyframes so
 * they cost nothing on the main thread and respect reduced motion globally.
 */
export class ServiceVisual extends Component<{ kind: Service["visual"] }> {
  private motion() {
    return (
      <svg viewBox="0 0 400 300" className="sv sv--motion" aria-hidden="true">
        <rect x="20" y="24" width="360" height="252" rx="2" className="sv__panel" />
        {[84, 134, 184, 234].map((y, i) => (
          <g key={y}>
            <line x1="44" y1={y} x2="356" y2={y} className="sv__rail" />
            <rect x={60 + i * 22} y={y - 9} width={120 + ((i * 53) % 90)} height="18" rx="4" className="sv__clip" style={{ ["--d" as string]: `${i * 0.35}s` }} />
            <path d={`M${96 + i * 40} ${y - 7} l7 7 -7 7 -7 -7z`} className="sv__key" style={{ ["--d" as string]: `${i * 0.5}s` }} />
          </g>
        ))}
        <circle r="9" className="sv__ball" cx="60" cy="52" />
        <g className="sv__playhead">
          <line x1="0" y1="50" x2="0" y2="262" />
          <path d="M-7 44h14l-7 10z" />
        </g>
      </svg>
    );
  }

  private video() {
    return (
      <svg viewBox="0 0 400 300" className="sv sv--video" aria-hidden="true">
        <rect x="24" y="30" width="352" height="198" rx="2" className="sv__panel" />
        <path d="M40 54v-14h14M360 54v-14h-14M40 206v14h14M360 206v14h-14" className="sv__corners" />
        <circle cx="200" cy="129" r="34" className="sv__ring" />
        <circle cx="200" cy="129" r="34" className="sv__ring sv__ring--2" />
        <path d="M190 112v34l30-17z" className="sv__play" />
        <rect x="24" y="248" width="352" height="4" rx="2" className="sv__rail-fill" />
        <rect x="24" y="248" width="352" height="4" rx="2" className="sv__progress" />
        <g className="sv__wave">
          {Array.from({ length: 28 }, (_, i) => (
            <rect key={i} x={30 + i * 12.4} y="262" width="4" height="22" rx="2" style={{ ["--d" as string]: `${(i % 7) * 0.12}s`, ["--h" as string]: String(0.25 + ((i * 37) % 10) / 12) }} />
          ))}
        </g>
      </svg>
    );
  }

  private identity() {
    const light = BrandMark.light;
    return (
      <svg viewBox="0 0 400 300" className="sv sv--identity" aria-hidden="true">
        <rect x="20" y="24" width="360" height="252" rx="2" className="sv__panel" />
        <g className="sv__mark" transform="translate(120 40) scale(1.35)" fill="none" stroke="currentColor" strokeWidth="1.8">
          {BrandMark.strokes.map((m, i) => (
            <path key={m.d} d={m.d} pathLength={1} strokeOpacity={m.opacity} style={{ ["--d" as string]: `${i * 0.18}s` }} />
          ))}
          <circle className="sv__light" cx={light.cx} cy={light.cy} r={light.r} />
        </g>
        {["#E6E3DA", "#C9CFD2", "#9AA3A8", "#7C8891", "#94BCD8"].map((c, i) => (
          <rect key={c} x={52 + i * 62} y="236" width="48" height="16" rx="1" fill={c} className="sv__chip" style={{ ["--d" as string]: `${i * 0.12}s` }} />
        ))}
      </svg>
    );
  }

  private interactive() {
    return (
      <svg viewBox="0 0 400 300" className="sv sv--interactive" aria-hidden="true">
        <rect x="20" y="24" width="360" height="252" rx="2" className="sv__panel" />
        <path d="M20 58h360" className="sv__rail" />
        <circle cx="40" cy="41" r="4" className="sv__dot" />
        <circle cx="56" cy="41" r="4" className="sv__dot" />
        <circle cx="72" cy="41" r="4" className="sv__dot" />
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => (
            <circle key={`${r}-${c}`} cx={64 + c * 34} cy={96 + r * 34} r="3" className="sv__grid" style={{ ["--d" as string]: `${(c + r) * 0.09}s` }} />
          )),
        )}
        <rect x="170" y="118" width="120" height="76" rx="10" className="sv__card" />
        <g className="sv__cursor">
          <path d="M0 0 l0 22 l6 -6 l5 11 l5 -2 l-5 -11 l9 0z" />
        </g>
      </svg>
    );
  }

  override render() {
    switch (this.props.kind) {
      case "motion":
        return this.motion();
      case "video":
        return this.video();
      case "identity":
        return this.identity();
      default:
        return this.interactive();
    }
  }
}

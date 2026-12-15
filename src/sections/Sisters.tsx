import { Component } from "react";

import { Icon } from "../components/Icon";
import { Link } from "../components/Link";
import { SplitText } from "../components/SplitText";
import { SITE } from "../config/site";
import { SISTERS } from "../content/copy";

/** Three large destinations: the moving image reel, the design portfolio and the flagship playable book. */
export class Sisters extends Component {
  private visual(key: string) {
    if (key === "phosphene") {
      return (
        <svg viewBox="0 0 240 160" className="dest__svg dest__svg--reel" aria-hidden="true">
          <rect x="6" y="6" width="228" height="148" rx="10" className="dest__frame" />
          <circle cx="120" cy="80" r="26" className="dest__ring" />
          <circle cx="120" cy="80" r="26" className="dest__ring dest__ring--2" />
          <circle cx="120" cy="80" r="26" className="dest__ring dest__ring--3" />
          <path d="M112 66v28l24-14z" className="dest__play" />
          <path d="M20 138h200" className="dest__scrub" />
          <path d="M20 138h200" className="dest__scrub dest__scrub--fill" pathLength={1} />
        </svg>
      );
    }
    if (key === "gambit") {
      return (
        <svg viewBox="0 0 240 160" className="dest__svg dest__svg--gambit" aria-hidden="true">
          <rect x="6" y="6" width="228" height="148" rx="10" className="dest__frame" />
          <g className="gambit__cells">
            <rect x="62" y="34" width="72" height="48" className="gambit__cell" />
            <rect x="134" y="34" width="72" height="48" className="gambit__cell" />
            <rect x="62" y="82" width="72" height="48" className="gambit__cell" />
            <rect x="134" y="82" width="72" height="48" className="gambit__cell" />
            <rect x="62" y="34" width="72" height="48" className="gambit__lit gambit__lit--1" />
            <rect x="62" y="82" width="72" height="48" className="gambit__lit gambit__lit--2" />
            <rect x="134" y="82" width="72" height="48" className="gambit__lit gambit__lit--3" />
          </g>
          <g className="gambit__pay">
            <text x="98" y="62">3 · 3</text>
            <text x="170" y="62">0 · 5</text>
            <text x="98" y="110">5 · 0</text>
            <text x="170" y="110">1 · 1</text>
          </g>
          <circle cx="170" cy="106" r="14" className="gambit__ring" />
          <circle cx="170" cy="106" r="14" className="gambit__ring gambit__ring--2" />
          <circle cx="46" cy="58" r="4.5" className="gambit__token gambit__token--row" />
          <circle cx="98" cy="20" r="4.5" className="gambit__token gambit__token--col" />
          <path d="M102 20h64" className="gambit__rail" />
          <path d="M46 62v40" className="gambit__rail" />
          <text x="134" y="146" className="gambit__label">equilibrium</text>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 240 160" className="dest__svg dest__svg--site" aria-hidden="true">
        <g className="dest__page dest__page--3"><rect x="52" y="12" width="150" height="104" rx="8" /></g>
        <g className="dest__page dest__page--2"><rect x="38" y="26" width="150" height="104" rx="8" /></g>
        <g className="dest__page dest__page--1">
          <rect x="24" y="40" width="150" height="104" rx="8" />
          <path d="M24 60h150" />
          <rect x="38" y="74" width="62" height="10" rx="2" className="dest__bar" />
          <rect x="38" y="92" width="96" height="6" rx="2" className="dest__line" />
          <rect x="38" y="104" width="80" height="6" rx="2" className="dest__line" />
          <rect x="116" y="74" width="44" height="44" rx="6" className="dest__tile" />
        </g>
      </svg>
    );
  }

  override render() {
    return (
      <section className="dests" id="reel">
        <div className="wrap">
          <header className="dests__head">
            <p className="eyebrow">{SISTERS.eyebrow}</p>
            <h2 className="dests__title">
              <SplitText text={SISTERS.heading} />
            </h2>
            <p className="dests__body" data-reveal>{SISTERS.body}</p>
          </header>

          <div className="dests__grid">
            {SISTERS.items.map((item, i) => {
              const href =
                item.key === "phosphene"
                  ? SITE.links.phosphene
                  : item.key === "gambit"
                    ? SITE.links.gambit
                    : SITE.links.portfolio;
              return (
                <Link
                  href={href}
                  className={`dest dest--${item.key}`}
                  key={item.key}
                  cursor={item.key === "phosphene" || item.key === "gambit" ? "play" : "open"}
                >
                  <div className="dest__visual" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                    {this.visual(item.key)}
                  </div>
                  <div className="dest__copy">
                    <p className="dest__kind">{item.kind}</p>
                    <h3 className="dest__title">{item.title}</h3>
                    <p className="dest__text">{item.body}</p>
                    <span className="dest__cta">
                      {item.cta}
                      <Icon name="arrow-up-right" size={18} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    );
  }
}

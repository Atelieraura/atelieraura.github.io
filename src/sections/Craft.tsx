import { createRef } from "react";

import { Icon } from "../components/Icon";
import { SplitText } from "../components/SplitText";
import { View } from "../components/View";
import { SERVICES } from "../content/copy";
import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { ServiceVisual } from "./ServiceVisual";

/** Stacked sticky service cards. Earlier cards recede as later ones arrive. */
export class Craft extends View {
  private readonly cards = SERVICES.map(() => createRef<HTMLElement>());

  override componentDidMount(): void {
    const engine = Engine.shared;
    if (engine.reducedMotion) return;
    this.bag.add(
      engine.ticker.add(() => {
        const vh = window.innerHeight;
        this.cards.forEach((ref, i) => {
          const el = ref.current;
          const next = this.cards[i + 1]?.current;
          if (!el || !next) return;
          const top = next.getBoundingClientRect().top;
          const k = MathUtil.clamp(1 - (top - 96) / (vh * 0.7), 0, 1);
          el.style.setProperty("--k", k.toFixed(3));
        });
      }),
    );
  }

  override render() {
    return (
      <section className="craft" id="craft">
        <div className="wrap craft__head">
          <p className="eyebrow">Craft</p>
          <h2 className="craft__title">
            <SplitText text="Four disciplines," />
            <br />
            <SplitText text="one motion language." start={3} className="accent" />
          </h2>
          <p className="craft__intro" data-reveal>
            Concept, motion, sound and code live under one roof, so ideas survive the journey from the first sketch to the final frame.
          </p>
        </div>

        <div className="wrap craft__stack">
          {SERVICES.map((service, i) => (
            <article
              className="svc"
              key={service.index}
              ref={this.cards[i]}
              style={{ ["--n" as string]: i }}
            >
              <div className="svc__copy">
                <div className="svc__top">
                  <span className="svc__index">{service.index}</span>
                  <span className="svc__icon">
                    <Icon name={service.icon} size={24} />
                  </span>
                </div>
                <h3 className="svc__title">{service.title}</h3>
                <p className="svc__summary">{service.summary}</p>
                <ul className="svc__list">
                  {service.outputs.map((out) => (
                    <li key={out}>
                      <Icon name="check" size={16} />
                      {out}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="svc__visual">
                <ServiceVisual kind={service.visual} />
              </div>
              <span className="svc__shade" aria-hidden="true" />
            </article>
          ))}
        </div>
      </section>
    );
  }
}

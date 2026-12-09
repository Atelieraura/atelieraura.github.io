import { createRef } from "react";

import { View } from "../components/View";
import { MANIFESTO } from "../content/copy";
import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { StickyProgress } from "../core/StickyProgress";

/** A statement that lights up word by word as the section scrolls. */
export class Manifesto extends View {
  private readonly wrapper = createRef<HTMLElement>();
  private readonly words = createRef<HTMLParagraphElement>();
  private readonly accents = new Set(["felt.", "language:"]);

  override componentDidMount(): void {
    const wrapper = this.wrapper.current;
    const host = this.words.current;
    if (!wrapper || !host) return;
    const engine = Engine.shared;
    const spans = Array.from(host.querySelectorAll<HTMLElement>(".manifesto__word"));
    const progress = new StickyProgress(wrapper);

    if (engine.reducedMotion) {
      spans.forEach((s) => s.style.setProperty("--k", "1"));
      return;
    }

    let last = -1;
    this.bag.add(
      engine.ticker.add(() => {
        const p = progress.value;
        if (Math.abs(p - last) < 0.0004) return;
        last = p;
        const n = spans.length;
        const lead = MathUtil.clamp(p * 1.15, 0, 1) * (n + 4);
        spans.forEach((span, i) => {
          const k = MathUtil.clamp((lead - i) / 4, 0, 1);
          span.style.setProperty("--k", k.toFixed(3));
        });
      }),
    );
  }

  override render() {
    const words = MANIFESTO.split(" ");
    return (
      <section className="manifesto" id="manifesto" ref={this.wrapper}>
        <div className="manifesto__sticky">
          <div className="wrap">
            <p className="eyebrow">Manifesto</p>
            <p className="manifesto__text" ref={this.words}>
              <span className="sr-only">{MANIFESTO}</span>
              {words.map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  className={`manifesto__word${this.accents.has(word) ? " manifesto__word--accent" : ""}`}
                  aria-hidden="true"
                >
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>
    );
  }
}

import { createRef } from "react";

import { Icon } from "../components/Icon";
import { View } from "../components/View";
import { PROCESS } from "../content/copy";
import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { StickyProgress } from "../core/StickyProgress";

/** Pinned four step timeline. Scroll advances the active step and the progress line. */
export class Process extends View {
  private readonly root = createRef<HTMLElement>();

  override componentDidMount(): void {
    const root = this.root.current;
    if (!root) return;
    const engine = Engine.shared;
    const progress = new StickyProgress(root);
    let active = -1;
    this.bag.add(
      engine.ticker.add(() => {
        const p = progress.value;
        root.style.setProperty("--p", p.toFixed(4));
        const next = MathUtil.clamp(Math.floor(p * PROCESS.length * 0.999), 0, PROCESS.length - 1);
        if (next !== active) {
          active = next;
          root.dataset.active = String(next);
        }
      }),
    );
  }

  override render() {
    return (
      <section className="process" id="process" ref={this.root} data-active="0">
        <div className="process__sticky">
          <div className="wrap process__grid">
            <div className="process__left">
              <p className="eyebrow">Process</p>
              <h2 className="process__title">From first idea to final frame.</h2>
              <div className="process__numbers" aria-hidden="true">
                {PROCESS.map((s) => (
                  <span key={s.index} className="process__big">
                    {s.index}
                  </span>
                ))}
              </div>
            </div>

            <div className="process__right">
              <div className="process__rail" aria-hidden="true">
                <span className="process__fill" />
                {PROCESS.map((s, i) => (
                  <i key={s.index} className="process__node" style={{ ["--i" as string]: i }} />
                ))}
              </div>
              <ol className="process__steps">
                {PROCESS.map((step, i) => (
                  <li className="pstep" key={step.index} data-step={i}>
                    <span className="pstep__label">
                      {step.index} <span>/ 04</span>
                    </span>
                    <h3 className="pstep__title">{step.title}</h3>
                    <p className="pstep__body">{step.body}</p>
                    <span className="pstep__out">
                      <Icon name="timeline" size={16} /> {step.deliverable}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    );
  }
}

import { createRef } from "react";

import { Icon } from "../components/Icon";
import { View } from "../components/View";
import { TECHNIQUES } from "../content/copy";
import { Diagnostics } from "../core/Diagnostics";
import { Engine } from "../core/Engine";

interface ReadoutDef {
  readonly key: string;
  readonly label: string;
}

const READOUTS: readonly ReadoutDef[] = [
  { key: "fps", label: "Frame rate" },
  { key: "viewport", label: "Viewport" },
  { key: "dpr", label: "Pixel ratio" },
  { key: "scroll", label: "Scroll position" },
  { key: "velocity", label: "Scroll velocity" },
  { key: "pointer", label: "Pointer" },
  { key: "shader", label: "Shader resolution" },
  { key: "motion", label: "Motion preference" },
];

/** "Under the hood": the page narrates its own engineering with a live readout. */
export class Lab extends View {
  private readonly cells = new Map<string, HTMLElement>();

  private bind = (key: string) => (el: HTMLElement | null): void => {
    if (el) this.cells.set(key, el);
    else this.cells.delete(key);
  };

  override componentDidMount(): void {
    const engine = Engine.shared;
    let acc = 0;
    this.bag.add(
      engine.ticker.add((_t, dt) => {
        acc += dt;
        if (acc < 0.2) return;
        acc = 0;
        const set = (k: string, v: string): void => {
          const el = this.cells.get(k);
          if (el && el.textContent !== v) el.textContent = v;
        };
        set("fps", `${Math.round(engine.ticker.fps)} fps`);
        set("viewport", `${window.innerWidth} x ${window.innerHeight}`);
        set("dpr", `${(window.devicePixelRatio || 1).toFixed(2)}x`);
        set("scroll", `${Math.round(window.scrollY)} px`);
        set("velocity", `${engine.scroll.velocity.toFixed(1)} px/frame`);
        set("pointer", `${Math.round(engine.pointer.x)}, ${Math.round(engine.pointer.y)}`);
        set(
          "shader",
          Diagnostics.webgl && Diagnostics.shaderQuality !== null
            ? `${Math.round(Diagnostics.shaderQuality * 100)}% adaptive`
            : "Static fallback",
        );
        set("motion", engine.reducedMotion ? "Reduced" : "Full");
      }),
    );
  }

  override render() {
    return (
      <section className="lab" id="lab">
        <div className="wrap lab__grid">
          <div className="lab__intro">
            <p className="eyebrow">Under the hood</p>
            <h2 className="lab__title">
              This page is the <span className="accent">demo.</span>
            </h2>
            <p className="lab__body" data-reveal>
              Everything you have scrolled through is engineered in house. No animation framework, no template, just
              typed classes, a shader and a lot of care about timing. If we build it for ourselves this carefully, imagine
              what we do for your brand.
            </p>

            <div className="readout" data-reveal role="group" aria-label="Live page diagnostics">
              <div className="readout__head">
                <span className="readout__dot" aria-hidden="true" />
                Live diagnostics
              </div>
              <dl className="readout__list">
                {READOUTS.map((r) => (
                  <div className="readout__row" key={r.key}>
                    <dt>{r.label}</dt>
                    <dd ref={this.bind(r.key)}>...</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <ul className="lab__cards">
            {TECHNIQUES.map((t, i) => (
              <li className="tech" key={t.title} data-reveal style={{ ["--d" as string]: `${i * 70}ms` }}>
                <span className="tech__icon">
                  <Icon name={t.icon} size={22} />
                </span>
                <h3 className="tech__title">{t.title}</h3>
                <p className="tech__body">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }
}

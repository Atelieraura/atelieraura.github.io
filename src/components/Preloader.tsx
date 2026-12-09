import { createRef } from "react";

import { Engine } from "../core/Engine";
import { Easing } from "../core/Easing";
import { Logo } from "./Logo";
import { View } from "./View";

/**
 * Intro sequence shown once per session on the home page. The markup is always
 * present for prerendering but CSS only reveals it while html.js-intro is set.
 */
export class Preloader extends View {
  private readonly counter = createRef<HTMLSpanElement>();
  private readonly root = createRef<HTMLDivElement>();
  private static readonly DURATION = 1.7;

  override componentDidMount(): void {
    const html = document.documentElement;
    const finish = (): void => {
      html.classList.add("is-ready");
    };

    if (!html.classList.contains("js-intro")) {
      finish();
      return;
    }

    const engine = Engine.shared;
    engine.scroll.lock();
    let elapsed = 0;
    const stop = engine.ticker.add((_t, dt) => {
      elapsed += dt;
      const p = Math.min(elapsed / Preloader.DURATION, 1);
      const value = Math.round(Easing.inOutCubic(p) * 100);
      if (this.counter.current) this.counter.current.textContent = String(value).padStart(3, "0");
      if (p >= 1) {
        stop();
        this.root.current?.classList.add("is-done");
        finish();
        window.setTimeout(() => {
          html.classList.remove("js-intro");
          engine.scroll.unlock();
        }, 900);
      }
    });
    this.bag.add(stop);
    try {
      sessionStorage.setItem("aura-intro", "1");
    } catch {
      /* storage may be unavailable */
    }
  }

  override render() {
    return (
      <div className="preloader" ref={this.root} aria-hidden="true">
        <div className="preloader__stage">
          <Logo variant="mark" draw className="preloader__mark" decorative />
          <div className="preloader__meta">
            <span>Atelier Aura</span>
            <span className="preloader__count" ref={this.counter}>000</span>
          </div>
        </div>
      </div>
    );
  }
}

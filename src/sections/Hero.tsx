import { createRef } from "react";

import { Button } from "../components/Button";
import { Icon } from "../components/Icon";
import { Link } from "../components/Link";
import { SplitText } from "../components/SplitText";
import { View } from "../components/View";
import { SITE } from "../config/site";
import { HERO } from "../content/copy";
import { Diagnostics } from "../core/Diagnostics";
import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { AuraRenderer } from "../gl/AuraRenderer";

/** Flagship hero: a live WebGL aura, kinetic type and a viewfinder frame. */
export class Hero extends View {
  private readonly root = createRef<HTMLElement>();
  private readonly canvas = createRef<HTMLCanvasElement>();
  private readonly timecode = createRef<HTMLSpanElement>();
  private renderer?: AuraRenderer;
  private tcFrame = -1;

  override componentDidMount(): void {
    const engine = Engine.shared;
    const root = this.root.current;
    const canvas = this.canvas.current;
    if (!root || !canvas) return;

    if (AuraRenderer.isSupported()) {
      try {
        this.renderer = new AuraRenderer(canvas, engine.reducedMotion);
        Diagnostics.webgl = true;
        root.classList.add("hero--gl");
      } catch {
        root.classList.add("hero--static");
      }
    } else {
      root.classList.add("hero--static");
    }

    this.bag.listen(window, "resize", () => this.renderer?.resize());
    this.bag.add(() => {
      this.renderer?.dispose();
      Diagnostics.shaderQuality = null;
      Diagnostics.webgl = false;
    });

    this.bag.add(
      engine.ticker.add((time) => {
        const progress = window.scrollY / window.innerHeight;
        root.style.setProperty("--p", MathUtil.clamp(progress, 0, 1.2).toFixed(4));

        const frame = Math.floor(time * 24);
        if (frame !== this.tcFrame && this.timecode.current) {
          this.tcFrame = frame;
          this.timecode.current.textContent = Hero.format(frame);
        }

        if (!this.renderer || progress > 1.25 || document.hidden) return;
        this.renderer.render(
          { time, mouseX: engine.pointer.sx, mouseY: engine.pointer.sy, scroll: progress },
          engine.ticker.fps,
        );
        Diagnostics.shaderQuality = this.renderer.quality;
      }),
    );
  }

  private static format(frames: number): string {
    const ff = frames % 24;
    const total = Math.floor(frames / 24);
    const ss = total % 60;
    const mm = Math.floor(total / 60) % 60;
    const hh = Math.floor(total / 3600);
    const p = (n: number): string => String(n).padStart(2, "0");
    return `${p(hh)}:${p(mm)}:${p(ss)}:${p(ff)}`;
  }

  override render() {
    return (
      <section className="hero" id="top" ref={this.root}>
        <canvas className="hero__canvas" ref={this.canvas} aria-hidden="true" />
        <div className="hero__veil" aria-hidden="true" />

        <div className="hero__frame" aria-hidden="true">
          <i className="hero__corner hero__corner--tl" />
          <i className="hero__corner hero__corner--tr" />
          <i className="hero__corner hero__corner--bl" />
          <i className="hero__corner hero__corner--br" />
          <span className="hero__rec">
            <i className="hero__rec-dot" /> Live frame
          </span>
          <span className="hero__tc" ref={this.timecode}>00:00:00:00</span>
        </div>

        <div className="wrap hero__content">
          <p className="eyebrow hero__eyebrow" data-hero-in>
            <Icon name="wave" size={18} />
            {HERO.eyebrow}
          </p>

          <h1 className="hero__title">
            <span className="hero__line hero__line--1">
              <SplitText text={HERO.lines[0]} reveal={false} />
            </span>
            <span className="hero__line hero__line--2">
              <SplitText text={HERO.lines[1]} start={1} reveal={false} />
            </span>{" "}
            <span className="hero__line hero__line--3">
              <SplitText className="accent" text={HERO.accent} start={3} reveal={false} />
            </span>
          </h1>

          <div className="hero__foot">
            <p className="hero__lede" data-hero-in>
              {HERO.lede}
            </p>
            <div className="hero__cta" data-hero-in>
              <Button href={SITE.links.phosphene} label={HERO.primary} icon="play" cursor="play" />
              <Button href={SITE.links.portfolio} label={HERO.secondary} variant="ghost" cursor="open" />
            </div>
          </div>
        </div>

        <Link href="#manifesto" className="hero__scroll" ariaLabel="Scroll to the manifesto">
          <span>Scroll</span>
          <Icon name="arrow-down" size={16} />
        </Link>
      </section>
    );
  }
}

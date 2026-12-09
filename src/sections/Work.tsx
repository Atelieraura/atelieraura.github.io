import { createRef } from "react";

import { Icon } from "../components/Icon";
import { Link } from "../components/Link";
import { View } from "../components/View";
import { SITE } from "../config/site";
import { STUDIES, type Study } from "../content/copy";
import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { StickyProgress } from "../core/StickyProgress";
import type { CanvasStudy } from "../studies/CanvasStudy";
import { EchoStudy, FlowFieldStudy, NeedleGridStudy, OrbitStudy } from "../studies/studies";

type StudyFactory = new (canvas: HTMLCanvasElement, reduced: boolean) => CanvasStudy;

const FACTORIES: Record<Study["id"], StudyFactory> = {
  flow: FlowFieldStudy,
  orbit: OrbitStudy,
  needle: NeedleGridStudy,
  echo: EchoStudy,
};

const DESKTOP = "(min-width: 900px) and (pointer: fine)";

/**
 * Pinned horizontal gallery of live generative studies. On narrow screens the
 * pin is removed and the track becomes a native scroll snap row.
 */
export class Work extends View {
  private readonly wrapper = createRef<HTMLElement>();
  private readonly track = createRef<HTMLDivElement>();
  private readonly bar = createRef<HTMLSpanElement>();
  private readonly canvases = STUDIES.map(() => createRef<HTMLCanvasElement>());
  private distance = 0;
  private x = 0;

  override componentDidMount(): void {
    const engine = Engine.shared;
    const wrapper = this.wrapper.current;
    const track = this.track.current;
    if (!wrapper || !track) return;

    STUDIES.forEach((study, i) => {
      const canvas = this.canvases[i]?.current;
      if (!canvas) return;
      try {
        const instance = new FACTORIES[study.id](canvas, engine.reducedMotion);
        instance.mount();
        this.bag.add(() => instance.dispose());
      } catch {
        canvas.classList.add("is-unsupported");
      }
    });

    const progress = new StickyProgress(wrapper);
    const mq = window.matchMedia(DESKTOP);

    const measure = (): void => {
      if (!mq.matches) {
        wrapper.style.height = "";
        track.style.transform = "";
        this.distance = 0;
        return;
      }
      this.distance = Math.max(0, track.scrollWidth - window.innerWidth + 64);
      wrapper.style.height = `${window.innerHeight + this.distance * 1.15}px`;
    };
    measure();
    this.bag.listen(window, "resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    this.bag.add(() => ro.disconnect());

    this.bag.add(
      engine.ticker.add((_t, dt) => {
        const p = progress.value;
        if (this.bar.current) this.bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
        if (!mq.matches) return;
        const target = -p * this.distance;
        this.x = MathUtil.damp(this.x, target, 9, dt);
        track.style.transform = `translate3d(${this.x.toFixed(2)}px, 0, 0)`;
      }),
    );
  }

  override render() {
    return (
      <section className="work" id="work" ref={this.wrapper}>
        <div className="work__sticky">
          <header className="wrap work__head">
            <div>
              <p className="eyebrow">Live studies</p>
              <h2 className="work__title">Motion, written in code.</h2>
            </div>
            <p className="work__intro">
              Four short studies running live in your browser. They are how we test rhythm, easing and response before
              a single client frame is rendered. Touch them.
            </p>
          </header>

          <div className="work__viewport">
            <div className="work__track" ref={this.track}>
              {STUDIES.map((study, i) => (
                <article className="study" key={study.id} data-cursor="view">
                  <div className="study__stage">
                    <canvas
                      ref={this.canvases[i]}
                      className="study__canvas"
                      role="img"
                      aria-label={`Interactive generative study: ${study.title}. ${study.hint}.`}
                    />
                    <span className="study__hint">
                      <Icon name="cursor" size={14} /> {study.hint}
                    </span>
                  </div>
                  <div className="study__meta">
                    <span className="study__index">{study.index}</span>
                    <div>
                      <h3 className="study__title">{study.title}</h3>
                      <p className="study__tech">{study.technique}</p>
                      <p className="study__body">{study.body}</p>
                    </div>
                  </div>
                </article>
              ))}

              <Link href={SITE.links.phosphene} className="study study--cta" cursor="play">
                <span className="study__cta-ring" aria-hidden="true" />
                <Icon name="play" size={34} className="study__cta-icon" />
                <span className="study__cta-label">Watch finished films on Phosphene</span>
                <span className="study__cta-sub">
                  Full size motion pieces <Icon name="arrow-up-right" size={16} />
                </span>
              </Link>
            </div>
          </div>

          <div className="wrap work__progress" aria-hidden="true">
            <span className="work__bar" ref={this.bar} />
          </div>
        </div>
      </section>
    );
  }
}

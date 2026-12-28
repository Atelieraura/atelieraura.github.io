import { createRef } from "react";

import { Button } from "../components/Button";
import { SplitText } from "../components/SplitText";
import { View } from "../components/View";
import { SITE } from "../config/site";
import { CLOSING } from "../content/copy";
import { Engine } from "../core/Engine";
import { EchoStudy } from "../studies/studies";

/** Closing call to action over a live Echo study. */
export class Closing extends View {
  private readonly canvas = createRef<HTMLCanvasElement>();

  override componentDidMount(): void {
    const canvas = this.canvas.current;
    if (!canvas) return;
    try {
      const study = new EchoStudy(canvas, Engine.shared.reducedMotion);
      study.mount();
      this.bag.add(() => study.dispose());
    } catch {
      canvas.hidden = true;
    }
  }

  override render() {
    return (
      <section className="closing" id="start">
        <canvas className="closing__canvas" ref={this.canvas} aria-hidden="true" />
        <div className="closing__veil" aria-hidden="true" />
        <div className="wrap closing__content">
          <p className="eyebrow">{CLOSING.eyebrow}</p>
          <h2 className="closing__title">
            <SplitText text="Have a story" />
            <br />
            <SplitText text="that should" start={3} /> <SplitText text="move?" start={5} className="accent" />
          </h2>
          <p className="closing__body" data-reveal>
            {CLOSING.body}
          </p>
          <div className="closing__actions" data-reveal>
            <Button href={SITE.links.linkedin} label={CLOSING.cta} icon="linkedin" cursor="open" />
            <Button href={SITE.links.instagram} label="Follow on Instagram" icon="instagram" variant="ghost" cursor="open" />
            <Button href={SITE.links.x} label="Follow on X" icon="x" variant="ghost" cursor="open" />
          </div>
        </div>
      </section>
    );
  }
}

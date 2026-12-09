import { createRef } from "react";

import { Engine } from "../core/Engine";
import { MathUtil } from "../core/MathUtil";
import { View } from "./View";

const LABELS: Record<string, string> = {
  play: "Play",
  open: "Open",
  view: "View",
  home: "Home",
  copy: "Copy",
};

/** Follower cursor for fine pointers. Labels come from [data-cursor] attributes. */
export class Cursor extends View {
  private readonly dot = createRef<HTMLDivElement>();
  private readonly label = createRef<HTMLSpanElement>();
  private x = -100;
  private y = -100;

  override componentDidMount(): void {
    const engine = Engine.shared;
    if (!engine.pointer.isFine || engine.reducedMotion) return;
    document.documentElement.classList.add("has-cursor");
    this.x = engine.pointer.x;
    this.y = engine.pointer.y;

    this.bag.listen(document, "pointerover", (ev) => {
      const target = (ev.target as Element | null)?.closest<HTMLElement>("[data-cursor], a, button");
      const kind = target?.dataset.cursor;
      const el = this.dot.current;
      if (!el) return;
      el.dataset.state = kind ?? (target ? "link" : "idle");
      if (this.label.current) this.label.current.textContent = kind ? (LABELS[kind] ?? "") : "";
    });
    this.bag.listen(document.documentElement, "pointerleave", () => {
      if (this.dot.current) this.dot.current.dataset.state = "hidden";
    });

    this.bag.add(
      engine.ticker.add((_t, dt) => {
        const el = this.dot.current;
        if (!el) return;
        this.x = MathUtil.damp(this.x, engine.pointer.x, 18, dt);
        this.y = MathUtil.damp(this.y, engine.pointer.y, 18, dt);
        el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
      }),
    );
    this.bag.add(() => document.documentElement.classList.remove("has-cursor"));
  }

  override render() {
    return (
      <div className="cursor" ref={this.dot} data-state="idle" aria-hidden="true">
        <span className="cursor__ring" />
        <span className="cursor__label" ref={this.label} />
      </div>
    );
  }
}

import { createRef } from "react";

import { Engine } from "../core/Engine";
import { View } from "./View";

interface MarqueeProps {
  items: readonly string[];
  /** Base speed in pixels per second. */
  speed?: number;
  className?: string;
}

/** Infinite ticker whose speed and direction respond to scroll velocity. */
export class Marquee extends View<MarqueeProps> {
  private readonly track = createRef<HTMLDivElement>();
  private x = 0;

  override componentDidMount(): void {
    const engine = Engine.shared;
    if (engine.reducedMotion) return;
    const { speed = 60 } = this.props;
    this.bag.add(
      engine.ticker.add((_t, dt) => {
        const track = this.track.current;
        if (!track) return;
        const half = track.scrollWidth / 2;
        if (half === 0) return;
        this.x -= (speed + engine.scroll.velocity * 38) * dt;
        if (this.x <= -half) this.x += half;
        if (this.x > 0) this.x -= half;
        track.style.transform = `translate3d(${this.x.toFixed(2)}px, 0, 0)`;
      }),
    );
  }

  private renderGroup(hidden: boolean) {
    return (
      <ul className="marquee__group" aria-hidden={hidden || undefined}>
        {this.props.items.map((item) => (
          <li key={item} className="marquee__item">
            <span>{item}</span>
            <svg className="marquee__glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" />
            </svg>
          </li>
        ))}
      </ul>
    );
  }

  override render() {
    return (
      <div className={`marquee ${this.props.className ?? ""}`.trim()}>
        <div className="marquee__track" ref={this.track}>
          {this.renderGroup(false)}
          {this.renderGroup(true)}
        </div>
      </div>
    );
  }
}

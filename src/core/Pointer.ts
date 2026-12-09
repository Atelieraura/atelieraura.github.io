import { DisposableBag, type IDisposable } from "./Disposable";
import { MathUtil } from "./MathUtil";
import { Ticker } from "./Ticker";

/**
 * Tracks the pointer in pixels and normalized space with smoothing and velocity.
 * Normalized values run from 0 to 1 with the origin at the top left.
 */
export class Pointer implements IDisposable {
  x = 0;
  y = 0;
  nx = 0.5;
  ny = 0.5;
  /** Smoothed copy of nx and ny, safe to feed into shaders. */
  sx = 0.5;
  sy = 0.5;
  speed = 0;
  readonly isFine: boolean;

  private readonly bag = new DisposableBag();
  private lastX = 0;
  private lastY = 0;

  constructor(private readonly ticker: Ticker) {
    this.isFine = window.matchMedia("(pointer: fine)").matches;
    this.x = window.innerWidth / 2;
    this.y = window.innerHeight / 2;
  }

  start(): void {
    this.bag.listen(window, "pointermove", this.onMove, { passive: true });
    this.bag.add(this.ticker.add(this.update));
  }

  dispose(): void {
    this.bag.dispose();
  }

  private readonly onMove = (ev: PointerEvent): void => {
    this.x = ev.clientX;
    this.y = ev.clientY;
    this.nx = ev.clientX / window.innerWidth;
    this.ny = ev.clientY / window.innerHeight;
  };

  private readonly update = (_t: number, dt: number): void => {
    this.sx = MathUtil.damp(this.sx, this.nx, 5, dt);
    this.sy = MathUtil.damp(this.sy, this.ny, 5, dt);
    const dx = this.x - this.lastX;
    const dy = this.y - this.lastY;
    this.lastX = this.x;
    this.lastY = this.y;
    this.speed = MathUtil.damp(this.speed, Math.hypot(dx, dy), 8, dt);
  };
}

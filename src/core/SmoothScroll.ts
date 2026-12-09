import { DisposableBag, type IDisposable } from "./Disposable";
import { MathUtil } from "./MathUtil";
import { Ticker } from "./Ticker";

/**
 * Inertial scrolling that keeps the native scrollbar, keyboard support and
 * anchor behaviour. Wheel input drives a damped target, touch stays native.
 */
export class SmoothScroll implements IDisposable {
  /** Per frame scroll velocity in pixels, smoothed. */
  velocity = 0;

  private readonly bag = new DisposableBag();
  private target = 0;
  private current = 0;
  private locked = false;
  private lastY = 0;
  private readonly enabled: boolean;

  constructor(
    private readonly ticker: Ticker,
    private readonly stiffness = 7.5,
  ) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.enabled = !reduce;
  }

  get y(): number {
    return window.scrollY;
  }

  start(): void {
    this.current = this.target = window.scrollY;
    this.lastY = this.current;
    this.bag.listen(window, "scroll", this.onScroll, { passive: true });
    if (this.enabled) this.bag.listen(window, "wheel", this.onWheel, { passive: false });
    this.bag.add(this.ticker.add(this.update));
  }

  dispose(): void {
    this.bag.dispose();
  }

  lock(): void {
    this.locked = true;
  }

  unlock(): void {
    this.locked = false;
    this.current = this.target = window.scrollY;
  }

  /** Smoothly travel to a vertical offset, or jump when motion is reduced. */
  scrollTo(y: number, immediate = false): void {
    const max = this.maxScroll();
    const next = MathUtil.clamp(y, 0, max);
    if (immediate || !this.enabled) {
      window.scrollTo(0, next);
      this.current = this.target = next;
      return;
    }
    this.target = next;
  }

  scrollToElement(el: Element, offset = 0): void {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    this.scrollTo(top);
  }

  private maxScroll(): number {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  private readonly onWheel = (ev: WheelEvent): void => {
    if (ev.ctrlKey || this.locked || ev.defaultPrevented) return;
    if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    const path = ev.composedPath();
    for (const node of path) {
      if (node instanceof HTMLElement && node !== document.body && node !== document.documentElement) {
        const style = getComputedStyle(node);
        const scrollable = /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight;
        if (scrollable) return;
      }
    }
    ev.preventDefault();
    const unit = ev.deltaMode === 1 ? 34 : ev.deltaMode === 2 ? window.innerHeight : 1;
    this.target = MathUtil.clamp(this.target + ev.deltaY * unit, 0, this.maxScroll());
  };

  private readonly onScroll = (): void => {
    // Scrolling caused by keyboard, scrollbar drag or anchors resets the target.
    if (Math.abs(window.scrollY - this.current) > 3) {
      this.current = this.target = window.scrollY;
    }
  };

  private readonly update = (_t: number, dt: number): void => {
    if (this.enabled && !this.locked && Math.abs(this.target - this.current) > 0.05) {
      this.current = MathUtil.damp(this.current, this.target, this.stiffness, dt);
      if (Math.abs(this.target - this.current) < 0.1) this.current = this.target;
      window.scrollTo(0, this.current);
    }
    const y = window.scrollY;
    this.velocity = MathUtil.damp(this.velocity, y - this.lastY, 10, dt);
    this.lastY = y;
  };
}

import { DisposableBag, type IDisposable } from "../core/Disposable";
import { Ticker } from "../core/Ticker";

export interface StudyPointer {
  /** Pointer position in CSS pixels relative to the canvas. */
  x: number;
  y: number;
  /** Eased copy used for fluid motion. */
  sx: number;
  sy: number;
  active: boolean;
}

/**
 * Base class for the live studies. Handles DPR scaling, resizing, pointer
 * mapping and pausing while the canvas is offscreen.
 */
export abstract class CanvasStudy implements IDisposable {
  protected readonly ctx: CanvasRenderingContext2D;
  protected width = 0;
  protected height = 0;
  protected readonly pointer: StudyPointer = { x: 0, y: 0, sx: 0, sy: 0, active: false };

  private readonly bag = new DisposableBag();
  private visible = false;
  private unsubscribe?: () => void;
  private elapsed = 0;

  constructor(
    protected readonly canvas: HTMLCanvasElement,
    protected readonly reducedMotion: boolean,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.ctx = ctx;
  }

  mount(): void {
    this.resize();
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(this.canvas);
    this.bag.add(() => ro.disconnect());

    const io = new IntersectionObserver(
      ([entry]) => {
        this.visible = Boolean(entry?.isIntersecting);
        if (this.visible) this.play();
        else this.pause();
      },
      { threshold: 0.01 },
    );
    io.observe(this.canvas);
    this.bag.add(() => io.disconnect());

    this.bag.listen(this.canvas, "pointermove", (ev) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer.x = ev.clientX - r.left;
      this.pointer.y = ev.clientY - r.top;
      this.pointer.active = true;
    });
    this.bag.listen(this.canvas, "pointerleave", () => {
      this.pointer.active = false;
    });
    this.bag.listen(this.canvas, "pointerdown", (ev) => {
      const r = this.canvas.getBoundingClientRect();
      this.onPress(ev.clientX - r.left, ev.clientY - r.top);
    });
    this.init();
    // Draw one still frame so the card is never blank, even when motion is reduced.
    this.draw(this.ctx, this.width, this.height, 4, 0.016);
  }

  dispose(): void {
    this.pause();
    this.bag.dispose();
  }

  protected init(): void {
    /* optional */
  }

  protected onPress(_x: number, _y: number): void {
    /* optional */
  }

  protected onResize(): void {
    /* optional */
  }

  protected abstract draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number): void;

  private play(): void {
    if (this.unsubscribe || this.reducedMotion) return;
    this.unsubscribe = Ticker.shared.add((_t, dt) => {
      this.elapsed += dt;
      const k = 1 - Math.exp(-8 * dt);
      const tx = this.pointer.active ? this.pointer.x : this.width * 0.5;
      const ty = this.pointer.active ? this.pointer.y : this.height * 0.5;
      this.pointer.sx += (tx - this.pointer.sx) * k;
      this.pointer.sy += (ty - this.pointer.sy) * k;
      this.draw(this.ctx, this.width, this.height, this.elapsed + 4, dt);
    });
  }

  private pause(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.pointer.sx = this.pointer.x = this.width / 2;
    this.pointer.sy = this.pointer.y = this.height / 2;
    this.ctx.fillStyle = "#08090B";
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.onResize();
    if (!this.visible) this.draw(this.ctx, this.width, this.height, 4, 0.016);
  }
}

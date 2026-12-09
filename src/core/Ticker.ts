export type TickCallback = (time: number, delta: number) => void;

/**
 * One shared requestAnimationFrame loop. Every animated system subscribes here
 * so the page never runs more than a single rAF callback per frame.
 */
export class Ticker {
  private static instance?: Ticker;

  static get shared(): Ticker {
    if (!Ticker.instance) Ticker.instance = new Ticker();
    return Ticker.instance;
  }

  private readonly callbacks = new Set<TickCallback>();
  private raf = 0;
  private last = 0;
  private elapsed = 0;
  private smoothFps = 60;

  get fps(): number {
    return this.smoothFps;
  }

  get time(): number {
    return this.elapsed;
  }

  add(callback: TickCallback): () => void {
    this.callbacks.add(callback);
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.loop);
    }
    return () => {
      this.callbacks.delete(callback);
    };
  }

  private readonly loop = (now: number): void => {
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.elapsed += dt;
    if (dt > 0) this.smoothFps += (1 / dt - this.smoothFps) * 0.05;
    for (const cb of this.callbacks) cb(this.elapsed, dt);
    this.raf = this.callbacks.size ? requestAnimationFrame(this.loop) : 0;
  };
}

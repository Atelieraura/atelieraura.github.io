/** CSS style cubic bezier with a Newton Raphson solver. */
export class CubicBezier {
  constructor(
    readonly x1: number,
    readonly y1: number,
    readonly x2: number,
    readonly y2: number,
  ) {}

  private sample(a1: number, a2: number, t: number): number {
    return ((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t * t + 3 * a1 * t;
  }

  private slope(a1: number, a2: number, t: number): number {
    return 3 * (1 - 3 * a2 + 3 * a1) * t * t + 2 * (3 * a2 - 6 * a1) * t + 3 * a1;
  }

  at(x: number): number {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = this.sample(this.x1, this.x2, t) - x;
      const d = this.slope(this.x1, this.x2, t);
      if (Math.abs(err) < 1e-5 || d === 0) break;
      t -= err / d;
    }
    return this.sample(this.y1, this.y2, t);
  }

  toCss(): string {
    return `cubic-bezier(${this.x1}, ${this.y1}, ${this.x2}, ${this.y2})`;
  }

  /** Polyline points for plotting the curve inside a unit square. */
  plot(width: number, height: number, steps = 48): string {
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = i / steps;
      pts.push(`${(x * width).toFixed(2)},${((1 - this.at(x)) * height).toFixed(2)}`);
    }
    return pts.join(" ");
  }
}

/** Named motion tokens shared by CSS, canvas and the brand page. */
export class Easing {
  static readonly aura = new CubicBezier(0.16, 1, 0.3, 1);
  static readonly glide = new CubicBezier(0.65, 0, 0.35, 1);
  static readonly snap = new CubicBezier(0.7, 0, 0.2, 1);
  static readonly settle = new CubicBezier(0.34, 1.56, 0.64, 1);

  static outExpo(t: number): number {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  static inOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

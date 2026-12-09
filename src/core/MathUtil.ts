/** Small numeric helpers used by every animated system. */
export class MathUtil {
  static readonly TAU = Math.PI * 2;

  static clamp(v: number, min: number, max: number): number {
    return v < min ? min : v > max ? max : v;
  }

  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  /** Frame rate independent exponential smoothing. */
  static damp(a: number, b: number, lambda: number, dt: number): number {
    return MathUtil.lerp(a, b, 1 - Math.exp(-lambda * dt));
  }

  static map(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
    return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
  }

  static progress(v: number, start: number, end: number): number {
    return MathUtil.clamp((v - start) / (end - start), 0, 1);
  }

  static smoothstep(edge0: number, edge1: number, x: number): number {
    const t = MathUtil.progress(x, edge0, edge1);
    return t * t * (3 - 2 * t);
  }
}

/** Seeded pseudo random generator so generative art is reproducible. */
export class Random {
  private state: number;

  constructor(seed = 1) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

/** Smooth 2D value noise, used by the flow field study. */
export class ValueNoise {
  private readonly perm = new Uint8Array(512);

  constructor(seed = 7) {
    const rnd = new Random(seed);
    const base = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rnd.next() * (i + 1));
      const tmp = base[i]!;
      base[i] = base[j]!;
      base[j] = tmp;
    }
    for (let i = 0; i < 512; i++) this.perm[i] = base[i & 255]!;
  }

  private lattice(x: number, y: number): number {
    return this.perm[(this.perm[x & 255]! + y) & 255]! / 255;
  }

  sample(x: number, y: number): number {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = this.lattice(xi, yi);
    const b = this.lattice(xi + 1, yi);
    const c = this.lattice(xi, yi + 1);
    const d = this.lattice(xi + 1, yi + 1);
    return MathUtil.lerp(MathUtil.lerp(a, b, u), MathUtil.lerp(c, d, u), v);
  }
}

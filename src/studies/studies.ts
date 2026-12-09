import { MathUtil, Random, ValueNoise } from "../core/MathUtil";
import { CanvasStudy } from "./CanvasStudy";

const GOLD = "148, 188, 216"; // Diamond
const HALO = "207, 230, 245"; // Diamond light
const EMBER = "124, 136, 145"; // Oxidized silver
const BONE = "230, 227, 218"; // Bone

/** Study 01: particles ride a noise driven vector field, the pointer bends it. */
export class FlowFieldStudy extends CanvasStudy {
  private readonly noise = new ValueNoise(11);
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private life = new Float32Array(0);
  private readonly rnd = new Random(3);

  protected override init(): void {
    this.seed();
  }

  protected override onResize(): void {
    this.seed();
  }

  private seed(): void {
    const count = Math.round(MathUtil.clamp((this.width * this.height) / 1100, 200, 900));
    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.life = new Float32Array(count);
    for (let i = 0; i < count; i++) this.respawn(i);
  }

  private respawn(i: number): void {
    this.px[i] = this.rnd.range(0, this.width);
    this.py[i] = this.rnd.range(0, this.height);
    this.life[i] = this.rnd.range(60, 260);
  }

  protected override draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
    ctx.fillStyle = "rgba(8, 9, 11, 0.07)";
    ctx.fillRect(0, 0, w, h);
    const scale = 0.0035;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < this.px.length; i++) {
      let x = this.px[i]!;
      let y = this.py[i]!;
      let angle = this.noise.sample(x * scale + t * 0.05, y * scale) * MathUtil.TAU * 2;
      const dx = x - this.pointer.sx;
      const dy = y - this.pointer.sy;
      const d = Math.hypot(dx, dy);
      if (this.pointer.active && d < 190) {
        angle += (1 - d / 190) * 2.4 * Math.sign(dx || 1);
      }
      const nx = x + Math.cos(angle) * 1.5;
      const ny = y + Math.sin(angle) * 1.5;
      const heat = MathUtil.clamp(1 - d / 260, 0, 1);
      ctx.strokeStyle = `rgba(${heat > 0.3 ? HALO : GOLD}, ${0.35 + heat * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      x = nx;
      y = ny;
      this.px[i] = x;
      this.py[i] = y;
      this.life[i] = this.life[i]! - 1;
      if (this.life[i]! <= 0 || x < -5 || y < -5 || x > w + 5 || y > h + 5) this.respawn(i);
    }
  }
}

/** Study 02: orbiting bodies on concentric ellipses, joined by drifting chords. */
export class OrbitStudy extends CanvasStudy {
  private static readonly RINGS = 9;

  protected override draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
    ctx.fillStyle = "rgba(8, 9, 11, 0.22)";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2 + (this.pointer.sx - w / 2) * 0.12;
    const cy = h / 2 + (this.pointer.sy - h / 2) * 0.12;
    const base = Math.min(w, h) * 0.07;
    const tilt = (this.pointer.sx / w - 0.5) * 0.9;
    const prev: Array<[number, number]> = [];
    for (let i = 0; i < OrbitStudy.RINGS; i++) {
      const r = base * (i + 1.2);
      const ry = r * (0.46 + (this.pointer.sy / h) * 0.3);
      ctx.strokeStyle = `rgba(${GOLD}, ${0.1 + i * 0.012})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, ry, tilt, 0, MathUtil.TAU);
      ctx.stroke();
      const speed = 0.35 / (1 + i * 0.35);
      const a = t * speed * (i % 2 === 0 ? 1 : -1) + i * 1.3;
      const x = cx + Math.cos(a) * r * Math.cos(tilt) - Math.sin(a) * ry * Math.sin(tilt);
      const y = cy + Math.cos(a) * r * Math.sin(tilt) + Math.sin(a) * ry * Math.cos(tilt);
      const last = prev[i - 1];
      if (last) {
        ctx.strokeStyle = `rgba(${EMBER}, 0.35)`;
        ctx.beginPath();
        ctx.moveTo(last[0], last[1]);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      prev.push([x, y]);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 12);
      glow.addColorStop(0, `rgba(${HALO}, 0.9)`);
      glow.addColorStop(1, `rgba(${HALO}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, MathUtil.TAU);
      ctx.fill();
      // Rare spectral fringe, a glint only, never a fill.
      const fringe: Array<[string, number, number]> = [["110, 232, 255", -1.6, 0], ["255, 150, 214", 1.6, 0], ["255, 214, 140", 0, 1.6]];
      for (const [rgb, ox, oy] of fringe) {
        ctx.fillStyle = `rgba(${rgb}, 0.5)`;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, 1.4, 0, MathUtil.TAU);
        ctx.fill();
      }
      ctx.fillStyle = `rgb(${BONE})`;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, MathUtil.TAU);
      ctx.fill();
    }
  }
}

/** Study 03: a field of needles that orient and ripple around the pointer. */
export class NeedleGridStudy extends CanvasStudy {
  protected override draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
    ctx.fillStyle = "#08090B";
    ctx.fillRect(0, 0, w, h);
    const step = w < 520 ? 24 : 30;
    const cols = Math.ceil(w / step) + 1;
    const rows = Math.ceil(h / step) + 1;
    const ox = (w - (cols - 1) * step) / 2;
    const oy = (h - (rows - 1) * step) / 2;
    ctx.lineCap = "round";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * step;
        const y = oy + r * step;
        const dx = this.pointer.sx - x;
        const dy = this.pointer.sy - y;
        const d = Math.hypot(dx, dy);
        const wave = Math.sin(d * 0.028 - t * 2.2);
        const angle = Math.atan2(dy, dx) + wave * 1.1;
        const reach = MathUtil.clamp(1 - d / (Math.max(w, h) * 0.8), 0, 1);
        const len = 3 + reach * 11 + (wave * 0.5 + 0.5) * 3;
        const heat = reach * (wave * 0.5 + 0.5);
        ctx.strokeStyle = heat > 0.45 ? `rgba(${HALO}, ${0.55 + heat * 0.4})` : `rgba(${GOLD}, ${0.18 + heat * 0.7})`;
        ctx.lineWidth = 1.2 + heat * 0.8;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
        ctx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
        ctx.stroke();
      }
    }
  }
}

interface Ripple {
  born: number;
  x: number;
  y: number;
}

/** Study 04: the brand apex echoing outward, press to emit extra ripples. */
export class EchoStudy extends CanvasStudy {
  private ripples: Ripple[] = [];
  private clock = 0;

  protected override onPress(x: number, y: number): void {
    this.ripples.push({ born: this.clock, x, y });
    if (this.ripples.length > 6) this.ripples.shift();
  }

  private chevron(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, skew: number): void {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.5, cy + size * 0.5);
    ctx.lineTo(cx + skew * size * 0.2, cy - size * 0.5);
    ctx.lineTo(cx + size * 0.5, cy + size * 0.5);
    ctx.stroke();
  }

  protected override draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number): void {
    this.clock = t;
    ctx.fillStyle = "rgba(8, 9, 11, 0.28)";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 0.58;
    const skew = (this.pointer.sx / w - 0.5) * 2;
    const max = Math.max(w, h) * 1.1;
    const count = 9;
    const flow = (t * 0.09 * (dt > 0 ? 1 : 0)) % 1;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "miter";
    for (let i = 0; i < count; i++) {
      const s = (i / count + flow) % 1;
      const size = 40 + s * max;
      ctx.strokeStyle = `rgba(${s < 0.5 ? HALO : EMBER}, ${Math.sin(Math.PI * s) * 0.85})`;
      this.chevron(ctx, cx, cy, size, skew);
    }
    this.ripples = this.ripples.filter((r) => t - r.born < 2.4);
    for (const r of this.ripples) {
      const s = (t - r.born) / 2.4;
      ctx.strokeStyle = `rgba(${GOLD}, ${(1 - s) * 0.8})`;
      this.chevron(ctx, r.x, r.y + 20, 30 + s * 260, skew);
    }
    ctx.fillStyle = `rgb(${BONE})`;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 2.4, 0, MathUtil.TAU);
    ctx.fill();
  }
}

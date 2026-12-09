import type { IDisposable } from "../core/Disposable";
import { MathUtil } from "../core/MathUtil";
import { AURA_FRAGMENT, AURA_VERTEX } from "./shaders";

export interface AuraFrame {
  time: number;
  mouseX: number;
  mouseY: number;
  scroll: number;
}

/**
 * Fullscreen fragment shader renderer with adaptive resolution. If the frame
 * rate drops the internal resolution scales down so interaction stays fluid.
 */
export class AuraRenderer implements IDisposable {
  /** Current internal resolution multiplier, readable for diagnostics. */
  quality = 1;

  private readonly gl: WebGLRenderingContext;
  private readonly program: WebGLProgram;
  private readonly uniforms: Record<"res" | "time" | "mouse" | "scroll" | "motion", WebGLUniformLocation | null>;
  private readonly buffer: WebGLBuffer;
  private width = 0;
  private height = 0;
  private slowFrames = 0;
  private readonly maxDpr: number;
  private readonly motion: number;

  static isSupported(): boolean {
    try {
      const probe = document.createElement("canvas");
      return Boolean(probe.getContext("webgl"));
    } catch {
      return false;
    }
  }

  constructor(
    private readonly canvas: HTMLCanvasElement,
    reducedMotion: boolean,
  ) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL is not available");
    this.gl = gl;
    this.motion = reducedMotion ? 0.15 : 1;
    this.maxDpr = Math.min(window.devicePixelRatio || 1, 1.75);

    this.program = this.link(AURA_VERTEX, AURA_FRAGMENT);
    gl.useProgram(this.program);

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("Unable to allocate buffer");
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.program, "aPosition");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.uniforms = {
      res: gl.getUniformLocation(this.program, "uRes"),
      time: gl.getUniformLocation(this.program, "uTime"),
      mouse: gl.getUniformLocation(this.program, "uMouse"),
      scroll: gl.getUniformLocation(this.program, "uScroll"),
      motion: gl.getUniformLocation(this.program, "uMotion"),
    };
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const scale = this.maxDpr * this.quality;
    const w = Math.max(2, Math.round(rect.width * scale));
    const h = Math.max(2, Math.round(rect.height * scale));
    if (w === this.width && h === this.height) return;
    this.width = this.canvas.width = w;
    this.height = this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  render(frame: AuraFrame, fps: number): void {
    this.adapt(fps);
    const gl = this.gl;
    gl.uniform2f(this.uniforms.res, this.width, this.height);
    gl.uniform1f(this.uniforms.time, frame.time);
    gl.uniform2f(this.uniforms.mouse, frame.mouseX, 1 - frame.mouseY);
    gl.uniform1f(this.uniforms.scroll, MathUtil.clamp(frame.scroll, 0, 1.5));
    gl.uniform1f(this.uniforms.motion, this.motion);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private adapt(fps: number): void {
    if (fps < 42) this.slowFrames++;
    else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 90 && this.quality > 0.55) {
      this.quality = Math.max(0.55, this.quality - 0.15);
      this.slowFrames = 0;
      this.resize();
    }
  }

  private link(vertexSrc: string, fragmentSrc: string): WebGLProgram {
    const gl = this.gl;
    const vs = this.compile(gl.VERTEX_SHADER, vertexSrc);
    const fs = this.compile(gl.FRAGMENT_SHADER, fragmentSrc);
    const program = gl.createProgram();
    if (!program) throw new Error("Unable to create program");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return program;
  }

  private compile(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Unable to create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compile failed");
    }
    return shader;
  }
}

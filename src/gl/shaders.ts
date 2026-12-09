export const AURA_VERTEX = /* glsl */ `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * Aura field. Nested chevrons (the brand apex) are bent by domain warped noise
 * so they read as silk light. The pointer adds a warm bloom and scroll pushes
 * the field upward and fades it out.
 */
export const AURA_FRAGMENT = /* glsl */ `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uMotion;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

float chevrons(vec2 q, float phase) {
  // Level sets of the distance to the apex ridge are nested chevrons.
  float g = abs(q.x) * 0.95 - q.y;
  float bands = 0.5 + 0.5 * sin(g * 11.0 - uTime * 0.26 * uMotion + phase);
  return pow(bands, 8.0);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float aspect = uRes.x / uRes.y;
  float t = uTime * 0.045 * uMotion;

  vec2 mouse = (uMouse - 0.5) * vec2(aspect, 1.0);

  // Apex sits right of centre on wide screens, centred and high on phones.
  vec2 apex = vec2(mix(0.0, 0.32, smoothstep(0.9, 1.7, aspect)), mix(0.12, 0.18, smoothstep(0.6, 1.2, aspect)) + uScroll * 0.5);
  vec2 q = p - apex;

  vec2 warp = vec2(fbm(q * 1.3 + vec2(t, -t)), fbm(q * 1.3 + vec2(-t, t) + 4.7));
  q += (warp - 0.5) * 0.5;
  q += mouse * 0.05;

  // Dispersion: each channel reads the field at a slightly different phase.
  vec3 lines = vec3(chevrons(q, -0.16), chevrons(q, 0.0), chevrons(q, 0.16));

  float g = abs(q.x) * 0.95 - q.y;
  float falloff = exp(-max(g + 0.1, 0.0) * 1.5) * smoothstep(-1.2, 0.2, g + 0.9);
  float halo = exp(-length(q + vec2(0.0, 0.05)) * 2.0);
  float bloom = exp(-length(p - mouse) * 3.6);

  // Bone ground with one cold light source.
  vec3 bone = vec3(0.902, 0.890, 0.855);
  vec3 diamond = vec3(0.58, 0.74, 0.847);
  vec3 light = vec3(0.957, 0.984, 1.0);
  vec3 ink = vec3(0.030, 0.035, 0.043);

  vec3 col = bone;
  col = mix(col, diamond, halo * 0.5);
  col = mix(col, light, pow(halo, 3.0) * 0.8);
  col = mix(col, light, bloom * 0.45);

  // Hairlines in ink, fading with distance from the light.
  col = mix(col, ink, clamp(lines * falloff * 0.5, 0.0, 0.6));

  float fade = smoothstep(0.0, 1.0, uScroll);
  col = mix(col, bone, fade * 0.9);

  float vig = smoothstep(1.4, 0.3, length(p * vec2(0.8, 1.0)));
  col *= mix(0.9, 1.0, vig);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.035;
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/**
 * Atom's optical glass, ported from its own shader (qml/Atom/liquid_glass.frag) to WebGL2 for
 * the Palette & Material Lab: Liquid glass (plano-convex bevel, Snell refraction with Cauchy RGB
 * dispersion, Schlick Fresnel) and Aurora silk, drawn behind the lab's specimen card and optical
 * medallion. Costs 0% GPU while idle: only redraws when the wallpaper, scheme, material or size changes.
 */
import type { Scheme } from '../lib/atom-engine';

const VERT = `#version 300 es
in vec2 aCorner;
uniform vec4 uRect;      // x, y, w, h in canvas px (top-left origin)
uniform vec2 uCanvas;
out vec2 vUv;
void main(){
  vUv = aCorner;
  vec2 p = uRect.xy + aCorner * uRect.zw;
  gl_Position = vec4(p.x / uCanvas.x * 2.0 - 1.0, 1.0 - p.y / uCanvas.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 boxSize, rectPos, screenSize;
uniform float bevel, dpr, glassAlpha, frostMix, isLight, mode;
uniform vec4 radii, tintColor, rimA, rimB, rimC, uCover;
uniform sampler2D sharpTex, blurTex;
const float IOR_R = 0.635; const float IOR_G = 0.658; const float IOR_B = 0.682;
float sdRoundBox4(vec2 p, vec2 b, vec4 r){
  float cr = (p.y < 0.0) ? ((p.x < 0.0) ? r.x : r.y) : ((p.x < 0.0) ? r.w : r.z);
  cr = min(cr, min(b.x, b.y));
  vec2 q = abs(p) - b + vec2(cr);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - cr;
}
vec2 gradRoundBox4(vec2 p, vec2 b, vec4 r){
  float e = 0.5;
  vec2 g = vec2(sdRoundBox4(p + vec2(e, 0.0), b, r) - sdRoundBox4(p - vec2(e, 0.0), b, r),
                sdRoundBox4(p + vec2(0.0, e), b, r) - sdRoundBox4(p - vec2(0.0, e), b, r));
  float len = length(g);
  return len > 1e-4 ? g / len : vec2(0.0, -1.0);
}
vec3 liftVibrancy(vec3 c, float sat){ float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return clamp(mix(vec3(l), c, sat), 0.0, 1.0); }
vec2 reflectUv(vec2 u){ vec2 m = mod(abs(u), 2.0); return clamp(1.0 - abs(1.0 - m), vec2(0.002), vec2(0.998)); }
vec2 cov(vec2 u){ return clamp(u * uCover.xy + uCover.zw, vec2(0.0), vec2(1.0)); }
void main(){
  vec2 p = vUv * boxSize;
  vec2 halfB = boxSize * 0.5;
  vec2 lp = p - halfB;
  float aa = 0.75 / max(dpr, 1.0);
  float d = sdRoundBox4(lp, halfB, radii);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  if (mask < 0.002) { fragColor = vec4(0.0); return; }
  vec2 n2 = gradRoundBox4(lp, halfB, radii);
  float bw = max(bevel, 4.0);
  float t = clamp(-d / bw, 0.0, 1.0);
  float u = 1.0 - t;
  vec2 baseUv = (rectPos + p) / max(screenSize, vec2(1.0));
  vec3 accentGrad = mix(mix(rimA.rgb, rimC.rgb, clamp(vUv.x * 1.4, 0.0, 1.0)), rimB.rgb, vUv.x);
  float rimStroke = smoothstep(-2.0, -0.4, d) * (1.0 - smoothstep(-0.4, 0.7, d));
  float topWeight = clamp(0.85 - vUv.y * 0.55, 0.2, 1.0);
  float innerShadow = smoothstep(-bw * 0.55, -bw * 0.18, d) * (1.0 - smoothstep(-bw * 0.18, -0.8, d));
  if (mode > 0.5) {
    vec2 w = vUv - 0.5;
    vec2 q = w + vec2(sin(w.y * 3.1 + w.x * 1.4) * 0.08, cos(w.x * 2.6 - w.y * 1.7) * 0.07);
    float g1 = exp(-dot(q - vec2(-0.34, -0.18), q - vec2(-0.34, -0.18)) * 5.2);
    float g2 = exp(-dot(q - vec2(0.04, 0.22), q - vec2(0.04, 0.22)) * 5.8);
    float g3 = exp(-dot(q - vec2(0.36, -0.12), q - vec2(0.36, -0.12)) * 5.2);
    vec3 silk = tintColor.rgb;
    float sK = isLight > 0.5 ? 0.36 : 0.44;
    silk = mix(silk, liftVibrancy(rimA.rgb, 1.35), clamp(g1 * sK, 0.0, 0.60));
    silk = mix(silk, liftVibrancy(rimC.rgb, 1.35), clamp(g2 * sK * 0.88, 0.0, 0.54));
    silk = mix(silk, liftVibrancy(rimB.rgb, 1.35), clamp(g3 * sK, 0.0, 0.60));
    if (isLight < 0.5) {
      float peak = sqrt(dot(silk * silk, vec3(0.2126, 0.7152, 0.0722)));
      silk *= min(1.0, 0.34 / max(peak, 0.01));
    }
    vec3 col = silk + vec3(1.0) * smoothstep(0.55, 0.0, vUv.y) * (isLight > 0.5 ? 0.14 : 0.05);
    col += mix(vec3(1.0), accentGrad, 0.45) * (rimStroke * topWeight * (isLight > 0.5 ? 0.65 : 0.52));
    float outA = mask;
    fragColor = vec4(clamp(col, 0.0, 1.0) * outA, outA);
    return;
  }
  float slope = clamp((u * u * 2.15) / sqrt(max(1.0 - u * u * 0.86, 0.09)), 0.0, 2.8);
  vec2 dome = (lp / max(halfB, vec2(1.0))) * 0.06;
  vec3 N = normalize(vec3(n2 * slope + dome, 1.0));
  vec3 I = vec3(0.0, 0.0, -1.0);
  vec3 refR = refract(I, N, IOR_R), refG = refract(I, N, IOR_G), refB = refract(I, N, IOR_B);
  vec2 pxOffset = vec2(bw * 1.45) / max(screenSize, vec2(1.0));
  float chromaK = 1.0 + 1.65 * u;
  vec2 uvG = reflectUv(baseUv + refG.xy * pxOffset);
  vec2 uvR = reflectUv(baseUv + mix(refG.xy, refR.xy, chromaK) * pxOffset);
  vec2 uvB = reflectUv(baseUv + mix(refG.xy, refB.xy, chromaK) * pxOffset);
  vec3 sharpCol = vec3(texture(sharpTex, cov(uvR)).r, texture(sharpTex, cov(uvG)).g, texture(sharpTex, cov(uvB)).b);
  vec3 blurCol = vec3(texture(blurTex, cov(uvR)).r, texture(blurTex, cov(uvG)).g, texture(blurTex, cov(uvB)).b);
  float localFrost = clamp(frostMix * (0.26 + 0.74 * smoothstep(0.0, 0.85, t)), 0.0, 1.0);
  vec3 glassCol = liftVibrancy(mix(sharpCol, blurCol, localFrost), 1.24);
  vec3 bodyCol = mix(glassCol, tintColor.rgb, tintColor.a);
  float NdotV = clamp(N.z, 0.0, 1.0);
  float fresnel = 0.04 + 0.96 * pow(1.0 - NdotV, 3.8);
  vec3 H1 = normalize(normalize(vec3(-0.48, -0.82, 0.42)) + vec3(0.0, 0.0, 1.0));
  vec3 H2 = normalize(normalize(vec3(0.55, 0.76, 0.35)) + vec3(0.0, 0.0, 1.0));
  float spec1 = pow(max(dot(N, H1), 0.0), 34.0);
  float spec2 = pow(max(dot(N, H2), 0.0), 22.0);
  float sheen = smoothstep(0.55, 0.0, vUv.y) * (isLight > 0.5 ? 0.14 : 0.075);
  vec3 col = bodyCol;
  col *= (1.0 - innerShadow * (isLight > 0.5 ? 0.07 : 0.14));
  col += vec3(1.0) * (sheen + spec1 * (isLight > 0.5 ? 0.55 : 0.48));
  col += mix(vec3(1.0), accentGrad, 0.45) * (spec2 * (isLight > 0.5 ? 0.22 : 0.24));
  col += mix(vec3(1.0), accentGrad, 0.28) * (fresnel * (isLight > 0.5 ? 0.40 : 0.38));
  col += mix(vec3(1.0), accentGrad, 0.38) * (rimStroke * topWeight * (isLight > 0.5 ? 0.68 : 0.54));
  float outAlpha = clamp(glassAlpha + fresnel * 0.32 + rimStroke * 0.42 + spec1 * 0.35, 0.0, 1.0) * mask;
  fragColor = vec4(clamp(col, 0.0, 1.0) * outAlpha, outAlpha);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export async function createGlass(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const none = { ok: false, setWallpaper() {}, setScheme() {}, setMode() {}, draw() {}, resize() {} };
  if (!gl) return none;

  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return none;
  gl.getAttachedShaders(prog)?.forEach((sh) => gl.deleteShader(sh));
  gl.useProgram(prog);
  const locations = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(prog, name));
    return locations.get(name)!;
  };
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    document.documentElement.removeAttribute('data-glass-live');
  });

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aCorner');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const makeTex = (unit: number) => {
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 20, 255]));
    return tex;
  };
  const sharpTex = makeTex(0);
  const blurTex = makeTex(1);
  gl.uniform1i(u('sharpTex'), 0);
  gl.uniform1i(u('blurTex'), 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let mode: 0 | 1 | null = null;
  let size: [number, number] = [1, 1];
  let scheme: Scheme | null = null;
  let dpr = 1;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(stage.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(stage.clientHeight * dpr));
    draw();
  }

  function setWallpaper(src: HTMLImageElement | ImageBitmap | null) {
    if (!src) return;
    const w = 'naturalWidth' in src ? src.naturalWidth : src.width;
    const h = 'naturalHeight' in src ? src.naturalHeight : src.height;
    if (!w || !h) return;
    size = [w, h];
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, sharpTex);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, src);
    const small = document.createElement('canvas');
    small.width = 240;
    small.height = Math.max(1, Math.round((240 * h) / w));
    const ctx = small.getContext('2d')!;
    if ('filter' in CanvasRenderingContext2D.prototype) {
      ctx.filter = 'blur(5px)';
      ctx.drawImage(src, -8, -8, small.width + 16, small.height + 16);
    } else {
      const tiny = document.createElement('canvas');
      tiny.width = 40;
      tiny.height = Math.max(1, Math.round((40 * h) / w));
      tiny.getContext('2d')!.drawImage(src, 0, 0, tiny.width, tiny.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tiny, 0, 0, small.width, small.height);
    }
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, blurTex);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, small);
    draw();
  }

  function draw() {
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    if (mode === null || !scheme || lost) return;
    const d = stage.getBoundingClientRect();
    const W = d.width;
    const H = d.height;
    if (!W || !H) return;
    const s = Math.max(W / size[0], H / size[1]);
    const sx = W / (size[0] * s);
    const sy = H / (size[1] * s);
    gl!.uniform4f(u('uCover'), sx, sy, (1 - sx) / 2, (1 - sy) / 2);
    gl!.uniform2f(u('uCanvas'), canvas.width, canvas.height);
    gl!.uniform2f(u('screenSize'), W, H);
    gl!.uniform1f(u('dpr'), dpr);
    gl!.uniform1f(u('mode'), mode);
    gl!.uniform1f(u('isLight'), scheme.light ? 1 : 0);
    const tint = rgb(scheme.surface);
    gl!.uniform4f(u('rimA'), ...(rgb(scheme.primary) as [number, number, number]), 1);
    gl!.uniform4f(u('rimB'), ...(rgb(scheme.tertiary) as [number, number, number]), 1);
    gl!.uniform4f(u('rimC'), ...(rgb(scheme.secondary) as [number, number, number]), 1);
    gl!.uniform1f(u('glassAlpha'), mode === 1 ? 0.92 : 0.95);
    for (const el of stage.querySelectorAll<HTMLElement>('[data-glass-surface]')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const isCircle = el.dataset.glassSurface === 'circle';
      const x = r.left - d.left;
      const y = r.top - d.top;
      const rad = isCircle ? Math.min(r.width, r.height) * 0.5 : 18;
      gl!.uniform4f(u('uRect'), x * dpr, y * dpr, r.width * dpr, r.height * dpr);
      gl!.uniform2f(u('boxSize'), r.width, r.height);
      gl!.uniform2f(u('rectPos'), x, y);
      gl!.uniform4f(u('radii'), rad, rad, rad, rad);
      gl!.uniform1f(u('bevel'), isCircle ? 16 : 14);
      gl!.uniform1f(u('frostMix'), isCircle ? 0.36 : 0.58);
      gl!.uniform4f(u('tintColor'), tint[0], tint[1], tint[2], scheme.light ? (isCircle ? 0.42 : 0.68) : isCircle ? 0.34 : 0.62);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    }
  }

  resize();
  return {
    ok: true,
    setWallpaper,
    setScheme(s: Scheme) {
      scheme = s;
      draw();
    },
    setMode(m: 0 | 1 | null) {
      mode = m;
      document.documentElement.toggleAttribute('data-glass-live', m !== null && !lost);
      draw();
    },
    draw,
    resize,
  };
}

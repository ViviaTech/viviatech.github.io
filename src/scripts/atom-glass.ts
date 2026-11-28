/**
 * Atom Plasma's optical glass, ported from its own shader (qml/Atom/liquid_glass.frag) to WebGL2 for
 * the page's live desk: Liquid glass (a plano-convex bevel, Snell refraction with Cauchy RGB
 * dispersion, Schlick-style Fresnel) and Aurora silk, drawn behind the islands while the bar sits on
 * the desk, sampling the same wallpaper with the same cover fit. Like Atom, it costs nothing at rest:
 * it only draws when the wallpaper, the scheme, the material or the bar's position changes.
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

// The fragment shader is Atom's, with Qt's inputs renamed and the wallpaper sampled through a
// cover-fit mapping (uCover), since the page shows the wallpaper with object-fit: cover.
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 boxSize, rectPos, screenSize;
uniform float bevel, dpr, glassAlpha, frostMix, isLight, isJewel, flatBottom, mode;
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
  float extB = flatBottom > 0.5 ? bevel * 2.0 : 0.0;
  float extL = (flatBottom > 0.5 && radii.x < 0.5) ? bevel * 2.0 : 0.0;
  float extR = (flatBottom > 0.5 && radii.y < 0.5) ? bevel * 2.0 : 0.0;
  vec2 bevelB = vec2(halfB.x + (extL + extR) * 0.5, halfB.y + extB);
  vec2 bevelP = vec2(lp.x - (extR - extL) * 0.5, lp.y - extB);
  vec4 bevelR = flatBottom > 0.5 ? vec4(radii.x, radii.y, 0.0, 0.0) : radii;
  float dBevel = sdRoundBox4(bevelP, bevelB, bevelR);
  vec2 n2 = gradRoundBox4(bevelP, bevelB, bevelR);
  float bw = max(bevel, 4.0);
  float t = clamp(-dBevel / bw, 0.0, 1.0);
  float u = 1.0 - t;
  vec2 baseUv = (rectPos + p) / max(screenSize, vec2(1.0));
  vec3 accentGrad = mix(rimA.rgb, rimB.rgb, vUv.x);
  float rimStroke = smoothstep(-2.0, -0.4, dBevel) * (1.0 - smoothstep(-0.4, 0.7, dBevel));
  float topWeight = clamp(0.85 - vUv.y * 0.55, 0.2, 1.0);
  float innerShadow = smoothstep(-bw * 0.55, -bw * 0.18, dBevel) * (1.0 - smoothstep(-bw * 0.18, -0.8, dBevel));
  if (mode > 0.5) {
    vec2 w = vUv - 0.5;
    float g1 = exp(-dot(w - vec2(-0.34, -0.18), w - vec2(-0.34, -0.18)) * 5.2);
    float g2 = exp(-dot(w - vec2(0.04, 0.22), w - vec2(0.04, 0.22)) * 5.8);
    float g3 = exp(-dot(w - vec2(0.36, -0.12), w - vec2(0.36, -0.12)) * 5.2);
    vec3 baseFrost = liftVibrancy(texture(blurTex, cov(reflectUv(baseUv))).rgb, 1.15);
    vec3 silk = mix(tintColor.rgb, baseFrost, isLight > 0.5 ? 0.22 : 0.16);
    float sK = isLight > 0.5 ? 0.38 : 0.48;
    silk = mix(silk, liftVibrancy(rimA.rgb, 1.35), clamp(g1 * sK, 0.0, 0.62));
    silk = mix(silk, liftVibrancy(rimC.rgb, 1.35), clamp(g2 * sK * 0.88, 0.0, 0.56));
    silk = mix(silk, liftVibrancy(rimB.rgb, 1.35), clamp(g3 * sK, 0.0, 0.62));
    if (isJewel > 0.5) silk = mix(silk, accentGrad * 0.80, 0.68);
    vec3 col = silk + vec3(1.0) * smoothstep(0.55, 0.0, vUv.y) * (isLight > 0.5 ? 0.18 : 0.09);
    col += mix(vec3(1.0), accentGrad, 0.45) * (rimStroke * topWeight * (isLight > 0.5 ? 0.65 : 0.52));
    float outA = clamp(glassAlpha + rimStroke * 0.35, 0.0, 1.0) * mask;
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
  vec3 bodyCol = isJewel > 0.5 ? mix(glassCol, accentGrad * 0.72, 0.70) : mix(glassCol, tintColor.rgb, tintColor.a);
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
  col += mix(vec3(1.0), accentGrad, isJewel > 0.5 ? 0.2 : 0.35) * (rimStroke * topWeight * (isLight > 0.5 ? 0.68 : 0.52));
  float outAlpha = clamp(glassAlpha + fresnel * 0.32 + rimStroke * 0.42 + spec1 * 0.35, 0.0, 1.0) * mask;
  fragColor = vec4(clamp(col, 0.0, 1.0) * outAlpha, outAlpha);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export async function createGlass(canvas: HTMLCanvasElement, desk: HTMLElement, bar: HTMLElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const none = { ok: false, setWallpaper() {}, setScheme() {}, setMode() {}, setActive() {}, draw() {}, resize() {} };
  if (!gl) return none;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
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
  // If the browser takes the context back (memory pressure, a GPU reset), the islands fall back to CSS.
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
  let active = true;
  let size: [number, number] = [1, 1];
  let scheme: Scheme | null = null;
  let dpr = 1;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(desk.clientWidth * dpr);
    canvas.height = Math.round(desk.clientHeight * dpr);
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
    // The frosted copy: a small, blurred version of the same picture.
    const small = document.createElement('canvas');
    small.width = 240;
    small.height = Math.max(1, Math.round((240 * h) / w));
    const ctx = small.getContext('2d')!;
    if ('filter' in CanvasRenderingContext2D.prototype) {
      ctx.filter = 'blur(5px)';
      ctx.drawImage(src, -8, -8, small.width + 16, small.height + 16);
    } else {
      // No canvas filters (older Safari): a tiny copy scaled back up blurs nearly as well.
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
    if (mode === null || !active || !scheme || lost) return;
    const d = desk.getBoundingClientRect();
    const W = d.width;
    const H = d.height;
    // object-fit: cover, as uv scale and offset into the wallpaper.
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
    gl!.uniform4f(u('tintColor'), tint[0], tint[1], tint[2], scheme.light ? 0.34 : 0.26);
    gl!.uniform4f(u('rimA'), ...(rgb(scheme.primary) as [number, number, number]), 1);
    gl!.uniform4f(u('rimB'), ...(rgb(scheme.tertiary) as [number, number, number]), 1);
    gl!.uniform4f(u('rimC'), ...(rgb(scheme.secondary) as [number, number, number]), 1);
    gl!.uniform1f(u('glassAlpha'), mode === 1 ? 0.9 : 0.94);
    gl!.uniform1f(u('frostMix'), 0.35);
    gl!.uniform1f(u('flatBottom'), 1);
    gl!.uniform1f(u('bevel'), 11);
    for (const isl of bar.querySelectorAll<HTMLElement>('.isl')) {
      const r = isl.getBoundingClientRect();
      if (!r.width || r.bottom < d.top || r.top > d.bottom) continue;
      const x = r.left - d.left;
      const y = r.top - d.top;
      gl!.uniform4f(u('uRect'), x * dpr, y * dpr, r.width * dpr, r.height * dpr);
      gl!.uniform2f(u('boxSize'), r.width, r.height);
      gl!.uniform2f(u('rectPos'), x, y);
      gl!.uniform4f(u('radii'), 16, 16, 0, 0);
      gl!.uniform1f(u('isJewel'), isl.classList.contains('isl--jewel') ? 1 : 0);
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
      draw();
    },
    setActive(on: boolean) {
      active = on;
      document.documentElement.toggleAttribute('data-glass-live', on && mode !== null && !lost);
      draw();
    },
    draw,
    resize,
  };
}

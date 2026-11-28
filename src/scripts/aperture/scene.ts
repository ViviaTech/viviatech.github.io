/**
 * The Aperture: the homepage's one object. A colossal machined ring with the logo's structure (a
 * continuous band, and an outer bezel cut into five arcs at the logo's own gap angles), dark metal lit
 * only at its bevels, with a thin light channel along the band carrying the logo's gradient. The camera
 * flies a path keyed to the homepage's sections; the pointer moves the key light and tilts the ring a
 * little. Raw WebGL2, no post-processing, and it only renders while something is changing.
 */

type Vec3 = [number, number, number];

// ---- Small matrix helpers (column-major, like GL) ------------------------------------------------

type Mat4 = Float32Array;
const mat = () => new Float32Array(16);

function multiply(a: Mat4, b: Mat4, out = mat()) {
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return out;
}

function perspective(fovy: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovy / 2);
  const m = mat();
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function lookAt(eye: Vec3, target: Vec3, roll: number) {
  const z = norm(sub(eye, target));
  const up0: Vec3 = [Math.sin(roll), Math.cos(roll), 0];
  const x = norm(cross(up0, z));
  const y = cross(z, x);
  const m = mat();
  m.set([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
  return m;
}

/** Rotation about X by a, then about the ring's own axis (Z) by b, then a translation. */
function model(tilt: number, spin: number, yaw: number, t: Vec3) {
  const ca = Math.cos(tilt), sa = Math.sin(tilt), cb = Math.cos(spin), sb = Math.sin(spin), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const rz = mat();
  rz.set([cb, sb, 0, 0, -sb, cb, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const rx = mat();
  rx.set([1, 0, 0, 0, 0, ca, sa, 0, 0, -sa, ca, 0, 0, 0, 0, 1]);
  const ry = mat();
  ry.set([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, t[0], t[1], t[2], 1]);
  return multiply(ry, multiply(rx, rz));
}

// ---- Geometry ---------------------------------------------------------------------------------

/** The ring's proportions come from the logo (Logo.astro): band r 297 / stroke 33, arcs r 359 / 17. */
const BAND_R = 10;
const BAND_W = 1.11;
const BAND_D = 0.62;
const ARC_R = 12.09;
const ARC_W = 0.57;
const ARC_D = 0.42;
const GAPS = [18, 90, 162, 234, 306];
const HALF_GAP = 7.6;
const CHANNEL_W = 0.07;

/** A rounded-rectangle cross-section in (radial, axial), counter-clockwise, with outward normals. */
function profile(w: number, d: number, bevel: number, steps = 4) {
  const pts: { p: [number, number]; n: [number, number] }[] = [];
  const corners: [number, number, number][] = [
    [w / 2 - bevel, d / 2 - bevel, 0],
    [-w / 2 + bevel, d / 2 - bevel, 90],
    [-w / 2 + bevel, -d / 2 + bevel, 180],
    [w / 2 - bevel, -d / 2 + bevel, 270],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180;
      const n: [number, number] = [Math.cos(a), Math.sin(a)];
      pts.push({ p: [cx + n[0] * bevel, cy + n[1] * bevel], n });
    }
  }
  return pts;
}

interface Mesh {
  pos: number[];
  nor: number[];
  idx: number[];
}

/** Sweep a profile around the Z axis from a0 to a1 (degrees), with flat end caps when it's an arc. */
function sweep(mesh: Mesh, radius: number, w: number, d: number, bevel: number, a0: number, a1: number, segs: number, caps: boolean) {
  const prof = profile(w, d, bevel);
  const ring = prof.length;
  const base = mesh.pos.length / 3;
  for (let s = 0; s <= segs; s++) {
    const a = ((a0 + ((a1 - a0) * s) / segs) * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (const { p, n } of prof) {
      const r = radius + p[0];
      mesh.pos.push(r * ca, r * sa, p[1]);
      mesh.nor.push(n[0] * ca, n[0] * sa, n[1]);
    }
  }
  for (let s = 0; s < segs; s++)
    for (let i = 0; i < ring; i++) {
      const a = base + s * ring + i, b = base + s * ring + ((i + 1) % ring);
      const c = a + ring, e = b + ring;
      mesh.idx.push(a, c, b, b, c, e);
    }
  if (!caps) return;
  for (const [angle, sign] of [[a0, -1], [a1, 1]] as const) {
    const a = (angle * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa * sign, ny = ca * sign;
    const start = mesh.pos.length / 3;
    for (const { p } of prof) {
      const r = radius + p[0];
      mesh.pos.push(r * ca, r * sa, p[1]);
      mesh.nor.push(nx, ny, 0);
    }
    for (let i = 1; i < ring - 1; i++) mesh.idx.push(start, start + i + (sign > 0 ? 0 : 1), start + i + (sign > 0 ? 1 : 0));
  }
}

function ringMesh(): Mesh {
  const mesh: Mesh = { pos: [], nor: [], idx: [] };
  sweep(mesh, BAND_R, BAND_W, BAND_D, 0.07, 0, 360, 720, false);
  GAPS.forEach((gap) => sweep(mesh, ARC_R, ARC_W, ARC_D, 0.05, gap + HALF_GAP, gap + 72 - HALF_GAP, 120, true));
  return mesh;
}

/** The light channel: a thin flat strip on the band's front face (and its soft spill, wider). */
function stripMesh(width: number, z: number): Mesh {
  const mesh: Mesh = { pos: [], nor: [], idx: [] };
  const segs = 720;
  for (let s = 0; s <= segs; s++) {
    const a = (s / segs) * Math.PI * 2;
    for (const side of [-1, 1]) {
      const r = BAND_R + (side * width) / 2;
      mesh.pos.push(r * Math.cos(a), r * Math.sin(a), z);
      mesh.nor.push(side, 0, 0); // x carries the side (-1..1) for the spill falloff
    }
  }
  for (let s = 0; s < segs; s++) {
    const a = s * 2;
    mesh.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return mesh;
}

// ---- Shaders ----------------------------------------------------------------------------------

const GRADIENT = /* glsl */ `
vec3 grad(float t){
  vec3 c0=vec3(0.,.961,.922),c1=vec3(.165,.549,1.),c2=vec3(.541,.424,.941),c3=vec3(.961,.431,.859);
  return t<.36?mix(c0,c1,t/.36):t<.66?mix(c1,c2,(t-.36)/.3):mix(c2,c3,(t-.66)/.34);
}`;

const VERT = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
uniform mat4 uModel,uViewProj;
out vec3 vPos,vNor,vLocal,vLocalNor;
void main(){
  vec4 w=uModel*vec4(aPos,1.);
  vPos=w.xyz;vNor=mat3(uModel)*aNor;vLocal=aPos;vLocalNor=aNor;
  gl_Position=uViewProj*w;
}`;

/**
 * Shared tail: distance fog into the page, a brightness cap behind the page's text blocks (so copy
 * always sits on near-black), and a dither against banding.
 */
const FINISH = /* glsl */ `
uniform vec3 uBg;uniform float uFog,uFogNear,uCap,uExposure;
uniform vec4 uRects[16];uniform int uRectCount;uniform float uFeather;
vec4 finish(vec3 col,float dist){
  col*=uExposure;
  col=mix(uBg,col,exp(-max(dist-uFogNear,0.)*uFog));
  vec2 f=gl_FragCoord.xy;float m=0.;
  for(int i=0;i<16;i++){
    if(i>=uRectCount)break;
    vec4 r=uRects[i];
    vec2 d=max(max(r.xy-f,f-r.zw),0.);
    m=max(m,1.-smoothstep(0.,uFeather,length(d)));
  }
  float peak=max(max(col.r,col.g),col.b);
  col*=mix(1.,min(1.,uCap/max(peak,1e-4)),m);
  col+=(fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  return vec4(col,1.);
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vPos,vNor,vLocal,vLocalNor;
out vec4 o;
uniform vec3 uCam,uLight,uTint;
${GRADIENT}
${FINISH}
void main(){
  vec3 N=normalize(vNor),V=normalize(uCam-vPos),L=normalize(uLight),H=normalize(L+V);
  float ndv=max(dot(N,V),0.),ndh=max(dot(N,H),0.);
  float r=length(vLocal.xy);
  vec3 ch=grad(clamp(.5-vLocal.y/24.,0.,1.));
  vec3 base=vec3(.014,.017,.026);
  vec3 R=reflect(-V,N);
  // Dark machined metal in a studio: a broad softbox from the key light, a hard core to it, a dim
  // horizon in the reflections, and a cool sky from above.
  float rl=max(dot(R,L),0.);
  vec3 col=base*(.35+.8*max(dot(N,L),0.));
  col+=vec3(.86,.9,1.)*(pow(rl,10.)*.11+pow(rl,90.)*1.1+pow(ndh,300.)*1.2);
  col+=vec3(.035,.045,.07)*smoothstep(-.15,.5,R.y)*(1.-smoothstep(.5,.95,R.y));
  col+=vec3(.012,.016,.026)*max(N.y,0.);
  // Edges catch the section's hue, leaning toward the channel's colour at that point of the ring.
  col+=pow(1.-ndv,4.)*mix(uTint,ch,.45)*.9;
  // The channel lights the band's front face around it.
  float front=step(.7,vLocalNor.z);
  col+=front*ch*exp(-pow((r-${BAND_R.toFixed(2)})/.24,2.))*.3;
  // Engraved ticks near the band's outer edge: every 2°, longer every 10°. Seen only in light.
  float a=atan(vLocal.y,vLocal.x)*57.29578+360.;
  float minor=1.-smoothstep(.0,.06,abs(fract(a/2.)-.5)*2.-.94);
  float major=1.-smoothstep(.0,.03,abs(fract(a/10.)-.5)*2.-.97);
  float band=step(${(BAND_R + 0.3).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  float bandLong=step(${(BAND_R + 0.18).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  col+=front*(minor*band*.5+major*bandLong)*(.025+pow(ndh,10.)*.5)*vec3(.8,.85,1.);
  o=finish(col,length(uCam-vPos));
}`;

const STRIP_FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vPos,vNor,vLocal,vLocalNor;
out vec4 o;
uniform vec3 uCam;uniform float uSpill,uGain;
${GRADIENT}
${FINISH}
void main(){
  vec3 ch=grad(clamp(.5-vLocal.y/24.,0.,1.));
  float s=vLocalNor.x; // -1..1 across the strip
  float k=uSpill>.5?exp(-s*s*5.)*.16:1.-smoothstep(.55,1.,abs(s));
  vec4 c=finish(ch*k*uGain,length(uCam-vPos));
  o=vec4(c.rgb,1.);
}`;

// ---- Choreography -------------------------------------------------------------------------------

/** One camera pose. tilt/spin/yaw rotate the ring (radians); eye/target place the camera. */
export interface Pose {
  eye: Vec3;
  target: Vec3;
  roll: number;
  tilt: number;
  spin: number;
  yaw: number;
  offset: Vec3;
  fov: number;
  tint: Vec3;
  exposure: number;
}

const HUES: Record<string, Vec3> = {
  cyan: [0, 0.961, 0.922],
  azure: [0.165, 0.549, 1],
  violet: [0.541, 0.424, 0.941],
  pink: [0.961, 0.431, 0.859],
};

const deg = (d: number) => (d * Math.PI) / 180;

/** Keyed to the homepage's sections, in order. Tuned by eye in screenshots (see REDESIGN_LOG.md). */
export const POSES: Record<string, Pose> = {
  // Below the hero: out of sight, so the hero stays exactly as it was. It rises into view as you read.
  top: { eye: [0, 6, 24], target: [0, 14, 0], roll: 0, tilt: deg(-90), spin: deg(0), yaw: 0, offset: [0, -6, -4], fov: deg(40), tint: HUES.cyan, exposure: 1 },
  // A horizon of light behind the team.
  about: { eye: [14.5, 2.6, 6], target: [4, -1, -14], roll: 0, tilt: deg(-90), spin: deg(-40), yaw: 0, offset: [0, -2, 0], fov: deg(50), tint: HUES.cyan, exposure: 1 },
  // The ring stands up and passes behind the cards on the right…
  projects: { eye: [0, 0, 30], target: [0, 0, 0], roll: 0, tilt: deg(-20), spin: deg(-30), yaw: deg(-38), offset: [8, 1, 10], fov: deg(45), tint: HUES.azure, exposure: 1 },
  // …swings to the left, between the heading and the list…
  why: { eye: [0, 0, 30], target: [0, 0, 0], roll: 0, tilt: deg(-20), spin: deg(-110), yaw: deg(38), offset: [-9, -1, 10], fov: deg(45), tint: HUES.violet, exposure: 1 },
  // …steps back behind the services, face on…
  services: { eye: [0, 0, 30], target: [0, 0, 0], roll: 0, tilt: deg(-14), spin: deg(-180), yaw: deg(10), offset: [2, -3, -2], fov: deg(45), tint: HUES.pink, exposure: 1 },
  // …lies down as a stage beneath the Journal…
  journal: { eye: [0, 1.6, 19], target: [0, 0, 0], roll: 0, tilt: deg(-90), spin: deg(-240), yaw: 0, offset: [0, -5, 0], fov: deg(46), tint: HUES.azure, exposure: 1 },
  // …and finally faces you, framing the invitation: you look through the aperture.
  contact: { eye: [0, 0, 34], target: [0, 0, 0], roll: 0, tilt: 0, spin: deg(-270), yaw: 0, offset: [-9.5, -1.5, 0], fov: deg(42), tint: HUES.violet, exposure: 1 },
  end: { eye: [0, 0, 34], target: [0, 0, 0], roll: 0, tilt: 0, spin: deg(-290), yaw: 0, offset: [-9.5, -1.5, 0], fov: deg(42), tint: HUES.violet, exposure: 0.35 },
};

const KEYS: (keyof Pose)[] = ['eye', 'target', 'roll', 'tilt', 'spin', 'yaw', 'offset', 'fov', 'tint', 'exposure'];

function flatten(p: Pose) {
  const out: number[] = [];
  for (const k of KEYS) {
    const v = p[k];
    if (Array.isArray(v)) out.push(...v);
    else out.push(v as number);
  }
  return out;
}

function unflatten(v: number[]): Pose {
  let i = 0;
  const take3 = (): Vec3 => [v[i++], v[i++], v[i++]];
  return { eye: take3(), target: take3(), roll: v[i++], tilt: v[i++], spin: v[i++], yaw: v[i++], offset: take3(), fov: v[i++], tint: take3(), exposure: v[i++] };
}

const ease = (t: number) => t * t * (3 - 2 * t);

// ---- The scene ----------------------------------------------------------------------------------

export interface Scene {
  /** Set where the reader is: a continuous index into the anchors (0 = hero, 1 = about …). */
  setProgress(p: number): void;
  /** Pointer in -1..1 (x right, y down), or null when it leaves. */
  setPointer(x: number | null, y: number | null): void;
  /** Text blocks to keep dark behind, in document CSS px: [left, top, right, bottom]. */
  setBlocks(rects: [number, number, number, number][]): void;
  setPaused(paused: boolean): void;
  resize(): void;
  /** Debug: render one exact pose. */
  pose(p: Partial<Pose>): void;
  destroy(): void;
  /** Average frame interval over the first frames (for the quality probe). */
  probe(): Promise<number>;
  /** Milliseconds per frame drawn back to back with a full GPU sync (for measuring, ?perf). */
  bench(frames: number): number;
}

export function createScene(canvas: HTMLCanvasElement, anchors: string[]): Scene | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  // Software renderers (SwiftShader, llvmpipe) can't hold the frame rate: those visitors get the still.
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer) && !/aperture=[^&]*force/.test(location.search)) return null;
  gl.getExtension('KHR_parallel_shader_compile');

  function program(fs: string) {
    const p = gl!.createProgram()!;
    for (const [type, src] of [[gl!.VERTEX_SHADER, VERT], [gl!.FRAGMENT_SHADER, fs]] as const) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      gl!.attachShader(p, s);
    }
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) throw new Error(gl!.getProgramInfoLog(p) ?? 'link failed');
    const u: Record<string, WebGLUniformLocation | null> = {};
    const n = gl!.getProgramParameter(p, gl!.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl!.getActiveUniform(p, i)!.name;
      u[name] = gl!.getUniformLocation(p, name);
    }
    return { p, u };
  }

  function upload(mesh: Mesh) {
    const vao = gl!.createVertexArray()!;
    gl!.bindVertexArray(vao);
    for (const [loc, data] of [[0, mesh.pos], [1, mesh.nor]] as const) {
      const buf = gl!.createBuffer();
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
      gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW);
      gl!.enableVertexAttribArray(loc);
      gl!.vertexAttribPointer(loc, 3, gl!.FLOAT, false, 0, 0);
    }
    const ib = gl!.createBuffer();
    gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, ib);
    gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.idx), gl!.STATIC_DRAW);
    gl!.bindVertexArray(null);
    return { vao, count: mesh.idx.length };
  }

  let body: ReturnType<typeof program>, strip: ReturnType<typeof program>;
  try {
    body = program(FRAG);
    strip = program(STRIP_FRAG);
  } catch {
    return null;
  }
  const ring = upload(ringMesh());
  const channel = upload(stripMesh(CHANNEL_W, BAND_D / 2 + 0.004));
  const spill = upload(stripMesh(0.9, BAND_D / 2 + 0.003));

  const BG: Vec3 = [5 / 255, 7 / 255, 13 / 255];
  let width = 0, height = 0, dpr = 1;
  // Text blocks on the open background, in document CSS px: the shader keeps the ring dim behind them.
  let blocks: [number, number, number, number][] = [];
  const rects = new Float32Array(64);
  let rectCount = 0;
  function updateRects() {
    const y = window.scrollY;
    rectCount = 0;
    for (const [l, t, r, b] of blocks) {
      if (rectCount === 16) break;
      const top = t - y, bottom = b - y;
      if (bottom < -80 || top > height + 80) continue;
      // GL's origin is bottom-left, in device pixels.
      rects.set([l * dpr, (height - bottom) * dpr, r * dpr, (height - top) * dpr], rectCount * 4);
      rectCount++;
    }
  }
  let progress = 0;
  let paused = false;
  let pointer: [number, number] = [0, 0];
  let current = flatten(POSES[anchors[0]] ?? POSES.top);
  let velocity = current.map(() => 0);
  let look: [number, number] = [0, 0];
  let lookVel: [number, number] = [0, 0];
  let override: Pose | null = null;
  let frame = 0;
  let last = 0;
  const times: number[] = [];

  function target() {
    if (override) return flatten(override);
    const i = Math.max(0, Math.min(anchors.length - 1, Math.floor(progress)));
    const j = Math.min(anchors.length - 1, i + 1);
    const t = ease(Math.max(0, Math.min(1, progress - i)));
    const a = flatten(POSES[anchors[i]]), b = flatten(POSES[anchors[j]]);
    return a.map((v, k) => v + (b[k] - v) * t);
  }

  function draw() {
    updateRects();
    const p = unflatten(current);
    const tilt = p.tilt + look[1] * deg(2.5);
    const yaw = p.yaw + look[0] * deg(3);
    const m = model(tilt, p.spin, yaw, p.offset);
    const view = lookAt(p.eye, p.target, p.roll);
    const proj = perspective(p.fov, width / height, 0.5, 200);
    const vp = multiply(proj, view);
    // The key light leans toward the pointer: glints slide along the bevels as it moves.
    const light: Vec3 = norm([0.35 + look[0] * 0.9, 0.75 - look[1] * 0.6, 0.6]);

    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(BG[0], BG[1], BG[2], 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.enable(gl!.DEPTH_TEST);

    const common = (prog: typeof body) => {
      gl!.useProgram(prog.p);
      gl!.uniformMatrix4fv(prog.u.uModel, false, m);
      gl!.uniformMatrix4fv(prog.u.uViewProj, false, vp);
      gl!.uniform3fv(prog.u.uCam, p.eye);
      gl!.uniform3fv(prog.u.uBg, BG);
      gl!.uniform1f(prog.u.uFog, 0.05);
      gl!.uniform1f(prog.u.uFogNear, 12);
      gl!.uniform1f(prog.u.uCap, 0.16);
      gl!.uniform1f(prog.u.uExposure, p.exposure);
      gl!.uniform1f(prog.u.uFeather, 70 * dpr);
      gl!.uniform1i(prog.u.uRectCount, rectCount);
      if (rectCount) gl!.uniform4fv(prog.u['uRects[0]'], rects);
    };

    common(body);
    gl!.uniform3fv(body.u.uLight, light);
    gl!.uniform3fv(body.u.uTint, p.tint);
    gl!.bindVertexArray(ring.vao);
    gl!.drawElements(gl!.TRIANGLES, ring.count, gl!.UNSIGNED_INT, 0);

    // The channel and its spill sit on the band's face: drawn over it, additively for the spill.
    gl!.depthMask(false);
    common(strip);
    gl!.uniform1f(strip.u.uGain, 1.4);
    gl!.uniform1f(strip.u.uSpill, 0);
    gl!.bindVertexArray(channel.vao);
    gl!.drawElements(gl!.TRIANGLES, channel.count, gl!.UNSIGNED_INT, 0);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE);
    gl!.uniform1f(strip.u.uSpill, 1);
    gl!.bindVertexArray(spill.vao);
    gl!.drawElements(gl!.TRIANGLES, spill.count, gl!.UNSIGNED_INT, 0);
    gl!.disable(gl!.BLEND);
    gl!.depthMask(true);
  }

  /** Critically damped springs: the camera glides after the scroll, never overshoots. */
  function step(dt: number) {
    const goal = target();
    const w = 3.2;
    let moving = false;
    for (let k = 0; k < current.length; k++) {
      const x = current[k] - goal[k];
      const v = velocity[k];
      const e = Math.exp(-w * dt);
      const nx = (x + (v + w * x) * dt) * e;
      velocity[k] = (v - w * (v + w * x) * dt) * e;
      current[k] = goal[k] + nx;
      if (Math.abs(nx) > 1e-4 || Math.abs(velocity[k]) > 1e-4) moving = true;
    }
    const lw = 2.6;
    for (let k = 0; k < 2; k++) {
      const x = look[k] - pointer[k];
      const v = lookVel[k];
      const e = Math.exp(-lw * dt);
      const nx = (x + (v + lw * x) * dt) * e;
      lookVel[k] = (v - lw * (v + lw * x) * dt) * e;
      look[k] = pointer[k] + nx;
      if (Math.abs(nx) > 1e-4 || Math.abs(lookVel[k]) > 1e-4) moving = true;
    }
    return moving;
  }

  function tick(now: number) {
    frame = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    if (last) times.push(now - last);
    last = now;
    const moving = step(dt);
    draw();
    if (moving && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  function wake() {
    if (paused) {
      // Paused: jump straight to where the camera should be and draw one still frame.
      current = target();
      velocity = current.map(() => 0);
      look = [0, 0];
      draw();
      return;
    }
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // At most ~2.6 megapixels of backing store: plenty for a soft, dark object.
    const scale = Math.min(1, Math.sqrt(2_600_000 / (width * height * ratio * ratio)));
    dpr = ratio * scale;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    draw();
  }

  document.addEventListener('visibilitychange', wake);
  resize();

  return {
    setProgress(p) {
      progress = p;
      if (!frame) draw();
      wake();
    },
    setPointer(x, y) {
      pointer = x === null || y === null ? [0, 0] : [x, y];
      wake();
    },
    setBlocks(list) {
      blocks = list;
      draw();
    },
    setPaused(value) {
      paused = value;
      wake();
    },
    resize,
    pose(p) {
      override = { ...POSES.top, ...p };
      current = flatten(override);
      velocity = current.map(() => 0);
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wake);
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    },
    bench(frames) {
      const px = new Uint8Array(4);
      const t0 = performance.now();
      for (let i = 0; i < frames; i++) {
        draw();
        gl!.readPixels(0, 0, 1, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, px);
      }
      return (performance.now() - t0) / frames;
    },
    probe() {
      return new Promise((resolve) => {
        const start = performance.now();
        let n = 0;
        const loop = () => {
          draw();
          if (++n < 12) requestAnimationFrame(loop);
          else resolve((performance.now() - start) / n);
        };
        requestAnimationFrame(loop);
      });
    },
  };
}

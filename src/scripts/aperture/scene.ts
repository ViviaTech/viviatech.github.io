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

/** Where the light channel sits: a groove in the band's front face, at the band's mid radius. */
const GROOVE_W = 0.085;
const GROOVE_D = 0.075;

type ProfilePoint = { p: [number, number]; n: [number, number] };

/**
 * A machined cross-section in (radial, axial), counter-clockwise: flat faces with rounded bevels,
 * and (for the band) a sharp-walled groove in the front face. Flat faces get their own normals, so
 * the groove's walls and floor shade crisply.
 */
function profile(w: number, d: number, bevel: number, groove: boolean, steps = 4): ProfilePoint[] {
  const pts: ProfilePoint[] = [];
  const flat = (x0: number, y0: number, x1: number, y1: number, n: [number, number]) => {
    pts.push({ p: [x0, y0], n }, { p: [x1, y1], n });
  };
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = ((from + (90 * i) / steps) * Math.PI) / 180;
      const n: [number, number] = [Math.cos(a), Math.sin(a)];
      pts.push({ p: [cx + n[0] * bevel, cy + n[1] * bevel], n });
    }
  };
  const hw = w / 2, hd = d / 2, g = GROOVE_W / 2;
  flat(hw, -hd + bevel, hw, hd - bevel, [1, 0]);
  arc(hw - bevel, hd - bevel, 0);
  if (groove) {
    flat(hw - bevel, hd, g, hd, [0, 1]);
    flat(g, hd, g, hd - GROOVE_D, [-1, 0]);
    flat(g, hd - GROOVE_D, -g, hd - GROOVE_D, [0, 1]);
    flat(-g, hd - GROOVE_D, -g, hd, [1, 0]);
    flat(-g, hd, -hw + bevel, hd, [0, 1]);
  } else flat(hw - bevel, hd, -hw + bevel, hd, [0, 1]);
  arc(-hw + bevel, hd - bevel, 90);
  flat(-hw, hd - bevel, -hw, -hd + bevel, [-1, 0]);
  arc(-hw + bevel, -hd + bevel, 180);
  flat(-hw + bevel, -hd, hw - bevel, -hd, [0, -1]);
  arc(hw - bevel, -hd + bevel, 270);
  return pts;
}

interface Mesh {
  pos: number[];
  nor: number[];
  idx: number[];
}

/** Sweep a profile around the Z axis from a0 to a1 (degrees), with flat end caps when it's an arc. */
function sweep(mesh: Mesh, radius: number, prof: ProfilePoint[], a0: number, a1: number, segs: number, caps: boolean) {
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
    const start = mesh.pos.length / 3;
    for (const { p } of prof) {
      const r = radius + p[0];
      mesh.pos.push(r * ca, r * sa, p[1]);
      mesh.nor.push(-sa * sign, ca * sign, 0);
    }
    for (let i = 1; i < ring - 1; i++) mesh.idx.push(start, start + i + (sign > 0 ? 0 : 1), start + i + (sign > 0 ? 1 : 0));
  }
}

const bandMesh = (): Mesh => {
  const mesh: Mesh = { pos: [], nor: [], idx: [] };
  sweep(mesh, BAND_R, profile(BAND_W, BAND_D, 0.06, true), 0, 360, 900, false);
  return mesh;
};

const arcsMesh = (): Mesh => {
  const mesh: Mesh = { pos: [], nor: [], idx: [] };
  const prof = profile(ARC_W, ARC_D, 0.045, false);
  GAPS.forEach((gap) => sweep(mesh, ARC_R, prof, gap + HALF_GAP, gap + 72 - HALF_GAP, 140, true));
  return mesh;
};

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
uniform vec3 uCam,uLight,uTint;uniform mat4 uModel;uniform float uGain;
${GRADIENT}
${FINISH}
// A filtered line pattern every p degrees, w degrees wide: fades out before it can shimmer.
float ticks(float a,float da,float p,float w){
  float d=abs(fract(a/p+.5)-.5)*p;
  return (1.-smoothstep(w*.5-da,w*.5+da,d))*(1.-smoothstep(p*.12,p*.35,da));
}
void main(){
  vec3 N=normalize(vNor),V=normalize(uCam-vPos),L=normalize(uLight),H=normalize(L+V);
  float ndv=max(dot(N,V),0.),ndh=max(dot(N,H),0.),ndl=max(dot(N,L),0.);
  float r=length(vLocal.xy);
  vec3 ch=grad(clamp(.5-vLocal.y/24.,0.,1.));
  // How fast the normal turns across this pixel: tight highlights widen instead of aliasing.
  vec3 dn=fwidth(N);float sharp=1./(1.+dot(dn,dn)*220.);
  // Turned (lathe-brushed) metal: the highlight is a streak across the circumference.
  vec3 T=normalize(mat3(uModel)*vec3(-vLocal.y,vLocal.x,0.));
  float th=dot(T,H),sinTH=sqrt(max(0.,1.-th*th));
  vec3 R=reflect(-V,N);float rl=max(dot(R,L),0.);
  vec3 base=vec3(.024,.028,.038);
  vec3 col=base*(.3+.9*ndl);
  vec3 F=normalize(vec3(-L.x,.25,.55));
  col+=vec3(.016,.022,.034)*max(dot(N,F),0.);
  col+=vec3(.82,.87,.95)*(pow(rl,4.)*.1+pow(rl,mix(8.,60.,sharp))*.45*sharp+pow(sinTH,mix(20.,140.,sharp))*.32*smoothstep(0.,.25,ndl));
  col+=vec3(.03,.038,.06)*smoothstep(-.15,.5,R.y)*(1.-smoothstep(.5,.95,R.y));
  // Edges: a cool slate rim, only a hint of the section's hue.
  col+=pow(1.-ndv,4.)*mix(vec3(.42,.47,.58),mix(uTint,ch,.45),.5)*.4;
  // The channel: light in the groove's floor, lighting its walls and the face just around it.
  float hd=${(BAND_D / 2).toFixed(4)};
  float inGroove=step(abs(r-${BAND_R.toFixed(2)}),${(GROOVE_W / 2 + 0.002).toFixed(4)})*step(vLocal.z,hd-.002)*step(abs(r-${BAND_R.toFixed(2)}),.7);
  float floorN=step(.9,vLocalNor.z);
  float depth=clamp((hd-vLocal.z)/${GROOVE_D.toFixed(4)},0.,1.);
  col=mix(col,ch*uGain,inGroove*floorN);
  col+=inGroove*(1.-floorN)*ch*(.15+.5*depth)*uGain;
  float front=step(.9,vLocalNor.z)*(1.-inGroove);
  col+=front*ch*exp(-pow((r-${BAND_R.toFixed(2)})/.16,2.))*.12*uGain;
  // Engraved ticks near the band's outer edge (every 2°, longer every 10°), and five registration
  // marks where the bezel's gaps should sit. Visible only where light catches them.
  float a=atan(vLocal.y,vLocal.x)*57.29578;
  float da=min(fwidth(a),fwidth(mod(a+360.,360.)));
  float outer=step(${(BAND_R + 0.3).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  float outerLong=step(${(BAND_R + 0.16).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  float t=ticks(a,da,2.,.16)*outer*.45+ticks(a,da,10.,.22)*outerLong;
  float marks=ticks(a-18.,da,72.,.9)*step(${(BAND_R - 0.5).toFixed(2)},r)*step(r,${(BAND_R - 0.2).toFixed(2)});
  col+=front*(t*(.02+pow(ndh,12.)*.4)*vec3(.8,.85,1.)+marks*ch*.35);
  o=finish(col,length(uCam-vPos));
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

/**
 * Keyed to the homepage's sections, in order. One continuous move: the camera stays put while the
 * ring slowly opens, from a horizon line under the team to a full circle facing you at the end,
 * turning one way only. Its position weaves gently so the bright side stays off the copy. Tuned by
 * eye in screenshots (REDESIGN_LOG.md).
 */
const EYE: Vec3 = [0, 0, 24];
const ORIGIN: Vec3 = [0, 0, 0];
const pose = (tilt: number, spin: number, yaw: number, offset: Vec3, tint: Vec3, exposure = 1): Pose => ({
  eye: EYE, target: ORIGIN, roll: 0, tilt: deg(tilt), spin: deg(spin), yaw: deg(yaw), offset, fov: deg(40), tint, exposure,
});
export const POSES: Record<string, Pose> = {
  // Out of sight below the hero, so the hero stays exactly as it was.
  top: pose(-86, 0, -14, [0, -15, -6], HUES.cyan),
  // A horizon of light rising behind the team.
  about: pose(-84, -12, -12, [1, -8.5, -5], HUES.cyan),
  // It begins to open on the right, behind the project cards…
  projects: pose(-66, -36, -9, [6, -4, -6], HUES.azure),
  // …and drifts toward the middle, its rim passing between the heading and the list…
  why: pose(-50, -62, -6, [-3, -2, -4], HUES.violet),
  // …comes close enough to frame the services from just outside the screen…
  services: pose(-36, -100, -4, [0, -1, 6], HUES.pink),
  // …settles back to the right of the Journal…
  journal: pose(-20, -132, -2, [5, -1, -4], HUES.azure),
  // …and faces you, framing the invitation: you look through the aperture.
  contact: pose(-9, -165, -10, [-6.3, -0.8, -0.5], HUES.violet),
  end: pose(-9, -172, -10, [-6.3, -0.8, -0.5], HUES.violet, 0.55),
};

const KEYS: (keyof Pose)[] = ['eye', 'target', 'roll', 'tilt', 'spin', 'yaw', 'offset', 'fov', 'tint', 'exposure'];
/** Where `spin` sits in a flattened pose (after eye, target, roll and tilt). */
const SPIN = 8;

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

/** Holds each pose while its section is being read, and moves between sections. */
const dwell = (t: number) => {
  const x = Math.max(0, Math.min(1, (t - 0.18) / 0.64));
  return x * x * (3 - 2 * x);
};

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
  /** Tools: which parts to draw (for the fallback stills). */
  layers(band: boolean, arcs: boolean): void;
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

  let body: ReturnType<typeof program>;
  try {
    body = program(FRAG);
  } catch {
    return null;
  }
  const band = upload(bandMesh());
  const arcs = upload(arcsMesh());

  // ?aperture=still (tools only): render the fallback stills, layer by layer, on black.
  const still = /aperture=[^&]*still/.test(location.search);
  const BG: Vec3 = still ? [0, 0, 0] : [5 / 255, 7 / 255, 13 / 255];
  let showBand = true, showArcs = true;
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
  // The bezel's arcs follow the band's turn on a heavier spring: while you scroll they lag a few
  // degrees, and when you stop they settle back into register with the band's marks, like an iris.
  let arcSpin = current[SPIN];
  let arcVel = 0;
  let override: Pose | null = null;
  let frame = 0;
  let last = 0;
  const times: number[] = [];

  function target() {
    if (override) return flatten(override);
    const i = Math.max(0, Math.min(anchors.length - 1, Math.floor(progress)));
    const j = Math.min(anchors.length - 1, i + 1);
    const t = dwell(progress - i);
    const a = flatten(POSES[anchors[i]]), b = flatten(POSES[anchors[j]]);
    return a.map((v, k) => v + (b[k] - v) * t);
  }

  function draw() {
    updateRects();
    const p = unflatten(current);
    const tilt = p.tilt + look[1] * deg(2.5);
    const yaw = p.yaw + look[0] * deg(3);
    const view = lookAt(p.eye, p.target, p.roll);
    const proj = perspective(p.fov, width / height, 0.5, 200);
    const vp = multiply(proj, view);
    // The key light leans toward the pointer: glints slide along the bevels as it moves.
    const light: Vec3 = norm([0.35 + look[0] * 0.9, 0.75 - look[1] * 0.6, 0.6]);
    // Fog is measured from the ring's own distance: far rims fade, the ring itself never washes out.
    const reach = Math.hypot(p.eye[0] - p.offset[0], p.eye[1] - p.offset[1], p.eye[2] - p.offset[2]);

    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(BG[0], BG[1], BG[2], 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.enable(gl!.DEPTH_TEST);

    const u = body.u;
    gl!.useProgram(body.p);
    gl!.uniformMatrix4fv(u.uViewProj, false, vp);
    gl!.uniform3fv(u.uCam, p.eye);
    gl!.uniform3fv(u.uBg, BG);
    gl!.uniform1f(u.uFog, 0.038);
    gl!.uniform1f(u.uFogNear, Math.max(4, reach - 8));
    gl!.uniform1f(u.uCap, 0.16);
    gl!.uniform1f(u.uExposure, p.exposure);
    gl!.uniform1f(u.uFeather, 130 * dpr);
    gl!.uniform1i(u.uRectCount, still ? 0 : rectCount);
    if (rectCount) gl!.uniform4fv(u['uRects[0]'], rects);
    gl!.uniform3fv(u.uLight, light);
    gl!.uniform3fv(u.uTint, p.tint);
    gl!.uniform1f(u.uGain, 0.82);

    // Each part writes depth even when hidden, so a still layer is occluded exactly as in the scene.
    const parts = [[band, p.spin, showBand], [arcs, arcSpin, showArcs]] as const;
    for (const [mesh, spin, shown] of [...parts].sort((a, b) => Number(a[2]) - Number(b[2]))) {
      gl!.colorMask(shown, shown, shown, shown);
      gl!.uniformMatrix4fv(u.uModel, false, model(tilt, spin, yaw, p.offset));
      gl!.bindVertexArray(mesh.vao);
      gl!.drawElements(gl!.TRIANGLES, mesh.count, gl!.UNSIGNED_INT, 0);
    }
    gl!.colorMask(true, true, true, true);
  }

  /** Critically damped springs: the camera glides after the scroll, never overshoots. */
  function step(dt: number) {
    const goal = target();
    const w = 2.4;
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
    const spinNow = current[SPIN];
    {
      const aw = 1.6;
      const x = arcSpin - spinNow;
      const e = Math.exp(-aw * dt);
      const nx = (x + (arcVel + aw * x) * dt) * e;
      arcVel = (arcVel - aw * (arcVel + aw * x) * dt) * e;
      arcSpin = spinNow + nx;
      if (Math.abs(nx) > 1e-4 || Math.abs(arcVel) > 1e-4) moving = true;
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
      arcSpin = current[SPIN];
      arcVel = 0;
      draw();
      return;
    }
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = still ? 2 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // At most ~2.6 megapixels of backing store: plenty for a soft, dark object.
    const scale = still ? 1 : Math.min(1, Math.sqrt(2_600_000 / (width * height * ratio * ratio)));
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
      arcSpin = current[SPIN];
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wake);
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    },
    layers(b, a) {
      showBand = b;
      showArcs = a;
      draw();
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

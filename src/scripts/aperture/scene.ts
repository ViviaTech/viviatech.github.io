/**
 * Logo flight (LOGO_FLIGHT.md): the homepage's one object is the ViVia logo itself. It starts as the
 * hero's mark, exactly, then lifts off as you scroll and frames each section from behind: the V around
 * the team, the ring around the projects (turning toward the one you point at), an exploded view
 * around the services, and whole again around the closing invitation.
 *
 * The parts are thin slabs with the SVG's proportions and gradients (Logo.astro), so at rest it is the
 * same flat mark; depth comes from the parts separating. Poses are written in screen space (centre and
 * band radius in CSS px) and converted to camera depth each frame. Raw WebGL2, no post-processing, and
 * it only renders while something is changing.
 */

type Vec3 = [number, number, number];
type Rect = [number, number, number, number];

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

const translate = (x: number, y: number, z: number) => {
  const m = mat();
  m.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  return m;
};
const rotZ = (a: number) => {
  const m = mat(), c = Math.cos(a), s = Math.sin(a);
  m.set([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return m;
};
const rotX = (a: number) => {
  const m = mat(), c = Math.cos(a), s = Math.sin(a);
  m.set([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  return m;
};
const rotY = (a: number) => {
  const m = mat(), c = Math.cos(a), s = Math.sin(a);
  m.set([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  return m;
};

// ---- Geometry (Logo.astro's SVG units / 29.7: the band's radius 297 becomes 10) ----------------

const U = 29.7;
const BAND_R = 297 / U;
const BAND_W = 33 / U;
const ARC_R = 359 / U;
const ARC_W = 17 / U;
const DEPTH = 0.42;
const GAPS = [18, 90, 162, 234, 306];
const HALF_GAP = 7.6;
/** The V's two strokes, in the ring's SVG coordinates (Logo.astro translates them by -156, -146). */
const V_SVG = [
  [[4, 6], [57, 6], [99.5, 94], [46, 94]],
  [[254, 6], [305, 6], [156.5, 314], [131, 262]],
].map((poly) => poly.map(([x, y]) => [(x - 156) / U, -(y - 146) / U] as [number, number]));
/** The V's mouth (its widest span, at the top) and top edge, in band radii. */
const V_MOUTH = (305 - 4) / 297;
const V_TOP = 140 / 297;

interface Mesh {
  pos: number[];
  nor: number[];
  idx: number[];
}

/** A flat slab's cross-section in (radial, axial): four faces with their own normals. */
function profile(w: number, d: number) {
  const hw = w / 2, hd = d / 2;
  const faces: [[number, number], [number, number], [number, number]][] = [
    [[hw, -hd], [hw, hd], [1, 0]],
    [[hw, hd], [-hw, hd], [0, 1]],
    [[-hw, hd], [-hw, -hd], [-1, 0]],
    [[-hw, -hd], [hw, -hd], [0, -1]],
  ];
  return faces.flatMap(([a, b, n]) => [{ p: a, n }, { p: b, n }]);
}

/** Sweep a profile around Z from a0 to a1 (world degrees, counter-clockwise), with end caps. */
function sweep(mesh: Mesh, radius: number, w: number, a0: number, a1: number, segs: number) {
  const prof = profile(w, DEPTH);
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
    for (let i = 0; i < ring; i += 2) {
      const a = base + s * ring + i, b = a + 1, c = a + ring, e = b + ring;
      mesh.idx.push(a, c, b, b, c, e);
    }
  for (const [angle, sign] of [[a0, -1], [a1, 1]] as const) {
    const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const start = mesh.pos.length / 3;
    for (const [x, z] of [[-w / 2, -DEPTH / 2], [w / 2, -DEPTH / 2], [w / 2, DEPTH / 2], [-w / 2, DEPTH / 2]]) {
      mesh.pos.push((radius + x) * ca, (radius + x) * sa, z);
      mesh.nor.push(-sa * sign, ca * sign, 0);
    }
    mesh.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
}

/** A convex polygon extruded along Z: front, back and side faces. */
function prism(mesh: Mesh, poly: [number, number][]) {
  const hd = DEPTH / 2;
  for (const [z, nz] of [[hd, 1], [-hd, -1]] as const) {
    const start = mesh.pos.length / 3;
    for (const [x, y] of poly) {
      mesh.pos.push(x, y, z);
      mesh.nor.push(0, 0, nz);
    }
    for (let i = 1; i < poly.length - 1; i++) mesh.idx.push(start, start + i, start + i + 1);
  }
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const n = [(y1 - y0) / l, -(x1 - x0) / l];
    const start = mesh.pos.length / 3;
    for (const [x, y, z] of [[x0, y0, -hd], [x1, y1, -hd], [x1, y1, hd], [x0, y0, hd]]) {
      mesh.pos.push(x, y, z);
      mesh.nor.push(n[0], n[1], 0);
    }
    mesh.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
}

interface Part {
  mesh: Mesh;
  /** 0: ring (band, arcs), 1: V. */
  kind: 0 | 1;
  /** Which way it moves in an exploded view (unit, in the logo's plane). */
  dir: [number, number];
  arc: boolean;
}

function parts(): Part[] {
  const out: Part[] = [];
  const make = () => ({ pos: [], nor: [], idx: [] }) as Mesh;
  // The band in two halves, so an exploded view can open it.
  for (const [a0, a1, dir] of [[-90, 90, [1, 0]], [90, 270, [-1, 0]]] as const) {
    const mesh = make();
    sweep(mesh, BAND_R, BAND_W, a0, a1, 360);
    out.push({ mesh, kind: 0, dir: [dir[0], dir[1]], arc: false });
  }
  // SVG angles run clockwise (y down); the world's run counter-clockwise.
  for (const gap of GAPS) {
    const mesh = make();
    const from = -(gap + 72 - HALF_GAP), to = -(gap + HALF_GAP);
    sweep(mesh, ARC_R, ARC_W, from, to, 120);
    const mid = (((from + to) / 2) * Math.PI) / 180;
    out.push({ mesh, kind: 0, dir: [Math.cos(mid), Math.sin(mid)], arc: true });
  }
  for (const poly of V_SVG) {
    const mesh = make();
    prism(mesh, poly);
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
    out.push({ mesh, kind: 1, dir: [Math.sign(cx), 0.3], arc: false });
  }
  return out;
}

// ---- Shaders ----------------------------------------------------------------------------------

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

/** The SVG's own gradients (Logo.astro), by the part's local height. */
const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vPos,vNor,vLocal,vLocalNor;
out vec4 o;
uniform vec3 uCam,uBg,uAccent;
uniform float uAccentMix,uExposure,uDim,uFog,uFogNear,uCap,uCapMix,uFeather;
uniform int uKind,uRectCount;
uniform vec4 uRects[16];
vec3 ring(float t){
  vec3 c0=vec3(0.,.961,.922),c1=vec3(0.,.855,.945),c2=vec3(.165,.549,1.),c3=vec3(.424,.447,.925),c4=vec3(.922,.435,.875),c5=vec3(.961,.431,.859);
  return t<.16?mix(c0,c1,t/.16):t<.36?mix(c1,c2,(t-.16)/.2):t<.52?mix(c2,c3,(t-.36)/.16):t<.74?mix(c3,c4,(t-.52)/.22):mix(c4,c5,(t-.74)/.26);
}
vec3 vee(float t){
  vec3 c0=vec3(0.,.894,.937),c1=vec3(.165,.549,1.),c2=vec3(.482,.431,.906),c3=vec3(.933,.447,.910);
  return t<.3?mix(c0,c1,t/.3):t<.6?mix(c1,c2,(t-.3)/.3):mix(c2,c3,(t-.6)/.4);
}
void main(){
  vec3 N=normalize(vNor),V=normalize(uCam-vPos);
  float ndv=abs(dot(N,V));
  float ysvg=-vLocal.y*${U.toFixed(1)};
  vec3 g=uKind==0?ring(clamp((ysvg+368.)/736.,0.,1.)):vee(clamp((ysvg+140.)/308.,0.,1.));
  g=mix(g,uAccent,uAccentMix);
  // Painted faces (front and back, like the flat mark), darker sides, a cool rim at grazing angles.
  float face=step(.9,abs(vLocalNor.z));
  vec3 col=g*mix(.3,1.,face)*mix(.6,1.,sqrt(ndv));
  col+=pow(1.-ndv,3.)*vec3(.5,.56,.7)*.22;
  col*=uExposure*uDim;
  float dist=length(uCam-vPos);
  col=mix(uBg,col,exp(-max(dist-uFogNear,0.)*uFog));
  // Kept dim behind text blocks, so copy always sits on near-black.
  vec2 f=gl_FragCoord.xy;float m=0.;
  for(int i=0;i<16;i++){
    if(i>=uRectCount)break;
    vec4 r=uRects[i];
    vec2 d=max(max(r.xy-f,f-r.zw),0.);
    m=max(m,1.-smoothstep(0.,uFeather,length(d)));
  }
  m*=uCapMix;
  float peak=max(max(col.r,col.g),col.b);
  col*=mix(1.,min(1.,uCap/max(peak,1e-4)),m);
  col+=(fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  o=vec4(col,1.);
}`;

// ---- Choreography -------------------------------------------------------------------------------

/**
 * One pose, in screen space: the logo's centre and band radius in CSS px, its turn (degrees), how far
 * its parts fly apart (ex, ey in band radii; zsep and vBack in world units), and its light.
 */
export interface Pose {
  cx: number;
  cy: number;
  r: number;
  tilt: number;
  yaw: number;
  spin: number;
  ex: number;
  ey: number;
  zsep: number;
  vBack: number;
  vDim: number;
  exposure: number;
  cap: number;
}
const KEYS: (keyof Pose)[] = ['cx', 'cy', 'r', 'tilt', 'yaw', 'spin', 'ex', 'ey', 'zsep', 'vBack', 'vDim', 'exposure', 'cap'];
const SPIN = KEYS.indexOf('spin');

/** What the page tells the scene: the viewport, each anchor's scroll position and the rects to frame (viewport px at that anchor). */
export interface Layout {
  W: number;
  H: number;
  marks: number[];
  rects: Record<string, Rect | undefined>;
}

const base: Pose = { cx: 0, cy: 0, r: 100, tilt: 0, yaw: 0, spin: 0, ex: 0, ey: 0, zsep: 0, vBack: 0, vDim: 1, exposure: 1, cap: 0 };
const mid = (r: Rect): [number, number] => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];

/** Each anchor's pose and how much it follows the page while that section is read (pin). */
function poseFor(name: string, { W, H, rects }: Layout): { p: Pose; pin: number } {
  const s = Math.min(W, H);
  const fallback: Rect = [W * 0.2, H * 0.3, W * 0.8, H * 0.7];
  switch (name) {
    case 'top': {
      // Exactly the hero's mark: the SVG ring's viewBox is 744 wide, its band's radius 297.
      const m = rects.top ?? [W * 0.6, H * 0.3, W * 0.9, H * 0.7];
      const [cx, cy] = mid(m);
      return { p: { ...base, cx, cy, r: ((m[2] - m[0]) * 297) / 744 }, pin: 1 };
    }
    case 'deep':
      return { p: { ...base, cx: W * 0.5, cy: H * 0.55, r: Math.max(H * 0.42, W * 0.24), tilt: -18, yaw: 12, spin: -24, ex: 0.03, ey: 0.03, zsep: 1.2, exposure: 0.62, cap: 1 }, pin: 0 };
    case 'about': {
      // The V's mouth around the team's photos, its top just above them.
      const ph = rects.about ?? fallback;
      const r = Math.min((1.18 * (ph[2] - ph[0])) / V_MOUTH, W * 1.1);
      return { p: { ...base, cx: (ph[0] + ph[2]) / 2 + r * 0.005, cy: ph[1] - H * 0.05 + V_TOP * r, r, spin: -48, zsep: 0.8, exposure: 0.72, cap: 1 }, pin: 1 };
    }
    case 'projects': {
      const g = rects.projects ?? fallback;
      const [cx, cy] = mid(g);
      return { p: { ...base, cx, cy, r: (g[2] - g[0]) * 0.52, tilt: -8, spin: -72, zsep: 0.6, exposure: 0.8, cap: 1 }, pin: 1 };
    }
    case 'why':
      return { p: { ...base, cx: W * 0.5, cy: H * 0.8, r: W * 0.62, tilt: -83, spin: -110, vBack: 6, vDim: 0.25, exposure: 0.72, cap: 1 }, pin: 0.35 };
    case 'services': {
      const g = rects.services ?? fallback;
      const [cx, cy] = mid(g);
      return { p: { ...base, cx, cy, r: Math.min((g[2] - g[0]) * 0.36, H * 0.5), tilt: -6, spin: -144, ex: 1.45, ey: 0.55, zsep: 1.4, exposure: 0.7, cap: 1 }, pin: 1 };
    }
    case 'journal':
      return { p: { ...base, cx: W * 0.8, cy: H * 0.3, r: s * 0.2, tilt: -35, yaw: -25, spin: -180, ex: 0.12, ey: 0.12, zsep: 1.6, exposure: 0.45, cap: 1 }, pin: 0.2 };
    case 'contact':
    case 'end': {
      // Whole again, the ring around the invitation's copy; arcs back in register (a multiple of 72°).
      const c = rects.contact ?? fallback;
      const [cx, cy] = mid(c);
      const r = Math.max(0.56 * Math.hypot(c[2] - c[0], c[3] - c[1]), s * 0.3);
      return { p: { ...base, cx, cy, r, spin: -216, vBack: 7, vDim: 0.45, exposure: name === 'end' ? 0.5 : 0.85, cap: 1 }, pin: 1 };
    }
    default:
      return { p: { ...base, cx: W / 2, cy: H / 2, r: s * 0.3, exposure: 0.5, cap: 1 }, pin: 0 };
  }
}

const flatten = (p: Pose) => KEYS.map((k) => p[k]);
const unflatten = (v: number[]) => Object.fromEntries(KEYS.map((k, i) => [k, v[i]])) as unknown as Pose;

/** Holds each pose while its section is being read, and moves between sections. */
const dwell = (t: number) => {
  const x = Math.max(0, Math.min(1, (t - 0.18) / 0.64));
  return x * x * (3 - 2 * x);
};

const FOV = (40 * Math.PI) / 180;
const EYE_Z = 24;
const deg = (d: number) => (d * Math.PI) / 180;

// ---- The scene ----------------------------------------------------------------------------------

export interface Scene {
  /** Set where the reader is: a continuous index into the anchors (0 = hero, 1 = deep …). */
  setProgress(p: number): void;
  setLayout(layout: Layout): void;
  /** Pointer in -1..1 (x right, y down), or null when it leaves. */
  setPointer(x: number | null, y: number | null): void;
  /** A hovered project: which side it is on (-1, 1, or 0 for none) and its accent colour (0..1). */
  setFocus(side: number, accent?: Vec3): void;
  /** Whether the GL logo is shown (the hero's SVG mark shows instead at rest at the top). */
  setShown(shown: boolean): void;
  /** Called whenever motion comes to rest. */
  onRest(fn: () => void): void;
  /** Text blocks to keep dark behind, in document CSS px: [left, top, right, bottom]. */
  setBlocks(rects: Rect[]): void;
  setPaused(paused: boolean): void;
  resize(): void;
  /** Debug: render one exact pose. */
  pose(p: Partial<Pose>): void;
  /** Debug: where the logo is now, and whether it is shown. */
  state(): { pose: Pose; shown: boolean; progress: number; focus: number[]; accent: Vec3 };
  /** Tools: which parts to draw (for the fallback stills): the ring, the V. */
  layers(ring: boolean, v: boolean): void;
  destroy(): void;
  probe(): Promise<number>;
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

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const name = gl.getActiveUniform(prog, i)!.name;
    u[name] = gl.getUniformLocation(prog, name);
  }

  const meshes = parts().map((part) => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    for (const [loc, data] of [[0, part.mesh.pos], [1, part.mesh.nor]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(part.mesh.idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { ...part, vao, count: part.mesh.idx.length };
  });

  // ?aperture=still (tools only): render the fallback stills, layer by layer, on black.
  const still = /aperture=[^&]*still/.test(location.search);
  const BG: Vec3 = still ? [0, 0, 0] : [5 / 255, 7 / 255, 13 / 255];
  let showRing = true, showV = true, shown = false;
  let width = 0, height = 0, dpr = 1;
  let layout: Layout = { W: 1, H: 1, marks: anchors.map(() => 0), rects: {} };
  let built = anchors.map((name) => poseFor(name, layout));
  let blocks: Rect[] = [];
  const rects = new Float32Array(64);
  let rectCount = 0;
  function updateRects() {
    const y = window.scrollY;
    rectCount = 0;
    for (const [l, t, r, b] of blocks) {
      if (rectCount === 16) break;
      const top = t - y, bottom = b - y;
      if (bottom < -80 || top > height + 80) continue;
      rects.set([l * dpr, (height - bottom) * dpr, r * dpr, (height - top) * dpr], rectCount * 4);
      rectCount++;
    }
  }
  let progress = 0;
  let paused = false;
  let pointer: [number, number] = [0, 0];
  let override: Pose | null = null;
  let current = flatten(built[0].p);
  let velocity = current.map(() => 0);
  let look: [number, number] = [0, 0];
  let lookVel: [number, number] = [0, 0];
  // The arcs follow the ring's turn on a heavier spring: they lag while you scroll and settle back
  // into register when you stop, like an iris.
  let arcSpin = current[SPIN];
  let arcVel = 0;
  // Hover on a project: lean, turn and take its accent.
  let focus = [0, 0, 0];
  let focusVel = [0, 0, 0];
  let focusGoal = [0, 0, 0];
  let accent: Vec3 = [1, 1, 1];
  let frame = 0;
  let last = 0;
  let rest: (() => void) | null = null;

  /** A pose at the current scroll: pinned poses move with the page while their section is read. */
  function at(i: number) {
    const { p, pin } = built[i];
    const dy = (window.scrollY - (layout.marks[i] ?? 0)) * pin;
    return flatten({ ...p, cy: p.cy - dy });
  }

  function target() {
    if (override) return flatten(override);
    const i = Math.max(0, Math.min(anchors.length - 1, Math.floor(progress)));
    const j = Math.min(anchors.length - 1, i + 1);
    // Out of the hero there's no hold: the logo lifts off as soon as the page moves.
    const t = i === 0 ? smooth(Math.min(1, progress)) : dwell(progress - i);
    const a = at(i), b = at(j);
    return a.map((v, k) => v + (b[k] - v) * t);
  }

  function draw() {
    updateRects();
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(BG[0], BG[1], BG[2], 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    if (!shown && !still && !override) return;
    const p = unflatten(current);
    // Screen space to the camera: the band's radius in px sets the depth.
    const tanF = Math.tan(FOV / 2);
    const d = (BAND_R * height) / (2 * tanF * Math.max(p.r, 1));
    const k = (2 * d * tanF) / height;
    const centre: Vec3 = [(p.cx - width / 2) * k, -(p.cy - height / 2) * k, EYE_Z - d];
    const proj = perspective(FOV, width / height, 0.3, 400);
    const vp = multiply(proj, translate(0, 0, -EYE_Z));
    const tilt = deg(p.tilt) + look[1] * deg(2.5);
    const yaw = deg(p.yaw + focus[0]) + look[0] * deg(3);
    const logo = multiply(translate(...centre), multiply(rotY(yaw), rotX(tilt)));
    const reach = Math.hypot(...centre.map((c, i) => c - [0, 0, EYE_Z][i]));

    gl!.enable(gl!.DEPTH_TEST);
    gl!.useProgram(prog);
    gl!.uniformMatrix4fv(u.uViewProj, false, vp);
    gl!.uniform3f(u.uCam, 0, 0, EYE_Z);
    gl!.uniform3fv(u.uBg, BG);
    gl!.uniform3fv(u.uAccent, accent);
    gl!.uniform1f(u.uAccentMix, focus[2] * 0.6);
    gl!.uniform1f(u.uExposure, p.exposure);
    gl!.uniform1f(u.uFog, 0.03);
    gl!.uniform1f(u.uFogNear, reach + 2);
    gl!.uniform1f(u.uCap, 0.16);
    gl!.uniform1f(u.uFeather, 130 * dpr);
    gl!.uniform1f(u.uCapMix, Math.min(1, Math.max(0, p.cap)));
    gl!.uniform1i(u.uRectCount, still ? 0 : rectCount);
    if (rectCount) gl!.uniform4fv(u['uRects[0]'], rects);

    for (const part of meshes) {
      const shownPart = part.kind === 0 ? showRing : showV;
      const spin = part.kind === 1 ? 0 : deg((part.arc ? arcSpin : p.spin) + focus[1]);
      const ox = part.dir[0] * p.ex * BAND_R, oy = part.dir[1] * p.ey * BAND_R;
      const oz = part.kind === 1 ? -p.vBack : part.arc ? -p.zsep : -p.zsep * 0.5;
      const m = multiply(logo, multiply(translate(ox, oy, oz), rotZ(spin)));
      gl!.colorMask(shownPart, shownPart, shownPart, shownPart);
      gl!.uniformMatrix4fv(u.uModel, false, m);
      gl!.uniform1i(u.uKind, part.kind);
      gl!.uniform1f(u.uDim, part.kind === 1 ? p.vDim : 1);
      gl!.bindVertexArray(part.vao);
      gl!.drawElements(gl!.TRIANGLES, part.count, gl!.UNSIGNED_INT, 0);
    }
    gl!.colorMask(true, true, true, true);
  }

  /** A critically damped spring toward g, in place. Returns whether it is still moving. */
  function spring(x: number[], v: number[], g: number[], w: number, dt: number) {
    let moving = false;
    const e = Math.exp(-w * dt);
    for (let i = 0; i < x.length; i++) {
      const dx = x[i] - g[i];
      const nx = (dx + (v[i] + w * dx) * dt) * e;
      v[i] = (v[i] - w * (v[i] + w * dx) * dt) * e;
      x[i] = g[i] + nx;
      if (Math.abs(nx) > 1e-3 || Math.abs(v[i]) > 1e-3) moving = true;
    }
    return moving;
  }

  function step(dt: number) {
    let moving = spring(current, velocity, target(), 2.6, dt);
    const a = [arcSpin], av = [arcVel];
    moving = spring(a, av, [current[SPIN]], 1.6, dt) || moving;
    arcSpin = a[0];
    arcVel = av[0];
    moving = spring(look, lookVel, pointer, 2.6, dt) || moving;
    moving = spring(focus, focusVel, focusGoal, 3.2, dt) || moving;
    return moving;
  }

  function tick(now: number) {
    frame = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const moving = step(dt);
    draw();
    if (moving && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    else {
      last = 0;
      rest?.();
    }
  }

  function wake() {
    if (paused) {
      // Paused: jump straight to where the logo should be and draw one still frame.
      current = target();
      velocity = current.map(() => 0);
      look = [0, 0];
      arcSpin = current[SPIN];
      arcVel = 0;
      focus = [...focusGoal];
      draw();
      rest?.();
      return;
    }
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = still ? 2 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // At most ~2.6 megapixels of backing store.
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
      wake();
    },
    setLayout(l) {
      layout = l;
      built = anchors.map((name) => poseFor(name, l));
      wake();
    },
    setPointer(x, y) {
      pointer = x === null || y === null ? [0, 0] : [x, y];
      wake();
    },
    setFocus(side, rgb) {
      if (rgb) accent = rgb;
      focusGoal = side ? [side * 10, side * 40, 1] : [0, 0, 0];
      wake();
    },
    setShown(value) {
      if (shown === value) return;
      shown = value;
      if (!frame) draw();
      wake();
    },
    onRest(fn) {
      rest = fn;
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
      override = { ...built[Math.min(1, built.length - 1)].p, ...p };
      current = flatten(override);
      velocity = current.map(() => 0);
      arcSpin = current[SPIN];
      draw();
    },
    state() {
      return { pose: unflatten(current), shown, progress, focus, accent };
    },
    destroy() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wake);
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    },
    layers(ring, v) {
      showRing = ring;
      showV = v;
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

function smooth(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

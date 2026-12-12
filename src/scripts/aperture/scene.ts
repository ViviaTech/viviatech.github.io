/**
 * Logo flight (LOGO_FLIGHT.md): the homepage's one object is the ViVia logo itself. It fades in where
 * the hero's mark sits as the flat, full-light mark, then lifts off as you scroll, darkening into
 * lathe-brushed gunmetal with a thin glowing gradient channel along the band, and frames each section
 * from behind: a level orbit around the team while the V lands in the heading's "ViVia", the ring
 * around the projects (turning toward the one you point at), the ring opened around the services, and
 * whole again around the closing invitation. The V always moves as one piece. Pointing at a project,
 * a service or a teammate tints its light (focus.ts), and while a section is read it idles: the outer
 * arcs turn slowly and the light breathes.
 *
 * Poses are written in screen space (centre and band radius in CSS px) and converted to camera depth
 * each frame. Raw WebGL2, no post-processing; it renders while something is changing or idling, and
 * stops when the tab is hidden or Motion is paused.
 */

type Vec3 = [number, number, number];
type Rect = [number, number, number, number];
type P2 = [number, number];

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
const scaleXY = (k: number) => {
  const m = mat();
  m.set([k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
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
const BAND_D = 0.58;
const ARC_R = 359 / U;
const ARC_W = 17 / U;
const ARC_D = 0.42;
const V_D = 0.42;
/** Light channel in the band's front face: gently drafted walls keep end-cap fans star-convex. */
const GROOVE_TOP = 0.068;
const GROOVE_BOT = 0.044;
const GROOVE_D = 0.082;
const GAPS = [18, 90, 162, 234, 306];
const HALF_GAP = 7.6;
/** The V's two strokes, in the ring's SVG coordinates (Logo.astro translates them by -156, -146). */
const V_SVG = [
  [[4, 6], [57, 6], [99.5, 94], [46, 94]],
  [[254, 6], [305, 6], [156.5, 314], [131, 262]],
].map((poly) => poly.map(([x, y]) => [(x - 156) / U, -(y - 146) / U] as P2));
/** The V's box, in band radii from the logo's centre (x right, y down): its centre and height. */
const V_CX = ((4 + 305) / 2 - 156) / 297;
const V_CY = ((6 + 314) / 2 - 146) / 297;
const V_H = 308 / 297;

interface Mesh {
  pos: number[];
  nor: number[];
  idx: number[];
}

const quad = (mesh: Mesh, pts: number[][], n: number[]) => {
  const start = mesh.pos.length / 3;
  for (const p of pts) {
    mesh.pos.push(p[0], p[1], p[2]);
    mesh.nor.push(n[0], n[1], n[2]);
  }
  for (let i = 1; i < pts.length - 1; i++) mesh.idx.push(start, start + i, start + i + 1);
};

type ProfilePoint = { p: P2; n: P2 };

/**
 * A machined cross-section in (radial, axial), counter-clockwise: flat faces with rounded bevels,
 * and (for the band) a recessed groove in the front face that carries the gradient light channel.
 */
function profile(w: number, d: number, bevel: number, groove: boolean, steps = 4): ProfilePoint[] {
  const pts: ProfilePoint[] = [];
  const flat = (x0: number, y0: number, x1: number, y1: number, n: P2) => {
    pts.push({ p: [x0, y0], n }, { p: [x1, y1], n });
  };
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = ((from + (90 * i) / steps) * Math.PI) / 180;
      const n: P2 = [Math.cos(a), Math.sin(a)];
      pts.push({ p: [cx + n[0] * bevel, cy + n[1] * bevel], n });
    }
  };
  const hw = w / 2, hd = d / 2;
  flat(hw, -hd + bevel, hw, hd - bevel, [1, 0]);
  arc(hw - bevel, hd - bevel, 0);
  if (groove) {
    const wl = Math.hypot(GROOVE_D, GROOVE_TOP - GROOVE_BOT);
    const nx = GROOVE_D / wl, ny = (GROOVE_TOP - GROOVE_BOT) / wl;
    flat(hw - bevel, hd, GROOVE_TOP, hd, [0, 1]);
    flat(GROOVE_TOP, hd, GROOVE_BOT, hd - GROOVE_D, [-nx, ny]);
    flat(GROOVE_BOT, hd - GROOVE_D, -GROOVE_BOT, hd - GROOVE_D, [0, 1]);
    flat(-GROOVE_BOT, hd - GROOVE_D, -GROOVE_TOP, hd, [nx, ny]);
    flat(-GROOVE_TOP, hd, -hw + bevel, hd, [0, 1]);
  } else flat(hw - bevel, hd, -hw + bevel, hd, [0, 1]);
  arc(-hw + bevel, hd - bevel, 90);
  flat(-hw, hd - bevel, -hw, -hd + bevel, [-1, 0]);
  arc(-hw + bevel, -hd + bevel, 180);
  flat(-hw + bevel, -hd, hw - bevel, -hd, [0, -1]);
  arc(hw - bevel, -hd + bevel, 270);
  return pts;
}

/** Sweep a machined profile around Z from a0 to a1 (world degrees, counter-clockwise), with end caps. */
function sweep(mesh: Mesh, radius: number, prof: ProfilePoint[], a0: number, a1: number, segs: number) {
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
  for (const [angle, sign] of [[a0, -1], [a1, 1]] as const) {
    const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const center = mesh.pos.length / 3;
    const nx = -sa * sign, ny = ca * sign;
    mesh.pos.push(radius * ca, radius * sa, 0);
    mesh.nor.push(nx, ny, 0);
    for (const { p } of prof) {
      const r = radius + p[0];
      mesh.pos.push(r * ca, r * sa, p[1]);
      mesh.nor.push(nx, ny, 0);
    }
    for (let i = 0; i < ring; i++) {
      const p0 = center + 1 + i, p1 = center + 1 + ((i + 1) % ring);
      mesh.idx.push(center, sign > 0 ? p0 : p1, sign > 0 ? p1 : p0);
    }
  }
}

/** A convex polygon (counter-clockwise) inset by b. */
function inset(poly: P2[], b: number): P2[] {
  const lines = poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    const n: P2 = [dy / l, -dx / l];
    return { p: [p[0] - n[0] * b, p[1] - n[1] * b] as P2, d: [dx, dy] as P2 };
  });
  return lines.map((l1, i) => {
    const l0 = lines[(i - 1 + lines.length) % lines.length];
    const den = l0.d[0] * l1.d[1] - l0.d[1] * l1.d[0];
    const t = ((l1.p[0] - l0.p[0]) * l1.d[1] - (l1.p[1] - l0.p[1]) * l1.d[0]) / (den || 1e-6);
    return [l0.p[0] + l0.d[0] * t, l0.p[1] + l0.d[1] * t] as P2;
  });
}

/** A convex polygon extruded along Z with chamfered front and back edges. */
function prism(mesh: Mesh, poly: P2[], b: number) {
  const hd = V_D / 2, inner = inset(poly, b), s = Math.SQRT1_2;
  quad(mesh, inner.map(([x, y]) => [x, y, hd]), [0, 0, 1]);
  quad(mesh, [...inner].reverse().map(([x, y]) => [x, y, -hd]), [0, 0, -1]);
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length;
    const [x0, y0] = poly[i], [x1, y1] = poly[j];
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const n = [(y1 - y0) / l, -(x1 - x0) / l];
    quad(mesh, [[x0, y0, -hd + b], [x1, y1, -hd + b], [x1, y1, hd - b], [x0, y0, hd - b]], [n[0], n[1], 0]);
    quad(mesh, [[x0, y0, hd - b], [x1, y1, hd - b], [inner[j][0], inner[j][1], hd], [inner[i][0], inner[i][1], hd]], [n[0] * s, n[1] * s, s]);
    quad(mesh, [[inner[i][0], inner[i][1], -hd], [inner[j][0], inner[j][1], -hd], [x1, y1, -hd + b], [x0, y0, -hd + b]], [n[0] * s, n[1] * s, -s]);
  }
}

/** A flat annular strip in front of the band's channel, rendered additively for optical bloom. */
function halo(mesh: Mesh, radius: number, halfW: number, z: number, a0: number, a1: number, segs: number) {
  const base = mesh.pos.length / 3;
  for (let s = 0; s <= segs; s++) {
    const a = ((a0 + ((a1 - a0) * s) / segs) * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (const r of [radius - halfW, radius + halfW]) {
      mesh.pos.push(r * ca, r * sa, z);
      mesh.nor.push(0, 0, 1);
    }
  }
  for (let s = 0; s < segs; s++) {
    const i = base + s * 2;
    mesh.idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
}

/** Orthogonal axial bloom veil rising off the glowing channel so steeply tilted rings bloom in 3D too. */
function haloAxial(mesh: Mesh, radius: number, z0: number, z1: number, a0: number, a1: number, segs: number) {
  const base = mesh.pos.length / 3;
  for (let s = 0; s <= segs; s++) {
    const a = ((a0 + ((a1 - a0) * s) / segs) * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (const z of [z0, z1]) {
      mesh.pos.push(radius * ca, radius * sa, z);
      mesh.nor.push(ca, sa, 0);
    }
  }
  for (let s = 0; s < segs; s++) {
    const i = base + s * 2;
    mesh.idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
}

interface Part {
  mesh: Mesh;
  /** 0: ring (band, arcs), 1: V, 2: band additive optical bloom, 3: V additive backlight bloom. */
  kind: 0 | 1 | 2 | 3;
  /** Scatter offset in Services: x scales with p.ex * BAND_R, y with BAND_R, z in world units. */
  scatterPos: Vec3;
  /** Gentle 3D tumble angles (degrees) when scattered in Services. */
  scatterRot: Vec3;
  /** Unique phase offset for weightless floating in Services. */
  phase: number;
  arc: boolean;
}

function parts(): Part[] {
  const out: Part[] = [];
  const make = () => ({ pos: [], nor: [], idx: [] }) as Mesh;
  const bandProf = profile(BAND_W, BAND_D, 0.06, true);
  // The band in two halves, so the ring can open; at services (spin -180°) half 0 sits left, half 1 right.
  const bandScatter: readonly [number, number, Vec3, Vec3, number][] = [
    [-90, 90, [-0.84, 0.08, -0.3], [14, 22, -6], 0.4],
    [90, 270, [0.92, -0.06, -0.3], [-12, -22, 8], 2.5],
  ];
  for (const [a0, a1, scatterPos, scatterRot, phase] of bandScatter) {
    const mesh = make();
    sweep(mesh, BAND_R, bandProf, a0, a1, 280);
    out.push({ mesh, kind: 0, scatterPos, scatterRot, phase, arc: false });
  }
  const arcProf = profile(ARC_W, ARC_D, 0.045, false);
  // Outer arcs (after -180° spin): upper-left, upper-right, lower-right, bottom, lower-left.
  // Scattered outside the left/right edges & corners of the two Services banners so they float visibly.
  const arcScatter: readonly [Vec3, Vec3, number][] = [
    [[-0.84, 0.54, 0.6], [20, -16, 12], 1.1],
    [[0.72, 0.62, 0.8], [-16, 18, -10], 3.4],
    [[0.72, -0.28, 0.4], [12, -24, 8], 4.8],
    [[0.8, 1.42, 0.3], [-18, -14, 16], 5.6],
    [[-0.72, -0.32, 0.4], [-14, 24, -8], 2.0],
  ];
  // SVG angles run clockwise (y down); the world's run counter-clockwise.
  GAPS.forEach((gap, idx) => {
    const mesh = make();
    const from = -(gap + 72 - HALF_GAP), to = -(gap + HALF_GAP);
    sweep(mesh, ARC_R, arcProf, from, to, 110);
    const [scatterPos, scatterRot, phase] = arcScatter[idx];
    out.push({ mesh, kind: 0, scatterPos, scatterRot, phase, arc: true });
  });
  // Additive 3D optical bloom ribbons (radial + axial) paired with each band half.
  for (const [a0, a1, scatterPos, scatterRot, phase] of bandScatter) {
    const mesh = make();
    halo(mesh, BAND_R, 2.35, BAND_D / 2 + 0.032, a0, a1, 180);
    haloAxial(mesh, BAND_R, BAND_D / 2 - 0.06, BAND_D / 2 + 1.65, a0, a1, 180);
    out.push({ mesh, kind: 2, scatterPos, scatterRot, phase, arc: false });
  }
  // The V is one piece: both strokes in one mesh, backed by an additive SDF optical backlight quad.
  const v = make();
  for (const poly of V_SVG) prism(v, poly, 0.07);
  out.push({ mesh: v, kind: 1, scatterPos: [0, 0, 0], scatterRot: [-8, -14, 4], phase: 4.1, arc: false });
  const vh = make();
  const vz = -V_D / 2 + 0.01;
  quad(vh, [[-7.4, -8.0, vz], [7.4, -8.0, vz], [7.4, 7.2, vz], [-7.4, 7.2, vz]], [0, 0, 1]);
  out.push({ mesh: vh, kind: 3, scatterPos: [0, 0, 0], scatterRot: [-8, -14, 4], phase: 4.1, arc: false });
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

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vPos,vNor,vLocal,vLocalNor;
out vec4 o;
uniform mat4 uModel;
uniform vec3 uCam,uBg,uAccent,uAccent2,uLight,uCentre;
uniform float uAccentMix,uExposure,uFog,uFogNear,uCap,uCapMix,uFeather,uFlat,uVGlow,uScatter,uBreath,uGlint,uGlintAmt,uArcRot;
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
// A filtered line pattern every p degrees, w degrees wide: fades out before it can shimmer.
float ticks(float a,float da,float p,float w){
  float d=abs(fract(a/p+.5)-.5)*p;
  return (1.-smoothstep(w*.5-da,w*.5+da,d))*(1.-smoothstep(p*.12,p*.35,da));
}
// Smooth GGX microfacet distribution: silky, cinematic metallic roll without harsh popping.
float ggx(float ndh,float a){
  float a2=a*a,d=ndh*ndh*(a2-1.)+1.;
  return a2/(3.14159*d*d+1e-5);
}
float sq(float x){return x*x;}
// Exact 2D signed distance to a convex quad, for the V's backlit optical bloom halo.
float sdQuad(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){
  // No array constructor: some Mali drivers reject it ("no default precision defined for variable 'vec2[4]'").
  highp vec2 v[4];
  v[0]=a;v[1]=b;v[2]=c;v[3]=d;
  float dd=dot(p-a,p-a),s=1.;
  int j=3;
  for(int i=0;i<4;i++){
    vec2 e=v[j]-v[i],w=p-v[i];
    vec2 k=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    dd=min(dd,dot(k,k));
    bvec3 cond=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);
    if(all(cond)||all(not(cond)))s*=-1.;
    j=i;
  }
  return s*sqrt(max(dd,0.));
}
void main(){
  vec3 N=normalize(vNor),V=normalize(uCam-vPos);
  if(dot(N,V)<0.)N=-N;
  // Local-to-object light position bends light across the giant ring like a distant planetary terminator.
  vec3 rel=vPos-uCentre;
  vec3 Ldir=normalize(uLight);
  vec3 L=normalize(Ldir*28.-rel);
  vec3 H=normalize(L+V);
  float ndv=clamp(dot(N,V),0.,1.),ndh=clamp(dot(N,H),0.,1.),ndl=clamp(dot(N,L),0.,1.);
  float invNdv=max(1.-ndv,0.);
  float term=smoothstep(-8.,11.,dot(rel,Ldir));
  float lit=term*term;
  float r=length(vLocal.xy);
  float dr=abs(r-${BAND_R.toFixed(2)});
  // Compute derivatives unconditionally before any early return so ANGLE/D3D11 (HLSL FXC) never rejects fwidth().
  float wdr=max(fwidth(dr),.004);
  float a=r>1e-4?atan(vLocal.y,vLocal.x)*57.29578:0.;
  float da=min(fwidth(a),fwidth(mod(a+360.,360.)));
  float hd=${(BAND_D / 2).toFixed(4)};
  // Where the gradient is read: the mesh's own position, except on the outer arcs while they idle-turn
  // (uArcRot), which take the light of the band beside them, so their colours hold still as they glide.
  float cr=cos(uArcRot),sr=sin(uArcRot);
  vec2 cp=vec2(cr*vLocal.x-sr*vLocal.y,sr*vLocal.x+cr*vLocal.y);
  float ysvg=-cp.y*(uKind==2?${BAND_R.toFixed(2)}/max(r,1e-4):1.)*${U.toFixed(1)};
  float gt=(uKind==1||uKind==3)?clamp((ysvg+140.)/308.,0.,1.):clamp((ysvg+368.)/736.,0.,1.);
  vec3 g=(uKind==1||uKind==3)?vee(gt):ring(gt);
  // A pointed-at project, service or teammate: the light runs between its two colours instead.
  vec3 ch=mix(g,mix(uAccent,uAccent2,gt),uAccentMix);
  // Idle: the light breathes, and a soft glint circles the channel clockwise.
  float glint=0.;
  if(uGlintAmt>0.&&r>1e-4){
    float gd=abs(mod(atan(cp.y,cp.x)*57.29578-uGlint+540.,360.)-180.);
    glint=exp(-sq(gd/24.))*uGlintAmt;
  }
  ch*=uBreath+glint;
  // Additive multi-scale optical bloom: pass 2 for the band's channel, pass 3 for the V's backlit perimeter.
  if(uKind==2||uKind==3){
    float d,edge,amp;
    if(uKind==2){
      float isAx=1.-step(.5,abs(vLocalNor.z));
      d=length(vec2(r-${BAND_R.toFixed(2)},vLocal.z-hd));
      float maxD=mix(2.35,1.65,isAx);
      edge=smoothstep(maxD,maxD*.44,d);
      amp=mix(1.,smoothstep(0.,.95,abs(vLocal.x)),uScatter)*pow(max(ndv,1e-4),1.5);
    }else{
      float sd=min(sdQuad(vLocal.xy,${V_SVG[0].map(([x, y]) => `vec2(${x.toFixed(4)},${y.toFixed(4)})`).join(',')}),sdQuad(vLocal.xy,${V_SVG[1].map(([x, y]) => `vec2(${x.toFixed(4)},${y.toFixed(4)})`).join(',')}));
      d=max(sd,0.);
      edge=smoothstep(2.15,.9,d);
      amp=mix(.9,1.15,uVGlow)*(.35+.65*pow(max(ndv,1e-4),1.2));
    }
    float bCore=exp(-sq(d/.14))*.44;
    float bInner=exp(-sq(d/.36))*.26;
    float bMid=exp(-sq(d/.80))*.13;
    float bAura=exp(-sq(d/1.45))*.052;
    vec3 rich=pow(max(ch,vec3(1e-4)),vec3(1.22));
    vec3 deep=pow(max(ch,vec3(1e-4)),vec3(1.38));
    vec3 glow=(mix(ch,vec3(.92,.98,1.),.42)*bCore+ch*bInner+rich*bMid+deep*bAura)*edge;
    glow*=amp*(1.-uFlat)*uExposure;
    float dist=length(uCam-vPos);
    glow*=exp(-max(dist-uFogNear,0.)*uFog);
    vec2 f=gl_FragCoord.xy;float m=0.;
    for(int i=0;i<16;i++){
      if(i>=uRectCount)break;
      vec4 rc=uRects[i];
      vec2 dd=max(max(rc.xy-f,f-rc.zw),0.);
      m=max(m,1.-smoothstep(0.,uFeather,length(dd)));
    }
    glow*=mix(1.,.08,m*uCapMix);
    float pk=max(max(glow.r,glow.g),glow.b);
    float dn=(fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(f,vec2(39.3468,11.135)))*24634.6345)-1.)/255.;
    glow=max(glow+dn*smoothstep(0.,.005,pk),0.);
    o=vec4(glow,0.);
    return;
  }
  // Turned (lathe-brushed) metal on the ring; brushed along the stroke on the V.
  vec3 locT=uKind==0?vec3(-vLocal.y,vLocal.x,0.):vec3(.45,.89,0.);
  vec3 T=normalize(mat3(uModel)*locT);
  float th=dot(T,H),sinTH=sqrt(max(0.,1.-th*th));
  float nz=abs(vLocalNor.z);
  float isBand=float(uKind==0)*step(dr,.7);
  float inGroove=isBand*step(dr,${(GROOVE_TOP + 0.006).toFixed(4)})*step(0.,vLocal.z)*step(vLocal.z,hd-.0015);
  float outerBev=(1.-step(.92,nz))*step(.12,nz)*(1.-inGroove);
  // Deep obsidian shadow floor: most of the megastructure rests in darkness and emerges where light grazes it.
  vec3 col=vec3(.003,.004,.008);
  col+=vec3(.018,.023,.036)*ndl*(.12+.88*term);
  vec3 Fdir=normalize(vec3(-Ldir.x,.18,.42));
  col+=vec3(.004,.006,.012)*max(dot(N,Fdir),0.);
  // Cinematic GGX dark-titanium sheen: dark silky roll on faces, gleaming crescent along the lit bevels.
  float fres=.06+.94*pow(invNdv,3.8);
  float rough=mix(.38,.18,outerBev);
  float spec=ggx(ndh,rough)*fres*mix(.1,.2,outerBev)*ndl*(.1+.9*lit);
  float aniso=pow(max(sinTH,1e-4),32.)*.16*smoothstep(0.,.25,ndl)*(.08+.92*lit);
  col+=vec3(.62,.72,.92)*(spec+aniso);
  // Monumental grazing rim: carves the lit silhouette out of the dark, fading into shadow on the far flank.
  col+=pow(invNdv,4.)*(.08+.92*term)*mix(vec3(.32,.4,.58),ch,.32)*.48;
  // Band-only: high-craft recessed optical channel (derivative-filtered incandescent core, lit walls, brushed bounce).
  float floorN=step(.9,vLocalNor.z);
  float depth=clamp((hd-vLocal.z)/${GROOVE_D.toFixed(4)},0.,1.);
  float sig=max(.036,wdr*.85);
  float core=exp(-sq(dr/sig))*clamp(.036/sig,.55,1.);
  vec3 hot=mix(ch,vec3(.95,.99,1.),core*.62);
  col=mix(col,hot*(1.02+.48*core),inGroove*floorN);
  col+=inGroove*(1.-floorN)*mix(ch,hot,.45)*(.38+.62*depth);
  float frontWrap=isBand*smoothstep(-.08,.85,vLocalNor.z)*step(0.,vLocal.z)*(1.-inGroove);
  vec3 lipCol=mix(ch,vec3(.9,.97,1.),.28);
  col+=frontWrap*(lipCol*exp(-sq(dr/.11))*.52+ch*exp(-sq(dr/.28))*.24+pow(max(ch,vec3(1e-4)),vec3(1.2))*exp(-sq(dr/.54))*.1);
  // Secondary colored optical reflection catching the lathe-brushed face & machined inner/outer bevels of the band.
  col+=isBand*(1.-inGroove)*ch*pow(max(sinTH,1e-4),16.)*exp(-sq(dr/.48))*.22*step(.2,vLocalNor.z);
  col+=isBand*outerBev*ch*(.14+.24*pow(invNdv,2.2))*(.35+.65*smoothstep(-.2,.7,vLocalNor.z));
  // Colored bounce light from the glowing inner ring catching the inner-facing walls & bevels of the 5 outer arcs.
  float isArc=float(uKind==0)*(1.-isBand);
  float faceIn=max(dot(vLocalNor.xy,-vLocal.xy/max(r,1e-4)),0.);
  float innerArc=exp(-sq(max(r-${(ARC_R - ARC_W / 2).toFixed(3)},0.)/.3));
  col+=isArc*ch*(faceIn*.34+innerArc*smoothstep(.1,.8,vLocalNor.z)*.16);
  // Engraved ticks near the band's outer edge (every 2°, longer every 10°), and five registration
  // marks aligned with the outer arcs' gaps. Catch both key light and the channel's colored bounce.
  float front=isBand*step(.9,vLocalNor.z)*(1.-inGroove);
  float outer=step(${(BAND_R + 0.3).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  float outerLong=step(${(BAND_R + 0.16).toFixed(2)},r)*step(r,${(BAND_R + 0.5).toFixed(2)});
  float tk=ticks(a,da,2.,.16)*outer*.45+ticks(a,da,10.,.22)*outerLong;
  float marks=ticks(a+18.,da,72.,.9)*step(${(BAND_R - 0.5).toFixed(2)},r)*step(r,${(BAND_R - 0.2).toFixed(2)});
  col+=front*(tk*((.014+pow(max(ndh,1e-4),10.)*.14*(.2+.8*term))*vec3(.7,.78,.95)+ch*.12)+marks*mix(ch,vec3(.9,.97,1.),.22)*.42);
  // V: keep the front face dark brushed metallic at all times; light the extruded side walls & back
  // perimeter like the glowing inner channel on the ring, with a crisp backlit rim on the front bevel.
  float vFront=step(.9,vLocalNor.z);
  float vFrontBev=step(.25,vLocalNor.z)*(1.-vFront);
  float vBack=step(vLocalNor.z,-.25);
  float vSide=1.-vFront-vFrontBev-vBack;
  float isV=float(uKind==1);
  float vAmp=mix(.92,1.15,uVGlow);
  float vCore=exp(-sq((vLocal.z+.1)/.085));
  vec3 vHot=mix(ch,vec3(.95,.99,1.),vCore*.58);
  float backGlow=smoothstep(.16,-.06,vLocal.z);
  col=mix(col,vHot*(.98+.48*vCore)*vAmp,isV*(vSide*(.42+.58*backGlow)+vBack));
  col+=isV*vFrontBev*mix(ch,vec3(.9,.97,1.),.22)*(.26+.18*uVGlow);
  // At rest in the hero, and when the V docks as a letter in the heading: the flat, full-light mark.
  col=mix(col,g*(.96+.14*outerBev)+vec3(pow(max(ndh,1e-4),24.)*.04),uFlat);
  col*=uExposure;
  float dist=length(uCam-vPos);
  col=mix(uBg,col,exp(-max(dist-uFogNear,0.)*uFog));
  // Kept dim behind text blocks, so copy always sits on near-black.
  vec2 f=gl_FragCoord.xy;float m=0.;
  for(int i=0;i<16;i++){
    if(i>=uRectCount)break;
    vec4 rc=uRects[i];
    vec2 d=max(max(rc.xy-f,f-rc.zw),0.);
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
 * the ring opens (ex, ey in band radii; zsep in world units) and its light. Where the V is comes from
 * the scroll directly (see vPlace), not from the poses.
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
  /** 0: closed ring; 1: pieces scattered around the sides with zero-gravity floating (Services). */
  scatter: number;
  exposure: number;
  cap: number;
  vBack: number;
  vcx: number;
  vcy: number;
  vr: number;
  /** 1: the V glows in the logo's gradient (Contact/End); 0: dark metallic. */
  vGlow: number;
  /** 1: the flat, full-light mark (at rest in the hero); 0: the dark metallic material. */
  flat: number;
}
const KEYS: (keyof Pose)[] = ['cx', 'cy', 'r', 'tilt', 'yaw', 'spin', 'ex', 'ey', 'zsep', 'scatter', 'exposure', 'cap', 'vBack', 'vcx', 'vcy', 'vr', 'vGlow', 'flat'];
const SPIN = KEYS.indexOf('spin');
const FLAT = KEYS.indexOf('flat');
const SCATTER = KEYS.indexOf('scatter');

/** What the page tells the scene: the viewport, each anchor's scroll position and the rects to frame (viewport px at that anchor). */
export interface Layout {
  W: number;
  H: number;
  marks: number[];
  rects: Record<string, Rect | undefined>;
  /** The letter the V lands on: its centre in document px and its cap height. */
  letter?: [number, number, number];
  /** The bottom of the sticky header, in px: where text leaves the screen. */
  top?: number;
}

const mid = (r: Rect): P2 => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
const pose = (p: Partial<Pose> & { cx: number; cy: number; r: number }): Pose => ({
  tilt: 0, yaw: 0, spin: 0, ex: 0, ey: 0, zsep: 0, scatter: 0, exposure: 1, cap: 1, vBack: 0, vGlow: 0, flat: 0,
  vcx: p.cx, vcy: p.cy, vr: p.r, ...p,
});

/** Each anchor's pose and how much it follows the page while that section is read (pin). */
function poseFor(name: string, layout: Layout, index = 0): { p: Pose; pin: number } {
  const { W, H, rects, top: layoutTop } = layout;
  const s = Math.min(W, H);
  const fallback: Rect = [W * 0.2, H * 0.3, W * 0.8, H * 0.7];
  switch (name) {
    case 'top': {
      // Where the hero's mark is (the SVG ring's viewBox is 744 wide, its band's radius 297).
      const m = rects.top ?? [W * 0.6, H * 0.3, W * 0.9, H * 0.7];
      const [cx, cy] = mid(m);
      // At rest it is the mark in full light; the metallic look comes in as the page starts to move.
      return { p: pose({ cx, cy, r: ((m[2] - m[0]) * 297) / 744, cap: 0, flat: 1 }), pin: 1 };
    }
    case 'deep': {
      // Between the hero and the team: a wide, nearly face-on ring whose top arc runs through the gap
      // above the About heading and whose sides wrap past the team's photos.
      const h = rects.deep;
      const r = Math.min(W * 0.44, H * 0.86);
      const cy = h ? h[1] - Math.min(H * 0.23, 330) + r : H * 0.55;
      return { p: pose({ cx: W * 0.5, cy, r, tilt: -14, yaw: 3, spin: -36, zsep: 0.6, exposure: 0.88 }), pin: h ? 1 : 0 };
    }
    case 'about': {
      // The ring tilts straight back into a level, wide orbit around the team's photos, mostly
      // beyond the screen's edges, while the V docks cleanly on the heading's "ViVia".
      const ph = rects.about ?? fallback;
      const [, cy] = mid(ph);
      const L = layout.letter;
      const lr = L ? L[2] / V_H : Math.min(s * 0.16, 145);
      const vTarget = L
        ? { vcx: L[0] - V_CX * lr, vcy: L[1] - (layout.marks[index] ?? 0) - V_CY * lr, vr: lr }
        : { vr: lr };
      return {
        p: pose({ cx: W * 0.5, cy, r: Math.min((ph[2] - ph[0]) * 0.9, W * 0.95), tilt: -58, yaw: 0, spin: -72, zsep: 0.3, exposure: 0.9, ...vTarget }),
        pin: 1,
      };
    }
    case 'why': {
      // Colossal ring framing the sticky left heading, its right rim sweeping down the gutter beside the list.
      const h = rects.why ?? [W * 0.08, H * 0.25, W * 0.4, H * 0.75];
      const r = Math.min(Math.max(H * 0.56, (h[2] - h[0]) * 1.15), H * 0.68);
      const cx = h[2] - r + Math.min(W * 0.055, 72);
      return { p: pose({ cx, cy: H * 0.56, r, tilt: -14, yaw: 18, spin: -216, zsep: 0.4, exposure: 0.92, vBack: 6 }), pin: 0 };
    }
    case 'services': {
      // Pieces scatter around the outer sides and corners of the two service panels and float gently.
      const g = rects.services ?? fallback;
      const cx = (g[0] + g[2]) / 2;
      const cy = g[1] + Math.min((g[3] - g[1]) * 0.45, H * 0.36);
      const r = Math.min((g[2] - g[0]) * 0.25, H * 0.34);
      const ex = ((g[2] - g[0]) * 0.55) / Math.max(r, 1);
      const vcx = Math.min(W - Math.max(105, s * 0.13), g[2] - (g[2] - g[0]) * 0.12);
      const vcy = Math.max((layoutTop ?? 64) + 110, g[1] - Math.min(H * 0.18, 150));
      return {
        p: pose({
          cx, cy, r, tilt: -6, spin: -180, ex, ey: 0.4, zsep: 0.8, scatter: 1,
          vcx, vcy, vr: Math.min(s * 0.16, 145), vBack: 0, exposure: 0.96,
        }),
        pin: 1,
      };
    }
    case 'contact': {
      // Colossal ring spanning from just past the left viewport border around the closing copy block;
      // the glowing V stands off to the right.
      const c = rects.contact ?? fallback;
      const cw = c[2] - c[0], ch = c[3] - c[1];
      const mcy = (c[1] + c[3]) * 0.5;
      const leftTarget = -W * 0.015;
      const rightTarget = c[2] + Math.max(90, cw * 0.14);
      const r = (rightTarget - leftTarget) * 0.5;
      const cx = (leftTarget + rightTarget) * 0.5;
      const cy = mcy + ch * 0.2;
      const ringOuterRight = cx + r * 1.18;
      const vr = Math.min(s * 0.23, Math.max(115, (W - c[2]) * 0.26));
      const vcx = Math.min(W - Math.max(125, vr * 0.95), Math.max(ringOuterRight + vr * 0.62, c[2] + (W - c[0] - c[2]) * 0.68));
      const vcy = Math.max(mcy, (layoutTop ?? 64) + vr * 0.78);
      return {
        p: pose({
          cx, cy, r, tilt: -18, yaw: 6, spin: -270, zsep: 0.3,
          vcx, vcy, vr, vBack: 0, vGlow: 1,
          exposure: 0.96,
        }),
        pin: 1,
      };
    }
    case 'journal': {
      // Wide lying-down metallic arch crowning above The ViVia Journal and wrapping past all three cards;
      // gentle pin keeps the arch framed cleanly even when scrolled down to the footer.
      const j = rects.journal ?? fallback;
      const r = Math.min(W * 0.54, H * 0.96);
      const cy = j[1] + (j[3] - j[1]) * 0.22;
      return {
        p: pose({ cx: W * 0.5, cy, r, tilt: -60, yaw: 0, spin: -324, zsep: 0.35, exposure: 0.9, vBack: 6 }),
        pin: 0.4,
      };
    }
    // ---- The Portuguese commercial homepage (flight 'sales', index.ts) ----
    case 'sites': {
      // The websites: the ring tips back into a wide orbit around the window in the middle of the
      // carousel (the row's centre; the window sits above the slide's caption), its near rim passing
      // under the window and its far rim above it; the V rests in the ring, behind the window.
      const g = rects.sites ?? [W * 0.1, H * 0.2, W * 0.9, H * 0.85];
      const r = Math.min((g[2] - g[0]) * 0.5, W * 0.6);
      const cy = g[1] + (g[3] - g[1]) * 0.42;
      return { p: pose({ cx: (g[0] + g[2]) / 2, cy, r, tilt: -66, yaw: 0, spin: -64, zsep: 0.4, exposure: 0.88, vBack: 8 }), pin: 1 };
    }
    case 'reels': {
      // The videos: the logo comes apart around the row of phones (the Services pose, on this row),
      // the V standing higher, clear of the heading's button.
      const base = poseFor('services', { ...layout, rects: { ...rects, services: rects.reels } }, index);
      const g = rects.reels ?? fallback;
      return { ...base, p: { ...base.p, vcy: Math.max((layoutTop ?? 64) + 110, g[1] - Math.min(H * 0.32, 270)) } };
    }
    case 'strategy':
      // The call to action: whole again around its copy, the V glowing beside it (the Contact pose).
      return poseFor('contact', { ...layout, rects: { ...rects, contact: rects.strategy } }, index);
    case 'reach': {
      // Contact and About: a wide arch lying back over the two cards (the Journal pose, here), the V
      // resting behind the About card rather than in the gap between the two.
      const base = poseFor('journal', { ...layout, rects: { ...rects, journal: rects.reach } }, index);
      const g = rects.reach ?? fallback;
      return { ...base, p: { ...base.p, vcx: g[0] + (g[2] - g[0]) * 0.76, vcy: (g[1] + g[3]) / 2, vr: Math.min(s * 0.12, (g[3] - g[1]) * 0.28) } };
    }
    case 'contact-page': {
      // Dedicated /contact/ backdrop: a grand, nearly face-on halo centered around both cards.
      const g = rects['contact-page'];
      if (H >= W) {
        // Portrait phones: keep both the glowing band and the 5 outer arcs visibly inside the frame.
        return {
          p: pose({
            cx: W * 0.5,
            cy: H * 0.36,
            r: Math.min(W * 0.45, H * 0.27),
            tilt: -14,
            yaw: -8,
            spin: -28,
            zsep: 0.55,
            exposure: 0.86,
            cap: 0.65,
          }),
          pin: 0,
        };
      }
      const gw = g ? g[2] - g[0] : Math.min(W * 0.82, 1144);
      const gh = g ? g[3] - g[1] : Math.min(H * 0.58, 560);
      const cx = g ? (g[0] + g[2]) * 0.5 : W * 0.5;
      // Bias slightly up from card midpoint so the top arc crowns the heading and the lower rim tucks into the footer.
      const cy = g ? (g[1] + g[3]) * 0.5 - Math.min(20, gh * 0.035) : H * 0.54;
      const targetR = Math.max(gw * 0.625, Math.hypot(gw * 0.5, gh * 0.5) * 1.12);
      const r = Math.min(targetR, Math.max(W * 0.475, gw * 0.53));
      return {
        p: pose({
          cx,
          cy,
          r,
          tilt: -7,
          yaw: 0,
          spin: -42,
          zsep: 0.42,
          exposure: 0.94,
          cap: 0.75,
        }),
        pin: 1,
      };
    }
    case 'contact-page-low': {
      // Lower scroll pose on /contact/ (used on phones as the reader scrolls from Book to Message).
      if (H >= W) {
        return {
          p: pose({
            cx: W * 0.5,
            cy: H * 0.6,
            r: Math.min(W * 0.48, H * 0.29),
            tilt: -22,
            yaw: 10,
            spin: -118,
            zsep: 0.72,
            exposure: 0.88,
            cap: 0.65,
          }),
          pin: 0,
        };
      }
      const base = poseFor('contact-page', { W, H, rects, top: layoutTop, marks: [] });
      return {
        p: { ...base.p, tilt: -10, yaw: 3, spin: -66 },
        pin: base.pin,
      };
    }
    case 'float':
    case 'float1':
      // Phones (float mode): calm background drift after lifting off the hero.
      return H >= W
        ? { p: pose({ cx: W * 0.78, cy: H * 0.46, r: W * 0.58, tilt: -14, yaw: -16, spin: -28, zsep: 1.0, exposure: 0.62, cap: 0.6 }), pin: 0 }
        : { p: pose({ cx: W * 0.5, cy: H * 0.55, r: H * 0.42, tilt: -18, yaw: 12, spin: -24, zsep: 1.2, exposure: 0.62, cap: 0.6 }), pin: 0 };
    case 'float2':
      return H >= W
        ? { p: pose({ cx: W * 0.22, cy: H * 0.56, r: W * 0.54, tilt: -22, yaw: 14, spin: -96, zsep: 1.2, exposure: 0.58, cap: 0.6 }), pin: 0 }
        : { p: pose({ cx: W * 0.32, cy: H * 0.52, r: H * 0.4, tilt: -22, yaw: -10, spin: -96, zsep: 1.2, exposure: 0.58, cap: 0.6 }), pin: 0 };
    case 'float3':
      return H >= W
        ? { p: pose({ cx: W * 0.58, cy: H * 0.62, r: W * 0.6, tilt: -16, yaw: -8, spin: -168, zsep: 0.9, vGlow: 0.55, exposure: 0.64, cap: 0.6 }), pin: 0 }
        : { p: pose({ cx: W * 0.64, cy: H * 0.58, r: H * 0.44, tilt: -16, yaw: 8, spin: -168, zsep: 0.9, vGlow: 0.55, exposure: 0.64, cap: 0.6 }), pin: 0 };
    default:
      return { p: pose({ cx: W / 2, cy: H / 2, r: s * 0.3, exposure: 0.6 }), pin: 0 };
  }
}

const flatten = (p: Pose) => KEYS.map((k) => p[k]);
const unflatten = (v: number[]) => Object.fromEntries(KEYS.map((k, i) => [k, v[i]])) as unknown as Pose;

/** Holds each pose while its section is being read, and moves between sections. */
const dwell = (t: number) => {
  const x = Math.max(0, Math.min(1, (t - 0.18) / 0.64));
  return x * x * (3 - 2 * x);
};
const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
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
  /**
   * Something the reader points at (a project, a service, a teammate): the logo leans and turns toward
   * its side (-1 left … 1 right; 0 stays level), nods toward its height (lift, -1 up … 1 down), and its
   * light runs between two colours (0..1 RGB; accent2 defaults to accent) by `mix` (default 0.6).
   * No accent lets go.
   */
  setFocus(side: number, accent?: Vec3, more?: { accent2?: Vec3; lift?: number; mix?: number }): void;
  /** Called each frame with how far the V is out of the ring (0..1). */
  onV(fn: (v: number) => void): void;
  /** Text blocks to keep dark behind, in document CSS px: [left, top, right, bottom]. */
  setBlocks(rects: Rect[]): void;
  setPaused(paused: boolean): void;
  resize(): void;
  /** Debug: render one exact pose. */
  pose(p: Partial<Pose>): void;
  /** Debug: where the logo is now. */
  state(): { pose: Pose; progress: number; focus: number[]; accent: Vec3; accent2: Vec3; idle: number; vOut: number };
  /** Tools: which parts to draw (for the fallback stills): the ring, the V. */
  layers(ring: boolean, v: boolean): void;
  /** Float mode: draw every frame, even at rest (the phone test measures the real frame rate). */
  setFullRate(on: boolean): void;
  destroy(): void;
  probe(): Promise<number>;
  bench(frames: number): number;
}

/**
 * Float mode (phones that can run it, scripts/aperture/index.ts): no section choreography. The logo
 * lifts off the hero and grows into one background pose ('float'), where it drifts, sways and turns
 * slowly, the outer arcs a little faster than the band. At rest it draws at ~30 fps and fewer pixels.
 */
export interface SceneOptions {
  float?: boolean;
  /** Keep the ring gently counter-rotating in place (used on /contact/). */
  ambient?: boolean;
  /** Cap pixel budget to 0.9 MP for phones/tablets without forcing homepage float mode. */
  mobile?: boolean;
  /** Switch directly between section poses on trigger rather than scrubbing intermediate scroll frames. */
  discrete?: boolean;
}

/** Why the last createScene returned null, and the GPU it saw (the ?aperture=debug readout). */
export const report = { why: '', renderer: '', vendor: '', glError: 0, fallbackCtx: false };

export function createScene(canvas: HTMLCanvasElement, anchors: string[], { float = false, ambient = false, mobile = false, discrete = false }: SceneOptions = {}): Scene | null {
  report.why = '';
  report.renderer = '';
  report.vendor = '';
  report.glError = 0;
  report.fallbackCtx = false;
  let gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false });
    report.fallbackCtx = Boolean(gl);
  }
  if (!gl) return (report.why = 'no WebGL2 context'), null;
  // Software renderers (SwiftShader, llvmpipe) can't hold the frame rate: those visitors get the still.
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
  const vendor = info ? String(gl.getParameter(info.UNMASKED_VENDOR_WEBGL)) : String(gl.getParameter(gl.VENDOR));
  report.renderer = renderer;
  report.vendor = vendor;
  const forced = /aperture=[^&]*force/.test(location.search);
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer) && !forced) return (report.why = 'software renderer'), null;
  gl.getExtension('KHR_parallel_shader_compile');

  const partData = parts();
  let prog!: WebGLProgram;
  let u: Record<string, WebGLUniformLocation | null> = {};
  let meshes: (Part & { vao: WebGLVertexArrayObject; count: number })[] = [];

  function setup() {
    const p = gl!.createProgram();
    if (!p) return (report.why = 'createProgram failed'), false;
    for (const [label, type, src] of [
      ['vert', gl!.VERTEX_SHADER, VERT],
      ['frag', gl!.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const sh = gl!.createShader(type)!;
      gl!.shaderSource(sh, src);
      gl!.compileShader(sh);
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
        report.why = `${label} compile failed: ${gl!.getShaderInfoLog(sh) || 'unknown'}`.slice(0, 600);
        return false;
      }
      gl!.attachShader(p, sh);
    }
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) {
      const logs = gl!.getAttachedShaders(p)?.map((sh) => gl!.getShaderInfoLog(sh)).filter(Boolean) ?? [];
      report.why = `link failed: ${gl!.getProgramInfoLog(p) || ''} ${logs.join(' | ')}`.slice(0, 600);
      return false;
    }
    prog = p;
    u = {};
    for (let i = 0, n = gl!.getProgramParameter(prog, gl!.ACTIVE_UNIFORMS); i < n; i++) {
      const name = gl!.getActiveUniform(prog, i)!.name;
      u[name] = gl!.getUniformLocation(prog, name);
    }
    u.uRects = u['uRects[0]'] ?? u.uRects ?? gl!.getUniformLocation(prog, 'uRects');
    meshes = partData.map((part) => {
      const vao = gl!.createVertexArray()!;
      gl!.bindVertexArray(vao);
      for (const [loc, data] of [[0, part.mesh.pos], [1, part.mesh.nor]] as const) {
        gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
        gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW);
        gl!.enableVertexAttribArray(loc);
        gl!.vertexAttribPointer(loc, 3, gl!.FLOAT, false, 0, 0);
      }
      gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, gl!.createBuffer());
      gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, new Uint32Array(part.mesh.idx), gl!.STATIC_DRAW);
      gl!.bindVertexArray(null);
      return { ...part, vao, count: part.mesh.idx.length };
    });
    return true;
  }
  if (!setup()) return null;

  // ?aperture=still (tools only): render the fallback stills, layer by layer, on black.
  const still = /aperture=[^&]*still/.test(location.search);
  const BG: Vec3 = still ? [0, 0, 0] : [4 / 255, 6 / 255, 11 / 255];
  let showRing = true, showV = true;
  let width = 0, height = 0, dpr = 1;
  let layout: Layout = { W: 1, H: 1, marks: anchors.map(() => 0), rects: {} };
  let built = anchors.map((name, i) => poseFor(name, layout, i));
  const aboutIndex = anchors.indexOf('about');
  // Until the first progress after the first layout, the logo jumps to its place instead of flying there.
  let fresh = true;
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
  let pointer: P2 = [0, 0];
  let override: Pose | null = null;
  let current = flatten(built[0].p);
  let velocity = current.map(() => 0);
  let look = [0, 0];
  let lookVel = [0, 0];
  // The arcs follow the ring's turn on a heavier spring: they lag while you scroll and settle back
  // into register when you stop, like an iris.
  let arcSpin = current[SPIN];
  let arcVel = 0;
  // Something pointed at: lean, turn and nod toward it ([yaw°, spin°, light, tilt°]), while the light
  // glides to its two colours.
  let focus = [0, 0, 0, 0];
  let focusVel = [0, 0, 0, 0];
  let focusGoal = [0, 0, 0, 0];
  let colors = [1, 1, 1, 1, 1, 1];
  let colorVel = colors.map(() => 0);
  let colorGoal = [...colors];
  let frame = 0;
  let last = 0;
  let floatT = 0;
  let vHook: ((v: number) => void) | null = null;
  // Float mode: the ring's slow turn (band, arcs; degrees) and whether the logo has settled (then ~30 fps).
  let bandDrift = 0;
  let arcDrift = 0;
  let settled = false;
  let fullRate = false;
  /** How much of the ambient drift is on: ramps in out of the hero in float mode, always on in ambient mode. */
  const amb = () => (float ? (discrete ? 1 - Math.max(0, Math.min(1, current[FLAT])) : smooth(Math.min(1, progress))) : ambient ? 1 : 0);

  // Idle (the homepage on desktop): while the logo holds a pose, the outer arcs turn slowly clockwise,
  // the light breathes, a glint circles the channel and the ring nods a little, so a held frame never
  // reads as a picture. Off in the hero (the circuit's traces meet the arcs' gaps there) and in
  // Services (the pieces float there).
  const idle = !float && !ambient && !still;
  /** Seconds of idle motion (its phase). */
  let idleT = 0;
  /** The arcs' idle turn in degrees, applied times idleK(). */
  let idleArc = 0;
  /** Arcs' turn (°/s, clockwise), breath and nod periods (s), and one lap of the glint (s). */
  const IDLE_ARC = 2.4;
  const IDLE_BREATH = 7.5;
  const IDLE_NOD = 19;
  const IDLE_GLINT = 22;
  /** How much of the idle motion is on now (0..1). */
  const idleK = () =>
    idle && !override
      ? (discrete ? 1 - Math.max(0, Math.min(1, current[FLAT])) : smooth(progress / 0.6)) * (1 - Math.max(0, Math.min(1, current[SCATTER])))
      : 0;

  /** A pose at the current scroll: pinned poses move with the page while their section is read. */
  function at(i: number) {
    const { p, pin } = built[i];
    const dy = (window.scrollY - (layout.marks[i] ?? 0)) * pin;
    return flatten({ ...p, cy: p.cy - dy, vcy: p.vcy - dy });
  }

  function target() {
    if (override) return flatten(override);
    if (discrete) {
      const i = Math.max(0, Math.min(anchors.length - 1, Math.round(progress)));
      return at(i);
    }
    const i = Math.max(0, Math.min(anchors.length - 1, Math.floor(progress)));
    const j = Math.min(anchors.length - 1, i + 1);
    // Out of the hero there's no hold: the logo lifts off as soon as the page moves.
    const t = i === 0 ? smooth(progress) : dwell(progress - i);
    const a = at(i), b = at(j);
    const out = a.map((v, k) => v + (b[k] - v) * t);
    // Right after the logo moves from its hero position, darken promptly into the metallic material.
    if (i === 0 && anchors[0] === 'top') out[FLAT] = 1 - smooth((progress - 0.03) / 0.34);
    return out;
  }

  /**
   * How far the V should be out on its letter (0..1). In discrete mode this is a pure binary trigger
   * (1 while the About section is active, 0 everywhere else), so the spring always flies directly
   * between the ring and "ViVia" without stalling mid-air.
   */
  function vGoal() {
    const L = layout.letter;
    if (!L || still || override) return 0;
    if (discrete) return aboutIndex >= 0 && Math.round(progress) === aboutIndex ? 1 : 0;
    const y = window.scrollY;
    const ly = L[1] - y;
    const top = layout.top ?? 64;
    const arrive = smooth((height * 0.95 - ly) / (height * 0.33));
    const leave = smooth((ly - top + 10) / 50);
    // Never out of the ring at rest at the top (tall screens show the heading at load).
    return arrive * leave * smooth(y / 160);
  }
  // How far the V is out on its letter runs on its own spring, flying cleanly between 0 and 1.
  // Its endpoints stay live: docked, it sits exactly on the letter as the page moves.
  let vOut = 0;
  let vOutVel = 0;

  /** Where the V is drawn (centre and radius in px) and how far it is out on its letter. */
  function vPlace(p: Pose): [number, number, number, number] {
    const L = layout.letter;
    const f = vOut > 0.998 ? 1 : vOut < 0.002 ? 0 : Math.max(0, Math.min(1, vOut));
    if (!L || still || override || f <= 0) return [0, p.vcx, p.vcy, p.vr];
    const rawLy = L[1] - window.scrollY;
    // Track the exact letter while docked/arriving; clamp when leaving after a large jump so it enters cleanly.
    const ly = vGoal() > 0.5 ? rawLy : Math.max(-height * 0.25, Math.min(height * 1.25, rawLy));
    const lr = L[2] / V_H;
    const tx = L[0] - V_CX * lr, ty = ly - V_CY * lr;
    // Scale in log space, so the size change reads as travelling in depth.
    const r = Math.exp(Math.log(Math.max(p.vr, 1)) + (Math.log(lr) - Math.log(Math.max(p.vr, 1))) * f);
    return [f, p.vcx + (tx - p.vcx) * f, p.vcy + (ty - p.vcy) * f, r];
  }

  /** Screen space to the camera: a radius in px sets the depth. */
  function place(cx: number, cy: number, r: number): Vec3 {
    const tanF = Math.tan(FOV / 2);
    const d = (BAND_R * height) / (2 * tanF * Math.max(r, 1));
    const k = (2 * d * tanF) / height;
    return [(cx - width / 2) * k, -(cy - height / 2) * k, EYE_Z - d];
  }

  function draw() {
    if (!width || !height || gl!.isContextLost()) return;
    updateRects();
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(BG[0], BG[1], BG[2], 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    const p = unflatten(current);
    if (float) {
      // Drift and sway; the V drifts a little more than the ring, for depth.
      const a = amb();
      const bx = Math.sin(floatT * 0.23) * width * 0.018 * a;
      const by = Math.cos(floatT * 0.19) * height * 0.014 * a;
      p.cx += bx;
      p.cy += by;
      p.vcx += bx * 1.35;
      p.vcy += by * 1.35;
      p.tilt += Math.sin(floatT * 0.15) * 3 * a;
      p.yaw += Math.cos(floatT * 0.12) * 4 * a;
      p.spin += bandDrift;
    } else if (ambient) {
      // Calm in-place breathing: gentle iris rotation and subtle tilt; portrait phones also drift softly.
      const portrait = height >= width;
      if (portrait) {
        p.cx += Math.sin(floatT * 0.27) * width * 0.018;
        p.cy += Math.cos(floatT * 0.21) * height * 0.012;
      }
      p.tilt += Math.sin(floatT * 0.32) * (portrait ? 3.2 : 1.8);
      p.yaw += Math.cos(floatT * 0.24) * (portrait ? 4.2 : 2.2);
      p.spin += bandDrift;
    }
    const k = idleK();
    const breath = Math.sin((idleT * 2 * Math.PI) / IDLE_BREATH);
    p.tilt += Math.sin((idleT * 2 * Math.PI) / IDLE_NOD) * 0.9 * k;
    const centre = place(p.cx, p.cy, p.r);
    // Far enough for the V as a letter: small things sit far back (a 40 px V is ~400 units away on a 1440p screen).
    const proj = perspective(FOV, width / height, 0.5, 6000);
    const vp = multiply(proj, translate(0, 0, -EYE_Z));
    const tilt = deg(p.tilt + focus[3]) + look[1] * deg(2.5);
    // Keep wide close-up rings (About Us) visually level even when the pointer is near the screen edge.
    const yawScale = Math.min(1, 500 / Math.max(p.r, 1));
    const yaw = deg(p.yaw + focus[0]) + look[0] * deg(3 * yawScale);
    const logo = multiply(translate(...centre), multiply(rotY(yaw), rotX(tilt)));
    // The V: in the ring, off to the side (Services / Contact), or docked on its heading letter.
    const [vf, vcx, vcy, vr] = vPlace(p);
    const vAt = place(vcx, vcy, vr);
    const vReach = Math.hypot(vAt[0], vAt[1], vAt[2] - EYE_Z);
    const sc = Math.max(0, Math.min(1, p.scatter));
    const vPart = meshes.find((m) => m.kind === 1)!;
    const vBobX = sc * Math.sin(floatT * 0.52 + vPart.phase) * 0.42;
    const vBobY = sc * Math.cos(floatT * 0.41 + vPart.phase * 1.2) * 0.52;
    const vBobZ = sc * Math.sin(floatT * 0.34 + vPart.phase * 0.8) * 0.35;
    const vRotX = tilt * (1 - vf) + sc * (deg(vPart.scatterRot[0]) + Math.sin(floatT * 0.36 + vPart.phase) * deg(4.5));
    const vRotY = yaw * (1 - vf) + sc * (deg(vPart.scatterRot[1]) + Math.cos(floatT * 0.29 + vPart.phase) * deg(6));
    const vRotZ = sc * (deg(vPart.scatterRot[2]) + Math.sin(floatT * 0.25 + vPart.phase * 1.4) * deg(3.5));
    const vee = multiply(
      translate(vAt[0] + vBobX, vAt[1] + vBobY, vAt[2] - p.vBack + vBobZ),
      multiply(rotY(vRotY), multiply(rotX(vRotX), rotZ(vRotZ))),
    );
    // Distant cinematic key direction: sweeps a monumental terminator across the giant ring.
    const light: Vec3 = [0.42 + look[0] * 0.35, 0.72 - look[1] * 0.25, 0.56];
    const reach = Math.hypot(centre[0], centre[1], centre[2] - EYE_Z);

    gl!.enable(gl!.DEPTH_TEST);
    gl!.useProgram(prog);
    gl!.uniformMatrix4fv(u.uViewProj, false, vp);
    gl!.uniform3f(u.uCam, 0, 0, EYE_Z);
    gl!.uniform3fv(u.uBg, BG);
    gl!.uniform3fv(u.uLight, light);
    gl!.uniform3f(u.uAccent, colors[0], colors[1], colors[2]);
    gl!.uniform3f(u.uAccent2, colors[3], colors[4], colors[5]);
    gl!.uniform1f(u.uAccentMix, Math.max(0, Math.min(1, focus[2])));
    gl!.uniform1f(u.uBreath, 1 + 0.1 * breath * k);
    gl!.uniform1f(u.uGlint, -(idleT * 360) / IDLE_GLINT);
    gl!.uniform1f(u.uFog, 0.044);
    gl!.uniform1f(u.uCap, 0.16);
    gl!.uniform1f(u.uFeather, 130 * dpr);
    gl!.uniform1i(u.uRectCount, still ? 0 : rectCount);
    if (rectCount && u.uRects) gl!.uniform4fv(u.uRects, rects);

    const flat = Math.max(0, Math.min(1, p.flat));
    const vGlow = Math.max(0, Math.min(1, p.vGlow)) * (1 - vf);
    const fogNear = Math.max(4, reach - 7 * (1 - flat)) + 2 * flat;
    const vFlat = Math.max(flat, vf);
    const vClear = Math.max(vFlat, vGlow);
    const vFogNear = Math.max(4, vReach - 7 * (1 - vClear)) + 2 * vClear;
    gl!.uniform1f(u.uVGlow, vGlow);
    gl!.uniform1f(u.uScatter, sc);
    // Normally draw all solids (ring, arcs, V) before additive bloom (ring bloom, V backlight); when V
    // docks on the heading (vf > 0.2), draw V after clearing depth so neither the ring nor its bloom occludes it.
    const drawOrder =
      vf > 0.2
        ? [
            ...meshes.filter((m) => m.kind === 0),
            ...meshes.filter((m) => m.kind === 2),
            ...meshes.filter((m) => m.kind === 1),
            ...meshes.filter((m) => m.kind === 3),
          ]
        : [
            ...meshes.filter((m) => m.kind === 0),
            ...meshes.filter((m) => m.kind === 1),
            ...meshes.filter((m) => m.kind === 2),
            ...meshes.filter((m) => m.kind === 3),
          ];
    for (const part of drawOrder) {
      const isV = part.kind === 1 || part.kind === 3;
      const isHalo = part.kind === 2 || part.kind === 3;
      const shown = isV ? showV : showRing;
      if (!shown && !still) continue;
      if (isHalo && (!shown || (isV ? vFlat : flat) >= 0.99)) continue;
      if (isHalo) {
        gl!.enable(gl!.BLEND);
        gl!.blendFunc(gl!.ONE, gl!.ONE);
        gl!.depthMask(false);
      } else {
        gl!.disable(gl!.BLEND);
        gl!.depthMask(true);
      }
      let m: Mat4;
      if (isV) {
        // When lifting out toward the heading, clear depth so the background ring never occludes the docked V.
        if (part.kind === 1 && vf > 0.2) gl!.clear(gl!.DEPTH_BUFFER_BIT);
        m = vee;
      } else {
        const spin = deg((part.arc ? arcSpin + arcDrift + idleArc * k : p.spin) + focus[1]);
        const oz = part.arc ? -p.zsep : -p.zsep * 0.5;
        const fx = sc * Math.sin(floatT * 0.54 + part.phase) * 0.55;
        const fy = sc * Math.cos(floatT * 0.43 + part.phase * 1.3) * 0.65;
        const fz = sc * Math.sin(floatT * 0.35 + part.phase * 0.7) * 0.45;
        const sx = part.scatterPos[0] * p.ex * BAND_R * sc + fx;
        const sy = part.scatterPos[1] * BAND_R * sc + fy;
        const sz = oz + part.scatterPos[2] * sc + fz;
        const srx = sc * (deg(part.scatterRot[0]) + Math.sin(floatT * 0.37 + part.phase) * deg(5));
        const sry = sc * (deg(part.scatterRot[1]) + Math.cos(floatT * 0.31 + part.phase * 1.1) * deg(6));
        const srz = sc * (deg(part.scatterRot[2]) + Math.sin(floatT * 0.27 + part.phase * 1.4) * deg(4));
        const local = sc > 1e-4 ? multiply(rotY(sry), multiply(rotX(srx), rotZ(spin + srz))) : rotZ(spin);
        m = multiply(logo, multiply(translate(sx, sy, sz), local));
        // Idle: the arcs ease out a little as the light swells, and back.
        if (part.arc && k > 1e-3) m = multiply(m, scaleXY(1 + 0.012 * breath * k));
      }
      gl!.colorMask(shown, shown, shown, shown);
      gl!.uniformMatrix4fv(u.uModel, false, m);
      gl!.uniform3fv(u.uCentre, isV ? vAt : centre);
      gl!.uniform1i(u.uKind, part.kind);
      gl!.uniform1f(u.uArcRot, part.arc ? deg(idleArc * k) : 0);
      gl!.uniform1f(u.uGlintAmt, isV ? 0 : 0.45 * k);
      gl!.uniform1f(u.uFlat, isV ? vFlat : flat);
      // On its own, the V is a letter in a heading: full light, no fog, no dimming behind text.
      gl!.uniform1f(u.uExposure, isV ? p.exposure + (1 - p.exposure) * vf : p.exposure);
      gl!.uniform1f(u.uCapMix, Math.max(0, Math.min(1, p.cap)) * (isV ? 1 - vf : 1));
      gl!.uniform1f(u.uFogNear, isV ? vFogNear : fogNear);
      gl!.bindVertexArray(part.vao);
      gl!.drawElements(gl!.TRIANGLES, part.count, gl!.UNSIGNED_INT, 0);
    }
    gl!.disable(gl!.BLEND);
    gl!.depthMask(true);
    gl!.colorMask(true, true, true, true);
    vHook?.(vf);
  }

  // Float/ambient modes only use this to pick the frame rate, so sub-pixel tails count as settled.
  const eps = float || ambient ? 0.05 : 1e-3;
  /** A critically damped spring toward g, in place. Returns whether it is still moving. */
  function spring(x: number[], v: number[], g: number[], w: number, dt: number) {
    let moving = false;
    const e = Math.exp(-w * dt);
    for (let i = 0; i < x.length; i++) {
      const dx = x[i] - g[i];
      const nx = (dx + (v[i] + w * dx) * dt) * e;
      v[i] = (v[i] - w * (v[i] + w * dx) * dt) * e;
      x[i] = g[i] + nx;
      if (Math.abs(nx) > eps || Math.abs(v[i]) > eps) moving = true;
    }
    return moving;
  }

  const poseW = discrete && !float ? 4.0 : 2.6;
  const arcW = discrete && !float ? 2.5 : 1.6;
  const vW = discrete ? 6.5 : 9;

  function step(dt: number) {
    let moving = spring(current, velocity, target(), poseW, dt);
    const a = [arcSpin], av = [arcVel];
    moving = spring(a, av, [current[SPIN]], arcW, dt) || moving;
    arcSpin = a[0];
    arcVel = av[0];
    moving = spring(look, lookVel, pointer, 2.6, dt) || moving;
    moving = spring(focus, focusVel, focusGoal, 3.2, dt) || moving;
    moving = spring(colors, colorVel, colorGoal, 4, dt) || moving;
    const vo = [vOut], vv = [vOutVel];
    moving = spring(vo, vv, [vGoal()], vW, dt) || moving;
    vOut = vo[0];
    vOutVel = vv[0];
    return moving;
  }

  function tick(now: number) {
    frame = 0;
    // Float/ambient at rest: ~30 fps is plenty for a slow drift (skip frames, cheaply).
    if ((float || ambient) && settled && !fullRate && last && now - last < 30) {
      if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const moving = step(dt);
    settled = !moving;
    const k = idleK();
    const floating = (float || ambient || current[SCATTER] > 0.01 || k > 1e-3) && !paused && !still;
    if (floating) floatT += dt;
    // The arcs' idle turn. A whole step of the five arcs (72°) looks the same, so it wraps, but only at
    // full strength: at part strength the jump would show (it stops at 108° instead).
    if (k <= 1e-3) idleArc = 0;
    else if (floating) {
      idleT += dt;
      idleArc -= dt * IDLE_ARC * k;
      idleArc = k > 0.999 ? idleArc % 72 : Math.max(-108, idleArc);
    }
    if ((float || ambient) && floating) {
      const a = amb();
      const portrait = height >= width;
      bandDrift -= dt * (ambient ? (portrait ? 2.2 : 1.4) : 1.5) * a;
      arcDrift += dt * (ambient ? (portrait ? 6.0 : 3.6) : 4) * a;
    }
    draw();
    if (!report.glError) report.glError = gl!.getError();
    if ((moving || floating) && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  /** Straight to where the logo should be, without moving there. */
  function snap() {
    current = target();
    velocity = current.map(() => 0);
    arcSpin = current[SPIN];
    arcVel = 0;
    focus = [...focusGoal];
    colors = [...colorGoal];
    colorVel = colors.map(() => 0);
    vOut = vGoal();
    vOutVel = 0;
  }

  function wake() {
    if (paused) {
      snap();
      look = [0, 0];
      draw();
      return;
    }
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = still ? 2 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    if (!width || !height) return;
    // At most ~2.6 megapixels of backing store (mobile / float mode: ~0.9).
    const budget = float || mobile ? 900_000 : 2_600_000;
    const scale = still ? 1 : Math.min(1, Math.sqrt(budget / (width * height * ratio * ratio)));
    dpr = ratio * scale;
    // Only when the size changes: setting it, even to the same value, reallocates and clears the canvas.
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    draw();
  }

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const onContextRestored = () => {
    if (setup()) {
      resize();
      wake();
    }
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);
  document.addEventListener('visibilitychange', wake);
  resize();

  return {
    setProgress(p) {
      progress = p;
      if (fresh && layout.W > 1) {
        fresh = false;
        snap();
        draw();
      }
      wake();
    },
    setLayout(l) {
      layout = l;
      built = anchors.map((name, i) => poseFor(name, l, i));
      // A new layout (fonts arriving, a resize) while settled in the hero: jump, don't drift there.
      if (progress < 0.05 && (fresh || current[FLAT] > 0.95)) {
        snap();
        draw();
      }
      wake();
    },
    setPointer(x, y) {
      pointer = x === null || y === null ? [0, 0] : [x, y];
      wake();
    },
    setFocus(side, rgb, more = {}) {
      if (!rgb) focusGoal = [0, 0, 0, 0];
      else {
        colorGoal = [...rgb, ...(more.accent2 ?? rgb)];
        // From rest, take the new colours at once; from one target to the next, glide between them.
        if (focus[2] < 0.05) {
          colors = [...colorGoal];
          colorVel = colors.map(() => 0);
        }
        focusGoal = [side * 10, side * 40, more.mix ?? 0.6, (more.lift ?? 0) * 5];
      }
      wake();
    },
    onV(fn) {
      vHook = fn;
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
      const base = built[Math.min(1, built.length - 1)].p;
      override = {
        ...base,
        ...p,
        vcx: p.vcx ?? p.cx ?? base.vcx,
        vcy: p.vcy ?? p.cy ?? base.vcy,
        vr: p.vr ?? p.r ?? base.vr,
      };
      current = flatten(override);
      velocity = current.map(() => 0);
      arcSpin = current[SPIN];
      draw();
    },
    state() {
      return { pose: unflatten(current), progress, focus, accent: colors.slice(0, 3) as Vec3, accent2: colors.slice(3) as Vec3, idle: idleK(), vOut };
    },
    destroy() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      document.removeEventListener('visibilitychange', wake);
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    },
    layers(ring, v) {
      showRing = ring;
      showV = v;
      draw();
    },
    setFullRate(on) {
      fullRate = on;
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

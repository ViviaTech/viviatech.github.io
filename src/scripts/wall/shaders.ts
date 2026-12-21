/**
 * One tile is a thin box: painted front, painted back, clay sides. Everything is in CSS pixels with y
 * pointing down, and a tile lying flat projects to exactly its own pixels, so the wall lines up with
 * the page's layout.
 */
export const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;     // unit box, -0.5…0.5
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aCell;    // column, row
layout(location=3) in vec4 aPose;    // angle, axis (0 = x, 1 = y), lift, seed
layout(location=4) in vec4 aFront;   // kind, slot, column and row in its picture
layout(location=5) in vec4 aBack;
uniform vec2 uView;     // canvas size
uniform vec2 uOrigin;   // where cell (0, 0) starts
uniform float uTile;    // tile size
uniform float uGap;     // grout
uniform float uDepth;   // camera distance
uniform vec2 uEye;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vTangent;
out vec2 vAt;
flat out vec4 vFace;
flat out float vSide;
flat out float vSeed;
flat out vec2 vCell;
flat out float vLift;
void main() {
  float thick = uTile * 0.085;
  // A tile at rest reaches the middle of its joints and paints its own share of them; one in the air is
  // only the tile.
  bool resting = aPose.z == 0.;
  float side = resting ? uTile : uTile - uGap;
  vec3 p = aPos * vec3(side, side, thick);
  p.z -= thick * 0.5;
  float c = cos(aPose.x), s = sin(aPose.x);
  bool aroundY = aPose.y > 0.5;
  mat3 turn = aroundY ? mat3(c, 0., -s, 0., 1., 0., s, 0., c) : mat3(1., 0., 0., 0., c, s, 0., -s, c);
  // Turn around the middle of the slab.
  p.z += thick * 0.5;
  p = turn * p;
  p.z -= thick * 0.5;
  vec2 centre = uOrigin + (aCell + 0.5) * uTile;
  vec3 world = vec3(centre, aPose.z * uTile) + p;
  float w = 1. - world.z / uDepth;
  vec2 ndc = (world.xy - uEye) / (uView * 0.5);
  vec2 eye = (uEye / uView * 2. - 1.);
  gl_Position = vec4((ndc + eye * w) * vec2(1., -1.), -world.z / (uDepth * 2.) * w, w);
  vWorld = world;
  vNormal = turn * aNormal;
  vTangent = turn * vec3(1., 0., 0.);
  bool back = aNormal.z < -0.5;
  vSide = abs(aNormal.z) < 0.5 ? 1. : 0.;
  vec2 uv = aPos.xy + 0.5;
  if (back) uv = aroundY ? vec2(1. - uv.x, uv.y) : vec2(uv.x, 1. - uv.y);
  vAt = uv;
  vFace = back ? aBack : aFront;
  vSeed = aPose.w;
  vCell = aCell;
  vLift = aPose.z;
}`;

export const FRAG = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vTangent;
in vec2 vAt;
flat in vec4 vFace;
flat in float vSide;
flat in float vSeed;
flat in vec2 vCell;
flat in float vLift;
uniform float uGap;
vec2 vUv;
uniform vec2 uView;
uniform float uTile;
uniform float uDepth;
uniform vec2 uEye;
uniform float uTime;
uniform float uNight;          // 0 day … 1 night
uniform vec3 uLamp;            // pointer light, px; z = strength
uniform vec2 uScroll;          // page position, so reflections slide as the wall passes
uniform mediump sampler2DArray uMotifs;  // one painting per layer
uniform sampler2D uBoard;
uniform vec2 uBoardGrid;       // tiles the board spans
uniform sampler2D uImg0;
uniform sampler2D uImg1;
uniform sampler2D uImg2;
uniform sampler2D uImg3;
uniform vec4 uImgGrid[4];      // tiles each picture spans, then crop scale
uniform vec4 uAnchor;          // which side of each picture survives the crop: 0 left … 1 right
uniform vec3 uGlaze[8];        // ground, cobalt, sky, rose; then the same for tiles in slot 1 of a re-glazed wall
uniform float uSplit;          // 1 = slot 1 has its own glazes
uniform float uGloss;
out vec4 color;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// What the wall reflects: open sky in the logo's colours over a low roofline.
vec3 sky(vec3 r) {
  float up = -r.y * 2.2 + 0.1;
  float x = r.x * 3. + uScroll.y * 0.0002;
  float roof = -0.16 + 0.10 * noise(vec2(floor(x * 9.) * 0.7, 2.)) + 0.05 * noise(vec2(x * 40., 7.));
  float open = smoothstep(roof - 0.05, roof + 0.05, up);
  vec3 low = mix(vec3(.96, .43, .86), vec3(.54, .43, .94), smoothstep(-.1, .35, up));
  vec3 high = mix(vec3(.16, .55, 1.), vec3(0., .96, .92), smoothstep(.4, 1.1, up + r.x * .5));
  vec3 c = mix(low, high, smoothstep(.12, .6, up));
  float cloud = noise(vec2(x * 2.4 + uTime * 0.012, up * 5.));
  c = mix(c, vec3(1.), .35 * smoothstep(.45, .9, cloud));
  return c * open;
}

vec4 picture(int slot, vec2 uv, float bias) {
  if (slot == 0) return texture(uImg0, uv, bias);
  if (slot == 1) return texture(uImg1, uv, bias);
  if (slot == 2) return texture(uImg2, uv, bias);
  return texture(uImg3, uv, bias);
}

vec3 paint(int g, vec3 coverage, vec3 soft, vec2 brush) {
  // Pigment is never flat: thicker where the brush paused, thinner in the middle of a shape.
  float grain = noise(brush * 3.1) * .6 + noise(brush * 9.7) * .4;
  vec3 pooled = coverage * (1. - soft) * .5;
  vec3 c = uGlaze[g] * (1. - .018 * grain);
  vec3 cobalt = uGlaze[g + 1] * (.92 + .16 * grain) * (1. - pooled.r * .55);
  c = mix(c, cobalt, coverage.r);
  c = mix(c, uGlaze[g + 2] * (.94 + .1 * grain) * (1. - pooled.g * .3), coverage.g);
  c = mix(c, uGlaze[g + 3] * (.95 + .08 * grain), coverage.b);
  return c;
}

void main() {
  // At rest a tile carries half of each joint around it.
  bool resting = vLift == 0.;
  vUv = resting ? clamp((vAt - .5) * uTile / (uTile - uGap) + .5, 0., 1.) : vAt;
  vec2 edge = (.5 - abs(vAt - .5)) * uTile - uGap * .5;
  int kind = int(vFace.x + .5);
  int slot = int(vFace.y + .5);
  vec3 n = normalize(vNormal);
  vec3 t = normalize(vTangent);
  vec3 b = cross(n, t);
  vec3 toEye = normalize(vec3(uEye, uDepth) - vWorld);
  if (vSide > .5) {
    vec3 clay = mix(vec3(.80, .62, .52), vec3(.34, .26, .34), uNight);
    color = vec4(clay * (.55 + .5 * max(0., dot(n, normalize(vec3(-.3, -.7, .6))))), 1.);
    return;
  }

  // A hand-laid, hand-dipped surface: every tile tips its own way, the glaze rounds off at the rim
  // and pools a little. This is what breaks a reflection into pieces across a real wall.
  vec2 q = vUv * 2. - 1.;
  vec2 rim = sign(q) * smoothstep(vec2(.86), vec2(1.), abs(q));
  vec2 tip = (vec2(hash(vCell + 3.1), hash(vCell + 7.7)) - .5) * .085;
  vec2 pool = vec2(noise(vUv * 2.1 + vSeed * 31.) - .5, noise(vUv * 2.1 + vSeed * 57. + 9.) - .5) * .026;
  float flatness = kind == 3 ? .55 : 1.;
  vec3 m = normalize(n + t * (rim.x * .5 + (tip.x + pool.x) * flatness) + b * (rim.y * .5 + (tip.y + pool.y) * flatness));

  vec3 base;
  vec3 glow = vec3(0.);
  vec3 photoTone = vec3(0.);
  float gloss = uGloss;
  vec2 brush = vCell * 5.3 + vUv * 2.;
  int g = uSplit > .5 && slot == 1 ? 4 : 0;
  if (kind == 0) {
    base = uGlaze[g] * (1. - .02 * noise(brush * 2.));
    gloss *= .7;
  } else if (kind == 1) {
    vec3 hard = texture(uMotifs, vec3(vUv, float(slot))).rgb;
    vec3 soft = texture(uMotifs, vec3(vUv, float(slot)), 3.5).rgb;
    base = paint(g, hard, soft, brush);
  } else if (kind == 2) {
    vec2 uv = (vFace.zw + vUv) / uBoardGrid;
    vec3 s = texture(uBoard, uv).rgb;
    // The glow samples a blurred copy at four points, so mip blocks don't show.
    vec2 px = 5. / vec2(textureSize(uBoard, 0));
    vec3 halo = (texture(uBoard, uv + px * vec2(1., .4), 2.6).rgb + texture(uBoard, uv + px * vec2(-1., -.4), 2.6).rgb
      + texture(uBoard, uv + px * vec2(-.4, 1.), 2.6).rgb + texture(uBoard, uv + px * vec2(.4, -1.), 2.6).rgb) * .25;
    float copper = s.r;
    float phase = s.g / max(s.r, .02);
    float haloPhase = halo.g / max(halo.r, .02);
    vec3 mask = mix(vec3(.050, .078, .285), vec3(.035, .055, .215), uNight);
    mask *= .94 + .12 * noise(vUv * 40.);
    base = mix(mask, mix(vec3(.10, .19, .62), vec3(.13, .26, .82), smoothstep(.5, 1., copper)), smoothstep(.1, .4, copper));
    float beat = fract(phase * 2.6 - uTime * .22);
    float haloBeat = fract(haloPhase * 2.6 - uTime * .22);
    float pulse = pow(beat, 9.);
    float haloPulse = pow(haloBeat, 9.) * smoothstep(.02, .14, halo.r);
    vec3 signal = mix(vec3(0., .96, .92), vec3(.96, .43, .86), smoothstep(.35, 1., phase));
    vec3 haloSignal = mix(vec3(0., .96, .92), vec3(.96, .43, .86), smoothstep(.35, 1., haloPhase));
    glow = signal * pulse * smoothstep(.3, .9, copper) * 1.05 + haloSignal * haloPulse * halo.r * 1.1;
    float pad = smoothstep(.62, .8, s.b);
    float silk = smoothstep(.2, .42, s.b) * (1. - smoothstep(.55, .7, s.b));
    base = mix(base, vec3(.60, .72, 1.), silk * .55);
    base = mix(base, mix(vec3(.45, .80, .98), vec3(.75, .93, 1.), noise(vUv * 6. + vCell)), pad);
    gloss *= .7;
  } else {
    // 3 = a photograph as it is, 4 = the same photograph painted in cobalt. A tile's slot + 1 in w's
    // sign would be over-packed, so the crop comes from the picture's own grid.
    vec4 grid = uImgGrid[slot];
    vec2 uv = (vFace.zw + vUv) / grid.xy;
    uv = (uv - vec2(uAnchor[slot], .5)) * grid.zw + vec2(uAnchor[slot], .5);
    vec3 photo = picture(slot, uv, -.5).rgb;
    if (kind == 3) {
      base = photo;
      photoTone = photo;
      gloss *= .3;
    } else {
      float lum = dot(picture(slot, uv, 0.).rgb, vec3(.3, .59, .11));
      float rough = noise(brush * 14.) * .07 + noise(vWorld.xy * .55) * .05;
      float ink = 1. - smoothstep(.02, .84, lum + rough - .05);
      float wash = smoothstep(.0, .5, ink) * .5 + smoothstep(.45, .95, ink) * .5;
      // At night the painting is moonlit, not inverted: the paper dims, the cobalt goes deeper.
      vec3 paper = mix(vec3(.965, .98, 1.), vec3(.60, .70, .98), uNight);
      vec3 pale = mix(vec3(.50, .74, .97), vec3(.36, .48, .94), uNight);
      vec3 cobalt = mix(vec3(.137, .251, .812), vec3(.13, .20, .66), uNight);
      vec3 deep = mix(vec3(.05, .09, .36), vec3(.045, .07, .28), uNight);
      base = mix(paper, pale, smoothstep(.04, .42, wash) * .6);
      base = mix(base, cobalt, smoothstep(.22, .74, wash));
      base = mix(base, deep, smoothstep(.72, 1., wash) * .85);
    }
  }

  // Broad daylight from the upper left, then the reflection, then the pointer as a lamp.
  vec3 key = normalize(vec3(-.35, -.62, .85));
  float diffuse = .84 + .24 * max(0., dot(m, key));
  float turned = max(0., n.z);
  base *= mix(diffuse, diffuse * .9, uNight) * mix(.55, 1., turned);

  vec3 r = reflect(-toEye, m);
  float fresnel = .05 + .95 * pow(1. - max(dot(m, toEye), 0.), 5.);
  vec3 mirror = sky(r) * fresnel * gloss * mix(3.6, 1.7, uNight);

  vec3 lampAt = vec3(uLamp.xy, uTile * 2.6);
  vec3 toLamp = lampAt - vWorld;
  float away = length(toLamp) / uTile;
  vec3 halfway = normalize(normalize(toLamp) + toEye);
  float glint = pow(max(dot(m, halfway), 0.), 420.) * .5 + pow(max(dot(m, halfway), 0.), 48.) * .11;
  vec3 lamp = mix(vec3(1.), vec3(.72, .86, 1.), uNight) * glint * uLamp.z * gloss * exp(-away * .16);
  base *= 1. + uNight * uLamp.z * .55 * exp(-away * away * .09);

  vec3 glazed = base + mirror + lamp + glow;
  // Joints: pale grout between glazed tiles, dark ones between boards, and the painting's own blue.
  vec3 joint = kind == 2 ? vec3(.018, .03, .13) : kind == 3 ? mix(photoTone * .45, vec3(.02, .03, .1), .5)
    : kind == 4 ? mix(vec3(.32, .42, .80), vec3(.05, .08, .32), uNight)
    : uSplit > .5 ? uGlaze[g] * .3 : mix(vec3(.745, .80, .905), vec3(.03, .05, .2), uNight);
  float onTile = resting ? smoothstep(-.5, .5, min(edge.x, edge.y)) : 1.;
  color = vec4(mix(joint, glazed, onTile), 1.);
}`;

/** Soft shadows under tiles that are off the wall. */
export const SHADOW_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=2) in vec2 aCell;
layout(location=3) in vec4 aPose;
uniform vec2 uView;
uniform vec2 uOrigin;
uniform float uTile;
out vec2 vAt;
flat out vec2 vHalf;
flat out float vSoft;
void main() {
  float open = abs(cos(aPose.x));
  float lift = aPose.z;
  vec2 halfSize = vec2(.5) * (aPose.y > .5 ? vec2(max(open, .06), 1.) : vec2(1., max(open, .06)));
  vSoft = .10 + lift * .55;
  vHalf = halfSize;
  vec2 q = aPos.xy * 2. * (halfSize + vSoft * 1.6);
  vAt = q;
  vec2 p = uOrigin + (aCell + .5 + q + vec2(.10, .24) * (lift + .08)) * uTile;
  gl_Position = vec4((p / uView * 2. - 1.) * vec2(1., -1.), 0., 1.);
}`;

export const SHADOW_FRAG = `#version 300 es
precision highp float;
in vec2 vAt;
flat in vec2 vHalf;
flat in float vSoft;
uniform float uNight;
out vec4 color;
void main() {
  vec2 d = abs(vAt) - vHalf;
  float outside = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
  float a = 1. - smoothstep(-vSoft, vSoft, outside);
  color = vec4(vec3(.02, .04, .16), a * a * mix(.42, .7, uNight));
}`;

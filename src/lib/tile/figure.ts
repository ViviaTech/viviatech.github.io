/**
 * The motion-capture panel: one runner, five instants, painted across ten by six tiles. The joints
 * are the dots a capture rig tracks; the curves are the paths they leave between frames.
 */
type Point = [number, number];

const TILE = 160;
export const PANEL = { cols: 10, rows: 6, width: 10 * TILE, height: 6 * TILE };

const INK = { ground: '#f4f8ff', cobalt: '#2340cf', deep: '#152aa0', sky: '#62b5f4', rose: '#f07ad4' };

const rad = (deg: number) => (deg * Math.PI) / 180;
/** A point `len` away, `deg` measured from straight down, forwards positive. */
const swing = ([x, y]: Point, deg: number, len: number): Point => [x + Math.sin(rad(deg)) * len, y + Math.cos(rad(deg)) * len];

/** A running stride as joint angles. `phase` 0…1 is one full stride. */
function pose(phase: number, x: number, ground: number, size: number) {
  const a = phase * Math.PI * 2;
  const leg = (offset: number) => {
    const p = a + offset;
    return { thigh: 14 + 40 * Math.sin(p), knee: 14 + 46 * (1 + Math.sin(p - 2.05)) };
  };
  const [near, far] = [leg(0), leg(Math.PI)];
  const lift = Math.abs(Math.sin(a)) * 0.07;
  const hip: Point = [x, ground - size * (0.475 + lift)];
  const neck = swing(hip, 180 - 11, size * 0.33);
  const head = swing(neck, 180 - 16, size * 0.095);
  const shoulder = swing(neck, 0, size * 0.03);
  const limb = (from: Point, first: number, second: number, l1: number, l2: number) => {
    const mid = swing(from, first, size * l1);
    return [from, mid, swing(mid, second, size * l2)] as Point[];
  };
  const legOf = ({ thigh, knee }: { thigh: number; knee: number }) => {
    const [h, k, f] = limb(hip, thigh, thigh - knee, 0.255, 0.26);
    return [h, k, f, swing(f, thigh - knee + 82, size * 0.075)] as Point[];
  };
  const armOf = (s: number) => limb(shoulder, 6 - 44 * s, 6 - 44 * s + 82 + 12 * s, 0.165, 0.155);
  return { hip, neck, head, nearLeg: legOf(near), farLeg: legOf(far), nearArm: armOf(Math.sin(a)), farArm: armOf(-Math.sin(a)) };
}

const f = (v: number) => v.toFixed(1);
const line = (points: Point[]) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;

/** A smooth curve through points (Catmull–Rom). */
function curve(points: Point[]) {
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const c1 = [p[1][0] + (p[2][0] - p[0][0]) / 6, p[1][1] + (p[2][1] - p[0][1]) / 6];
    const c2 = [p[2][0] - (p[3][0] - p[1][0]) / 6, p[2][1] - (p[3][1] - p[1][1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p[2][0])} ${f(p[2][1])}`;
  }
  return d;
}

export function runnerSvg() {
  const { width, height } = PANEL;
  const ground = TILE * 5.2;
  const size = TILE * 4.15;
  const from = TILE * 0.2;
  const to = TILE * 9.6;
  const at = (k: number) => pose(k * 1.5 + 0.08, from + (to - from) * k, ground, size);

  const trail = (pick: (p: ReturnType<typeof pose>) => Point) => curve(Array.from({ length: 61 }, (_, i) => pick(at(i / 60))));
  const trails = [
    [trail((p) => p.nearArm[2]), INK.rose],
    [trail((p) => p.nearLeg[2]), INK.sky],
    [trail((p) => p.head), INK.sky],
  ]
    .map(([d, c]) => `<path d="${d}" stroke="${c}" stroke-width="8"/>`)
    .join('');

  const frames = [0.1, 0.3, 0.5, 0.7, 0.9];
  const figures = frames
    .map((k) => {
      const p = at(k);
      const main = k === 0.5;
      const r = size * 0.06;
      const w = main ? 40 : 27;
      const back = `<path d="${line(p.farLeg)}${line(p.farArm)}" stroke="${INK.sky}" stroke-width="${w}"/>`;
      const front = `<path d="${line(p.nearLeg)}${line(p.nearArm)}" stroke="${main ? INK.deep : INK.cobalt}" stroke-width="${w}"/><path d="${line([p.hip, p.neck])}" stroke="${main ? INK.deep : INK.cobalt}" stroke-width="${w * 1.5}"/>`;
      const head = `<circle cx="${f(p.head[0])}" cy="${f(p.head[1])}" r="${f(r)}" fill="${main ? INK.deep : INK.cobalt}"/>`;
      const joints = [...p.nearLeg.slice(0, 3), ...p.nearArm, p.neck]
        .map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${main ? 12 : 7}" fill="${INK.ground}" stroke="${main ? INK.rose : INK.cobalt}" stroke-width="${main ? 6 : 4}"/>`)
        .join('');
      return `<g>${back}${front}${head}${joints}</g>`;
    })
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="${INK.ground}"/>` +
    `<path d="M0 ${f(ground + 26)}H${width}V${height}H0Z" fill="${INK.cobalt}"/>` +
    `<path d="M0 ${f(ground + 60)}H${width}" stroke="${INK.sky}" stroke-width="9" stroke-dasharray="46 34"/>` +
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${trails}${figures}</g></svg>`
  );
}

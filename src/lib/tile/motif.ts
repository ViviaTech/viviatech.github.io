/**
 * The tile works: a seed (usually a name) becomes the painting on one square tile.
 *
 * Real pattern azulejos are designed to be repeated, so each tile here is painted in three places that
 * only make sense together: the middle, the four corners (which join their neighbours' corners into a
 * second rosette) and the connectors between them. Everything has the square's four-fold symmetry, so
 * any two tiles meet cleanly whichever way round they are laid.
 *
 * Pure geometry, no DOM: the build draws it as SVG (static walls, journal covers, link previews) and
 * the browser fills the same paths into a texture for the WebGL wall.
 */
import { createRandom, hashSeed, type Random } from '../random';

/** 0 = bare glaze (carves back to the ground), 1 = cobalt, 2 = sky, 3 = rose. */
export type Ink = 0 | 1 | 2 | 3;

export interface Stroke {
  ink: Ink;
  /** SVG path data in a 100 × 100 tile, filled with the even-odd rule. */
  d: string;
}

export interface Motif {
  seed: string;
  strokes: Stroke[];
}

export const SIZE = 100;
const C = SIZE / 2;

const n = (v: number) => String(Math.round(v * 100) / 100);
const pt = (x: number, y: number) => `${n(x)} ${n(y)}`;
const polar = (cx: number, cy: number, deg: number, r: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
};

const disc = (cx: number, cy: number, r: number) => `M${pt(cx - r, cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
const ring = (cx: number, cy: number, r: number, w: number) => disc(cx, cy, r + w / 2) + disc(cx, cy, r - w / 2);
const poly = (points: [number, number][]) => `M${points.map(([x, y]) => pt(x, y)).join('L')}Z`;

/** A leaf from r0 to r1 along an angle, `w` wide, with its belly at `at` (0–1) of its length. */
function leaf(cx: number, cy: number, deg: number, r0: number, r1: number, w: number, at = 0.5) {
  const a = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.cos(a), Math.sin(a)];
  const len = r1 - r0;
  const p = (along: number, side: number): [number, number] => [cx + ux * along - uy * side, cy + uy * along + ux * side];
  const [ax, ay] = p(r0, 0);
  const [bx, by] = p(r1, 0);
  const m = r0 + len * at;
  const [c1x, c1y] = p(m - len * 0.18, w * 0.72);
  const [c2x, c2y] = p(m + len * 0.18, w * 0.72);
  const [c3x, c3y] = p(m + len * 0.18, -w * 0.72);
  const [c4x, c4y] = p(m - len * 0.18, -w * 0.72);
  return `M${pt(ax, ay)}C${pt(c1x, c1y)} ${pt(c2x, c2y)} ${pt(bx, by)}C${pt(c3x, c3y)} ${pt(c4x, c4y)} ${pt(ax, ay)}Z`;
}

/** `count` copies around a point, the first at `from` degrees. */
const around = (count: number, from: number, draw: (deg: number, i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(from + (360 / count) * i, i)).join('');

const star = (cx: number, cy: number, points: number, r1: number, r0: number, from = -90) =>
  poly(
    Array.from({ length: points * 2 }, (_, i) => polar(cx, cy, from + (180 / points) * i, i % 2 ? r0 : r1)),
  );

const CORNERS: [number, number][] = [[0, 0], [SIZE, 0], [SIZE, SIZE], [0, SIZE]];
const EDGES: [number, number][] = [[C, 0], [SIZE, C], [C, SIZE], [0, C]];
const corners = (draw: (x: number, y: number, i: number) => string) => CORNERS.map(([x, y], i) => draw(x, y, i)).join('');
const edges = (draw: (x: number, y: number, i: number) => string) => EDGES.map(([x, y], i) => draw(x, y, i)).join('');

/** A band `w` wide between two points. */
function band(x0: number, y0: number, x1: number, y1: number, w: number) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = (-(y1 - y0) / len) * (w / 2);
  const ny = ((x1 - x0) / len) * (w / 2);
  return poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
}

/** A frame (square ring) turned 45°, `r` from the centre to its corner. */
const diamond = (r: number, w = 0) => {
  const d = (q: number) => poly([[C, C - q], [C + q, C], [C, C + q], [C - q, C]]);
  return w ? d(r) + d(r - w * Math.SQRT2) : d(r);
};

type Paint = (r: Random) => Stroke[];
const choose = <T>(r: Random, list: readonly T[]) => list[Math.floor(r() * list.length)];

/** The ground the rest is painted on. `mid`/`corner` say which ink ends up under each place. */
interface Field {
  mid: Ink;
  corner: Ink;
  strokes: Stroke[];
}
const FULL = `M0 0H${SIZE}V${SIZE}H0Z`;
const FIELDS: ((r: Random) => Field)[] = [
  () => ({ mid: 0, corner: 0, strokes: [] }),
  () => ({ mid: 0, corner: 0, strokes: [] }),
  () => ({ mid: 1, corner: 0, strokes: [{ ink: 1, d: diamond(C) }] }),
  () => ({ mid: 0, corner: 1, strokes: [{ ink: 1, d: corners((x, y) => disc(x, y, 42)) }] }),
  () => ({ mid: 1, corner: 1, strokes: [{ ink: 1, d: FULL }] }),
  () => ({ mid: 0, corner: 1, strokes: [{ ink: 1, d: FULL }, { ink: 0, d: disc(C, C, 47) }] }),
  () => ({ mid: 1, corner: 0, strokes: [{ ink: 1, d: disc(C, C, 45) }] }),
  () => ({ mid: 0, corner: 0, strokes: [{ ink: 2, d: diamond(C) }, { ink: 0, d: diamond(C - 7) }] }),
];

/** An ink that reads on another one. */
const over = (r: Random, on: Ink, quiet = false): Ink => {
  if (on === 0) return quiet ? 2 : r() < 0.78 ? 1 : 2;
  if (on === 1) return quiet ? 2 : 0;
  return on === 2 ? (r() < 0.6 ? 1 : 0) : 1;
};

/** Middle rosettes. `on` is the ink underneath. */
const MIDDLES: ((r: Random, on: Ink) => Stroke[])[] = [
  // Eight petals and an eye.
  (r, on) => {
    const a = over(r, on);
    const w = 7 + r() * 3;
    return [
      { ink: a, d: around(8, 0, (g) => leaf(C, C, g, 7, g % 90 ? 27 : 34, w, 0.62)) },
      { ink: over(r, on, true), d: disc(C, C, 5) },
    ];
  },
  // Khatam: the eight-pointed star of two squares.
  (r, on) => {
    const a = over(r, on);
    const b = over(r, a);
    return [
      { ink: a, d: star(C, C, 8, 34, 26) },
      { ink: b, d: star(C, C, 8, 24, 18.4) },
      { ink: b === 1 ? 2 : 1, d: star(C, C, 8, 13, 9.9) },
    ];
  },
  // Four broad petals over four narrow ones.
  (r, on) => [
    { ink: over(r, on, true), d: around(4, 45, (g) => leaf(C, C, g, 4, 36, 11, 0.6)) },
    { ink: over(r, on), d: around(4, 0, (g) => leaf(C, C, g, 3, 36, 17, 0.62)) },
    { ink: on, d: around(4, 0, (g) => leaf(C, C, g, 10, 29, 4.6, 0.6)) },
    { ink: over(r, on), d: disc(C, C, 4.2) },
  ],
  // Target: rings and a star.
  (r, on) => {
    const a = over(r, on);
    return [
      { ink: a, d: ring(C, C, 28, 7) },
      { ink: over(r, on, true), d: star(C, C, 8, 19, 9, 0) },
      { ink: on, d: disc(C, C, 4) },
    ];
  },
  // Diamond point: the faceted square that looks cut in relief.
  (r, on) => {
    const s = 27;
    const a = over(r, on);
    return [
      { ink: a, d: poly([[C - s, C - s], [C + s, C - s], [C, C]]) + poly([[C - s, C - s], [C - s, C + s], [C, C]]) },
      { ink: over(r, on, true), d: poly([[C + s, C + s], [C + s, C - s], [C, C]]) + poly([[C + s, C + s], [C - s, C + s], [C, C]]) },
      { ink: on, d: diamond(12) },
    ];
  },
  // Compass rose, half of each point shaded.
  (r, on) => {
    const point = (g: number, len: number, w: number, side: 1 | -1) => {
      const [tx, ty] = polar(C, C, g, len);
      const [sx, sy] = polar(C, C, g + 45 * side, w);
      return poly([[C, C], [tx, ty], [sx, sy]]);
    };
    const a = over(r, on);
    const b: Ink = a === 2 ? (on === 0 ? 1 : 0) : 2;
    return [
      { ink: a, d: around(4, 45, (g) => point(g, 28, 9, 1) + point(g, 28, 9, -1)) },
      { ink: b, d: around(4, 0, (g) => point(g, 41, 13, 1)) },
      { ink: a, d: around(4, 0, (g) => point(g, 41, 13, -1)) },
    ];
  },
  // The ViVia ring: a band with five arcs is five-fold, so the tile keeps four and stays square.
  (r, on) => {
    const a = over(r, on);
    const cut = around(4, 45, (g) => {
      const [x0, y0] = polar(C, C, g, 24);
      const [x1, y1] = polar(C, C, g, 40);
      return band(x0, y0, x1, y1, 5);
    });
    return [
      { ink: over(r, on, true), d: ring(C, C, 33, 5) },
      { ink: on, d: cut },
      { ink: a, d: ring(C, C, 23.5, 6) },
      { ink: a, d: around(4, 0, (g) => leaf(C, C, g, 2, 17, 7, 0.6)) },
    ];
  },
];

/** What sits on each corner. Four tiles together complete it. */
const CORNER_ART: ((r: Random, on: Ink) => Stroke[])[] = [
  // Concentric rings.
  (r, on) => {
    const a = over(r, on);
    return [
      { ink: a, d: corners((x, y) => ring(x, y, 24, 6)) },
      { ink: over(r, on, true), d: corners((x, y) => disc(x, y, 12)) },
      { ink: on, d: corners((x, y) => disc(x, y, 5)) },
    ];
  },
  // An eight-petal flower across the joint.
  (r, on) => [
    { ink: over(r, on), d: corners((x, y) => around(8, 0, (g) => leaf(x, y, g, 5, 25, 7.5, 0.62))) },
    { ink: over(r, on, true), d: corners((x, y) => disc(x, y, 4.6)) },
  ],
  // A stepped square.
  (r, on) => {
    const sq = (s: number) => corners((x, y) => poly([[x - s, y], [x, y - s], [x + s, y], [x, y + s]]));
    const a = over(r, on);
    const b = over(r, a);
    return [
      { ink: a, d: sq(27) },
      { ink: b, d: sq(18) },
      { ink: b === 1 ? 2 : 1, d: sq(9) },
    ];
  },
  // A star.
  (r, on) => {
    const a = over(r, on);
    return [
      { ink: a, d: corners((x, y) => star(x, y, 8, 25, 13)) },
      { ink: over(r, a), d: corners((x, y) => disc(x, y, 6.5)) },
    ];
  },
  // A cross of leaves lying along the joints.
  (r, on) => [
    { ink: over(r, on), d: corners((x, y) => around(4, 0, (g) => leaf(x, y, g, 0, 34, 13, 0.5))) },
    { ink: on, d: corners((x, y) => around(4, 0, (g) => leaf(x, y, g, 7, 27, 3.4, 0.5))) },
    { ink: over(r, on, true), d: corners((x, y) => around(4, 45, (g) => leaf(x, y, g, 4, 23, 7, 0.55))) },
  ],
  // Quarter fan.
  (r, on) => {
    const a = over(r, on);
    return [
      { ink: a, d: corners((x, y) => disc(x, y, 29)) },
      { ink: over(r, a), d: corners((x, y) => around(12, 15, (g) => leaf(x, y, g, 8, 26, 5, 0.66))) },
      { ink: over(r, a), d: corners((x, y) => disc(x, y, 5)) },
    ];
  },
];

/** What ties the middle to the corners. Painted first, so the rosettes sit on top of it. */
const CONNECTORS: ((r: Random, on: Ink) => Stroke[])[] = [
  // Diagonal ribbons.
  (r, on) => [{ ink: over(r, on, true), d: corners((x, y) => band(x, y, C, C, 5)) }],
  // Arcs from edge to edge: circles that link across the wall.
  (r, on) => [{ ink: over(r, on), d: corners((x, y) => ring(x, y, C, 4.4)) }],
  // Double arcs.
  (r, on) => [
    { ink: over(r, on, true), d: corners((x, y) => ring(x, y, 54, 3)) },
    { ink: over(r, on), d: corners((x, y) => ring(x, y, 46, 3)) },
  ],
  // A leaf on each joint.
  (r, on) => [
    { ink: over(r, on), d: edges((x, y, i) => around(2, i % 2 ? 90 : 0, (g) => leaf(x, y, g, 0, 22, 10, 0.45))) },
    { ink: over(r, on, true), d: edges((x, y) => disc(x, y, 4)) },
  ],
  // Small diamonds on the joints.
  (r, on) => [
    { ink: over(r, on), d: edges((x, y) => poly([[x - 13, y], [x, y - 13], [x + 13, y], [x, y + 13]])) },
    { ink: on, d: edges((x, y) => poly([[x - 6, y], [x, y - 6], [x + 6, y], [x, y + 6]])) },
  ],
  // The ViVia V, broken arm and all, pointing at the middle from every side.
  (r, on) => {
    const v = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const place = (points: [number, number][]) =>
        poly(points.map(([x, y]) => [C + x * c - (y - 38) * s, C + x * s + (y - 38) * c] as [number, number]));
      // The logo's own proportions, 1/9 scale, centred.
      return place([[-17, -12], [-11, -12], [-6.2, -2.2], [-12.3, -2.2]]) + place([[11, -12], [17, -12], [0.2, 22], [-2.8, 16.4]]);
    };
    return [{ ink: over(r, on), d: around(4, 0, v) }];
  },
  // A dotted diamond.
  (r, on) => [
    {
      ink: over(r, on, true),
      d: around(4, 0, (g) => {
        const [x0, y0] = polar(C, C, g, C);
        const [x1, y1] = polar(C, C, g + 90, C);
        return [0.14, 0.32, 0.5, 0.68, 0.86].map((t) => disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 2.5)).join('');
      }),
    },
  ],
];

/** A few points of rose, on one tile design in three: enough to notice, never enough to dominate. */
const rose: Paint = (r) =>
  r() < 0.5
    ? [{ ink: 3, d: corners((x, y) => disc(x, y, 4.4)) }]
    : [{ ink: 3, d: edges((x, y) => disc(x, y, 3.4)) }];

/**
 * The house tile: four V's, tips at the joints, meeting as an eight-pointed star. The left arm of each
 * is broken the way the logo's is, so the star turns very slightly around its ring.
 */
function house(): Stroke[] {
  const w = 6.4;
  const [ax, ay, bx, by] = [0, -46, 15.6, -10.5];
  /** One arm from the tip towards the middle, between two fractions of its length, cut level like the logo. */
  const arm = (side: 1 | -1, t0: number, t1: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (t: number, dx: number): [number, number] => {
      const x = (ax + (bx - ax) * t + dx) * side;
      const y = ay + (by - ay) * t;
      return [C + x * c - y * s, C + x * s + y * c];
    };
    return poly([at(t0, 0), at(t1, 0), at(t1, -w * (t1 > 0.99 ? 1 : 1)), at(t0, t0 === 0 ? -0 : -w), ...(t0 === 0 ? [at(0.42, -w)] : [])] as [number, number][]);
  };
  return [
    { ink: 1, d: FULL },
    { ink: 0, d: corners((x, y) => disc(x, y, 27)) },
    { ink: 2, d: around(4, 45, (g) => leaf(C, C, g, 12, 40, 13, 0.64)) },
    { ink: 1, d: around(4, 45, (g) => leaf(C, C, g, 20, 35, 4.2, 0.6)) },
    { ink: 0, d: around(4, 0, (g) => arm(1, 0, 1, g) + arm(-1, 0, 0.6, g) + arm(-1, 0.74, 1, g)) },
    { ink: 0, d: ring(C, C, 8.4, 2.6) },
    { ink: 3, d: disc(C, C, 3.4) },
    { ink: 1, d: corners((x, y) => around(8, 0, (g) => leaf(x, y, g, 5.5, g % 90 ? 20 : 22, 7, 0.62))) },
    { ink: 2, d: corners((x, y) => disc(x, y, 3.8)) },
  ];
}

export const HOUSE = 'vivia';

/** The painting for a seed. The empty seed and "ViVia" are the house tile. */
export function motif(seed: string): Motif {
  const key = seed.trim().toLowerCase();
  if (!key || key === HOUSE) return { seed: HOUSE, strokes: house() };
  const r = createRandom(hashSeed(key));
  // Neighbouring seeds share their first draws: let the generator settle.
  r();
  r();
  const field = choose(r, FIELDS)(r);
  const between: Ink = field.mid === field.corner ? field.mid : 0;
  const strokes = [
    ...field.strokes,
    ...choose(r, CONNECTORS)(r, between),
    ...choose(r, CORNER_ART)(r, field.corner),
    ...choose(r, MIDDLES)(r, field.mid),
  ];
  if (r() < 0.34) strokes.push(...rose(r));
  return { seed: key, strokes };
}

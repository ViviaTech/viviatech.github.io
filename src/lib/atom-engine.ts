/**
 * Atom's theme engine, ported from `atom/palette.py` (github.com/ViviaTech/atom-desktop): the
 * same OKLab analysis of a wallpaper (`analyse`), the same mood (`mood_of`), the same accent hues
 * (`_accent_hues`) and the same scheme builder (`build_v2`: accents, a surface ladder per mood, text
 * colours). No DOM and no Node APIs, so it runs at build time (lib/palette.ts feeds it pixels from
 * sharp) and in the browser (the Atom page feeds it a canvas), and the tests compare it with
 * Atom's own output.
 */

export type Mood = 'neon' | 'soft' | 'light' | 'void' | 'graphite';
export const MOODS: Mood[] = ['neon', 'soft', 'light', 'void', 'graphite'];

export interface Cluster {
  L: number;
  C: number;
  H: number;
  w: number;
}

export interface Analysis {
  L: number;
  C: number;
  vivid: number;
  hue: number;
  consistency: number;
  clusters: Cluster[];
}

// ---- Colour maths (OKLab / OKLCH, as in palette.py) ----------------------------------------------

export const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const cbrt = (v: number) => Math.sign(v) * Math.abs(v) ** (1 / 3);
export const deg = (rad: number) => ((rad * 180) / Math.PI + 360) % 360;

/** Linear sRGB → OKLab. */
export function oklab(r: number, g: number, b: number): [number, number, number] {
  const l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklchToLinear(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export const inGamut = (rgb: number[]) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);

/** OKLCH → hex, reducing chroma until the colour fits in sRGB (Atom's `oklch()`). */
export function oklch(L: number, C: number, H: number) {
  let chroma = C;
  let rgb = oklchToLinear(L, chroma, H);
  for (let i = 0; i < 40 && !inGamut(rgb); i++) {
    chroma *= 0.93;
    rgb = oklchToLinear(L, chroma, H);
  }
  return `#${rgb.map((c) => Math.round(gam(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** sRGB hex → OKLCH [L, C, H]. */
export function toOklch(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [L, a, bb] = oklab(r, g, b);
  return [L, Math.hypot(a, bb), deg(Math.atan2(bb, a))];
}

export const hueDist = (a: number, b: number) => Math.abs((((a - b + 180) % 360) + 360) % 360 - 180);
const hueToward = (h: number, target: number, t: number) => {
  const d = ((((target - h + 180) % 360) + 360) % 360) - 180;
  return (((h + d * t) % 360) + 360) % 360;
};

const TEXT_CONTRAST = 4.5;

/** Relative luminance (WCAG), 0..1. */
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colours, 1..21. */
export function contrastRatio(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  const lo = Math.min(la, lb);
  const hi = Math.max(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Atom's reach(): nudge lightness as little as needed to meet `ratio` against every colour in `against`. */
export function reach(col: string, against: string[], up: boolean, ratio = TEXT_CONTRAST): string | null {
  let [L, C, H] = toOklch(col);
  let cur = col;
  while (against.some((b) => contrastRatio(cur, b) < ratio)) {
    if (!(L > 0 && L < 1)) return null;
    L = up ? Math.min(1, L + 0.005) : Math.max(0, L - 0.005);
    cur = oklch(L, C, H);
  }
  return cur;
}

// ---- Analysis ------------------------------------------------------------------------------------

/**
 * Atom's analyse(), from RGB(A) pixels of a thumbnail no larger than 96 px (Atom's own size): mean
 * lightness and chroma, how much is vivid, the chroma-weighted hue, how consistent the colour is, and
 * six k-means clusters seeded from lightness quantiles, heaviest first.
 */
export function analysePixels(data: ArrayLike<number>, channels: 3 | 4, k = 6): Analysis {
  const px: [number, number, number][] = [];
  for (let i = 0; i < data.length; i += channels) px.push(oklab(lin(data[i] / 255), lin(data[i + 1] / 255), lin(data[i + 2] / 255)));
  const n = px.length;
  const chroma = px.map(([, a, b]) => Math.hypot(a, b));
  const L = px.reduce((s, p) => s + p[0], 0) / n;
  const C = chroma.reduce((s, c) => s + c, 0) / n;
  const vivid = chroma.filter((c) => c > 0.1).length / n;
  const sa = px.reduce((s, p) => s + p[1], 0);
  const sb = px.reduce((s, p) => s + p[2], 0);
  const consistency = Math.hypot(sa, sb) / Math.max(1e-9, chroma.reduce((s, c) => s + c, 0));

  const order = [...px.keys()].sort((i, j) => px[i][0] - px[j][0]);
  let centres = Array.from({ length: k }, (_, j) => px[order[Math.floor(((j + 0.5) * n) / k)]]);
  let counts = new Array<number>(k).fill(0);
  for (let round = 0; round < 10; round++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    counts = new Array<number>(k).fill(0);
    for (const p of px) {
      let best = 0;
      let bestD = Infinity;
      for (let j = 0; j < k; j++) {
        const c = centres[j];
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      }
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
      counts[best]++;
    }
    centres = centres.map((c, j) => (counts[j] ? [sums[j][0] / counts[j], sums[j][1] / counts[j], sums[j][2] / counts[j]] : c));
  }
  const clusters = centres
    .map(([cl, ca, cb], j) => ({ L: cl, C: Math.hypot(ca, cb), H: deg(Math.atan2(cb, ca)), w: counts[j] / n }))
    .filter((c) => c.w > 0)
    .sort((x, y) => y.w - x.w);
  return { L, C, vivid, hue: deg(Math.atan2(sb, sa)), consistency, clusters };
}

/** Atom's mood_of(). */
export function moodOf(a: Analysis): Mood {
  if (a.C < 0.02) return a.L >= 0.62 ? 'light' : a.L <= 0.35 ? 'void' : 'graphite';
  if (a.L >= 0.72 && a.C < 0.13) return 'light';
  if (a.vivid >= 0.3 || a.C >= 0.09) return 'neon';
  return 'soft';
}

/** Atom's _accent_hues(): primary, secondary and tertiary hues with their chroma, and whether mono. */
export function accentHues(a: Analysis): { hues: [number, number][]; mono: boolean } {
  let chromatic = a.clusters.filter((c) => c.C > 0.04);
  if (chromatic.length === 0) return { hues: [[a.hue, 0], [a.hue, 0], [a.hue, 0]], mono: true };
  chromatic.sort((x, y) => y.w ** 0.6 * y.C - x.w ** 0.6 * x.C);
  if (a.consistency >= 0.55) {
    const nearest = chromatic.reduce((best, c) => (hueDist(c.H, a.hue) < hueDist(best.H, a.hue) ? c : best));
    chromatic = [{ ...nearest, H: a.hue }, ...chromatic.filter((c) => hueDist(c.H, a.hue) >= 30)];
  }
  const picks = [chromatic[0]];
  for (const c of chromatic.slice(1)) {
    if (picks.every((p) => hueDist(c.H, p.H) >= 30) && c.w >= 0.04) picks.push(c);
    if (picks.length === 3) break;
  }
  const [h0, c0] = [picks[0].H, picks[0].C];
  if (picks.length === 1) return { hues: [[h0, c0], [(h0 + 5) % 360, c0], [(h0 + 350) % 360, c0]], mono: true };
  if (picks.length === 2) return { hues: [[h0, c0], [(h0 + 5) % 360, c0], [picks[1].H, picks[1].C]], mono: false };
  return { hues: picks.map((p) => [p.H, p.C] as [number, number]), mono: false };
}

/** The most chroma sRGB allows at this lightness and hue. */
function cmax(L: number, H: number) {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear(L, mid, H))) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Lightness at which a hue looks most vivid on dark: yellows and greens need more of it. */
function neonL(h: number) {
  if (h >= 75 && h < 150) return 0.82;
  if (h >= 150 && h < 215) return 0.78;
  if (h >= 215 && h < 275) return 0.63;
  if (h >= 275 && h < 330) return 0.62;
  return 0.64;
}

const TOKYO_HUE = 277;

export interface Scheme {
  mood: Mood;
  /** What Atom would pick by itself, before any override. */
  auto: Mood;
  light: boolean;
  primary: string;
  secondary: string;
  tertiary: string;
  onPrimary: string;
  primaryContainer: string;
  /** Surface ladder, darkest (or lightest, in a light scheme) first. */
  surfaceLowest: string;
  background: string;
  surface: string;
  surfaceLow: string;
  surfaceContainer: string;
  surfaceHigh: string;
  surfaceHighest: string;
  outlineVariant: string;
  outline: string;
  onSurface: string;
  onSurfaceVariant: string;
  muted: string;
  /** How much the accents glow in this mood (0..1). */
  glow: number;
}

/**
 * Atom's build_v2(), the parts the page uses: accents, a surface ladder per mood and text colours.
 * `lightUi` is Atom's `light_ui` setting (on in this demo: a light mood draws a light interface);
 * `softTint` is Atom's default `soft_tint`.
 */
export function buildScheme(a: Analysis, override?: Mood, { lightUi = true, softTint = 0.35 } = {}): Scheme {
  const auto = moodOf(a);
  let mood = override && MOODS.includes(override) ? override : auto;
  if (mood === 'light' && !lightUi) mood = a.C < 0.02 ? 'graphite' : 'soft';
  const { hues, mono } = accentHues(a);
  const light = mood === 'light';

  const accent = (i: number, h: number, c: number) => {
    if (mood === 'neon') {
      const L = neonL(h) + (i === 1 ? 0.07 : i === 2 && mono ? -0.06 : 0);
      return oklch(L, cmax(L, h) * 0.94, h);
    }
    if (mood === 'soft') return oklch([0.8, 0.84, 0.74][i], Math.max(0.07, Math.min(0.14, c * 1.3)), h);
    if (mood === 'light') {
      if (a.C < 0.02) return oklch([0.36, 0.62, 0.5][i], 0.006, 255);
      return oklch([0.56, 0.62, 0.52][i], Math.min(0.14, Math.max(0.08, c * 1.6)), h);
    }
    if (mood === 'void') return oklch([0.8, 0.62, 0.9][i], 0.012, 255);
    return oklch([0.84, 0.68, 0.76][i], 0.008, h);
  };
  const accents = hues.map(([h, c], i) => {
    let col = accent(i, h, c);
    let [L, C, H] = toOklch(col);
    const inks: [string, boolean][] = [
      [oklch(0.97, Math.min(C, 0.02), H), true],
      [oklch(0.17, Math.min(C, 0.05), H), false],
    ];
    if (L > 0.6) inks.reverse();
    let ink = reach(inks[0][0], [col], inks[0][1]);
    if (!ink) {
      ink = inks[0][1] ? '#ffffff' : '#000000';
      col = reach(col, [ink], !inks[0][1]) ?? col;
      [L, C, H] = toOklch(col);
    }
    return { col, on: ink ?? reach(inks[1][0], [col], inks[1][1]) ?? inks[1][0], L, C, H };
  });
  const [{ col: primary, on: onPrimary, C: pC, H: ph }, { col: secondary }, { col: tertiary }] = accents;
  const primaryContainer = light ? oklch(0.9, Math.min(pC * 0.4, 0.05), ph) : oklch(0.3, pC * 0.5, ph);

  let ladder: number[];
  let sh: number;
  let sc: number;
  let fg: [number, number, number];
  if (light) {
    const tint = a.C < 0.02 ? 0 : Math.min(0.02, a.C * 0.3);
    ladder = [0.985, 0.965, 0.95, 0.935, 0.915, 0.89, 0.86, 0.8, 0.62];
    sh = tint ? ph : 255;
    sc = Math.max(tint, 0.004);
    fg = [0.24, 0.4, 0.55];
  } else if (mood === 'void') {
    ladder = [0.05, 0.07, 0.09, 0.105, 0.12, 0.15, 0.18, 0.26, 0.4];
    sh = 255;
    sc = 0;
    fg = [0.9, 0.72, 0.52];
  } else {
    ladder = [0.14, 0.17, 0.19, 0.207, 0.225, 0.257, 0.29, 0.36, 0.51];
    if (mood === 'neon') [sh, sc] = [ph, 0.038];
    else if (mood === 'soft') [sh, sc] = [hueToward(ph, TOKYO_HUE, softTint), 0.024];
    else [sh, sc] = [ph, 0.005];
    fg = [0.91, 0.76, 0.58];
  }
  const ramp = ladder.map((L, i) => oklch(L, sc * (i >= 7 ? 1.5 : 1), sh));
  const textSurfaces = ramp.slice(0, 6);
  const ensure = (col: string) => reach(col, textSurfaces, !light) ?? col;
  return {
    mood,
    auto,
    light,
    primary,
    secondary,
    tertiary,
    onPrimary,
    primaryContainer,
    surfaceLowest: ramp[0],
    background: ramp[1],
    surface: ramp[2],
    surfaceLow: ramp[3],
    surfaceContainer: ramp[4],
    surfaceHigh: ramp[5],
    surfaceHighest: ramp[6],
    outlineVariant: ramp[7],
    outline: ramp[8],
    onSurface: ensure(oklch(fg[0], light ? 0.012 : Math.min(sc, 0.03), sh)),
    onSurfaceVariant: ensure(oklch(fg[1], light ? 0.015 : Math.min(sc * 1.3, 0.04), sh)),
    muted: ensure(oklch(fg[2], light ? 0.018 : Math.min(sc * 1.6, 0.05), sh)),
    glow: { neon: 1, soft: 0.7, graphite: 0.4, void: 0.35, light: 0.15 }[mood],
  };
}

/** A scheme as CSS custom properties (the Atom page's --a-* tokens). */
export function schemeVars(s: Scheme): [string, string][] {
  return [
    ['--a-1', s.primary], ['--a-2', s.secondary], ['--a-3', s.tertiary], ['--a-on-1', s.onPrimary],
    ['--a-base', s.surfaceLowest], ['--a-bg', s.background], ['--a-surface', s.surface], ['--a-surface-low', s.surfaceLow],
    ['--a-surface-high', s.surfaceHigh], ['--a-surface-top', s.surfaceHighest], ['--a-outline', s.outline],
    ['--a-outline-2', s.outlineVariant], ['--a-on', s.onSurface], ['--a-on-2', s.onSurfaceVariant], ['--a-muted', s.muted],
    ['--a-glow', String(s.glow)],
    // The page itself stays dark in every mood (a light mood lights Atom's own surfaces, not the page).
    ['--a-page', s.light ? '#05070d' : s.surfaceLowest],
  ];
}

/**
 * One of Atom's accents lifted for text and marks on this site's near-black page (the same hue,
 * neutrality preserved for silver/graphite moods, chroma kept vivid for chromatic moods, lightness
 * raised so every hue reads above AAA 7:1 on #05070d).
 */
export function liftForDark(hex: string) {
  const [L, C, H] = toOklch(hex);
  if (C < 0.02) {
    const liftedL = 0.75 + Math.min(1, Math.max(0, L)) * 0.17;
    return oklch(liftedL, C, H);
  }
  return oklch(Math.max(L, 0.78), Math.min(0.2, Math.max(C, 0.04)), H);
}

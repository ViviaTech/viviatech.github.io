/**
 * Wallpaper → palette, ported from Atom Plasma's own engine (`atom/palette.py`: analyse, mood_of, _accent_hues).
 *
 * Atom reads each wallpaper in OKLab, a colour space built around how people perceive colour: mean lightness and
 * chroma, how much of it is vivid, which way its colour points, and six k-means clusters seeded from lightness
 * quantiles. This module runs the same analysis at build time on Atom's real screenshots, so the project page can
 * wear each screenshot's palette the way the desktop does. Display accents are then lifted into a lightness band
 * that reads on this site's near-black surfaces, with chroma reduced until the colour fits in sRGB.
 */
import sharp from 'sharp';

export type Mood = 'neon' | 'soft' | 'light' | 'void' | 'graphite';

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

export interface Swatch {
  hex: string;
  /** For display, e.g. "oklch(0.78 0.12 218)". */
  oklch: string;
}

export interface Palette {
  mood: Mood;
  /** Accents tuned for this site's dark surfaces: primary, secondary, tertiary. */
  accents: [Swatch, Swatch, Swatch];
  /** The image's own heaviest colours, as found (not adjusted). */
  found: Swatch[];
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const cbrt = (v: number) => Math.sign(v) * Math.abs(v) ** (1 / 3);
const deg = (rad: number) => ((rad * 180) / Math.PI + 360) % 360;

/** Linear sRGB → OKLab. */
function oklab(r: number, g: number, b: number): [number, number, number] {
  const l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklchToLinear(L: number, C: number, H: number): [number, number, number] {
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

const inGamut = (rgb: number[]) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);

/** OKLCH → swatch, reducing chroma until the colour fits in sRGB (as Atom's `oklch()` does). */
export function swatch(L: number, C: number, H: number): Swatch {
  let chroma = C;
  let rgb = oklchToLinear(L, chroma, H);
  for (let i = 0; i < 40 && !inGamut(rgb); i++) {
    chroma *= 0.93;
    rgb = oklchToLinear(L, chroma, H);
  }
  const hex = `#${rgb
    .map((c) => Math.round(gam(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
  return { hex, oklch: `oklch(${L.toFixed(2)} ${chroma.toFixed(3)} ${Math.round(H)})` };
}

/** WCAG relative luminance of a hex colour. */
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Atom's analyse(): the picture's character in OKLab, from a thumbnail no larger than 96 px. */
export async function analyse(path: string, k = 6): Promise<Analysis> {
  const { data } = await sharp(path)
    .resize(96, 96, { fit: 'inside', withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px: [number, number, number][] = [];
  for (let i = 0; i < data.length; i += 3) px.push(oklab(lin(data[i] / 255), lin(data[i + 1] / 255), lin(data[i + 2] / 255)));
  const n = px.length;
  const chroma = px.map(([, a, b]) => Math.hypot(a, b));
  const L = px.reduce((s, p) => s + p[0], 0) / n;
  const C = chroma.reduce((s, c) => s + c, 0) / n;
  const vivid = chroma.filter((c) => c > 0.1).length / n;
  const sa = px.reduce((s, p) => s + p[1], 0);
  const sb = px.reduce((s, p) => s + p[2], 0);
  const consistency = Math.hypot(sa, sb) / Math.max(1e-9, chroma.reduce((s, c) => s + c, 0));

  // k-means seeded deterministically from lightness quantiles, ten rounds.
  const order = [...px.keys()].sort((i, j) => px[i][0] - px[j][0]);
  let centres = Array.from({ length: k }, (_, j) => px[order[Math.floor(((j + 0.5) * n) / k)]]);
  let counts = new Array<number>(k).fill(0);
  for (let round = 0; round < 10; round++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    counts = new Array<number>(k).fill(0);
    for (const p of px) {
      let best = 0;
      let bestD = Infinity;
      centres.forEach((c, j) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      });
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

const hueDist = (a: number, b: number) => Math.abs((((a - b + 180) % 360) + 360) % 360 - 180);

/** Atom's _accent_hues(): primary, secondary and tertiary hues with their chroma. */
export function accentHues(a: Analysis): [number, number][] {
  let chromatic = a.clusters.filter((c) => c.C > 0.04);
  if (chromatic.length === 0) return [[a.hue, 0], [a.hue, 0], [a.hue, 0]];
  chromatic.sort((x, y) => y.w ** 0.6 * y.C - x.w ** 0.6 * x.C);
  // Colour that mostly points one way reads as that hue, even if its biggest cluster sits to one side.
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
  if (picks.length === 1) return [[h0, c0], [(h0 + 5) % 360, c0], [(h0 + 350) % 360, c0]];
  if (picks.length === 2) return [[h0, c0], [(h0 + 5) % 360, c0], [picks[1].H, picks[1].C]];
  return picks.map((p) => [p.H, p.C]);
}

/**
 * The site's display band: light enough to read on #05070d at AA for text and AAA for large
 * marks, never so light that it washes out. Hues keep their character through chroma.
 */
const ACCENT_L = [0.8, 0.76, 0.84];
const ACCENT_MAX_C = 0.16;
const NEUTRAL_C = 0.012;

export async function paletteOf(path: string): Promise<Palette> {
  const a = await analyse(path);
  const mood = moodOf(a);
  const hues = accentHues(a);
  // Achromatic pictures keep Atom's silver: boosting their faint residual hue would invent a colour.
  const neutral = mood === 'graphite' || mood === 'void' || (mood === 'light' && a.C < 0.02);
  const accents = hues.map(([H, C], i) => {
    const chroma = neutral || C < 0.02 ? NEUTRAL_C : Math.min(ACCENT_MAX_C, Math.max(mood === 'light' ? 0.05 : 0.08, C * 1.15));
    return swatch(ACCENT_L[i], chroma, H);
  }) as Palette['accents'];
  const found = a.clusters.slice(0, 5).map((c) => swatch(c.L, c.C, c.H));
  return { mood, accents, found };
}

/** sRGB hex → OKLCH. */
export function toOklch(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [L, a, bb] = oklab(r, g, b);
  return [L, Math.hypot(a, bb), deg(Math.atan2(bb, a))];
}

/**
 * One of Atom's accents, lifted into the band this site uses on its near-black surfaces: the same
 * hue, chroma kept between quiet and vivid, lightness raised so it reads as text-adjacent colour.
 */
export function liftForDark(hex: string): Swatch {
  const [L, C, H] = toOklch(hex);
  return swatch(Math.max(L, 0.78), Math.min(0.15, Math.max(C, 0.03)), H);
}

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
import { accentHues, analysePixels, gam, inGamut, lin, moodOf, oklchToLinear, toOklch, type Analysis, type Mood } from './atom-engine';

export { accentHues, moodOf, toOklch, type Analysis, type Mood };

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

/** Atom's analyse() on an image file: a thumbnail no larger than 96 px, as Atom reads it. */
export async function analyse(path: string, k = 6): Promise<Analysis> {
  const { data } = await sharp(path)
    .resize(96, 96, { fit: 'inside', withoutEnlargement: true, kernel: 'cubic' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return analysePixels(data, 3, k);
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
  const { hues } = accentHues(a);
  // Achromatic pictures keep Atom's silver: boosting their faint residual hue would invent a colour.
  const neutral = mood === 'graphite' || mood === 'void' || (mood === 'light' && a.C < 0.02);
  const accents = hues.map(([H, C], i) => {
    const chroma = neutral || C < 0.02 ? NEUTRAL_C : Math.min(ACCENT_MAX_C, Math.max(mood === 'light' ? 0.05 : 0.08, C * 1.15));
    return swatch(ACCENT_L[i], chroma, H);
  }) as Palette['accents'];
  const found = a.clusters.slice(0, 5).map((c) => swatch(c.L, c.C, c.H));
  return { mood, accents, found };
}

/**
 * One of Atom's accents, lifted into the band this site uses on its near-black surfaces: neutrality
 * preserved for silver/graphite accents, vivid chroma kept for chromatic ones, lightness raised so
 * every hue clears AAA 7:1 on #05070d.
 */
export function liftForDark(hex: string): Swatch {
  const [L, C, H] = toOklch(hex);
  if (C < 0.02) {
    const liftedL = 0.75 + Math.min(1, Math.max(0, L)) * 0.17;
    return swatch(liftedL, C, H);
  }
  return swatch(Math.max(L, 0.78), Math.min(0.2, Math.max(C, 0.04)), H);
}

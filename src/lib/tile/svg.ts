/** Draws motifs as SVG markup, for the build (static walls, covers) and for downloading a tile. */
import { motif, SIZE, type Ink, type Motif } from './motif';

export type Glazes = Record<Ink, string>;

/** Day: tin-white glaze with cobalt. */
export const DAY: Glazes = { 0: '#eef3fb', 1: '#2340cf', 2: '#62b5f4', 3: '#f07ad4' };
/** Night: the same tile with the lights off. */
export const NIGHT: Glazes = { 0: '#0f1a56', 1: '#3a5ff0', 2: '#a8c8ff', 3: '#f58be2' };

export const strokesSvg = (m: Motif, glazes: Glazes) =>
  m.strokes.map(({ ink, d }) => `<path fill="${glazes[ink]}" fill-rule="evenodd" d="${d}"/>`).join('');

/** One tile as a standalone SVG file. */
export const tileSvg = (seed: string, glazes: Glazes = DAY, size = 600) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${SIZE} ${SIZE}"><rect width="${SIZE}" height="${SIZE}" fill="${glazes[0]}"/>${strokesSvg(motif(seed), glazes)}</svg>`;

/** The visitor's tile: the name they typed, kept in this browser and shared by every wall on the site. */
import { HOUSE } from '../../lib/tile/motif';

const KEY = 'vivia-tile';
export const TILE_EVENT = 'vivia:tile';

export function tileName() {
  try {
    return localStorage.getItem(KEY) || HOUSE;
  } catch {
    return HOUSE;
  }
}

/** `from` is where on screen the change started, so walls can spread it from there. */
export function setTileName(name: string, from?: { x: number; y: number }) {
  const seed = name.trim().slice(0, 40) || HOUSE;
  try {
    if (seed.toLowerCase() === HOUSE) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, seed);
  } catch {
    // Storage blocked: the tile lasts as long as the page.
  }
  dispatchEvent(new CustomEvent(TILE_EVENT, { detail: { seed, from } }));
}

export const onTileName = (fn: (seed: string, from?: { x: number; y: number }) => void) =>
  addEventListener(TILE_EVENT, (e) => {
    const { seed, from } = (e as CustomEvent<{ seed: string; from?: { x: number; y: number } }>).detail;
    fn(seed, from);
  });

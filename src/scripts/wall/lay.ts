/** Where a canvas's tiles go so that they line up with the page's own grid. */
import type { Grid } from './wall';

export interface Area {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** A grid that covers `box` and shares its joints with the page's container. */
export function gridFor(box: HTMLElement, container: HTMLElement): Grid {
  const b = box.getBoundingClientRect();
  const c = container.getBoundingClientRect();
  const tile = c.width / Number(getComputedStyle(container).getPropertyValue('--cols'));
  const left = c.left - b.left;
  // The first joint at or before the canvas's left edge.
  const x = left - Math.ceil(left / tile - 0.01) * tile;
  return {
    cols: Math.ceil((b.width - x) / tile - 0.01),
    rows: Math.ceil(b.height / tile - 0.02),
    tile,
    x,
    y: 0,
    width: b.width,
    height: b.height,
  };
}

/** An element's place on that grid, in tiles. */
export function areaOf(el: HTMLElement, box: HTMLElement, { x, y, tile }: Grid): Area {
  const b = box.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x0: (r.left - b.left - x) / tile, y0: (r.top - b.top - y) / tile, x1: (r.right - b.left - x) / tile, y1: (r.bottom - b.top - y) / tile };
}

/** Lay now and whenever the box changes size. */
export function keepLaid(box: HTMLElement, lay: () => void) {
  let size = '';
  const run = () => {
    const { width, height } = box.getBoundingClientRect();
    const next = `${Math.round(width)}×${Math.round(height)}`;
    if (next === size || !height) return;
    size = next;
    lay();
  };
  run();
  new ResizeObserver(run).observe(box);
}

/** The picture an <img> is showing, once it has loaded. Lazy images are fetched now. */
export async function pictureOf(img: HTMLImageElement) {
  img.loading = 'eager';
  await img.decode();
  return img;
}

/** A circuit for a canvas of cols × rows tiles, painted at a sensible resolution. */
export async function boardFor(cols: number, rows: number, tile: number, seed: number, keepouts: Area[] = [], density = 1.2) {
  const { paintBoard, planBoard } = await import('./board');
  const pitch = 5;
  const cells = keepouts.map(({ x0, y0, x1, y1 }) => ({
    x: Math.floor(x0 * pitch),
    y: Math.floor(y0 * pitch),
    w: Math.ceil((x1 - x0) * pitch),
    h: Math.ceil((y1 - y0) * pitch),
  }));
  const plan = planBoard(cols * pitch, rows * pitch, seed, cells, density);
  const board = document.createElement('canvas');
  const px = Math.max(8, Math.min(26, Math.ceil((tile / pitch) * Math.min(devicePixelRatio || 1, 1.6))));
  board.width = cols * pitch * px;
  board.height = rows * pitch * px;
  paintBoard(board.getContext('2d')!, plan, px);
  return board;
}

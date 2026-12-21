/**
 * How a wall answers to a hand: the pointer is a lamp, tiles near it turn over to their circuit side,
 * and turn back a moment after it has gone.
 */
import { motionCalm } from '../motion';
import type { Face, Tile, Wall } from './wall';

interface Options {
  /** The face to show while the pointer is near, or null for tiles that stay put. */
  reveal: (tile: Tile) => Face | null;
  /** The face a tile goes back to. */
  rest: (tile: Tile) => Face;
  /** Reach in tiles. */
  radius?: number;
  /** How long a tile stays turned once the pointer has left it. */
  hold?: number;
  /** Listens here instead of on the canvas (content sits on top of the wall). */
  surface: HTMLElement;
}

export function follow(wall: Wall, { reveal, rest, radius = 1.45, hold = 1300, surface }: Options) {
  const until = new Map<Tile, number>();
  let timer = 0;

  const sweep = () => {
    timer = 0;
    const now = performance.now();
    let next = Infinity;
    for (const [tile, at] of until) {
      if (at <= now) {
        until.delete(tile);
        wall.turn(tile, rest(tile), 0, tile.axis, -1);
      } else next = Math.min(next, at);
    }
    if (next < Infinity) timer = window.setTimeout(sweep, next - now + 16);
  };

  /** Turn the tiles around a point over, nearest first. */
  const open = (x: number, y: number, reach: number, stay = hold, spread = 90) => {
    const { x: ox, y: oy, tile: size } = wall.grid;
    const [cx, cy] = [(x - ox) / size - 0.5, (y - oy) / size - 0.5];
    const now = performance.now();
    for (const tile of wall.tiles) {
      const d = Math.hypot(tile.col - cx, tile.row - cy);
      if (d > reach) continue;
      const face = reveal(tile);
      if (!face) continue;
      if (!until.has(tile)) wall.turn(tile, face, d * spread, Math.abs(tile.col - cx) > Math.abs(tile.row - cy) ? 1 : 0);
      until.set(tile, now + stay + d * spread);
    }
    if (!timer && until.size) timer = window.setTimeout(sweep, stay);
  };

  const at = (event: PointerEvent) => {
    const box = wall.canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };

  surface.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const [x, y] = at(event);
    wall.lamp.tx = x;
    wall.lamp.ty = y;
    if (!wall.lamp.ton) {
      wall.lamp.x = x;
      wall.lamp.y = y;
    }
    wall.lamp.ton = 1;
    wall.wake();
    if (!motionCalm()) open(x, y, radius);
  });
  surface.addEventListener('pointerleave', () => {
    wall.lamp.ton = 0;
    wall.wake();
  });
  // A tap or click opens a bigger patch, on any device.
  surface.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a, button, input, label, select, textarea, [data-solid]')) return;
    const [x, y] = at(event as PointerEvent);
    open(x, y, 2.9, 2600, 130);
  });

  return { open, busy: () => until.size > 0, holds: (tile: Tile) => until.has(tile) };
}

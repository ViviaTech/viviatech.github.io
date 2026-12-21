/** The 404 page: a finished wall with tiles missing in the shape of the number, and the circuit showing through. */
import { hashSeed, createRandom } from '../../lib/random';
import { motif } from '../../lib/tile/motif';
import { areaOf, boardFor, gridFor, keepLaid } from './lay';
import { follow } from './pointer';
import { onTileName, tileName } from './tile-name';
import { boardFace, motifFace, PLAIN, Wall, type Face, type Tile } from './wall';

const FOUR = ['1.1', '1.1', '111', '..1', '..1'];
const ZERO = ['111', '1.1', '1.1', '1.1', '111'];
const SIGN = FOUR.map((row, i) => `${row}.${ZERO[i]}.${row}`);

export function lost(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas[data-wall-canvas]');
  const container = section.querySelector<HTMLElement>('.container');
  const sign = section.querySelector<HTMLElement>('[data-sign]');
  if (!canvas || !container || !sign) return;
  let wall: Wall;
  try {
    wall = new Wall(canvas);
  } catch {
    section.dataset.wallStatic = '';
    return;
  }
  canvas.addEventListener('webglcontextlost', () => (section.dataset.wallStatic = ''));
  let slot = 0;
  wall.setMotif(0, motif(tileName()));

  const kinds = new Map<string, 'text' | 'sign' | 'tile'>();
  const kind = (t: { col: number; row: number }) => kinds.get(`${t.col},${t.row}`);
  const rest = (t: Tile): Face => (kind(t) === 'sign' ? boardFace(t.col, t.row) : kind(t) === 'text' ? PLAIN : motifFace(slot));

  keepLaid(canvas.parentElement!, async () => {
    const box = canvas.parentElement!;
    const page = gridFor(box, container);
    // Eleven tiles spell it; a phone is six across, so its tiles are half the size.
    const small = page.cols < 13;
    const tile = small ? page.tile / 2 : page.tile;
    const grid = { ...page, tile, cols: small ? page.cols * 2 : page.cols, rows: Math.ceil(page.height / tile - 0.02) };
    const area = areaOf(sign, box, grid);
    const texts = [...section.querySelectorAll<HTMLElement>('[data-keepout]')].map((el) => areaOf(el, box, grid));
    const bar = Math.ceil((document.querySelector<HTMLElement>('[data-header]')?.offsetHeight ?? 0) / tile - 0.1);
    const first = Math.round((page.width / 2 - grid.x) / tile - SIGN[0].length / 2);
    const top = Math.max(bar + 1, Math.round((area.y0 + area.y1) / 2 - SIGN.length / 2 + (small ? 1 : 0.5)));
    kinds.clear();
    const at = (col: number, row: number) => {
      if (row < bar || texts.some((a) => col + 1 > a.x0 - 0.1 && col < a.x1 + 0.1 && row + 1 > a.y0 - 0.1 && row < a.y1 + 0.1)) return 'text';
      return SIGN[row - top]?.[col - first] === '1' ? 'sign' : 'tile';
    };
    for (let row = 0; row < grid.rows; row++) for (let col = 0; col < grid.cols; col++) kinds.set(`${col},${row}`, at(col, row));
    wall.setBoard(await boardFor(grid.cols, grid.rows, tile, 404, [], 1.5), grid.cols, grid.rows);
    wall.lay(grid, (col, row) => (kind({ col, row }) === 'text' ? PLAIN : motifFace(slot)));
    canvas.dataset.ready = '';
    const random = createRandom(hashSeed('404'));
    for (const t of wall.tiles) if (kind(t) === 'sign') wall.turn(t, boardFace(t.col, t.row), 500 + (t.col - first) * 90 + random() * 260, random() > 0.5 ? 1 : 0);
  });

  follow(wall, { surface: section, rest, reveal: (t) => (kind(t) === 'text' ? null : kind(t) === 'sign' ? motifFace(slot) : boardFace(t.col, t.row)) });
  onTileName((seed) => {
    slot = 1 - slot;
    wall.setMotif(slot, motif(seed));
    for (const t of wall.tiles) if (kind(t) === 'tile') wall.turn(t, motifFace(slot), t.col * 40);
  });
}

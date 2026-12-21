/**
 * Where the page goes from ceramic to circuit: a band of tiles that turn over as you scroll past,
 * from the bottom up, and turn back when you scroll back.
 */
import { createRandom } from '../../lib/random';
import { motif } from '../../lib/tile/motif';
import { boardFor, gridFor, keepLaid } from './lay';
import { onTileName, tileName } from './tile-name';
import { boardFace, motifFace, PLAIN, Wall, type Tile } from './wall';

export function turnBand(band: HTMLElement) {
  const canvas = band.querySelector<HTMLCanvasElement>('canvas[data-wall-canvas]');
  const container = band.querySelector<HTMLElement>('.container');
  if (!canvas || !container) return;
  let wall: Wall;
  try {
    wall = new Wall(canvas);
  } catch {
    band.dataset.wallStatic = '';
    return;
  }
  canvas.addEventListener('webglcontextlost', () => (band.dataset.wallStatic = ''));
  let slot = 0;
  wall.setMotif(0, motif(tileName()));

  const down = band.dataset.turn !== 'up';
  const limits = new Map<Tile, number>();
  const plain = new Set<Tile>();
  const turned = new Map<Tile, boolean>();
  let board = false;
  const ceramic = (t: Tile) => (plain.has(t) ? PLAIN : motifFace(slot));

  const progress = () => {
    const box = band.getBoundingClientRect();
    // 0 when the band's top meets the bottom of the screen, 1 when its bottom meets the top.
    return 1 - (box.bottom / (innerHeight + box.height));
  };
  const update = () => {
    if (!board) return;
    const p = progress();
    for (const t of wall.tiles) {
      const circuit = p > limits.get(t)!;
      if (turned.get(t) === circuit) continue;
      turned.set(t, circuit);
      wall.turn(t, circuit ? boardFace(t.col, t.row) : ceramic(t), t.seed * 160, 0, circuit ? 1 : -1);
    }
  };

  keepLaid(canvas.parentElement!, async () => {
    const grid = gridFor(canvas.parentElement!, container);
    const random = createRandom(23);
    board = false;
    limits.clear();
    plain.clear();
    turned.clear();
    wall.lay(grid, () => PLAIN);
    const p = progress();
    for (const t of wall.tiles) {
      const fromCircuit = down ? grid.rows - 1 - t.row : t.row;
      limits.set(t, 0.26 + (fromCircuit / grid.rows) * 0.26 + random() * 0.12);
      if (random() < 0.16) plain.add(t);
      wall.swap(t, ceramic(t));
    }
    canvas.dataset.ready = '';
    wall.setBoard(await boardFor(grid.cols, grid.rows, grid.tile, 4817), grid.cols, grid.rows);
    // Already scrolled past when the page opened here: no need to act it out.
    for (const t of wall.tiles) {
      if (p <= limits.get(t)! + 0.12) continue;
      turned.set(t, true);
      wall.swap(t, boardFace(t.col, t.row));
    }
    board = true;
    update();
  });

  addEventListener('scroll', update, { passive: true });
  onTileName((seed) => {
    slot = 1 - slot;
    wall.setMotif(slot, motif(seed));
    for (const t of wall.tiles) if (!turned.get(t) && !plain.has(t)) wall.turn(t, motifFace(slot), t.col * 40);
  });
}

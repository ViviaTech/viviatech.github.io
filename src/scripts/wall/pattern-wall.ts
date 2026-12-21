/**
 * A wall painted with the visitor's tile, laid around whatever the page puts on it: the hero, the
 * invitation at the end of a page, the 404. Tiles under text stay plain; the rest carry the pattern,
 * thinning out towards the text the way a wall looks while it is still being laid.
 *
 * On a project's page part of the wall can be a screen (`[data-wall-screen]`): scripts/screen.ts asks
 * for the next capture and the tiles turn over to it. On Atom's page the wall is glazed in the colours
 * of the wallpaper (`data-glazed`), and a new wallpaper glazes it again.
 */
import { createRandom, hashSeed } from '../../lib/random';
import { motif } from '../../lib/tile/motif';
import { motionCalm } from '../motion';
import { follow } from './pointer';
import { onTileName, tileName } from './tile-name';
import { areaOf, boardFor, pictureOf, type Area } from './lay';
import { boardFace, KIND, motifFace, PLAIN, Wall, type Face, type Palette, type Tile } from './wall';
import { GLAZE_EVENT, glazesNow, SCREEN_EVENT, type GlazeDetail, type ScreenDetail } from '../screen';

const later = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 120));

export function patternWall(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas[data-wall-canvas]');
  if (!canvas) return;
  let wall: Wall;
  try {
    wall = new Wall(canvas, { dark: section.dataset.ground === 'circuit' });
  } catch {
    section.dataset.wallStatic = '';
    return;
  }
  canvas.addEventListener('webglcontextlost', () => (section.dataset.wallStatic = ''));

  const intro = section.dataset.wall === 'hero' && !motionCalm();
  const container = section.querySelector<HTMLElement>('.container') ?? section;
  let slot = 0;
  let laid = false;
  let boardReady = false;
  let size = '';
  /** 0 = under text, never turns; 1 = plain but free; 2 = patterned; 3 = the screen. */
  const kinds = new Map<string, 0 | 1 | 2 | 3>();
  const kind = (t: { col: number; row: number }) => kinds.get(`${t.col},${t.row}`) ?? 1;

  const screen = section.querySelector<HTMLElement>('[data-wall-screen]');
  let area: Area = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let shot = 0;
  const shots: (HTMLImageElement | null)[] = [null, null];

  const glazed = section.dataset.glazed !== undefined;
  const face = (t: { col: number; row: number }): Face => {
    const k = kind(t);
    if (k === 3) return shots[shot] ? [KIND.photo, shot, t.col - area.x0, t.row - area.y0] : PLAIN;
    return k === 2 ? motifFace(slot) : glazed ? [KIND.plain, slot, 0, 0] : PLAIN;
  };
  const rest = (t: Tile): Face => face(t);

  let seed = section.dataset.tile ?? tileName();
  wall.setMotif(0, motif(seed));
  if (glazed) for (const s of [0, 1] as const) wall.setPalette(s, glazesNow());

  const hand = follow(wall, {
    surface: section,
    rest,
    reveal: (t) => (boardReady && kind(t) !== 0 && kind(t) !== 3 ? boardFace(t.col, t.row) : null),
  });

  function lay() {
    const box = section.getBoundingClientRect();
    const inner = container.getBoundingClientRect();
    const tile = inner.width / Number(getComputedStyle(container).getPropertyValue('--cols'));
    const next = `${Math.round(box.width)}×${Math.round(box.height)}×${tile}`;
    if (next === size || !box.height) return;
    size = next;

    const left = inner.left - box.left;
    const x = left - Math.ceil(left / tile) * tile;
    const cols = Math.ceil((box.width - x) / tile);
    const rows = Math.ceil(box.height / tile - 0.02);

    // What the text needs, in tiles.
    const clear = [...section.querySelectorAll<HTMLElement>('[data-keepout]')]
      .filter((el) => el.offsetWidth)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { x0: (r.left - box.left - x) / tile, y0: (r.top - box.top) / tile, x1: (r.right - box.left - x) / tile, y1: (r.bottom - box.top) / tile };
      });
    const random = createRandom(hashSeed(section.dataset.wall ?? 'wall'));
    // The screen is on the grid from tablets up; on phones the page shows the capture itself.
    area = { x0: 0, y0: 0, x1: 0, y1: 0 };
    if (screen && innerWidth >= 700) {
      const a = areaOf(screen, section, { cols, rows, tile, x, y: 0, width: box.width, height: box.height });
      area = { x0: Math.round(a.x0), y0: Math.round(a.y0), x1: Math.round(a.x1), y1: Math.round(a.y1) };
      shots.forEach((img, i) => img && place(i, img));
    }
    const barRows = section.dataset.wall === 'close' ? 0 : Math.ceil((document.querySelector<HTMLElement>('[data-header]')?.offsetHeight ?? tile) / tile - 0.1);
    kinds.clear();
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const roll = random();
        // Distance from the tile to the nearest text, in tiles (0 = it overlaps).
        const near = Math.min(
          ...clear.map((c) => Math.hypot(Math.max(c.x0 - col - 1, col - c.x1, 0), Math.max(c.y0 - row - 1, row - c.y1, 0))),
          Infinity,
        );
        const under = near < 0.05;
        if (col >= area.x0 && col < area.x1 && row >= area.y0 && row < area.y1) {
          kinds.set(`${col},${row}`, 3);
          continue;
        }
        const edge = row < barRows ? 0 : Math.min(1, Math.max(0, (near - 0.15) / 2.1));
        kinds.set(`${col},${row}`, under || row < barRows ? 0 : roll < 0.12 + edge * 1.1 ? 2 : 1);
      }
    }

    const first = !laid;
    laid = true;
    wall.lay({ cols, rows, tile, x, y: 0, width: box.width, height: box.height }, (col, row) => face({ col, row }), first && intro);
    if (first && intro) {
      const from = { col: cols * 0.72, row: rows * 0.4 };
      for (const t of wall.tiles) {
        if (kind(t) === 0 || kind(t) === 3) wall.swap(Object.assign(t, { angle: 0, from: 0 }), face(t));
        else wall.settle(t, 120 + Math.hypot(t.col - from.col, t.row - from.row) * 78 + t.seed * 120, t.seed > 0.5 ? 1 : 0);
      }
    }
    canvas!.dataset.ready = '';

    // The circuit behind it, routed around the same text. Worth doing only once the page is quiet.
    boardReady = false;
    later(async () => {
      const layout = Number(new URLSearchParams(location.search).get('seed')) || Math.floor(Math.random() * 1e9);
      const board = await boardFor(cols, rows, tile, layout, clear, 1.25);
      if (next !== size) return;
      wall.setBoard(board, cols, rows);
      boardReady = true;
    });
  }

  // A new name or new glazes: paint the spare slot and turn the wall over to it, outwards from where
  // the change was made.
  let busyUntil = 0;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  const cellOf = (from?: { x: number; y: number }) => {
    const box = canvas.getBoundingClientRect();
    return from ? wall.cellAt(from.x - box.left, from.y - box.top) : { col: wall.grid.cols * 0.7, row: wall.grid.rows * 0.5 };
  };
  const wave = (of: (t: Tile) => boolean, from: { col: number; row: number }, pace = 62) => {
    let longest = 0;
    for (const t of wall.tiles) {
      if (!of(t)) continue;
      const delay = motionCalm() ? 0 : Math.hypot(t.col - from.col, t.row - from.row) * pace;
      longest = Math.max(longest, delay);
      wall.turn(t, face(t), delay, Math.abs(t.col - from.col) > Math.abs(t.row - from.row) ? 1 : 0);
    }
    return longest + (motionCalm() ? 40 : 1200);
  };
  const repaint = (next: string, palette: Palette | null, from?: { x: number; y: number }) => {
    clearTimeout(waiting);
    const now = performance.now();
    if (now < busyUntil) {
      waiting = setTimeout(() => repaint(next, palette, from), busyUntil - now);
      return;
    }
    seed = next;
    slot = 1 - slot;
    wall.setMotif(slot, motif(seed));
    if (palette) wall.setPalette(slot as 0 | 1, palette);
    if (laid) busyUntil = now + wave((t) => (kind(t) === 2 || (glazed && kind(t) !== 3)) && !hand.holds(t), cellOf(from));
  };
  if (!section.dataset.tile) onTileName((name, from) => repaint(name, glazed ? glazesNow() : null, from));
  if (glazed) {
    addEventListener(GLAZE_EVENT, (e) => {
      const { glazes, from } = (e as CustomEvent<GlazeDetail>).detail;
      repaint(seed, glazes, from);
    });
  }

  // The screen: the capture on show is on the tiles too, a breath behind the page's own copy of it.
  function place(i: number, img: HTMLImageElement) {
    shots[i] = img;
    if (area.x1 > area.x0) wall.setImage(i, img, area.x1 - area.x0, area.y1 - area.y0, img.naturalWidth / img.naturalHeight);
  }
  if (screen) {
    const showing = screen.querySelector<HTMLImageElement>('.is-active img');
    if (showing) {
      pictureOf(showing).then((img) => {
        if (shots[shot]) return;
        place(shot, img);
        for (const t of wall.tiles) if (kind(t) === 3) wall.swap(t, face(t));
      }, () => {});
    }
    let turning = false;
    let queued: ScreenDetail | null = null;
    const change = ({ img, from, done }: ScreenDetail) => {
      turning = true;
      shot = 1 - shot;
      place(shot, img);
      setTimeout(() => {
        turning = false;
        const then = queued;
        queued = null;
        if (then) change(then);
        else done();
      }, wave((t) => kind(t) === 3, cellOf(from)));
    };
    screen.addEventListener(SCREEN_EVENT, (e) => {
      const { detail } = e as CustomEvent<ScreenDetail>;
      const rect = canvas.getBoundingClientRect();
      if (!laid || area.x1 <= area.x0 || !shots[shot] || canvas.dataset.lost !== undefined) return;
      // Nobody is looking: the page's own copy changes, and the tiles follow without a show.
      if (rect.bottom < 0 || rect.top > innerHeight || document.hidden) {
        if (turning) return;
        shot = 1 - shot;
        place(shot, detail.img);
        for (const t of wall.tiles) if (kind(t) === 3) wall.swap(t, face(t));
        return;
      }
      e.preventDefault();
      if (turning) queued = detail;
      else change(detail);
    });
  }

  // Left alone, the wall lets a few tiles go now and then, so its other side is no secret.
  let peek = 0;
  const wait = () => {
    clearTimeout(peek);
    peek = window.setTimeout(() => {
      const rect = canvas.getBoundingClientRect();
      const seen = rect.bottom > 120 && rect.top < innerHeight - 120;
      if (seen && boardReady && !document.hidden && !motionCalm() && !hand.busy()) {
        const free = wall.tiles.filter((t) => kind(t) === 2 && (t.row + 0.5) * wall.grid.tile + rect.top < innerHeight);
        const pick = free[Math.floor(Math.random() * free.length)];
        if (pick) hand.open(wall.grid.x + (pick.col + 0.5) * wall.grid.tile, (pick.row + 0.5) * wall.grid.tile, 2.1, 3200, 150);
      }
      wait();
    }, 5200);
  };
  wait();

  const ready = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 700))]);
  ready.then(() => {
    lay();
    new ResizeObserver(() => lay()).observe(section);
  });
  return wall;
}

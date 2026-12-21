/**
 * The projects' screen: a wall of circuit tiles that stays in view while the projects scroll beside it,
 * and turns over, corner to corner, to a capture of the one being read.
 */
import { motionCalm } from '../motion';
import { areaOf, boardFor, gridFor, keepLaid, pictureOf, type Area } from './lay';
import { boardFace, KIND, Wall, type Face, type Tile } from './wall';

export async function stage(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas[data-wall-canvas]');
  const container = section.querySelector<HTMLElement>('.container');
  const screen = section.querySelector<HTMLElement>('[data-stage-screen]');
  const link = section.querySelector<HTMLAnchorElement>('[data-stage-link]');
  const items = [...section.querySelectorAll<HTMLElement>('[data-stage-item]')];
  if (!canvas || !container || !screen || !items.length) return;
  // Narrow screens show each capture next to its text instead; the canvas isn't displayed.
  const wide = matchMedia('(min-width: 1100px)');
  if (!wide.matches) {
    wide.addEventListener('change', () => stage(section), { once: true });
    return;
  }
  let wall: Wall;
  try {
    wall = new Wall(canvas, { bed: 'none' });
  } catch {
    return;
  }
  canvas.addEventListener('webglcontextlost', () => delete section.dataset.staged);

  const box = canvas.parentElement!;
  const loaded: (HTMLImageElement | null)[] = items.map(() => null);
  let area: Area = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let active = -1;
  let ready = false;

  const inside = (t: { col: number; row: number }) => t.col >= area.x0 && t.col < area.x1 && t.row >= area.y0 && t.row < area.y1;
  const faceOf = (t: { col: number; row: number }): Face =>
    active >= 0 && loaded[active] && inside(t) ? [KIND.photo, active, t.col - area.x0, t.row - area.y0] : boardFace(t.col, t.row);

  const place = (i: number) => {
    const img = loaded[i];
    if (img && area.x1 > area.x0) wall.setImage(i, img, area.x1 - area.x0, area.y1 - area.y0, img.naturalWidth / img.naturalHeight, Number(items[i].dataset.anchor ?? 0.5));
  };

  const show = (i: number) => {
    if (i === active) return;
    const forward = i > active;
    active = i;
    items.forEach((el, k) => el.toggleAttribute('data-current', k === i));
    const href = items[i].dataset.href;
    if (link) {
      if (href) link.href = href;
      link.hidden = !href;
    }
    if (!ready) return;
    for (const t of wall.tiles as Tile[]) {
      if (!inside(t)) continue;
      const along = t.col - area.x0 + (t.row - area.y0) * 0.9;
      const last = area.x1 - area.x0 + (area.y1 - area.y0) * 0.9;
      wall.turn(t, faceOf(t), motionCalm() ? 0 : (forward ? along : last - along) * 52, 1, forward ? 1 : -1);
    }
  };

  const pick = () => {
    // The project whose middle is closest to the middle of the screen.
    let best = 0;
    let least = Infinity;
    items.forEach((el, i) => {
      const b = el.getBoundingClientRect();
      const d = Math.abs((b.top + b.bottom) / 2 - innerHeight * 0.52);
      if (d < least) [least, best] = [d, i];
    });
    show(best);
  };

  items.forEach((el, i) =>
    pictureOf(el.querySelector('img')!).then(
      (img) => {
        loaded[i] = img;
        place(i);
        if (i === active) for (const t of wall.tiles) if (inside(t)) wall.turn(t, faceOf(t), (t.col - area.x0 + t.row - area.y0) * 52, 1);
      },
      () => {},
    ),
  );

  let queued = false;
  addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(() => { queued = false; pick(); });
    queued = true;
  }, { passive: true });

  section.addEventListener('pointermove', (event) => {
    const b = canvas.getBoundingClientRect();
    Object.assign(wall.lamp, { tx: event.clientX - b.left, ty: event.clientY - b.top, ton: 1 });
    wall.wake();
  });
  section.addEventListener('pointerleave', () => { wall.lamp.ton = 0; wall.wake(); });

  keepLaid(box, async () => {
    const grid = gridFor(box, container);
    const a = areaOf(screen, box, grid);
    area = { x0: Math.round(a.x0), y0: Math.round(a.y0), x1: Math.round(a.x1), y1: Math.round(a.y1) };
    pick();
    items.forEach((_, i) => place(i));
    wall.setBoard(await boardFor(grid.cols, grid.rows, grid.tile, 90210, [], 1.1), grid.cols, grid.rows);
    ready = true;
    wall.lay(grid, (col, row) => faceOf({ col, row }));
    section.dataset.staged = '';
    canvas.dataset.ready = '';
  });
}

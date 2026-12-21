/**
 * The team, painted on tiles. Each portrait is a panel in cobalt; tiles near the pointer (or a finger)
 * turn over to the photograph. The tiles between the panels carry each person's own pattern, made from
 * their name by the same tile maker as the hero.
 */
import { createRandom } from '../../lib/random';
import { motif } from '../../lib/tile/motif';
import { motionCalm } from '../motion';
import { areaOf, gridFor, keepLaid, pictureOf, type Area } from './lay';
import { follow } from './pointer';
import { KIND, motifFace, PLAIN, Wall, type Face, type Tile } from './wall';

export async function frieze(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas[data-wall-canvas]');
  const box = canvas?.parentElement;
  const people = [...section.querySelectorAll<HTMLElement>('[data-portrait]')];
  const container = section.querySelector<HTMLElement>('.container');
  if (!canvas || !box || !container || !people.length) return;

  const images = await Promise.all(people.map((el) => pictureOf(el.querySelector('img')!))).catch(() => null);
  if (!images) return;
  let wall: Wall;
  try {
    wall = new Wall(canvas, { bed: 'none', gap: 1.5, gloss: 0.8 });
  } catch {
    return;
  }
  canvas.addEventListener('webglcontextlost', () => delete canvas.dataset.ready);
  people.forEach((el, i) => wall.setMotif(i, motif(el.dataset.portrait!)));

  let panels: Area[] = [];
  const faces = new Map<string, { rest: Face; reveal: Face | null }>();
  const key = (t: { col: number; row: number }) => `${t.col},${t.row}`;

  const lay = () => {
    // On phones the people are stacked: round each one up to whole tiles so the panels stay on the grid.
    const stacked = people.length > 1 && people[1].getBoundingClientRect().top > people[0].getBoundingClientRect().bottom;
    const { tile } = gridFor(box, container);
    const rows = people.map((el) => el.closest<HTMLElement>('[data-person]')!);
    for (const row of rows) row.style.minHeight = '';
    if (stacked) for (const row of rows) row.style.minHeight = `${Math.ceil(row.getBoundingClientRect().height / tile) * tile}px`;
    const grid = gridFor(box, container);
    panels = people.map((el) => {
      const { x0, y0, x1, y1 } = areaOf(el, box, grid);
      return { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) };
    });
    panels.forEach(({ x0, y0, x1, y1 }, i) => wall.setImage(i, images[i], x1 - x0, y1 - y0, images[i].naturalWidth / images[i].naturalHeight));
    const random = createRandom(11);
    faces.clear();
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const roll = random();
        const inBand = panels.map((p, i) => ({ p, i })).filter(({ p }) => row >= p.y0 && row < p.y1);
        if (!inBand.length) continue;
        const panel = inBand.find(({ p }) => col >= p.x0 && col < p.x1);
        if (panel) {
          const { p, i } = panel;
          faces.set(key({ col, row }), { rest: [KIND.painted, i, col - p.x0, row - p.y0], reveal: [KIND.photo, i, col - p.x0, row - p.y0] });
          continue;
        }
        const near = inBand.map(({ p, i }) => ({ i, d: col < p.x0 ? p.x0 - col : col - p.x1 + 1 })).sort((a, b) => a.d - b.d)[0];
        // Thinning out away from the portraits, where the wall is still being laid.
        const patterned = roll < 1.12 - near.d * 0.14;
        faces.set(key({ col, row }), { rest: patterned ? motifFace(near.i) : PLAIN, reveal: patterned ? PLAIN : motifFace(near.i) });
      }
    }
    wall.lay(grid, (col, row) => faces.get(key({ col, row }))?.rest ?? null);
    canvas.dataset.ready = '';
  };
  keepLaid(box, lay);

  const hand = follow(wall, {
    surface: section,
    radius: 1.75,
    hold: 1700,
    rest: (t: Tile) => faces.get(key(t))?.rest ?? PLAIN,
    reveal: (t: Tile) => faces.get(key(t))?.reveal ?? null,
  });

  // Show a whole portrait: when someone points at the person's name, and now and then by itself.
  const introduce = (i: number, stay: number) => {
    const { x0, y0, x1, y1 } = panels[i];
    const { x, y, tile } = wall.grid;
    hand.open(x + ((x0 + x1) / 2) * tile, y + ((y0 + y1) / 2) * tile, 2.6, stay, 170);
  };
  people.forEach((el, i) => {
    el.closest('[data-person]')?.querySelector('[data-person-text]')?.addEventListener('pointerenter', (e) => {
      if ((e as PointerEvent).pointerType !== 'touch' && !motionCalm()) introduce(i, 2400);
    });
  });
  let turn = 0;
  const seen = (i: number) => {
    const b = people[i].getBoundingClientRect();
    return b.top < innerHeight * 0.8 && b.bottom > innerHeight * 0.2;
  };
  setInterval(() => {
    if (document.hidden || motionCalm() || hand.busy()) return;
    const next = people.map((_, k) => (turn + k) % people.length).find(seen);
    if (next === undefined) return;
    turn = next + 1;
    introduce(next, 3000);
  }, 5400);
}

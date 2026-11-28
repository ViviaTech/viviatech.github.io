/**
 * The router lab's board: grid size, the nets it routes and the obstacle presets. Shared by the
 * build-time fallback (RouterLab.astro) and the live lab (scripts/router-lab.ts), so both show
 * the same board.
 */
import { Router, type NetCell, type Point, type Request } from '../scripts/circuit/router';

export const COLS = 32;
export const ROWS = 16;

/** Ten nets entering from the edges, in small parallel bundles like the homepage board. */
export const NETS: Request[] = [
  { from: { x: 0, y: 3 }, to: { x: 31, y: 5 } },
  { from: { x: 0, y: 4 }, to: { x: 31, y: 6 } },
  { from: { x: 0, y: 5 }, to: { x: 31, y: 7 } },
  { from: { x: 0, y: 10 }, to: { x: 31, y: 9 } },
  { from: { x: 0, y: 11 }, to: { x: 31, y: 10 } },
  { from: { x: 6, y: 0 }, to: { x: 24, y: 15 } },
  { from: { x: 7, y: 0 }, to: { x: 25, y: 15 } },
  { from: { x: 26, y: 0 }, to: { x: 5, y: 15 } },
  { from: { x: 27, y: 0 }, to: { x: 6, y: 15 } },
  { from: { x: 0, y: 13 }, to: { x: 18, y: 0 } },
];

const cells = (pairs: [number, number][]) => pairs.map(([x, y]) => y * COLS + x);
const column = (x: number, y0: number, y1: number, skip: number[] = []) =>
  Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i)
    .filter((y) => !skip.includes(y))
    .map((y) => [x, y] as [number, number]);

export const PRESETS: Record<string, { label: string; pt: string; cells: number[] }> = {
  open: { label: 'Open board', pt: 'Placa aberta', cells: [] },
  wall: { label: 'Center wall', pt: 'Parede central', cells: cells([...column(15, 4, 11), ...column(16, 4, 11)]) },
  slots: {
    label: 'Slotted barriers',
    pt: 'Barreiras com aberturas',
    cells: cells([...column(10, 1, 14, [3, 4, 5, 6]), ...column(21, 1, 14, [8, 9, 10, 11])]),
  },
};

export interface LabResult {
  nets: (NetCell[] | null)[];
  vias: Point[];
  visits: number[];
  expansions: number;
  ms: number;
}

/** Route every net around the blocked cells, recording the search when asked. */
export function routeLab(blocked: Iterable<number>, record = false): LabResult {
  const started = performance.now();
  const router = new Router({ cols: COLS, rows: ROWS, maxExpansions: 20000 });
  for (const cell of blocked) {
    const x = cell % COLS;
    const y = (cell - x) / COLS;
    router.blockRect(x, y, x, y);
  }
  const visits: number[] = [];
  let expansions = 0;
  const nets = NETS.map(({ from, to }) => {
    const own: number[] = [];
    const net = router.route(from, to, own);
    expansions += own.length;
    if (record) for (const state of own) visits.push(state);
    return net;
  });
  const vias: Point[] = [];
  for (const net of nets) {
    net?.forEach((c, i) => {
      if (i > 0 && c.layer !== net[i - 1].layer) vias.push({ x: c.x, y: c.y });
    });
  }
  return { nets, vias, visits, expansions, ms: performance.now() - started };
}

/** Brand gradient position for net i, 0..1. */
export const tone = (i: number) => i / (NETS.length - 1);

/**
 * The circuit behind the tiles. Plans a small board (chips, headers, buses), routes it with the site's
 * autorouter around whatever the page keeps clear, and paints it into a texture the wall's shader can
 * animate:
 *
 *   red    copper (bright = top layer, dim = bottom layer seen through the mask)
 *   green  copper × distance along the net, so the shader can run a pulse down every trace
 *   blue   pads and vias (bright) or silkscreen (dim)
 */
import { createRandom, type Random } from '../../lib/random';
import { Router, simplify, type NetCell, type Point, type Request } from '../circuit/router';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Chip extends Rect {
  pins: { at: Point; out: Point; side: number }[];
}

export interface BoardPlan {
  cols: number;
  rows: number;
  nets: NetCell[][];
  chips: Chip[];
}

/** Keep-outs and the result are in grid cells. */
export function planBoard(cols: number, rows: number, seed: number, keepouts: Rect[] = [], density = 1): BoardPlan {
  const random = createRandom(seed);
  const router = new Router({ cols, rows, hug: 0.7, turnCost: 2.2, viaCost: 9, maxExpansions: 9000 });
  for (const k of keepouts) router.blockRect(k.x, k.y, k.x + k.w, k.y + k.h);

  const chips = placeChips(router, cols, rows, random, density);
  const nets: NetCell[][] = [];
  for (const { from, to } of planBuses(chips, cols, rows, router, random)) {
    const cells = router.route(from, to);
    if (cells) nets.push(cells);
  }
  return { cols, rows, nets, chips };
}

/** Scatter packages: a few big square ones, some narrow ones, on a loose grid so none touch. */
function placeChips(router: Router, cols: number, rows: number, random: Random, density: number) {
  const chips: Chip[] = [];
  const target = Math.max(3, Math.round(((cols * rows) / 340) * density));
  for (let tries = target * 14; tries > 0 && chips.length < target; tries--) {
    const big = random() < 0.35;
    const w = big ? 6 + Math.floor(random() * 3) : 3 + Math.floor(random() * 2);
    const h = big ? w : 4 + Math.floor(random() * 4);
    const x = 3 + Math.floor(random() * (cols - w - 6));
    const y = 3 + Math.floor(random() * (rows - h - 6));
    const gap = 4;
    if (x < 1 || y < 1) continue;
    if (chips.some((c) => x < c.x + c.w + gap && x + w + gap > c.x && y < c.y + c.h + gap && y + h + gap > c.y)) continue;
    let free = true;
    for (let i = -1; i <= w + 1 && free; i++) for (let j = -1; j <= h + 1 && free; j++) free = router.isFree({ x: x + i, y: y + j });
    if (!free) continue;

    const pins: Chip['pins'] = [];
    for (let i = 1; i < h; i++) {
      pins.push({ at: { x, y: y + i }, out: { x: x - 1, y: y + i }, side: 0 });
      pins.push({ at: { x: x + w, y: y + i }, out: { x: x + w + 1, y: y + i }, side: 2 });
    }
    if (big) {
      for (let i = 1; i < w; i++) {
        pins.push({ at: { x: x + i, y }, out: { x: x + i, y: y - 1 }, side: 1 });
        pins.push({ at: { x: x + i, y: y + h }, out: { x: x + i, y: y + h + 1 }, side: 3 });
      }
    }
    router.blockRect(x, y, x + w, y + h);
    chips.push({ x, y, w, h, pins });
  }
  return chips;
}

/** Join pins of one side to the nearest chips in order, which gives parallel buses, then run spares to the edge. */
function planBuses(chips: Chip[], cols: number, rows: number, router: Router, random: Random): Request[] {
  const requests: Request[] = [];
  const used = new Set<Point>();
  const mid = (c: Chip) => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });
  for (const a of chips) {
    const near = chips
      .filter((b) => b !== a)
      .sort((p, q) => Math.hypot(mid(p).x - mid(a).x, mid(p).y - mid(a).y) - Math.hypot(mid(q).x - mid(a).x, mid(q).y - mid(a).y))
      .slice(0, 2);
    for (const b of near) {
      const free = (c: Chip, toward: Chip) => {
        const [m, t] = [mid(c), mid(toward)];
        const horizontal = Math.abs(t.x - m.x) > Math.abs(t.y - m.y);
        const side = horizontal ? (t.x > m.x ? 2 : 0) : t.y > m.y ? 3 : 1;
        const list = c.pins.filter((p) => p.side === side && !used.has(p.out));
        return list.length ? list : c.pins.filter((p) => !used.has(p.out));
      };
      const from = free(a, b);
      const to = free(b, a);
      const count = Math.min(from.length, to.length, 2 + Math.floor(random() * 4));
      for (let i = 0; i < count; i++) {
        used.add(from[i].out);
        used.add(to[i].out);
        requests.push({ from: from[i].out, to: to[i].out });
      }
    }
  }
  // Short nets first: they are the ones that can't detour.
  requests.sort((p, q) => Math.hypot(p.from.x - p.to.x, p.from.y - p.to.y) - Math.hypot(q.from.x - q.to.x, q.from.y - q.to.y));
  for (const c of chips) {
    for (const pin of c.pins) {
      if (used.has(pin.out) || random() < 0.45) continue;
      const edge =
        pin.side === 0 ? { x: 0, y: pin.out.y } : pin.side === 2 ? { x: cols - 1, y: pin.out.y } : { x: pin.out.x, y: pin.side === 1 ? 0 : rows - 1 };
      const reach = 5 + Math.floor(random() * 12);
      const end = {
        x: Math.min(cols - 1, Math.max(0, Math.round(pin.out.x + Math.sign(edge.x - pin.out.x) * reach))),
        y: Math.min(rows - 1, Math.max(0, Math.round(pin.out.y + Math.sign(edge.y - pin.out.y) * reach))),
      };
      if (router.isFree(end)) requests.push({ from: pin.out, to: end });
    }
  }
  return requests;
}

/** Paint the plan at `pitch` pixels per grid cell. */
export function paintBoard(ctx: CanvasRenderingContext2D, plan: BoardPlan, pitch: number) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const at = (p: Point) => [(p.x + 0.5) * pitch, (p.y + 0.5) * pitch] as const;
  const longest = (plan.cols + plan.rows) * 0.8;

  // Two passes: bottom copper first, so the top layer crosses over it.
  for (const layer of [1, 0]) {
    const copper = layer ? 104 : 255;
    ctx.lineWidth = pitch * (layer ? 0.2 : 0.24);
    plan.nets.forEach((net, id) => {
      const start = ((id * 0.6180339887) % 1) * 0.45;
      const corners = simplify(net);
      let run = 0;
      for (let i = 1; i < corners.length; i++) {
        const [a, b] = [corners[i - 1], corners[i]];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        if (length && b.layer === layer) {
          const phase = (d: number) => Math.min(1, start + d / longest);
          const [x0, y0] = at(a);
          const [x1, y1] = at(b);
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, `rgb(${copper} ${phase(run) * copper} 0)`);
          g.addColorStop(1, `rgb(${copper} ${phase(run + length) * copper} 0)`);
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        run += length;
      }
    });
  }

  const pad = 'rgb(0 0 255)';
  ctx.fillStyle = pad;
  for (const net of plan.nets) {
    const corners = simplify(net);
    corners.forEach((c, i) => {
      const via = i > 0 && corners[i - 1].layer !== c.layer;
      if (!via && i !== 0 && i !== corners.length - 1) return;
      const [x, y] = at(c);
      ctx.fillStyle = pad;
      ctx.beginPath();
      ctx.arc(x, y, pitch * (via ? 0.27 : 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(x, y, pitch * 0.12, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const silk = 'rgb(0 0 118)';
  plan.chips.forEach((c, i) => {
    const [x, y] = at(c);
    const [w, h] = [c.w * pitch, c.h * pitch];
    ctx.fillStyle = pad;
    for (const p of c.pins) {
      const [px, py] = at(p.at);
      const flat = p.side % 2 === 0;
      ctx.fillRect(px - pitch * (flat ? 0.55 : 0.2), py - pitch * (flat ? 0.2 : 0.55), pitch * (flat ? 1.1 : 0.4), pitch * (flat ? 0.4 : 1.1));
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(x + pitch * 0.45, y + pitch * 0.45, w - pitch * 0.9, h - pitch * 0.9);
    ctx.strokeStyle = silk;
    ctx.lineWidth = Math.max(1, pitch * 0.09);
    ctx.strokeRect(x + pitch * 0.62, y + pitch * 0.62, w - pitch * 1.24, h - pitch * 1.24);
    ctx.fillStyle = silk;
    ctx.beginPath();
    ctx.arc(x + pitch * 1.1, y + pitch * 1.1, pitch * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `600 ${pitch * 0.72}px "Geist Mono Variable", monospace`;
    ctx.fillText(`U${i + 1}`, x + pitch * 0.95, y + h - pitch * 0.95);
  });
}

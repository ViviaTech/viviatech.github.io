/** The Journal's router lab: paint obstacles, reroute with the real Router, replay the search. */

import { pt, t } from '../i18n/client';
import { COLS, NETS, PRESETS, ROWS, routeLab, tone, type LabResult } from '../lib/lab';
import { track } from './track';

const STOPS = [
  [0, 245, 235],
  [42, 140, 255],
  [138, 108, 240],
  [245, 110, 219],
];

const colourAt = (t: number) => {
  const p = Math.min(1, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.min(Math.floor(p), STOPS.length - 2);
  const m = p - i;
  return `rgb(${STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * m)).join(',')})`;
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function mount(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const stats = root.querySelector<HTMLElement>('[data-stats]')!;
  const presets = [...root.querySelectorAll<HTMLButtonElement>('[data-preset]')];
  const searchButton = root.querySelector<HTMLButtonElement>('[data-search]')!;
  const clearButton = root.querySelector<HTMLButtonElement>('[data-clear]')!;

  const blocked = new Set<number>(PRESETS[root.dataset.start ?? 'open']?.cells ?? []);
  const endpoints = new Set(NETS.flatMap(({ from, to }) => [from.y * COLS + from.x, to.y * COLS + to.x]));
  let result: LabResult = routeLab(blocked, true);
  let heat = 0; // how many recorded search states to show
  let replay = 0;
  let cell = 0;

  const resize = () => {
    const width = canvas.clientWidth || 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cell = width / COLS;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(cell * ROWS * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const centre = (v: number) => v * cell + cell / 2;

  function draw() {
    const w = cell * COLS;
    const h = cell * ROWS;
    ctx.fillStyle = '#070a11';
    ctx.fillRect(0, 0, w, h);

    // Grid points
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) ctx.fillRect(centre(x) - 1, centre(y) - 1, 2, 2);

    // The search: every state the router expanded, as a faint heat tint.
    if (heat > 0) {
      const seen = new Map<number, number>();
      for (let i = 0; i < Math.min(heat, result.visits.length); i++) {
        const c = result.visits[i] >> 4;
        seen.set(c, (seen.get(c) ?? 0) + 1);
      }
      for (const [c, n] of seen) {
        const x = c % COLS;
        const y = (c - x) / COLS;
        ctx.fillStyle = `rgba(42,140,255,${Math.min(0.5, 0.06 + n * 0.035)})`;
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
    }

    // Obstacles
    ctx.fillStyle = '#1e2534';
    for (const c of blocked) {
      const x = c % COLS;
      const y = (c - x) / COLS;
      ctx.beginPath();
      ctx.roundRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4, 3);
      ctx.fill();
    }

    // Traces: bottom layer dashed and dimmer, top layer solid.
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, cell * 0.13);
    for (const layer of [1, 0]) {
      ctx.setLineDash(layer ? [cell * 0.22, cell * 0.22] : []);
      ctx.globalAlpha = layer ? 0.55 : 1;
      result.nets.forEach((net, i) => {
        if (!net) return;
        ctx.strokeStyle = colourAt(tone(i));
        ctx.beginPath();
        let drawing = false;
        net.forEach((c, k) => {
          const onLayer = c.layer === layer;
          const prevOn = k > 0 && net[k - 1].layer === layer;
          if (onLayer && prevOn && drawing) ctx.lineTo(centre(c.x), centre(c.y));
          else if (onLayer) {
            ctx.moveTo(centre(c.x), centre(c.y));
            drawing = true;
          } else drawing = false;
        });
        ctx.stroke();
      });
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Vias and pads
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f0f3f9';
    ctx.fillStyle = '#070a11';
    for (const v of result.vias) {
      ctx.beginPath();
      ctx.arc(centre(v.x), centre(v.y), cell * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    NETS.forEach(({ from, to }, i) => {
      ctx.fillStyle = result.nets[i] ? colourAt(tone(i)) : '#f2c46d';
      for (const p of [from, to]) {
        ctx.beginPath();
        ctx.arc(centre(p.x), centre(p.y), cell * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function report() {
    const routed = result.nets.filter(Boolean).length;
    const failed = NETS.length - routed;
    const exp = result.expansions.toLocaleString(pt ? 'pt-PT' : 'en-US');
    const ms = result.ms.toFixed(1);
    stats.textContent =
      t(
        `${routed} of ${NETS.length} nets routed · ${result.vias.length} vias · ${exp} states explored in ${ms} ms`,
        `${routed} de ${NETS.length} ligações encaminhadas · ${result.vias.length} vias · ${exp} estados explorados em ${ms} ms`,
      ) +
      (failed ? t(` · ${failed} had no path (shown as amber pads)`, ` · ${failed} sem caminho (marcadas a âmbar)`) : '');
  }

  function reroute() {
    cancelAnimationFrame(replay);
    heat = 0;
    searchButton.setAttribute('aria-pressed', 'false');
    result = routeLab(blocked, true);
    report();
    draw();
  }

  function showSearch() {
    cancelAnimationFrame(replay);
    if (searchButton.getAttribute('aria-pressed') === 'true') {
      searchButton.setAttribute('aria-pressed', 'false');
      heat = 0;
      draw();
      return;
    }
    searchButton.setAttribute('aria-pressed', 'true');
    track('lab_search');
    const total = result.visits.length;
    if (reduced.matches) {
      heat = total;
      draw();
      return;
    }
    // Replay the search in expansion order over a calm two and a half seconds.
    const started = performance.now();
    const step = (now: number) => {
      heat = Math.round(total * Math.min(1, (now - started) / 2500));
      draw();
      if (heat < total) replay = requestAnimationFrame(step);
    };
    replay = requestAnimationFrame(step);
  }

  const setPreset = (id: string) => {
    blocked.clear();
    for (const c of PRESETS[id].cells) blocked.add(c);
    presets.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === id)));
    reroute();
  };

  // Painting: a drag that starts on an obstacle erases, otherwise it paints. Pads stay clear.
  let painting: boolean | null = null;
  const cellAt = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - box.left) / box.width) * COLS);
    const y = Math.floor(((event.clientY - box.top) / box.height) * ROWS);
    return x >= 0 && y >= 0 && x < COLS && y < ROWS ? y * COLS + x : -1;
  };
  const apply = (c: number) => {
    if (c < 0 || endpoints.has(c) || painting === null) return false;
    if (painting === blocked.has(c)) return false;
    if (painting) blocked.add(c);
    else blocked.delete(c);
    return true;
  };

  canvas.addEventListener('pointerdown', (event) => {
    const c = cellAt(event);
    if (c < 0) return;
    canvas.setPointerCapture(event.pointerId);
    painting = !blocked.has(c);
    presets.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    if (apply(c)) reroute();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (painting === null) return;
    if (apply(cellAt(event))) reroute();
  });
  const stop = () => {
    if (painting !== null) track('lab_paint');
    painting = null;
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  presets.forEach((button) => button.addEventListener('click', () => setPreset(button.dataset.preset!)));
  searchButton.addEventListener('click', showSearch);
  clearButton.addEventListener('click', () => setPreset('open'));
  [...presets, searchButton, clearButton].forEach((b) => (b.disabled = false));
  searchButton.setAttribute('aria-pressed', 'false');

  root.classList.add('is-live');
  new ResizeObserver(resize).observe(canvas);
  report();
}

document.querySelectorAll<HTMLElement>('[data-router-lab]').forEach(mount);

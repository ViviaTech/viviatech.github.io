/**
 * Dedicated Aperture ring backdrop for /contact/: reuses the homepage's WebGL2 scene (scene.ts)
 * with only the machined ring + outer arcs (no V) framing the Book a meeting and Send a message
 * cards. On phones it runs with a 0.9 MP pixel budget, gentle ambient sway/counter-rotation, and
 * scroll choreography between the stacked cards; falls back to an animated still under Save-Data,
 * reduced motion, or software renderers.
 */
import { motionPaused, onMotionChange } from '../motion';

const debugOn = /aperture=[^&]*debug/.test(location.search);
const dbg = debugOn ? import('./debug') : null;
const log = (msg: string) => {
  dbg?.then((d) => d.dlog(msg));
};

const canvas = document.querySelector<HTMLCanvasElement>('[data-contact-ring]');
const root = document.documentElement;
const off = location.search.includes('aperture=off');
const forced = /aperture=[^&]*force/.test(location.search);

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
const nav = navigator as Nav;
const saveData = Boolean(nav.connection?.saveData);
const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;

dbg?.then((d) =>
  d.initDebug({
    phone,
    saveData,
    motionPaused: motionPaused(),
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    mem: nav.deviceMemory,
    cores: navigator.hardwareConcurrency,
    dpr: devicePixelRatio,
    view: `${innerWidth}x${innerHeight}`,
    canvas: Boolean(canvas),
    off,
  }),
);

const useStill = (reason?: string) => {
  if (reason) log(`fallback -> still (${reason})`);
  root.classList.remove('contact-ring-gl');
  root.classList.add('contact-ring-still');
  document.querySelectorAll<HTMLImageElement>('.contact-ring-still img').forEach((img) => (img.loading = 'eager'));
};

if (canvas && !off) {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    log('contact: loading scene');
    import('./scene')
      .then(({ createScene, report }) => mount(createScene, canvas, report))
      .catch((e) => {
        log(`contact load failed: ${String(e?.stack || e)}`);
        useStill('import failed');
      });
  };

  if (saveData && !forced) {
    useStill('saveData');
  } else if (motionPaused() && !forced) {
    useStill('motion paused');
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      start();
    });
  } else {
    start();
  }
}

function mount(
  createScene: typeof import('./scene').createScene,
  el: HTMLCanvasElement,
  report: typeof import('./scene').report,
) {
  const scene = createScene(el, ['contact-page', 'contact-page-low'], { ambient: true, mobile: phone });
  dbg?.then((d) => d.logScene(el, scene, report, phone ? 'contact-mobile' : 'contact-desktop'));
  if (!scene) return useStill(report.why || 'createScene null');

  root.classList.remove('contact-ring-still');
  root.classList.add('contact-ring-gl');
  scene.layers(true, false);

  const grid = document.querySelector<HTMLElement>('.contact__grid');
  const head = document.querySelector<HTMLElement>('.contact__head');
  const header = document.querySelector('body > header, header');
  const headerLinks = [...document.querySelectorAll<HTMLElement>('.header .nav--site, .header .lang')];

  const updateBlocks = () => {
    const y = window.scrollY;
    const out: [number, number, number, number][] = [];
    for (const node of [head, ...headerLinks]) {
      if (!node) continue;
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      out.push([r.left - 12, r.top + y - 8, r.right + 12, r.bottom + y + 8]);
    }
    scene.setBlocks(out);
  };

  let maxScroll = 1;
  const progress = () => {
    const p = maxScroll > 1 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
    scene.setProgress(p);
  };

  const measure = () => {
    const W = el.clientWidth || window.innerWidth;
    const H = el.clientHeight || window.innerHeight;
    const y = window.scrollY;
    const g = grid?.getBoundingClientRect();
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scene.setLayout({
      W,
      H,
      marks: [0, maxScroll],
      rects: {
        'contact-page': g ? [g.left, g.top + y, g.right, g.bottom + y] : undefined,
      },
      top: header ? header.getBoundingClientRect().bottom : 68,
    });
    updateBlocks();
    progress();
  };

  const sync = () => {
    scene.resize();
    measure();
  };

  measure();
  window.addEventListener(
    'scroll',
    () => {
      updateBlocks();
      progress();
    },
    { passive: true },
  );
  window.addEventListener('resize', sync, { passive: true });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) sync();
  });
  document.fonts?.ready.then(measure);
  const ro = new ResizeObserver(sync);
  ro.observe(document.body);
  ro.observe(el);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1),
      { passive: true },
    );
    root.addEventListener('pointerleave', () => scene.setPointer(null, null));
  }

  const bindCard = (selector: string, side: number, accent: [number, number, number]) => {
    const card = document.querySelector<HTMLElement>(selector);
    if (!card) return;
    const on = () => scene.setFocus(side, accent);
    const offFocus = () => scene.setFocus(0);
    if (finePointer) {
      card.addEventListener('pointerenter', on);
      card.addEventListener('pointerleave', offFocus);
    }
    card.addEventListener('focusin', on);
    card.addEventListener('focusout', offFocus);
  };
  bindCard('.card--book', -0.35, [0.16, 0.9, 0.88]);
  bindCard('.card--message', 0.35, [0.24, 0.58, 1.0]);

  scene.setPaused(motionPaused());
  onMotionChange((paused) => scene.setPaused(paused));
  el.classList.add('is-on');
}

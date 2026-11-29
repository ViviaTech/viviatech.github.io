/**
 * Dedicated Aperture ring backdrop for /contact/: reuses the homepage's WebGL2 scene (scene.ts)
 * with only the machined ring + outer arcs (no V) framing the Book a meeting and Send a message
 * cards. Falls back to the pre-rendered band still under Save-Data, reduced motion, paused motion,
 * or software renderers.
 */
import { motionPaused, onMotionChange } from '../motion';

const canvas = document.querySelector<HTMLCanvasElement>('[data-contact-ring]');
const root = document.documentElement;
const off = location.search.includes('aperture=off');
const forced = /aperture=[^&]*force/.test(location.search);

type Nav = Navigator & { connection?: { saveData?: boolean } };
const saveData = Boolean((navigator as Nav).connection?.saveData);
const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const staticVerdict = (() => {
  try {
    return localStorage.getItem('vivia-logo') === 'static';
  } catch {
    return false;
  }
})();

const useStill = () => {
  root.classList.remove('contact-ring-gl');
  root.classList.add('contact-ring-still');
};

if (canvas && !off) {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    import('./scene')
      .then(({ createScene }) => mount(createScene, canvas))
      .catch(useStill);
  };

  if ((saveData || (phone && staticVerdict)) && !forced) {
    useStill();
  } else if (motionPaused() && !forced) {
    useStill();
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      start();
    });
  } else {
    start();
  }
}

function mount(createScene: typeof import('./scene').createScene, el: HTMLCanvasElement) {
  const scene = createScene(el, ['contact-page'], { ambient: true });
  if (!scene) return useStill();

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

  const measure = () => {
    const W = el.clientWidth || window.innerWidth;
    const H = el.clientHeight || window.innerHeight;
    const y = window.scrollY;
    const g = grid?.getBoundingClientRect();
    scene.setLayout({
      W,
      H,
      marks: [0],
      rects: {
        'contact-page': g ? [g.left, g.top + y, g.right, g.bottom + y] : undefined,
      },
      top: header ? header.getBoundingClientRect().bottom : 68,
    });
    updateBlocks();
    scene.setProgress(0);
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
      scene.setProgress(0);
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

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1),
      { passive: true },
    );
    root.addEventListener('pointerleave', () => scene.setPointer(null, null));

    const bindCard = (selector: string, side: number, accent: [number, number, number]) => {
      const card = document.querySelector<HTMLElement>(selector);
      if (!card) return;
      const on = () => scene.setFocus(side, accent);
      const offFocus = () => scene.setFocus(0);
      card.addEventListener('pointerenter', on);
      card.addEventListener('pointerleave', offFocus);
      card.addEventListener('focusin', on);
      card.addEventListener('focusout', offFocus);
    };
    bindCard('.card--book', -0.35, [0.16, 0.9, 0.88]);
    bindCard('.card--message', 0.35, [0.24, 0.58, 1.0]);
  }

  scene.setPaused(motionPaused());
  onMotionChange((paused) => scene.setPaused(paused));
  el.classList.add('is-on');
}

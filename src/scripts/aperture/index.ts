/**
 * Loads the Aperture (scene.ts) when it can run well, and feeds it the reader's position, the pointer
 * and the text column. Nothing 3D happens during the hero's intro: the scene is fetched after the intro
 * (or the first scroll), on idle. Phones, Save-Data, reduced motion, a paused motion switch and software
 * renderers keep the page as it is (a still comes later).
 */
import { motionPaused, onMotionChange } from '../motion';

const canvas = document.querySelector<HTMLCanvasElement>('[data-aperture]');
const ANCHORS = ['top', 'about', 'projects', 'why', 'services', 'journal', 'contact', 'end'];
const TEXT = '.hero__copy, .section-head > *, .why__head, .why__list li, .service > *, .services__note, .cta__copy';

type Connection = { saveData?: boolean };
const lite =
  window.matchMedia('(max-width: 760px), (pointer: coarse)').matches ||
  Boolean((navigator as Navigator & { connection?: Connection }).connection?.saveData);

if (canvas && !lite && !location.search.includes('aperture=off')) {
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    removeEventListener('scroll', go);
    removeEventListener('pointerdown', go);
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1));
    idle(() => import('./scene').then(({ createScene }) => run(createScene, canvas)), { timeout: 1500 });
  };
  // After the hero's 3.5 s intro, or as soon as the reader moves on.
  const wait = /aperture=[^&]*now/.test(location.search) ? 0 : 3600;
  const start = () => {
    if (motionPaused() && !location.search.includes('aperture=')) return;
    window.setTimeout(go, Math.max(0, wait - performance.now()));
    addEventListener('scroll', go, { passive: true, once: true });
    addEventListener('pointerdown', go, { passive: true, once: true });
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}

function run(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement) {
  const anchors = ANCHORS.filter((id) => (id === 'end' ? document.querySelector('footer') : document.getElementById(id)));
  const scene = createScene(canvas, anchors);
  if (!scene) return;
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;

  let marks: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    marks = anchors.map((id, i) => {
      if (i === 0) return 0;
      const el = id === 'end' ? document.querySelector('footer')! : document.getElementById(id)!;
      return el.getBoundingClientRect().top + window.scrollY - vh * (id === 'end' ? 1 : 0.45);
    });
    // Copy that sits on the open background (not inside opaque cards): the ring stays dim behind it.
    const y = window.scrollY;
    const blocks = [...document.querySelectorAll<HTMLElement>(TEXT)].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - 12, r.top + y - 8, r.right + 12, r.bottom + y + 8] as [number, number, number, number];
    });
    scene.setBlocks(blocks);
  };
  const progress = () => {
    const y = window.scrollY;
    let i = 0;
    while (i < marks.length - 1 && y >= marks[i + 1]) i++;
    const span = (marks[i + 1] ?? marks[i] + 1) - marks[i];
    scene.setProgress(Math.min(marks.length - 1, i + Math.max(0, Math.min(1, (y - marks[i]) / span))));
  };
  measure();
  progress();
  addEventListener('scroll', progress, { passive: true });
  new ResizeObserver(() => {
    scene.resize();
    measure();
    progress();
  }).observe(document.body);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener(
      'pointermove',
      (e) => scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1),
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => scene.setPointer(null, null));
  }

  scene.setPaused(motionPaused());
  onMotionChange((paused) => scene.setPaused(paused));
  canvas.classList.add('is-on');
}

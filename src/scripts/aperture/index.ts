/**
 * Loads the Aperture (scene.ts) when it can run well, and feeds it the reader's position, the pointer
 * and the text column. Nothing 3D happens during the hero's intro: the scene is fetched after the intro
 * (or the first scroll), on idle. Phones, Save-Data, reduced motion, a paused motion switch and software
 * renderers keep the page as it is (a still comes later).
 */
import { motionPaused, onMotionChange } from '../motion';

const canvas = document.querySelector<HTMLCanvasElement>('[data-aperture]');
const ANCHORS = ['top', 'about', 'projects', 'why', 'services', 'journal', 'contact', 'end'];
// Coarse blocks (at most 16 on screen at once): headings, the team's names and bios, lists, rows.
const TEXT = '.hero__copy, .section-head, .member__body, .why__head, .why__list, .sgroup__head, .service, .presence, .services__note, .cta__copy';

type Connection = { saveData?: boolean };
const lite =
  window.matchMedia('(max-width: 760px), (pointer: coarse)').matches ||
  Boolean((navigator as Navigator & { connection?: Connection }).connection?.saveData);

const forced = /aperture=[^&]*force/.test(location.search);
const off = location.search.includes('aperture=off');

/** The stand-in: two still layers of the same ring (Aperture.astro). */
const useStill = () => document.documentElement.classList.add('aperture-still');

if (canvas && !off) {
  if (lite && !forced) useStill();
  else {
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      removeEventListener('scroll', go);
      removeEventListener('pointerdown', go);
      const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1));
      idle(() => import('./scene').then(({ createScene }) => run(createScene, canvas)).catch(useStill), { timeout: 1500 });
    };
    // After the hero's 3.5 s intro, or as soon as the reader moves on.
    const wait = /aperture=[^&]*now/.test(location.search) ? 0 : 3600;
    const start = () => {
      window.setTimeout(go, Math.max(0, wait - performance.now()));
      addEventListener('scroll', go, { passive: true, once: true });
      addEventListener('pointerdown', go, { passive: true, once: true });
    };
    const begin = () => {
      // Motion off (reduced motion, or the visitor's switch): the still, until motion is turned on.
      if (motionPaused() && !forced) {
        useStill();
        const stop = onMotionChange((paused) => {
          if (paused) return;
          stop();
          start();
        });
      } else start();
    };
    if (document.readyState === 'complete') begin();
    else addEventListener('load', begin, { once: true });
  }
}

function run(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement) {
  const anchors = ANCHORS.filter((id) => (id === 'end' ? document.querySelector('footer') : document.getElementById(id)));
  const scene = createScene(canvas, anchors);
  if (!scene) return useStill();
  document.documentElement.classList.remove('aperture-still');
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;

  let marks: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    marks = anchors.map((id, i) => {
      if (i === 0) return 0;
      const el = id === 'end' ? document.querySelector('footer')! : document.getElementById(id)!;
      const box = el.getBoundingClientRect();
      // A section's pose is reached while it's being read, not as its heading arrives.
      return id === 'end' ? box.top + window.scrollY - vh : box.top + window.scrollY + Math.min(box.height * 0.35, vh * 0.4) - vh * 0.5;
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

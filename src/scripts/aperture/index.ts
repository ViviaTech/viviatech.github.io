/**
 * Loads the logo flight (scene.ts, LOGO_FLIGHT.md) when it can run well, and feeds it the reader's
 * position, the rects it frames, the pointer, the hovered project and the text column. Nothing 3D happens during the hero's intro: the scene is fetched after the intro
 * (or the first scroll), on idle. Phones, Save-Data, reduced motion, a paused motion switch and software
 * renderers keep the page as it is (a still comes later).
 */
import { motionPaused, onMotionChange } from '../motion';

const canvas = document.querySelector<HTMLCanvasElement>('[data-aperture]');
const ANCHORS = ['top', 'deep', 'about', 'projects', 'why', 'services', 'journal', 'contact', 'end'];
/** What each pose frames (scene.ts poseFor), measured at that section's anchor. */
const FRAMES: Record<string, string> = {
  top: '.hero .mark',
  deep: '#about .section-head',
  about: '.member__photo',
  projects: '#projects .projects',
  why: '.why__head',
  services: '.sgroups',
  contact: '.cta__copy',
  end: '.cta__copy',
};
// Coarse blocks (at most 16 on screen at once): headings, intro copy, team bios, lists, rows.
const TEXT = '.hero__copy, .section-head:not(.section-head--split), .section-head--split > div, .section-head--split > p, .member__body, .why__head, .why__list, .services__note, .cta__copy';

type Connection = { saveData?: boolean };
const lite =
  window.matchMedia('(max-width: 760px), (pointer: coarse)').matches ||
  Boolean((navigator as Navigator & { connection?: Connection }).connection?.saveData);

const forced = /aperture=[^&]*force/.test(location.search);
const off = location.search.includes('aperture=off');

/** The stand-in: two still layers of the same ring (Aperture.astro). */
const root = document.documentElement;
const useStill = () => {
  root.classList.remove('logo-gl');
  root.classList.add('aperture-still');
};

if (canvas && !off) {
  if (lite && !forced) useStill();
  else {
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1));
      idle(() => import('./scene').then(({ createScene }) => run(createScene, canvas)).catch(useStill), { timeout: 1500 });
    };
    // The logo replaces the hero's SVG mark from the start (html.logo-gl hides it) and fades in where
    // the mark sits, as soon as the scene is ready.
    const start = () => {
      root.classList.add('logo-gl');
      go();
    };
    // Motion off (reduced motion, or the visitor's switch): the still and the SVG mark, until motion is turned on.
    if (motionPaused() && !forced) {
      useStill();
      const stop = onMotionChange((paused) => {
        if (paused) return;
        stop();
        start();
      });
    } else start();
  }
}

function run(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement) {
  const anchors = ANCHORS.filter((id) => id === 'deep' || (id === 'end' ? document.querySelector('footer') : document.getElementById(id)));
  const scene = createScene(canvas, anchors);
  if (!scene) return useStill();
  root.classList.remove('aperture-still');
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;
  const hero = document.querySelector<HTMLElement>('.hero');

  let marks: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    const y = window.scrollY;
    marks = anchors.map((id) => {
      if (id === 'top' || id === 'deep') return 0;
      const el = id === 'end' ? document.querySelector('footer')! : document.getElementById(id)!;
      const box = el.getBoundingClientRect();
      // A section's pose is reached while it's being read, not as its heading arrives.
      return id === 'end' ? Math.max(0, box.bottom + y - vh) : box.top + y + Math.min(box.height * 0.35, vh * 0.4) - vh * 0.5;
    });
    const ic = anchors.indexOf('contact'), ie = anchors.indexOf('end');
    if (ic >= 0 && ie > ic) marks[ie] = Math.max(marks[ic] + 1, marks[ie]);
    // Half-way between the hero and the team: the logo far back, before it frames the team.
    const d = anchors.indexOf('deep');
    if (d > 0) marks[d] = marks[d + 1] / 2;
    // Each frame's rect (the union of its elements), as it sits on screen at its anchor.
    const rects: Record<string, [number, number, number, number]> = {};
    anchors.forEach((id, i) => {
      const els = FRAMES[id] ? [...document.querySelectorAll<HTMLElement>(FRAMES[id])] : [];
      if (!els.length) return;
      const r = els.map((el) => el.getBoundingClientRect());
      const top = Math.min(...r.map((b) => b.top)) + y - marks[i];
      rects[id] = [Math.min(...r.map((b) => b.left)), top, Math.max(...r.map((b) => b.right)), Math.max(...r.map((b) => b.bottom)) + y - marks[i]];
    });
    // The letter's centre (document px) and cap height.
    const ia = anchors.indexOf('about');
    let at: [number, number, number] | undefined;
    if (letter && ia >= 0) {
      const b = letter.getBoundingClientRect();
      const size = parseFloat(getComputedStyle(letter).fontSize);
      at = [(b.left + b.right) / 2, b.top + b.height * 0.5 + y, size * 0.7];
    }
    const header = document.querySelector('body > header, .site-header, header');
    scene.setLayout({ W: window.innerWidth, H: vh, marks, rects, letter: at, top: header ? header.getBoundingClientRect().bottom : 64 });
    // Copy that sits on the open background (not inside opaque cards): the logo stays dim behind it.
    const blocks = [...document.querySelectorAll<HTMLElement>(TEXT)].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - 12, r.top + y - 8, r.right + 12, r.bottom + y + 8] as [number, number, number, number];
    });
    scene.setBlocks(blocks);
  };

  // The V lands on the first V of "ViVia" in the team's heading: the letter gives way as it arrives.
  const letter = document.querySelector<HTMLElement>('#team-title .logo-v');
  scene.onV((v) => {
    if (letter) letter.style.opacity = String(1 - Math.max(0, Math.min(1, (v - 0.7) / 0.3)));
  });

  const progress = () => {
    const y = window.scrollY;
    // The circuit fades as the logo leaves it (its traces point at where the logo was).
    if (hero) root.style.setProperty('--hero-fade', String(Math.max(0, 1 - y / (hero.offsetHeight * 0.6)).toFixed(3)));
    let i = 0;
    while (i < marks.length - 1 && y >= marks[i + 1]) i++;
    const span = (marks[i + 1] ?? marks[i] + 1) - marks[i];
    scene.setProgress(Math.min(marks.length - 1, i + Math.max(0, Math.min(1, (y - marks[i]) / (span || 1)))));
  };
  const sync = () => {
    scene.resize();
    measure();
    progress();
  };
  measure();
  progress();
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', sync, { passive: true });
  addEventListener('pageshow', (e) => {
    if (e.persisted) sync();
  });
  // Web fonts move the headings (and the letter the V lands on): measure again once they're in.
  document.fonts?.ready.then(() => {
    measure();
    progress();
  });
  const ro = new ResizeObserver(sync);
  ro.observe(document.body);
  ro.observe(canvas);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener(
      'pointermove',
      (e) => scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1),
      { passive: true },
    );
    root.addEventListener('pointerleave', () => scene.setPointer(null, null));
  }

  // A hovered (or focused) project: the logo leans and turns toward it and takes its accent.
  const grid = document.querySelector<HTMLElement>('#projects .projects');
  for (const card of grid ? grid.querySelectorAll<HTMLElement>('.pcard') : []) {
    const on = () => {
      const g = grid!.getBoundingClientRect(), c = card.getBoundingClientRect();
      const hex = getComputedStyle(card).getPropertyValue('--pcard-accent').trim();
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
      const rgb = m ? ([1, 2, 3].map((k) => parseInt(m[k], 16) / 255) as [number, number, number]) : undefined;
      scene.setFocus(c.left + c.width / 2 < g.left + g.width / 2 ? -1 : 1, rgb);
    };
    const off = () => scene.setFocus(0);
    card.addEventListener('pointerenter', on);
    card.addEventListener('pointerleave', off);
    card.addEventListener('focusin', on);
    card.addEventListener('focusout', off);
  }

  scene.setPaused(motionPaused());
  onMotionChange((paused) => scene.setPaused(paused));
  canvas.classList.add('is-on');
}

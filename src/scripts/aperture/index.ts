/**
 * Loads the logo flight (scene.ts, LOGO_FLIGHT.md) when it can run well, and feeds it the reader's
 * position, the rects it frames, the pointer, the hovered project and the text column. The scene is
 * fetched on idle. Save-Data, reduced motion, a paused motion switch and software renderers get the
 * still layers (Aperture.astro).
 *
 * Phones (and touch screens) get float mode instead: the live logo lifts off the hero as on desktop
 * and then floats in the background. Whether a phone can run it is measured, not guessed: on its first
 * visit (no verdict saved), a loading screen covers the page (the V drawing itself, LogoLoader in
 * Aperture.astro) while the scene runs behind it at full rate for 3 seconds. An average of at least
 * PHONE_FPS keeps the live logo; below that, the stills. The verdict is saved in the browser
 * (localStorage `vivia-logo`), so later visits skip the test. `?aperture=test` runs it again.
 */
import { motionPaused, onMotionChange } from '../motion';

const canvas = document.querySelector<HTMLCanvasElement>('[data-aperture]');
const ANCHORS = ['top', 'deep', 'about', 'work', 'projects', 'services', 'why', 'contact', 'journal', 'end'];
/** What each pose frames (scene.ts poseFor), measured at that section's anchor. */
const FRAMES: Record<string, string> = {
  top: '.hero .mark',
  deep: '#about .section-head',
  about: '.member__photo',
  work: '#work .section-head',
  projects: '#projects',
  services: '#online-presence',
  why: '.why__head',
  contact: '.cta__copy',
  journal: '#journal .posts',
  end: '#journal .posts',
};
// Coarse blocks (at most 16 on screen at once): headings, intro copy, team bios, lists, rows.
const TEXT = '.hero__copy, .section-head:not(.section-head--split), .section-head--split > div, .section-head--split > p, .member__body, .work-tech, .presence-card__head, .why__head, .why__list, .cta__copy';

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
const nav = navigator as Nav;
const saveData = Boolean(nav.connection?.saveData);
// Keep in step with the prepaint script (layouts/Base.astro), which shows the loading screen.
const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches || /aperture=[^&]*(float|test)/.test(location.search);

const forced = /aperture=[^&]*force/.test(location.search);
const off = location.search.includes('aperture=off');

/** The phone test: how long the scene runs behind the loading screen, and the average frame rate it needs. */
const TEST_MS = 3000;
const PHONE_FPS = 40;
/** The phone test's verdict, saved in the browser: 'live' or 'static'. */
const VERDICT = 'vivia-logo';
const verdict = (() => {
  try {
    return localStorage.getItem(VERDICT);
  } catch {
    return null;
  }
})();
const save = (v: 'live' | 'static') => {
  try {
    localStorage.setItem(VERDICT, v);
  } catch {
    // Private window or blocked storage: the test runs again next visit.
  }
};

/** ?aperture=debug: a readout of what the loader decided and why, on screen (for real phones, no cable needed). */
const debug = /aperture=[^&]*debug/.test(location.search);
let readout: HTMLElement | null = null;
const log = (msg: string) => {
  if (!debug) return;
  if (!readout) {
    readout = document.createElement('pre');
    Object.assign(readout.style, {
      position: 'fixed', left: '8px', right: '8px', bottom: '8px', zIndex: '9999', maxHeight: '45vh', overflow: 'auto',
      margin: '0', padding: '8px', font: '11px/1.35 monospace', whiteSpace: 'pre-wrap', color: '#cfe', background: 'rgba(0,0,0,.85)',
      border: '1px solid #3aa', borderRadius: '6px', pointerEvents: 'auto',
    });
    document.body.append(readout);
  }
  readout.textContent += `${(performance.now() / 1000).toFixed(1)}s ${msg}\n`;
};
if (debug) {
  addEventListener('error', (e) => log(`error: ${e.message} @ ${e.filename}:${e.lineno}`));
  addEventListener('unhandledrejection', (e) => log(`rejection: ${String(e.reason?.stack || e.reason)}`));
  log(`ua: ${navigator.userAgent}`);
  log(`verdict=${verdict} testing=${document.documentElement.classList.contains('logo-test')} phone=${phone} saveData=${saveData} motionPaused=${motionPaused()} reducedMotion=${matchMedia('(prefers-reduced-motion: reduce)').matches} mem=${nav.deviceMemory} cores=${navigator.hardwareConcurrency} dpr=${devicePixelRatio} ${innerWidth}x${innerHeight} canvas=${Boolean(canvas)} off=${off}`);
}

/** The stand-in: two still layers of the same ring (Aperture.astro). */
const root = document.documentElement;
const useStill = () => {
  root.classList.remove('logo-gl');
  root.classList.add('aperture-still');
};

/** The loading screen (set up before first paint): fade it out, then let it go. */
const endTest = () => {
  if (!root.classList.contains('logo-test')) return;
  root.classList.add('logo-test-out');
  window.setTimeout(() => root.classList.remove('logo-test', 'logo-test-out'), 900);
};

if (!canvas || off) endTest();
else if (root.classList.contains('logo-test')) {
  // Phone test (first visit): load the scene now, behind the loading screen, and measure it.
  useStill();
  // If the scene can't even load in time (a slow network isn't the phone's fault): stills, no verdict.
  let late = false;
  const giveUp = window.setTimeout(() => {
    late = true;
    log('test: scene not ready in time');
    endTest();
  }, 6000);
  log('test: loading the scene');
  import('./scene')
    .then(({ createScene, report }) => {
      window.clearTimeout(giveUp);
      if (late || !root.classList.contains('logo-test')) return;
      const scene = float(createScene, canvas, report, true);
      if (!scene) {
        save('static');
        return endTest();
      }
      scene.setFullRate(true);
      let frames = 0;
      let t0 = 0;
      const count = (now: number) => {
        if (!t0) t0 = now;
        else frames++;
        if (now - t0 < TEST_MS) return void requestAnimationFrame(count);
        const fps = (frames * 1000) / (now - t0);
        const live = fps >= PHONE_FPS;
        log(`test: ${fps.toFixed(1)} fps average over ${((now - t0) / 1000).toFixed(1)} s: ${live ? 'live' : 'static'}`);
        save(live ? 'live' : 'static');
        scene.setFullRate(false);
        if (!live) scene.stop();
        endTest();
      };
      requestAnimationFrame(count);
    })
    .catch((e) => {
      log(`test: failed: ${String(e?.stack || e)}`);
      window.clearTimeout(giveUp);
      endTest();
    });
} else if ((saveData || (phone && verdict === 'static')) && !forced) useStill();
else if (phone) {
  useStill();
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    removeEventListener('scroll', go);
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1));
    log('loading the scene');
    idle(
      () =>
        import('./scene')
          .then(({ createScene, report }) => {
            log('scene module loaded');
            float(createScene, canvas, report);
          })
          .catch((e) => log(`failed: ${String(e?.stack || e)}`)),
      { timeout: 1500 },
    );
  };
  // After the hero's intro (the ring has drawn itself by ~3.5 s), or as soon as the reader scrolls.
  const begin = () => {
    addEventListener('scroll', go, { passive: true, once: true });
    window.setTimeout(go, Math.max(0, 3800 - performance.now()));
  };
  if (motionPaused() && !forced) {
    log('motion paused: waiting for the Motion switch');
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      begin();
    });
  } else begin();
} else {
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    import('./scene').then(({ createScene }) => run(createScene, canvas)).catch(useStill);
  };
  // The logo replaces the hero's SVG mark from the start (html.logo-gl hides it) and fades in where
  // the mark sits, as soon as the scene is ready.
  const start = () => {
    root.classList.add('logo-gl');
    go();
  };
  // Motion off (reduced motion): the still and the SVG mark, until motion is turned on.
  if (motionPaused() && !forced) {
    useStill();
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      start();
    });
  } else start();
}

function run(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement) {
  const anchorEl = (id: string) =>
    id === 'end' ? document.querySelector('footer') : id === 'services' ? document.getElementById('online-presence') : document.getElementById(id);
  const anchors = ANCHORS.filter((id) => id === 'deep' || Boolean(anchorEl(id)));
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
      const el = anchorEl(id)!;
      const box = el.getBoundingClientRect();
      if (id === 'work') return box.top + y - vh * 0.48;
      if (id === 'projects') return box.top + y - vh * 0.14;
      // A section's pose is reached while it's being read, not as its heading arrives.
      return id === 'end' ? Math.max(0, box.bottom + y - vh) : box.top + y + Math.min(box.height * 0.35, vh * 0.4) - vh * 0.5;
    });
    // Keep anchor scroll marks monotonic across sections.
    const d = anchors.indexOf('deep');
    for (let k = 1; k < marks.length; k++) {
      if (k === d) continue;
      marks[k] = Math.max(marks[k - 1] + 1, marks[k]);
    }
    // Half-way between the hero and the team: the logo far back, before it frames the team.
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
  for (const card of grid ? grid.querySelectorAll<HTMLElement>('.pcard:not(.pcard--teaser)') : []) {
    const on = () => {
      const g = grid!.getBoundingClientRect(), c = card.getBoundingClientRect();
      const hex = getComputedStyle(card).getPropertyValue('--pcard-accent').trim();
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
      const rgb = m ? ([1, 2, 3].map((k) => parseInt(m[k], 16) / 255) as [number, number, number]) : undefined;
      const dx = (c.left + c.width / 2 - (g.left + g.width / 2)) / Math.max(1, g.width * 0.33);
      const side = Math.abs(dx) < 0.15 ? 0.18 : Math.max(-1, Math.min(1, dx));
      scene.setFocus(side, rgb);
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

/** Phones: float mode (see the top of this file). The stills stay on until the live logo has faded in over them. */
/**
 * Phones: float mode (see the top of this file). Normally the stills stay on until the live logo has
 * faded in over them; during the phone test (`test`) it takes over at once, behind the loading screen.
 * Returns the scene and a way to stop it and go back to the stills, or null.
 */
function float(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement, report: typeof import('./scene').report, test = false) {
  const scene = createScene(canvas, ['top', 'float1', 'float2', 'float3'], { float: true });
  log(`renderer: ${report.renderer}`);
  if (!scene) {
    log(`no scene: ${report.why}`);
    return null;
  }
  if (debug) {
    log(`bench: ${scene.bench(2).toFixed(1)} / ${scene.bench(6).toFixed(1)} ms per frame`);
    window.setTimeout(() => {
      let n = 0;
      const t0 = performance.now();
      const count = () => (performance.now() - t0 < 2000 ? (n++, requestAnimationFrame(count)) : log(`rAF: ${(n / 2).toFixed(0)} fps`));
      requestAnimationFrame(count);
      const r = canvas.getBoundingClientRect();
      log(`canvas ${canvas.width}x${canvas.height} on screen ${r.width.toFixed(0)}x${r.height.toFixed(0)} at ${r.top.toFixed(0)}, opacity ${getComputedStyle(canvas).opacity}, html.${root.className.replace(/ /g, '.')}`);
      log(`state: ${JSON.stringify(scene.state()).slice(0, 300)}`);
    }, 2500);
  }
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;
  const hero = document.querySelector<HTMLElement>('.hero');
  const mark = document.querySelector<HTMLElement>('.hero .mark');
  let marks = [0, 1, 2, 3];
  let dead = false;

  const measure = () => {
    // The canvas is as tall as the screen with the browser's bars hidden (100lvh), so they never resize it.
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    // The logo has finished lifting off by the time most of the hero has scrolled away, then drifts subtly down the page.
    const heroEnd = Math.max(1, Math.min(hero ? hero.offsetHeight * 0.78 : H * 0.75, H * 0.85));
    const mid = Math.max(heroEnd + 1, heroEnd + (maxScroll - heroEnd) * 0.5);
    const tail = Math.max(mid + 1, maxScroll);
    marks = [0, heroEnd, mid, tail];
    const m = mark?.getBoundingClientRect();
    const header = document.querySelector('body > header, .site-header, header');
    scene.setLayout({
      W,
      H,
      marks,
      rects: { top: m ? [m.left, m.top + y, m.right, m.bottom + y] : undefined },
      top: header ? header.getBoundingClientRect().bottom : 64,
    });
    scene.setBlocks(
      [...document.querySelectorAll<HTMLElement>(TEXT)].map((el) => {
        const r = el.getBoundingClientRect();
        return [r.left - 12, r.top + y - 8, r.right + 12, r.bottom + y + 8] as [number, number, number, number];
      }),
    );
  };
  const progress = () => {
    if (dead) return;
    const y = window.scrollY;
    if (hero) root.style.setProperty('--hero-fade', String(Math.max(0, 1 - y / (hero.offsetHeight * 0.6)).toFixed(3)));
    let i = 0;
    while (i < marks.length - 1 && y >= marks[i + 1]) i++;
    const span = (marks[i + 1] ?? marks[i] + 1) - marks[i];
    scene.setProgress(Math.min(marks.length - 1, i + Math.max(0, Math.min(1, (y - marks[i]) / (span || 1)))));
  };
  const sync = () => {
    if (dead) return;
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
  document.fonts?.ready.then(sync);
  const ro = new ResizeObserver(sync);
  ro.observe(document.body);
  ro.observe(canvas);

  scene.setPaused(motionPaused());
  onMotionChange((paused) => !dead && scene.setPaused(paused));

  // Fade in over the stills and the hero's SVG mark (the same logo, in the same place), then let them go.
  canvas.classList.add('is-on');
  const handoff = window.setTimeout(
    () => {
      root.classList.add('logo-gl');
      root.classList.remove('aperture-still');
    },
    test ? 0 : 1000,
  );

  return {
    setFullRate: (on: boolean) => scene.setFullRate(on),
    /** Back to the stills for good. */
    stop() {
      dead = true;
      window.clearTimeout(handoff);
      removeEventListener('scroll', progress);
      removeEventListener('resize', sync);
      ro.disconnect();
      useStill();
      canvas.classList.remove('is-on');
      scene.destroy();
    },
  };
}

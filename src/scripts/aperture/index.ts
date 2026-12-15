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
 * (localStorage `vivia-logo`), so later visits skip the test. `?aperture=test` runs it again. A phone
 * that passed shows only the live logo, like desktop: never the hero's 2D mark beside it.
 */
import { motionPaused, onMotionChange } from '../motion';

const debugOn = /aperture=[^&]*debug/.test(location.search);
const dbg = debugOn ? import('./debug') : null;
const log = (msg: string) => {
  dbg?.then((d) => d.dlog(msg));
};

const canvas = document.querySelector<HTMLCanvasElement>('[data-aperture]');

/** The page's choreography (Aperture.astro writes it on the canvas: FLIGHTS there). */
type Flight = { anchors: string[]; sections: Record<string, string>; frames: Record<string, string> };
const flight: Flight = canvas?.dataset.flight ? JSON.parse(canvas.dataset.flight) : { anchors: [], sections: {}, frames: {} };
const ANCHORS = flight.anchors;
/** Section element whose vertical range triggers each stage. */
const SECTIONS: Record<string, string> = flight.sections;
/** What each pose frames (scene.ts poseFor), measured at that section's anchor. */
const FRAMES: Record<string, string> = flight.frames;

/** Resolve the active discrete stage from scrollY, with hysteresis so boundaries never flicker. */
function pickStage(active: number, y: number, cuts: number[], hys: number) {
  if (y <= 4) return 0;
  if (active < 0) {
    let i = 0;
    while (i < cuts.length && y >= cuts[i]) i++;
    return i;
  }
  while (active < cuts.length && y >= cuts[active] + hys) active++;
  while (active > 0 && y < cuts[active - 1] - hys) active--;
  return active;
}

/** Keep trigger boundaries monotonic, separated by the hysteresis band, and reachable before maxScroll. */
function clampCuts(cuts: number[], hys: number, maxScroll: number) {
  const minCut = hys + 16;
  const gap = hys * 2 + 2;
  for (let k = 0; k < cuts.length; k++) {
    cuts[k] = Math.max(k === 0 ? minCut : cuts[k - 1] + gap, cuts[k]);
  }
  if (cuts.length && maxScroll > 0 && cuts[cuts.length - 1] + hys > maxScroll) {
    cuts[cuts.length - 1] = Math.min(cuts[cuts.length - 1], Math.max(minCut, maxScroll - hys - 4));
    for (let k = cuts.length - 2; k >= 0; k--) {
      cuts[k] = Math.min(cuts[k], Math.max(minCut, cuts[k + 1] - gap));
    }
  }
}
// Coarse blocks (at most 16 on screen at once): headings, intro copy, team bios, lists, rows.
const TEXT = '.hero__copy, .section-head:not(.section-head--split), .section-head--split > div, .section-head--split > p, .member__body, .why__head, .why__list, .principles, .clients, .cta__copy, .site__meta, .reel__title';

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

dbg?.then((d) =>
  d.initDebug({
    verdict,
    testing: document.documentElement.classList.contains('logo-test'),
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

/** The stand-in: two still layers of the same ring (Aperture.astro). */
const root = document.documentElement;
const useStill = (reason?: string) => {
  if (reason) log(`fallback -> still (${reason})`);
  root.classList.remove('logo-gl');
  root.classList.add('aperture-still');
  document.querySelectorAll<HTMLImageElement>('.aperture-still img').forEach((img) => (img.loading = 'eager'));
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
      const scene = float(createScene, canvas, report, true, 'phone-test');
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
} else if ((saveData || (phone && verdict === 'static')) && !forced) useStill(saveData ? 'saveData' : 'phone verdict=static');
else if (phone && (verdict === 'live' || forced)) {
  // A phone that passed the test: only the live logo, as on desktop. The hero's 2D mark stays hidden
  // from the first paint (html.logo-live, prepaint script in Base.astro) and the live logo fades in in
  // its place; no stills, no 2D intro.
  const start = () => {
    root.classList.add('logo-gl');
    log('phone (live): loading the scene');
    import('./scene')
      .then(({ createScene, report }) => {
        if (!float(createScene, canvas, report, true, 'phone-live')) useStill(report.why || 'createScene null');
      })
      .catch((e) => {
        log(`failed: ${String(e?.stack || e)}`);
        useStill('import failed');
      });
  };
  if (motionPaused() && !forced) {
    useStill('motion paused');
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      start();
    });
  } else start();
} else if (phone) {
  // No verdict yet (storage blocked, or the test was skipped): the 2D mark's intro, then the live logo.
  useStill('phone intro');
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
    log('desktop: loading scene');
    import('./scene')
      .then(({ createScene, report }) => run(createScene, canvas, report))
      .catch((e) => {
        log(`desktop load failed: ${String(e?.stack || e)}`);
        useStill('import failed');
      });
  };
  // The logo replaces the hero's SVG mark from the start (html.logo-gl hides it) and fades in where
  // the mark sits, as soon as the scene is ready.
  const start = () => {
    root.classList.add('logo-gl');
    go();
  };
  // Motion off (paused by the visitor): the still and the SVG mark, until motion is turned on.
  if (motionPaused() && !forced) {
    useStill('motion paused');
    const stop = onMotionChange((paused) => {
      if (paused) return;
      stop();
      start();
    });
  } else start();
}

function run(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement, report: typeof import('./scene').report) {
  const sectionEl = (id: string) => document.getElementById(SECTIONS[id] ?? id);
  // Where a stage is measured: the element with the stage's name (home's #services), else its section.
  const anchorEl = (id: string) => document.getElementById(id) ?? sectionEl(id);
  const anchors = ANCHORS.filter((id) => Boolean(anchorEl(id)) && Boolean(sectionEl(id)));
  const scene = createScene(canvas, anchors, { discrete: true });
  dbg?.then((d) => d.logScene(canvas, scene, report, 'desktop'));
  if (!scene) return useStill(report.why || 'createScene null');
  root.classList.remove('aperture-still');
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;
  const hero = document.querySelector<HTMLElement>('.hero');
  const letter = document.querySelector<HTMLElement>('#team-title .logo-v');

  let marks: number[] = [];
  let cuts: number[] = [];
  let hys = 40;
  let active = -1;

  const measure = () => {
    const vh = window.innerHeight;
    const y = window.scrollY;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    marks = anchors.map((id) => {
      if (id === 'top') return 0;
      const box = anchorEl(id)!.getBoundingClientRect();
      // Canonical reading scrollY for measuring each section's frame rect.
      return Math.max(0, box.top + y + Math.min(box.height * 0.35, vh * 0.4) - vh * 0.5);
    });
    for (let k = 1; k < marks.length; k++) marks[k] = Math.max(marks[k - 1] + 1, marks[k]);

    // Trigger lines between consecutive sections: point A -> point B directly, no mid-scroll scrub poses.
    hys = Math.min(44, Math.round(vh * 0.05));
    cuts = [];
    for (let k = 0; k < anchors.length - 1; k++) {
      const nextTop = sectionEl(anchors[k + 1])!.getBoundingClientRect().top + y;
      if (k === 0) {
        const heroH = hero ? hero.offsetHeight : vh * 0.9;
        cuts.push(Math.max(Math.min(heroH * 0.22, 190), nextTop - vh * 0.68));
      } else {
        cuts.push(nextTop - vh * 0.52);
      }
    }
    clampCuts(cuts, hys, maxScroll);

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
  scene.onV((v) => {
    if (letter) letter.style.opacity = String(1 - Math.max(0, Math.min(1, (v - 0.7) / 0.3)));
  });

  const progress = () => {
    const y = window.scrollY;
    active = pickStage(active, y, cuts, hys);
    // The circuit fades cleanly out once the logo lifts off the hero, and returns when it docks back.
    if (hero) root.style.setProperty('--hero-fade', active === 0 ? '1' : '0');
    scene.setProgress(active);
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

  // What the logo reacts to (projects, services, the team): loaded with the scene, not the page.
  import('./focus').then(({ wireFocus }) => wireFocus(scene));

  scene.setPaused(motionPaused());
  onMotionChange((paused) => scene.setPaused(paused));
  canvas.classList.add('is-on');
}

/**
 * Phones: float mode (see the top of this file). On a phone whose verdict isn't known yet, the stills
 * stay on until the live logo has faded in over them. A phone that passed the test (`instant`), and the
 * test itself (behind the loading screen), skip that: the live logo takes over at once.
 * Returns the scene and a way to stop it and go back to the stills, or null.
 */
function float(createScene: typeof import('./scene').createScene, canvas: HTMLCanvasElement, report: typeof import('./scene').report, instant = false, label = 'phone-float') {
  const scene = createScene(canvas, ['top', 'float1', 'float2', 'float3'], { float: true, discrete: true });
  dbg?.then((d) => d.logScene(canvas, scene, report, label));
  if (!scene) return null;
  (window as unknown as { __aperture: typeof scene }).__aperture = scene;
  const hero = document.querySelector<HTMLElement>('.hero');
  const mark = document.querySelector<HTMLElement>('.hero .mark');
  let marks = [0, 1, 2, 3];
  let cuts = [120, 400, 800];
  let hys = 36;
  let active = -1;
  let dead = false;

  const measure = () => {
    // The canvas is as tall as the screen with the browser's bars hidden (100lvh), so they never resize it.
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    const heroCut = Math.max(80, Math.min(hero ? hero.offsetHeight * 0.26 : H * 0.25, 180));
    const mid = heroCut + (maxScroll - heroCut) * 0.42;
    const tail = heroCut + (maxScroll - heroCut) * 0.78;
    marks = [0, heroCut, mid, maxScroll];
    hys = Math.min(36, Math.round(H * 0.045));
    cuts = [heroCut, mid, tail];
    clampCuts(cuts, hys, maxScroll);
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
    active = pickStage(active, y, cuts, hys);
    if (hero) root.style.setProperty('--hero-fade', active === 0 ? '1' : '0');
    scene.setProgress(active);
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
    instant ? 0 : 1000,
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

/**
 * The carousels on the Portuguese homepage (components/sales/). The row is a native scroller with
 * snap points, so swiping, trackpads and the keyboard work as they do anywhere; this adds the arrows,
 * the dots, dragging with the mouse, and which slide is active.
 *
 * - `data-carousel="stage"` (the websites): one slide in the middle is active (data-active); arrows
 *   move one slide; a click on a neighbour brings it to the middle instead of using it.
 * - `data-carousel="shelf"` (the videos): several cards at once; arrows move by what fits.
 *
 * The websites' live mode (showcase.ts) loads on the first "Experimentar". The videos play here.
 */
type Mode = 'stage' | 'shelf';

const calm = () => document.documentElement.dataset.motion === 'paused' || matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll<HTMLElement>('[data-carousel]').forEach(setup);

function setup(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-track]');
  if (!track) return;
  const slides = [...track.querySelectorAll<HTMLElement>('[data-slide]')];
  const mode: Mode = root.dataset.carousel === 'shelf' ? 'shelf' : 'stage';
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-next]');
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
  let active = -1;

  /** How far a slide is from where it rests when it's the current one (px, + = to the right). */
  const offsetOf = (slide: HTMLElement) => {
    const t = track.getBoundingClientRect();
    const b = slide.getBoundingClientRect();
    if (mode === 'stage') return b.left + b.width / 2 - (t.left + t.width / 2);
    return b.left - t.left - parseFloat(getComputedStyle(track).paddingLeft);
  };
  const nearest = () => {
    let best = 0;
    let gap = Infinity;
    slides.forEach((slide, i) => {
      const d = Math.abs(offsetOf(slide));
      if (d < gap) [gap, best] = [d, i];
    });
    return best;
  };
  const go = (i: number, behavior: ScrollBehavior = calm() ? 'instant' : 'smooth') => {
    const slide = slides[Math.max(0, Math.min(slides.length - 1, i))];
    track.scrollBy({ left: offsetOf(slide), behavior });
  };
  /** Shelf: how many cards fit, so an arrow moves a screenful. */
  const perView = () => {
    if (mode === 'stage' || slides.length < 2) return 1;
    const step = slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
    return Math.max(1, Math.floor((track.clientWidth + 1) / Math.max(1, step)));
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max - 2;
    const i = nearest();
    if (i === active) return;
    active = i;
    // Stage: only the slide in the middle is usable (and read out); its neighbours are a glimpse,
    // reached with the arrows, the dots, or a click (below).
    if (mode === 'stage')
      slides.forEach((slide, k) => {
        slide.toggleAttribute('data-active', k === i);
        slide.inert = k !== i;
      });
    dots.forEach((dot, k) => dot.setAttribute('aria-current', String(k === i)));
    root.dispatchEvent(new CustomEvent('carousel:change', { detail: { index: i, slide: slides[i] } }));
  };
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  track.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(track);
  update();

  prev?.addEventListener('click', () => go((mode === 'stage' ? active : nearest()) - perView()));
  next?.addEventListener('click', () => go((mode === 'stage' ? active : nearest()) + perView()));
  dots.forEach((dot) => dot.addEventListener('click', () => go(Number(dot.dataset.dot))));

  // The arrow keys, while focus is in the carousel (not inside a live site).
  root.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.target as Element).closest('iframe, input, textarea, .stage__scroll, video')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(active + (e.key === 'ArrowRight' ? 1 : -1) * (mode === 'stage' ? 1 : perView()));
  });

  if (mode === 'stage') {
    // A click on a neighbour (inert, so the click lands on the row) brings it to the middle.
    track.addEventListener('click', (e) => {
      if ((e.target as Element).closest('[data-slide][data-active]')) return;
      const hit = slides.find((slide) => {
        const b = slide.getBoundingClientRect();
        return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      });
      if (hit && !hit.hasAttribute('data-active')) go(slides.indexOf(hit));
    });
  }

  // Dragging with the mouse (touch and trackpads scroll natively).
  let drag: { x: number; left: number; moved: boolean; id: number } | null = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if ((e.target as Element).closest('button, a, iframe, video, .stage__scroll')) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId };
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 5) return;
      drag.moved = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('is-dragging');
    }
    track.scrollLeft = drag.left - dx;
  });
  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved } = drag;
    drag = null;
    if (!moved) return;
    // The click that ends a drag isn't a click.
    const swallow = (ev: Event) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
    track.addEventListener('click', swallow, { capture: true, once: true });
    window.setTimeout(() => track.removeEventListener('click', swallow, { capture: true }), 0);
    go(nearest());
    // Snapping comes back once the glide to the nearest slide has ended.
    let done = false;
    const unsnap = () => {
      if (done) return;
      done = true;
      track.classList.remove('is-dragging');
    };
    track.addEventListener('scrollend', unsnap, { once: true });
    window.setTimeout(unsnap, 700);
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  if (root.hasAttribute('data-showcase')) wireShowcase(root, slides);
  root.dataset.ready = '';
}

/** The websites' live mode: its code loads on the first use. */
function wireShowcase(root: HTMLElement, slides: HTMLElement[]) {
  let mod: Promise<typeof import('./showcase')> | null = null;
  const load = () => (mod ??= import('./showcase'));
  // Phones see the phone version first.
  if (matchMedia('(max-width: 760px)').matches) {
    for (const slide of slides) {
      slide.dataset.device = 'phone';
      slide.querySelectorAll<HTMLElement>('[data-device-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.deviceBtn === 'phone')));
    }
  }
  root.addEventListener('click', (e) => {
    const target = e.target as Element;
    const slide = target.closest<HTMLElement>('[data-slide]');
    if (!slide) return;
    const device = target.closest<HTMLElement>('[data-device-btn]')?.dataset.deviceBtn as 'desktop' | 'phone' | undefined;
    if (target.closest('[data-try]') || device) load().then((m) => m.open(slide, device));
    else if (target.closest('[data-full]')) load().then((m) => m.fullscreen(slide));
    else if (target.closest('[data-close]')) load().then((m) => m.close(slide, true));
  });
  root.addEventListener('carousel:change', (e) => {
    const { slide } = (e as CustomEvent<{ slide: HTMLElement }>).detail;
    mod?.then((m) => m.closeOthers(slide));
  });
}

// ---- Videos (the Online presence shelf) ----
const videos = [...document.querySelectorAll<HTMLVideoElement>('[data-reel] video')];
if (videos.length > 0) {
  const only = (v: HTMLVideoElement) => videos.forEach((o) => o !== v && o.pause());
  document.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-play]');
    const video = button?.closest('[data-reel]')?.querySelector('video');
    if (!button || !video) return;
    button.hidden = true;
    video.controls = true;
    only(video);
    video.play().catch(() => {
      button.hidden = false;
    });
  });
  videos.forEach((v) => v.addEventListener('play', () => only(v)));
  // A video that leaves the screen stops.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((entry) => !entry.isIntersecting && (entry.target as HTMLVideoElement).pause()),
    { threshold: 0.2 },
  );
  videos.forEach((v) => io.observe(v));
}

// A module (imported on idle by SiteShowcase.astro), not a global script.
export {};

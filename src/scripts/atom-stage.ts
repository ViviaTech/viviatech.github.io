/**
 * Atom Plasma's stage: five wallpapers × desktop/launcher. A frame is only shown once its image has
 * decoded, so a cross-fade never reveals a half-loaded picture; the next wallpaper is fetched a
 * little before the tour reaches it. The tour runs while the stage is on screen and nobody is
 * pointing at it, stops for good once someone picks a wallpaper (Play resumes it), and never runs
 * under reduced motion.
 */
import { openLightbox } from './lightbox';
import { track } from './track';

const root = document.querySelector<HTMLElement>('[data-stage]');
const TOUR_MS = 6500;
const MOODS: Record<string, string> = { neon: 'Neon', soft: 'Soft', light: 'Light', void: 'Void', graphite: 'Graphite' };

if (root) {
  const stage = root.querySelector<HTMLElement>('[data-stage-frames]')!;
  const frames = [...root.querySelectorAll<HTMLElement>('.frame')];
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-chip]')];
  const viewButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-view-button]')];
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const name = root.querySelector<HTMLElement>('[data-caption-name]')!;
  const mood = root.querySelector<HTMLElement>('[data-caption-mood]')!;
  const looks = chips.map((chip) => chip.dataset.chip!);
  const labels = chips.map((chip) => chip.getAttribute('aria-label')!.replace(/ wallpaper$/, ''));
  const moods = JSON.parse(root.dataset.moods ?? '{}') as Record<string, string>;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let look = 0;
  let view: 'desk' | 'launcher' = 'desk';
  let playing = !reduced.matches;
  let inView = false;
  let held = false;
  let timer = 0;
  let token = 0;

  const frameOf = (l: number, v: string) => frames.find((f) => f.dataset.look === looks[l] && f.dataset.view === v)!;

  /** Start fetching a frame: shown (invisibly) so its lazy image loads, then wait for it to decode. */
  function prepare(frame: HTMLElement) {
    if (!frame.classList.contains('is-active')) frame.classList.add('is-loading');
    const img = frame.querySelector('img')!;
    const loaded = img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }));
    return Promise.race([loaded.then(() => img.decode().catch(() => {})), new Promise((r) => setTimeout(r, 5000))]);
  }

  async function show(nextLook: number, nextView: typeof view, change: 'look' | 'view') {
    const mine = ++token;
    const target = frameOf(nextLook, nextView);
    const current = frames.find((f) => f.classList.contains('is-active'));
    if (target === current) return;
    await prepare(target);
    if (mine !== token) return;

    look = nextLook;
    view = nextView;
    stage.dataset.change = change;
    // Let the incoming frame take its starting scale before it becomes active, so the veil eases in.
    void target.offsetWidth;
    if (current) {
      current.classList.remove('is-active');
      current.classList.add('is-leaving');
    }
    target.classList.remove('is-loading');
    target.classList.add('is-active');
    window.setTimeout(() => {
      current?.classList.remove('is-leaving');
      frames.forEach((f) => f !== target && f.classList.remove('is-loading'));
    }, 1000);

    document.documentElement.dataset.atomScene = looks[look];
    chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(i === look)));
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewButton === view)));
    name.textContent = labels[look];
    mood.textContent = MOODS[moods[looks[look]]] ?? '';
    schedule();
  }

  function schedule() {
    window.clearTimeout(timer);
    chips.forEach((chip) => chip.classList.remove('is-timing'));
    if (!playing || !inView || document.hidden) return;
    const next = (look + 1) % looks.length;
    // Restart the active chip's hairline timer.
    void chips[look].offsetWidth;
    chips[look].classList.add('is-timing');
    window.setTimeout(() => prepare(frameOf(next, view)), TOUR_MS - 1800);
    timer = window.setTimeout(() => {
      if (held) return schedule();
      show(next, view, 'look');
    }, TOUR_MS);
  }

  function setPlaying(value: boolean) {
    playing = value;
    play.dataset.paused = String(!playing);
    play.setAttribute('aria-label', playing ? 'Pause the wallpaper tour' : 'Play the wallpaper tour');
    schedule();
  }

  chips.forEach((chip, i) =>
    chip.addEventListener('click', () => {
      setPlaying(false); // a choice is final: the tour never takes the visitor's pick away
      show(i, view, 'look');
      track('showcase_step', { look: looks[i] });
    }),
  );
  viewButtons.forEach((button) =>
    button.addEventListener('click', () => {
      show(look, button.dataset.viewButton as typeof view, 'view');
      track('showcase_view', { view: button.dataset.viewButton! });
    }),
  );
  // Hovering the launcher button fetches the launcher before it's chosen.
  viewButtons.forEach((button) =>
    ['pointerenter', 'focus'].forEach((type) =>
      button.addEventListener(type, () => prepare(frameOf(look, button.dataset.viewButton!))),
    ),
  );
  play.addEventListener('click', () => setPlaying(!playing));

  // Pointing at the stage or working the dock holds the tour.
  const hold = (value: boolean) => {
    held = value;
    if (value) root.dataset.held = '';
    else delete root.dataset.held;
  };
  root.addEventListener('pointerenter', () => hold(true));
  root.addEventListener('pointerleave', () => hold(false));
  root.addEventListener('focusin', () => hold(true));
  root.addEventListener('focusout', (e) => !root.contains(e.relatedTarget as Node) && hold(false));

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    },
    { threshold: 0.35 },
  ).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => reduced.matches && setPlaying(false));

  root.querySelector('[data-stage-expand]')?.addEventListener('click', () => {
    const active = frames.find((f) => f.classList.contains('is-active'));
    const picture = active?.querySelector('picture');
    if (picture) openLightbox([picture], `${labels[look]} · ${view === 'desk' ? 'Desktop' : 'Launcher'}`);
  });

  setPlaying(playing);
}

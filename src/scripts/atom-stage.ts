/**
 * Atom Plasma's real hero stage (components/project/AtomStage.astro): six wallpapers × desktop/launcher.
 * Tours calmly while in view (honoring the site motion preference) until the visitor picks a look or
 * interacts with the Palette Lab below. Synchronizes bidirectionally with atom-lab.ts via atom:pick / atom:look.
 */
import { t } from '../i18n/client';
import { openLightbox } from './lightbox';
import { motionPaused, onMotionChange } from './motion';
import { track } from './track';

const root = document.querySelector<HTMLElement>('[data-stage]');
const MOODS: Record<string, string> = { neon: 'Neon', soft: 'Soft', light: 'Light', void: 'Void', graphite: 'Graphite' };
const TOUR_MS = 6500;

if (root) {
  const stage = root.querySelector<HTMLElement>('[data-stage-frames]')!;
  const frames = [...root.querySelectorAll<HTMLElement>('.frame')];
  const viewButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-view-button]')];
  const pickButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-stage-pick]')];
  const playButton = root.querySelector<HTMLButtonElement>('[data-stage-play]');
  const name = root.querySelector<HTMLElement>('[data-caption-name]')!;
  const mood = root.querySelector<HTMLElement>('[data-caption-mood]')!;
  const meta = JSON.parse(root.dataset.looks ?? '{}') as Record<string, { label: string; mood: string }>;
  const looks = Object.keys(meta);

  let look = looks[0];
  let view: 'desk' | 'launcher' = 'desk';
  let token = 0;
  let visible = true;
  let held = false;
  let userPaused = new URLSearchParams(location.search).has('look');
  let timer = 0;

  const frameOf = (l: string, v: string) => frames.find((f) => f.dataset.look === l && f.dataset.view === v)!;

  function prepare(frame: HTMLElement) {
    if (!frame.classList.contains('is-active')) frame.classList.add('is-loading');
    const img = frame.querySelector('img')!;
    const loaded = img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }));
    return Promise.race([loaded.then(() => img.decode().catch(() => {})), new Promise((r) => setTimeout(r, 5000))]);
  }

  function syncTour() {
    clearTimeout(timer);
    timer = 0;
    const paused = userPaused || motionPaused();
    if (playButton) {
      playButton.dataset.paused = String(paused);
      playButton.setAttribute(
        'aria-label',
        paused
          ? t('Resume the wallpaper tour', 'Retomar a apresentação de papéis de parede')
          : t('Pause the wallpaper tour', 'Pausar a apresentação de papéis de parede'),
      );
    }
    const running = !paused && visible && !document.hidden;
    root!.toggleAttribute('data-held', held);
    pickButtons.forEach((b) => {
      b.classList.remove('is-timing');
      if (running && b.dataset.stagePick === look) {
        void b.offsetWidth;
        b.classList.add('is-timing');
      }
    });
    if (running && !held) {
      const next = looks[(looks.indexOf(look) + 1) % looks.length];
      prepare(frameOf(next, view));
      timer = window.setTimeout(() => {
        document.dispatchEvent(new CustomEvent('atom:pick', { detail: { id: next, tour: true } }));
      }, TOUR_MS);
    }
  }

  async function show(nextLook: string, nextView: typeof view, change: 'look' | 'view') {
    const mine = ++token;
    const target = frameOf(nextLook, nextView);
    const current = frames.find((f) => f.classList.contains('is-active'));
    if (!target) return;
    pickButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stagePick === nextLook)));
    if (target === current) {
      syncTour();
      return;
    }
    await prepare(target);
    if (mine !== token) return;
    look = nextLook;
    view = nextView;
    stage.dataset.change = change;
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
    }, 950);
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewButton === view)));
    name.textContent = meta[look]?.label ?? '';
    mood.textContent = MOODS[meta[look]?.mood] ?? '';
    syncTour();
  }

  const lead = root.querySelector<HTMLElement>('.caption__lead');
  const leadText = lead?.textContent ?? '';
  document.addEventListener('atom:look', ((e: CustomEvent<{ id: string; tour?: boolean }>) => {
    const id = typeof e.detail === 'string' ? e.detail : e.detail.id;
    const isTour = typeof e.detail === 'object' && Boolean(e.detail.tour);
    if (!isTour) userPaused = true;
    const custom = !meta[id];
    if (lead) {
      lead.textContent = custom
        ? t(
            'Your own image is theming this page via the Palette lab below; this frame keeps the last captured desktop.',
            'A sua imagem está a gerar o tema desta página no laboratório abaixo; esta moldura mantém a última captura real.',
          )
        : leadText;
    }
    if (!custom) show(id, view, 'look');
    else {
      pickButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      syncTour();
    }
  }) as EventListener);

  pickButtons.forEach((button) => {
    button.addEventListener('click', () => {
      userPaused = true;
      document.dispatchEvent(new CustomEvent('atom:pick', { detail: { id: button.dataset.stagePick!, tour: false } }));
    });
    ['pointerenter', 'focus'].forEach((type) => button.addEventListener(type, () => prepare(frameOf(button.dataset.stagePick!, view))));
  });

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      userPaused = true;
      show(look, button.dataset.viewButton as typeof view, 'view');
      track('showcase_view', { view: button.dataset.viewButton! });
    });
    ['pointerenter', 'focus'].forEach((type) => button.addEventListener(type, () => prepare(frameOf(look, button.dataset.viewButton!))));
  });

  playButton?.addEventListener('click', () => {
    userPaused = !userPaused;
    syncTour();
  });

  root.addEventListener('pointerenter', () => {
    held = true;
    syncTour();
  });
  root.addEventListener('pointerleave', () => {
    held = false;
    syncTour();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncTour();
      },
      { threshold: 0.2 },
    ).observe(root);
  }
  document.addEventListener('visibilitychange', syncTour);
  onMotionChange(syncTour);

  root.querySelector('[data-stage-expand]')?.addEventListener('click', () => {
    const active = frames.find((f) => f.classList.contains('is-active'));
    const picture = active?.querySelector('picture');
    if (picture) openLightbox([picture], `${meta[look]?.label} · ${view === 'desk' ? t('Desktop', 'Ambiente de trabalho') : t('Launcher', 'Lançador')}`);
  });

  syncTour();
}

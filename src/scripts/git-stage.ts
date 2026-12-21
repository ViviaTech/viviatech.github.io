/**
 * Git Visualizer's opening screen: four real views of the extension in VS Code's dark and light
 * themes. The tour runs while in view and stops once someone picks a view (or under reduced motion).
 */
import { t } from '../i18n/client';
import { motionPaused, onMotionChange } from './motion';
import { openLightbox } from './lightbox';
import { changeFrame, middleOf, prepare } from './screen';
import { track } from './track';

const root = document.querySelector<HTMLElement>('[data-git-stage]');
const TOUR_MS = 6500;

if (root) {
  const stage = root.querySelector<HTMLElement>('[data-gstage-frames]')!;
  const frames = [...root.querySelectorAll<HTMLElement>('.frame')];
  const viewButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-gview]')];
  const themeButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-gtheme]')];
  const play = root.querySelector<HTMLButtonElement>('[data-gplay]')!;
  const viewCaption = root.querySelector<HTMLElement>('[data-gcaption-view]')!;
  const themeCaption = root.querySelector<HTMLElement>('[data-gcaption-theme]')!;
  const views = viewButtons.map((b) => b.dataset.gview!);
  const labels = viewButtons.map((b) => b.textContent!.trim());

  let viewIndex = 0;
  let theme: 'dark' | 'light' = 'dark';
  let playing = !motionPaused();
  let warm = 0;
  let inView = false;
  let held = false;
  let timer = 0;
  let token = 0;

  const frameOf = (v: number, t: string) => frames.find((f) => f.dataset.view === views[v] && f.dataset.theme === t)!;

  async function show(nextView: number, nextTheme: typeof theme, from?: Element | null) {
    const mine = ++token;
    const target = frameOf(nextView, nextTheme);
    const current = frames.find((f) => f.classList.contains('is-active'));
    if (target === current) return;
    await prepare(target);
    if (mine !== token) return;

    viewIndex = nextView;
    theme = nextTheme;
    changeFrame(stage, frames, target, middleOf(from));

    viewButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === viewIndex)));
    themeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gtheme === theme)));
    viewCaption.textContent = labels[viewIndex];
    themeCaption.textContent = theme === 'dark' ? t('dark theme', 'tema escuro') : t('light theme', 'tema claro');
    schedule();
  }

  function schedule() {
    window.clearTimeout(timer);
    window.clearTimeout(warm);
    viewButtons.forEach((b) => b.classList.remove('is-timing'));
    if (!playing || !inView || document.hidden) return;
    const next = (viewIndex + 1) % views.length;
    void viewButtons[viewIndex].offsetWidth;
    viewButtons[viewIndex].classList.add('is-timing');
    window.clearTimeout(warm);
    warm = window.setTimeout(() => prepare(frameOf(next, theme)), TOUR_MS - 1800);
    timer = window.setTimeout(() => {
      if (held) return schedule();
      show(next, theme, viewButtons[next]);
    }, TOUR_MS);
  }

  function setPlaying(value: boolean) {
    playing = value;
    play.dataset.paused = String(!playing);
    play.setAttribute('aria-label', playing ? t('Pause the view tour', 'Pausar a apresentação de vistas') : t('Play the view tour', 'Retomar a apresentação de vistas'));
    schedule();
  }

  viewButtons.forEach((button, i) => {
    button.addEventListener('click', () => {
      setPlaying(false);
      show(i, theme, button);
      track('showcase_view', { view: views[i] });
    });
    ['pointerenter', 'focus'].forEach((type) =>
      button.addEventListener(type, () => prepare(frameOf(i, theme))),
    );
  });

  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      show(viewIndex, button.dataset.gtheme as typeof theme, button);
      live?.contentWindow?.postMessage({ demoTheme: button.dataset.gtheme }, location.origin);
      track('showcase_step', { look: button.dataset.gtheme! });
    });
    ['pointerenter', 'focus'].forEach((type) =>
      button.addEventListener(type, () => prepare(frameOf(viewIndex, button.dataset.gtheme!))),
    );
  });

  play.addEventListener('click', () => setPlaying(!playing));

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
    (entries) => {
      inView = entries.at(-1)!.isIntersecting;
      schedule();
    },
    { threshold: 0.35 },
  ).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  // The site's motion switch (and reduced motion, its default) stops the tour.
  onMotionChange((paused) => paused && setPlaying(false));

  root.querySelector('[data-gstage-expand]')?.addEventListener('click', () => {
    const active = frames.find((f) => f.classList.contains('is-active'));
    const picture = active?.querySelector('picture');
    if (picture) openLightbox([picture], `${labels[viewIndex]}, ${theme === 'dark' ? t('dark theme', 'tema escuro') : t('light theme', 'tema claro')}`);
  });

  // Try it live: the extension's real webview on its sample repository (public/demo/git-visualizer/),
  // fetched only when asked for.
  let live: HTMLIFrameElement | null = null;
  const liveButton = root.querySelector<HTMLButtonElement>('[data-glive]');
  liveButton?.addEventListener('click', () => {
    setPlaying(false);
    if (!live) {
      live = document.createElement('iframe');
      live.className = 'glive';
      live.title = t('Git Visualizer, live: the extension’s real interface on a sample repository', 'Git Visualizer ao vivo: a interface real da extensão num repositório de exemplo');
      live.src = `/demo/git-visualizer/?theme=${theme}`;
      // Same-origin, our own code: a sandbox would isolate nothing. Copying commit hashes needs this.
      live.allow = 'clipboard-write';
      live.addEventListener('load', () => live?.focus(), { once: true });
      stage.append(live);
    } else live.focus();
    root.dataset.live = '';
    track('showcase_view', { view: 'live' });
  });
  root.querySelector('[data-glive-back]')?.addEventListener('click', () => {
    delete root.dataset.live;
    liveButton?.focus();
  });

  // The hero's "Try it live" and the stage corner's pill: scroll to the stage and launch (wide screens;
  // small ones follow the link to the demo page).
  document.querySelectorAll<HTMLAnchorElement>('[data-glive-cta]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (window.innerWidth <= 900 || !liveButton) return;
      e.preventDefault();
      root.scrollIntoView({ behavior: motionPaused() ? 'auto' : 'smooth', block: 'center' });
      liveButton.click();
    }),
  );

  setPlaying(playing);
}

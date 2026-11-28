/**
 * Atom Plasma's real captures (components/project/AtomStage.astro): six wallpapers × desktop/launcher.
 * The wallpaper is chosen on the live desk above (atom-live.ts sends `atom:look`); here you switch
 * between the desktop and the launcher, or open the capture full size. A frame is only shown once its
 * image has decoded, so a cross-fade never reveals a half-loaded picture.
 */
import { t } from '../i18n/client';
import { openLightbox } from './lightbox';
import { track } from './track';

const root = document.querySelector<HTMLElement>('[data-stage]');
const MOODS: Record<string, string> = { neon: 'Neon', soft: 'Soft', light: 'Light', void: 'Void', graphite: 'Graphite' };

if (root) {
  const stage = root.querySelector<HTMLElement>('[data-stage-frames]')!;
  const frames = [...root.querySelectorAll<HTMLElement>('.frame')];
  const viewButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-view-button]')];
  const name = root.querySelector<HTMLElement>('[data-caption-name]')!;
  const mood = root.querySelector<HTMLElement>('[data-caption-mood]')!;
  const meta = JSON.parse(root.dataset.looks ?? '{}') as Record<string, { label: string; mood: string }>;
  const looks = Object.keys(meta);

  let look = looks[0];
  let view: 'desk' | 'launcher' = 'desk';
  let token = 0;

  const frameOf = (l: string, v: string) => frames.find((f) => f.dataset.look === l && f.dataset.view === v)!;

  function prepare(frame: HTMLElement) {
    if (!frame.classList.contains('is-active')) frame.classList.add('is-loading');
    const img = frame.querySelector('img')!;
    const loaded = img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }));
    return Promise.race([loaded.then(() => img.decode().catch(() => {})), new Promise((r) => setTimeout(r, 5000))]);
  }

  async function show(nextLook: string, nextView: typeof view, change: 'look' | 'view') {
    const mine = ++token;
    const target = frameOf(nextLook, nextView);
    const current = frames.find((f) => f.classList.contains('is-active'));
    if (!target || target === current) return;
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
    }, 1000);
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewButton === view)));
    name.textContent = meta[look]?.label ?? '';
    mood.textContent = MOODS[meta[look]?.mood] ?? '';
  }

  // Your own image has no real capture: the stage says so and keeps the last one it showed.
  const lead = root.querySelector<HTMLElement>('.caption__lead');
  const leadText = lead?.textContent ?? '';
  document.addEventListener('atom:look', ((e: CustomEvent<string>) => {
    const custom = !meta[e.detail];
    if (lead)
      lead.textContent = custom
        ? t('Your image has no real capture, so this is the last wallpaper you picked', 'A sua imagem não tem captura real, pelo que mostramos o último papel de parede escolhido')
        : leadText;
    if (!custom) show(e.detail, view, 'look');
  }) as EventListener);

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      show(look, button.dataset.viewButton as typeof view, 'view');
      track('showcase_view', { view: button.dataset.viewButton! });
    });
    // Hovering the other view fetches it before it's chosen.
    ['pointerenter', 'focus'].forEach((type) => button.addEventListener(type, () => prepare(frameOf(look, button.dataset.viewButton!))));
  });

  root.querySelector('[data-stage-expand]')?.addEventListener('click', () => {
    const active = frames.find((f) => f.classList.contains('is-active'));
    const picture = active?.querySelector('picture');
    if (picture) openLightbox([picture], `${meta[look]?.label} · ${view === 'desk' ? t('Desktop', 'Ambiente de trabalho') : t('Launcher', 'Lançador')}`);
  });
}

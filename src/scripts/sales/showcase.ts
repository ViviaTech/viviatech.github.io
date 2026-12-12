/**
 * The websites' live mode (components/sales/SiteShowcase.astro), loaded by carousel.ts on the first
 * "Experimentar". A slide goes live in its window, at a device's width:
 * - a demo of ours runs in a frame (same site), drawn at 1280 px (computer) or 390 px (phone) wide and
 *   scaled to the window, so it lays out exactly as it would on that device;
 * - a client's site is never framed: its full-page capture (from the slide's <template>) scrolls in
 *   the same place.
 * One slide is live at a time: moving to another slide closes it.
 */
type Device = 'desktop' | 'phone';

/** The widths a site is laid out at, and the phone's height. */
const DESKTOP = 1280;
const PHONE = 390;
const PHONE_H = 760;

const live = new Map<HTMLElement, ResizeObserver>();

const q = <T extends Element>(slide: HTMLElement, sel: string) => slide.querySelector<T>(sel);
const nameOf = (slide: HTMLElement) => q<HTMLElement>(slide, '.site__name')?.textContent?.trim() ?? 'Site';

export function open(slide: HTMLElement, device?: Device) {
  if (device) setDevice(slide, device);
  if (slide.dataset.state === 'idle') mount(slide);
  else if (device && slide.dataset.kind === 'client') page(slide);
  layout(slide);
}

export function close(slide: HTMLElement, refocus = false) {
  const ro = live.get(slide);
  if (!ro) return;
  ro.disconnect();
  live.delete(slide);
  const stage = q<HTMLElement>(slide, '.stage');
  if (stage && document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
  const frame = q<HTMLElement>(slide, '[data-device-frame]')!;
  frame.replaceChildren();
  frame.hidden = true;
  slide.dataset.state = 'idle';
  slide.querySelectorAll<HTMLElement>('[data-close], [data-full]').forEach((b) => (b.hidden = true));
  if (refocus) q<HTMLElement>(slide, '.site__actions [data-try]')?.focus();
}

export function closeOthers(keep: HTMLElement) {
  for (const slide of [...live.keys()]) if (slide !== keep) close(slide);
}

export function fullscreen(slide: HTMLElement) {
  const stage = q<HTMLElement>(slide, '.stage');
  if (!stage?.requestFullscreen) return;
  if (slide.dataset.state === 'idle') open(slide);
  stage.requestFullscreen().catch(() => {});
}

function setDevice(slide: HTMLElement, device: Device) {
  slide.dataset.device = device;
  slide.querySelectorAll<HTMLElement>('[data-device-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.deviceBtn === device)));
}

function mount(slide: HTMLElement) {
  const frame = q<HTMLElement>(slide, '[data-device-frame]');
  const screen = q<HTMLElement>(slide, '[data-screen]');
  if (!frame || !screen) return;
  frame.hidden = false;
  if (slide.dataset.kind === 'demo' && slide.dataset.live) {
    const base = slide.dataset.live;
    const view = document.createElement('iframe');
    view.className = 'stage__view';
    view.title = `${nameOf(slide)}: demonstração interativa`;
    // No top-level navigation from the demo; its own links and forms work.
    view.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    view.src = base;
    slide.dataset.state = 'loading';
    view.addEventListener('load', () => {
      if (slide.dataset.state === 'loading') slide.dataset.state = 'live';
      keepInside(view, base);
    });
    frame.replaceChildren(view);
  } else {
    const view = document.createElement('div');
    view.className = 'stage__view stage__scroll';
    view.tabIndex = 0;
    view.setAttribute('role', 'region');
    view.setAttribute('aria-label', `${nameOf(slide)}: página completa (deslize para ver)`);
    frame.replaceChildren(view);
    slide.dataset.state = 'live';
    page(slide);
  }
  slide.querySelectorAll<HTMLElement>('[data-close]').forEach((b) => (b.hidden = false));
  slide.querySelectorAll<HTMLElement>('[data-full]').forEach((b) => (b.hidden = !document.fullscreenEnabled));
  const ro = new ResizeObserver(() => layout(slide));
  ro.observe(screen);
  live.set(slide, ro);
  (frame.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true });
}

/** A client's site: the capture for the current device. */
function page(slide: HTMLElement) {
  const view = q<HTMLElement>(slide, '.stage__scroll');
  const shot = q<HTMLTemplateElement>(slide, 'template[data-pages]')?.content.querySelector(`[data-page="${slide.dataset.device}"]`);
  if (!view || !shot) return;
  view.replaceChildren(shot.cloneNode(true));
  view.scrollTop = 0;
}

/** Size the device to the window: a computer fills it; a phone fills a narrow one, or stands framed in a wide one. */
function layout(slide: HTMLElement) {
  const screen = q<HTMLElement>(slide, '[data-screen]');
  const frame = q<HTMLElement>(slide, '[data-device-frame]');
  const view = frame?.firstElementChild as HTMLElement | null;
  if (!screen || !frame || !view) return;
  const W = screen.clientWidth;
  const H = screen.clientHeight;
  let vw: number;
  let scale: number;
  let fw: number;
  let fh: number;
  let framed = false;
  if (slide.dataset.device === 'desktop') {
    vw = Math.max(DESKTOP, W);
    scale = W / vw;
    [fw, fh] = [W, H];
  } else if (W <= 480) {
    vw = PHONE;
    scale = W / vw;
    [fw, fh] = [W, H];
  } else {
    framed = true;
    vw = PHONE;
    scale = Math.min(1, (H - 28) / PHONE_H);
    [fw, fh] = [vw * scale, PHONE_H * scale];
  }
  frame.classList.toggle('is-framed', framed);
  frame.style.width = `${fw}px`;
  frame.style.height = `${fh}px`;
  view.style.width = `${vw}px`;
  view.style.height = `${fh / scale}px`;
  view.style.transform = `scale(${scale})`;
}

/** Links that leave the demo open in a new tab, so the visitor keeps their place here. */
function keepInside(view: HTMLIFrameElement, base: string) {
  try {
    const doc = view.contentDocument;
    doc?.addEventListener('click', (e) => {
      const link = (e.target as Element | null)?.closest?.('a');
      if (!link?.href || e.defaultPrevented) return;
      const url = new URL(link.href, doc.baseURI);
      if (url.origin === location.origin && url.pathname.startsWith(base)) return;
      e.preventDefault();
      window.open(url.href, '_blank', 'noopener');
    });
  } catch {
    // Not readable (shouldn't happen: same site). Its links then stay in the frame.
  }
}

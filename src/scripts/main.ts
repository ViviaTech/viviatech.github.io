/** Site-wide behaviour. Everything here is an enhancement: every page works without it. */
import { fitAll } from './fit';

const root = document.documentElement;
const header = document.querySelector<HTMLElement>('[data-header]');

fitAll();

// Walls come from their own chunk, once there is one on the page.
if (document.querySelector('[data-wall]')) import('./wall').then((m) => m.start());

// Remember explicit language choices so first-visit auto-detection never overrides them.
document.querySelectorAll<HTMLAnchorElement>('a[data-lang-switch]').forEach((link) => {
  link.addEventListener('click', () => {
    try {
      if (link.dataset.langSwitch) localStorage.setItem('vivia-lang', link.dataset.langSwitch);
    } catch {
      // Blocked storage: navigation still works normally.
    }
  });
});

// The light: day or night, the system's until the visitor picks one.
const lights = document.querySelectorAll<HTMLButtonElement>('[data-light-toggle]');
function setLight(light: string, save = false) {
  root.dataset.light = light;
  const night = light === 'night';
  const pt = root.lang.startsWith('pt');
  lights.forEach((button) => {
    if (!button.textContent?.trim()) button.setAttribute('aria-label', pt ? (night ? 'Acender as luzes' : 'Apagar as luzes') : night ? 'Turn the lights on' : 'Turn the lights off');
    const label = button.querySelector<HTMLElement>('[data-light-label]');
    if (label) label.textContent = label.dataset.lightLabel!.split('|')[night ? 1 : 0];
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  if (save) {
    try {
      localStorage.setItem('vivia-light', light);
    } catch {
      // Lasts as long as the page.
    }
  }
  dispatchEvent(new Event('vivia:light'));
}
setLight(root.dataset.light ?? 'day');
lights.forEach((button) => button.addEventListener('click', () => setLight(root.dataset.light === 'night' ? 'day' : 'night', true)));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  try {
    if (localStorage.getItem('vivia-light')) return;
  } catch {
    // Follow the system.
  }
  setLight(e.matches ? 'night' : 'day');
});

// The header gets a surface once the page has scrolled, in the colours of whatever is under it.
if (header) {
  const grounds = [...document.querySelectorAll<HTMLElement>('main [data-ground], .footer')].filter((el) => !el.closest('dialog') && !el.hasAttribute('data-ground-inner'));
  const home = header.dataset.ground!;
  let queued = false;
  const update = () => {
    queued = false;
    header.classList.toggle('is-stuck', scrollY > 8);
    const line = header.offsetHeight * 0.6;
    let ground = home;
    for (const el of grounds) {
      const box = el.getBoundingClientRect();
      if (box.top <= line && box.bottom > line) ground = el.dataset.ground!;
    }
    if (header.dataset.ground !== ground) header.dataset.ground = ground;
  };
  addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  }, { passive: true });
  update();
}

// Smart back links (e.g. /contact/, /privacy/): return to the previous same-origin page when
// sensible, avoiding locale ping-pong or /book/ redirect traps; otherwise follow the real href.
const stripLocale = (p: string) => p.replace(/^\/pt(?=\/)/, '');
document.querySelectorAll<HTMLAnchorElement>('a[data-back]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (history.length <= 1 || !document.referrer) return;
    try {
      const ref = new URL(document.referrer);
      const refBase = stripLocale(ref.pathname);
      if (ref.origin === location.origin && refBase !== stripLocale(location.pathname) && !/^\/book\/?$/.test(refBase)) {
        event.preventDefault();
        history.back();
      }
    } catch {
      // Malformed referrer: follow href.
    }
  });
});

// Project pages: once the hero has gone, the header's centre swaps the site links for the page's
// sections. Only the shown nav is reachable; the other is inert.
const sentinel = document.querySelector('[data-header-sentinel]');
const siteNav = header?.querySelector<HTMLElement>('[data-nav-site]');
const sectionNav = header?.querySelector<HTMLElement>('[data-nav-sections]');
if (header && sentinel && siteNav && sectionNav) {
  new IntersectionObserver((entries) => {
    const entry = entries.at(-1)!;
    const past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    header.dataset.mode = past ? 'section' : 'site';
    siteNav.inert = past;
    sectionNav.inert = !past;
  }).observe(sentinel);
}

// Menu. <dialog> provides the focus trap, Esc to close and focus return.
const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
document.querySelectorAll('[data-menu-open]').forEach((button) => button.addEventListener('click', () => menu?.showModal()));
document.querySelector('[data-menu-close]')?.addEventListener('click', () => menu?.close());
menu?.addEventListener('click', (event) => {
  const target = event.target as Element;
  if (target.closest('a') || target === menu) menu.close();
});

// Scroll-spy: marks the nav link of the section being read.
const spies = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy]')];
if (spies.length) {
  const idOf = (link: HTMLAnchorElement) => (link.hash ? decodeURIComponent(link.hash.slice(1)) : link.pathname.endsWith('/contact/') ? 'contact' : '');
  const ids = new Set(['top', 'why', ...spies.map(idOf)]);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // "Why" has no link of its own: it closes Work & Services.
        const id = entry.target.id === 'why' ? 'work' : entry.target.id;
        if (entry.isIntersecting) for (const link of spies) link.classList.toggle('is-active', idOf(link) === id);
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  ids.forEach((id) => {
    const el = id && document.getElementById(id);
    if (el) observer.observe(el);
  });
}

// Tabs: [data-tabs] holds role=tab buttons and role=tabpanel panels. Arrow keys move between tabs.
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((group) => {
  const tabs = [...group.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    }
    if (focus) tab.focus();
    group.dispatchEvent(new CustomEvent('tabchange', { detail: tab.dataset.tab }));
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (event.key === 'Home') select(tabs[0], true);
      else if (event.key === 'End') select(tabs[tabs.length - 1], true);
      else if (step) select(tabs[(i + step + tabs.length) % tabs.length], true);
      else return;
      event.preventDefault();
    });
  });
});

// Shared-element morphs between pages (Chrome, Edge, Safari): the card you click carries its image
// into the next page's hero. The name is given to that one element for that one navigation only.
const MORPH_KEY = 'vivia-morph';
addEventListener('pagereveal', ((event: Event & { viewTransition?: ViewTransition }) => {
  let wanted: string | null = null;
  try {
    wanted = sessionStorage.getItem(MORPH_KEY);
    sessionStorage.removeItem(MORPH_KEY);
  } catch {
    return;
  }
  const target = document.querySelector<HTMLElement>('[data-morph-target]');
  if (!event.viewTransition || !target || wanted !== location.pathname) return;
  target.style.viewTransitionName = 'morph';
  const clear = () => { target.style.viewTransitionName = ''; };
  event.viewTransition.finished.then(clear, clear);
}) as EventListener);

// What can wait until the browser is idle: hover prefetch where speculation rules are missing,
// copy confirmations, the motion switch.
const later = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
later(() => import('./enhance'));

// ?perf shows a small frame-time readout (for checking the animation budget on a real device).
if (new URLSearchParams(location.search).has('perf')) import('./perf-hud').then((m) => m.start());

/** Site-wide behaviour. Everything here is an enhancement: every page works without it. */
const header = document.querySelector<HTMLElement>('[data-header]');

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

// Header surface appears once the page has scrolled.
if (header) {
  const update = () => header.classList.toggle('is-stuck', window.scrollY > 8);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Smart back links (e.g. /contact/, /privacy/): return to the previous same-origin page when
// sensible, avoiding locale ping-pong or /book/ redirect traps; otherwise follow the real href.
const stripLocale = (p: string) => p.replace(/^\/pt(?=\/)/, '');
document.querySelectorAll<HTMLAnchorElement>('a[data-back]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.history.length <= 1 || !document.referrer) return;
    try {
      const ref = new URL(document.referrer);
      const refBase = stripLocale(ref.pathname);
      const curBase = stripLocale(location.pathname);
      if (ref.origin === location.origin && refBase !== curBase && !/^\/book\/?$/.test(refBase)) {
        event.preventDefault();
        window.history.back();
      }
    } catch {
      // Malformed referrer: follow href.
    }
  });
});

// Sticky sub-bars (e.g. /services/ jump rail): mark stuck once their sentinel passes the header.
const barSentinel = document.querySelector<HTMLElement>('[data-bar-sentinel]');
const stickyBar = document.querySelector<HTMLElement>('[data-sticky-bar]');
if (barSentinel && stickyBar && 'IntersectionObserver' in window) {
  const offset = (header?.offsetHeight ?? 68) + 1;
  new IntersectionObserver(
    ([entry]) => {
      stickyBar.classList.toggle('is-stuck', !entry.isIntersecting && entry.boundingClientRect.top <= offset);
    },
    { rootMargin: `-${offset}px 0px 0px 0px` },
  ).observe(barSentinel);
}

// Project pages: once the hero has gone, the header's centre swaps the site links for the page's
// sections. Only the shown nav is reachable; the other is inert.
const sentinel = document.querySelector('[data-header-sentinel]');
const siteNav = header?.querySelector<HTMLElement>('[data-nav-site]');
const sectionNav = header?.querySelector<HTMLElement>('[data-nav-sections]');
if (header && sentinel && siteNav && sectionNav) {
  new IntersectionObserver(([entry]) => {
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
  // A link was followed, or the backdrop (the dialog itself) was clicked.
  if (target.closest('a') || target === menu) menu.close();
});

// Scroll-spy: highlights the nav item for the section in view (homepage anchors, product bar).
function spy(links: HTMLAnchorElement[]) {
  const linkTarget = (link: HTMLAnchorElement) => {
    if (link.hash) return decodeURIComponent(link.hash.slice(1));
    if (link.pathname.endsWith('/contact/')) return 'contact';
    return null;
  };
  const targets = links
    .map((link) => {
      const id = linkTarget(link);
      return id ? document.getElementById(id) : null;
    })
    .filter((section): section is HTMLElement => section !== null);
  if (targets.length === 0) return;
  const nav = links[0]?.closest<HTMLElement>('.nav');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        // #why sits between Work & Services and Contact; #top restores Home.
        if (nav) {
          if (id === 'why') nav.dataset.spyIdle = '1';
          else delete nav.dataset.spyIdle;
        }
        for (const link of links) link.classList.toggle('is-active', linkTarget(link) === id);
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  targets.forEach((section) => observer.observe(section));
  for (const extra of ['top', 'why']) {
    const el = document.getElementById(extra);
    if (el) observer.observe(el);
  }
}
spy([...document.querySelectorAll<HTMLAnchorElement>('[data-spy]')]);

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

// Calm, one-shot entrances for content below the fold.
const reveals = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
if (reveals.length > 0 && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  for (const element of reveals) {
    // Already on screen at load: show it as it is, without an entrance.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) element.classList.add('is-in');
    else observer.observe(element);
  }
} else {
  reveals.forEach((element) => element.classList.add('is-in'));
}

// Scroll-triggered accents, once each: the signal along a section's top edge, highlighted words
// in headings, and anything marked data-lit. What is already on screen at load is simply lit.
const lit = [...document.querySelectorAll<HTMLElement>('.section + .section, .psec, .hl, [data-lit]')];
if ('IntersectionObserver' in window) {
  const lighter = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-lit');
        lighter.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -18% 0px' },
  );
  for (const element of lit) {
    if (element.closest('#top')) window.setTimeout(() => element.classList.add('is-lit'), 450);
    else if (element.getBoundingClientRect().top < window.innerHeight * 0.8) element.classList.add('is-lit');
    else lighter.observe(element);
  }
} else {
  lit.forEach((element) => element.classList.add('is-lit'));
}
document.documentElement.dataset.revealReady = '1';

// The header wears the hue of the section under it (its active-link underline).
const tinted = [...document.querySelectorAll<HTMLElement>('main [data-tint], #top')];
if (header && tinted.length > 1) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) header.dataset.tint = (entry.target as HTMLElement).dataset.tint ?? '';
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  tinted.forEach((section) => observer.observe(section));
}

// Statements that read themselves in ([data-read], components/project/Statement.astro): the words
// brighten with the scroll position, from when the statement rises past 85% of the screen until
// its end reaches the middle. Scroll back and they settle again.
const reads = [...document.querySelectorAll<HTMLElement>('[data-read]')].map((element) => ({
  element,
  words: [...element.querySelectorAll<HTMLElement>('.w')],
  shown: 0,
}));
if (reads.length > 0) {
  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    for (const read of reads) {
      const box = read.element.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (box.height + vh * 0.35)));
      const shown = Math.round(progress * read.words.length);
      if (shown === read.shown) continue;
      read.words.forEach((word, i) => word.classList.toggle('is-read', i < shown));
      read.shown = shown;
    }
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();
}

// Pointer spotlight (base.css [data-spot]): the position is written once per frame at most.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let spot: HTMLElement | null = null;
  let x = 0;
  let y = 0;
  let queued = false;
  document.addEventListener(
    'pointermove',
    (event) => {
      spot = (event.target as Element).closest<HTMLElement>('[data-spot]');
      if (!spot) return;
      x = event.clientX;
      y = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (!spot) return;
        const box = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${x - box.left}px`);
        spot.style.setProperty('--my', `${y - box.top}px`);
      });
    },
    { passive: true },
  );
}

// Reading progress, for browsers without scroll-driven animations.
const bars = [...document.querySelectorAll<HTMLElement>('[data-progress]')];
if (bars.length > 0 && !CSS.supports('animation-timeline: scroll()')) {
  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const value = String(scrollable > 0 ? window.scrollY / scrollable : 0);
    for (const bar of bars) bar.style.setProperty('--progress', value);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Shared-element morphs between pages (Chrome, Edge, Safari): the card you click carries its image
// into the next page's hero. The name is given to that one element for that one navigation only,
// so other navigations never morph something in from off screen.
const MORPH_KEY = 'vivia-morph';
window.addEventListener('pagereveal', ((event: Event & { viewTransition?: ViewTransition }) => {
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

// Enhancements that can wait until the browser is idle: the gliding nav underline, card tilt,
// hover prefetch where speculation rules are missing, copy confirmations.
const later = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
later(() => import('./enhance'));

// ?perf shows a small frame-time readout (for checking the animation budget on a real device).
if (new URLSearchParams(location.search).has('perf')) import('./perf-hud').then((m) => m.start());

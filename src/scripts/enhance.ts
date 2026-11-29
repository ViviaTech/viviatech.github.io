/** Enhancements loaded once the page is idle (main.ts). Everything here is optional polish. */
import { t } from '../i18n/client';
import { wireMotionToggles } from './motion';

wireMotionToggles();

// The nav's underline glides to the current item instead of jumping. Placed without animation
// first, so it never slides in from the edge on load.
function placeInk(nav: HTMLElement) {
  const ink = nav.querySelector<HTMLElement>('.nav__ink');
  if (!ink) return;
  const current =
    nav.querySelector<HTMLAnchorElement>('a.is-active') ??
    (nav.dataset.spyIdle ? null : nav.querySelector<HTMLAnchorElement>('a[aria-current]'));
  if (!current || current.offsetWidth === 0) {
    delete nav.dataset.ink;
    return;
  }
  const inset = parseFloat(getComputedStyle(current).paddingLeft) || 12;
  ink.style.setProperty('--ink-x', `${current.offsetLeft + inset}px`);
  ink.style.setProperty('--ink-w', String((current.offsetWidth - inset * 2) / 100));
  if (!nav.dataset.ink) {
    nav.dataset.ink = 'still';
    requestAnimationFrame(() => requestAnimationFrame(() => (nav.dataset.ink = 'glide')));
  }
}
document.querySelectorAll<HTMLElement>('.nav').forEach((nav) => {
  placeInk(nav);
  new MutationObserver(() => placeInk(nav)).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class', 'data-spy-idle'] });
  new ResizeObserver(() => placeInk(nav)).observe(nav);
});

// Browsers without speculation rules (Firefox): fetch a page of the site when its link is hovered
// or focused for a moment, so the click usually lands on a cached page.
if (!HTMLScriptElement.supports?.('speculationrules')) {
  const fetched = new Set<string>([location.pathname]);
  let timer = 0;
  const intent = (event: Event) => {
    const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="/"]');
    if (!link || fetched.has(link.pathname)) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      fetched.add(link.pathname);
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = link.pathname;
      document.head.append(hint);
    }, 80);
  };
  document.addEventListener('pointerover', intent, { passive: true });
  document.addEventListener('focusin', intent);
}

// Cards that lean a little toward the pointer (base.css [data-tilt]); fine pointers only.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let card: HTMLElement | null = null;
  let queued = false;
  let px = 0;
  let py = 0;
  const reset = (el: HTMLElement) => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  document.addEventListener(
    'pointermove',
    (event) => {
      const next = (event.target as Element).closest<HTMLElement>('[data-tilt]');
      if (card && card !== next) reset(card);
      card = next;
      if (!card) return;
      px = event.clientX;
      py = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (!card) return;
        const box = card.getBoundingClientRect();
        const x = (px - box.left) / box.width - 0.5;
        const y = (py - box.top) / box.height - 0.5;
        card.style.setProperty('--rx', `${(-y * 2.4).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(x * 2.4).toFixed(2)}deg`);
      });
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => card && reset(card));
}

// Copy buttons, announced to screen readers, with a brief colour confirmation.
const copyButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-copy], [data-copy-from]')];
if (copyButtons.length > 0) {
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  for (const button of copyButtons) {
    const label = button.textContent;
    let timer = 0;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      const source = button.dataset.copyFrom ? document.getElementById(button.dataset.copyFrom) : null;
      const text = source ? (source.textContent ?? '').trim() : (button.dataset.copy ?? '');
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = t('Copied', 'Copiado');
        button.dataset.done = '';
        live.textContent = t('Copied to the clipboard', 'Copiado para a área de transferência');
      } catch {
        button.textContent = t('Press Ctrl+C', 'Prima Ctrl+C');
      }
      timer = window.setTimeout(() => {
        button.textContent = label;
        delete button.dataset.done;
      }, 1600);
    });
  }
}



// The outgoing half of a card → hero morph (main.ts handles the incoming half, which must be ready
// before the next page's first paint). Navigations happen well after this idle chunk has loaded.
const MORPH_KEY = 'vivia-morph';
let morphFrom: HTMLAnchorElement | null = null;
document.addEventListener('click', (event) => {
  morphFrom = (event.target as Element).closest<HTMLAnchorElement>('a[data-morph]');
});
window.addEventListener('pageswap', ((event: Event & { viewTransition?: ViewTransition; activation?: { entry?: { url: string } } }) => {
  const to = event.activation?.entry?.url;
  if (!event.viewTransition || !morphFrom || !to || new URL(to).pathname !== morphFrom.pathname) return;
  const source = morphFrom.querySelector<HTMLElement>('[data-morph-source]') ?? morphFrom;
  source.style.viewTransitionName = 'morph';
  try {
    sessionStorage.setItem(MORPH_KEY, morphFrom.pathname);
  } catch {
    // No morph on the other side; the page still cross-fades.
  }
}) as EventListener);

export {};

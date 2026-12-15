/**
 * Work & Services interactions:
 * 1. Phones and tablets (<= 960px): Technology (+ Our projects) and Online presence share one card
 *    with an ARIA tab list on top. Wider screens and no-JS visitors show both pillars side by side.
 * 2. Online presence live preview: hovering, focusing, or tapping any offering card or stage tab
 *    switches the colour-synced ServiceVisual stage. While on screen and idle (with motion on), it
 *    cycles calmly through all three offerings and pauses as soon as the visitor interacts.
 */
import { motionPaused, onMotionChange } from './motion';

const narrow = window.matchMedia('(max-width: 960px)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

for (const root of document.querySelectorAll<HTMLElement>('[data-offers]')) {
  const list = root.querySelector<HTMLElement>('[role="tablist"]');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') ?? ''));
  if (!list || tabs.length === 0 || panels.some((panel) => !panel)) continue;
  let active = location.hash === '#online-presence' && tabs.length > 1 ? 1 : 0;

  const render = () => {
    const tabbed = narrow.matches;
    root.toggleAttribute('data-tabbed', tabbed);
    root.dataset.active = String(active);
    list.hidden = !tabbed;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
    });
    panels.forEach((panel, i) => {
      const off = tabbed && i !== active;
      panel!.toggleAttribute('data-off', off);
      panel!.inert = off;
      if (tabbed) {
        panel!.setAttribute('role', 'tabpanel');
        panel!.setAttribute('aria-labelledby', tabs[i].id);
      } else {
        panel!.removeAttribute('role');
        panel!.setAttribute('aria-labelledby', panel!.dataset.heading ?? '');
      }
    });
  };

  const select = (i: number, focus = false) => {
    root.dataset.ready = '1';
    active = (i + tabs.length) % tabs.length;
    render();
    if (focus) tabs[active].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const to = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 } as Record<string, number>)[event.key];
      if (to === undefined) return;
      event.preventDefault();
      select(to, true);
    });
  });

  narrow.addEventListener('change', render);
  render();
}

for (const demo of document.querySelectorAll<HTMLElement>('[data-presence-demo]')) {
  const stage = demo.querySelector<HTMLElement>('[data-presence-stage]');
  const triggers = [...demo.querySelectorAll<HTMLElement>('[data-presence-item]')];
  const slides = [...demo.querySelectorAll<HTMLElement>('[data-presence-slide]')];
  const ids = slides.map((s) => s.dataset.presenceSlide).filter((id): id is string => Boolean(id));
  if (triggers.length === 0 || ids.length === 0) continue;

  let current = ids[0];
  let held = false;
  let visible = false;
  let timer = 0;

  const activate = (id: string) => {
    current = id;
    if (stage) stage.dataset.activeItem = id;
    for (const el of triggers) {
      const on = el.dataset.presenceItem === id;
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(on));
      else el.classList.toggle('is-active', on);
    }
    for (const slide of slides) slide.classList.toggle('is-active', slide.dataset.presenceSlide === id);
  };

  const stopAuto = () => {
    window.clearInterval(timer);
    timer = 0;
  };

  const syncAuto = () => {
    stopAuto();
    if (!visible || held || motionPaused()) return;
    timer = window.setInterval(() => {
      const next = ids[(ids.indexOf(current) + 1) % ids.length];
      activate(next);
    }, 5600);
  };

  const userPick = (id: string) => {
    held = true;
    stopAuto();
    activate(id);
  };

  for (const el of triggers) {
    const id = el.dataset.presenceItem;
    if (!id) continue;
    if (el.tagName === 'BUTTON') el.addEventListener('click', () => userPick(id));
    el.addEventListener('focus', () => userPick(id));
    el.addEventListener('pointerenter', () => {
      if (finePointer.matches) userPick(id);
    });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAuto();
  }).observe(demo);
  onMotionChange(syncAuto);
  activate(current);
}

export {};

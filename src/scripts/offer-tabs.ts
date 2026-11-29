/**
 * Work & Services interactions:
 * 1. Phones and tablets (<= 960px): Technology (+ Our projects) and Online presence share one card
 *    with a gliding hue switch on top (an ARIA tab list: tap, arrow keys, Home and End). Wider
 *    screens and no-JS visitors show both pillars side by side.
 * 2. Online presence live preview: clicking, focusing or hovering (on fine pointers) any of the
 *    three offerings cross-fades the recessed ServiceVisual stage above them.
 */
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
  const buttons = [...demo.querySelectorAll<HTMLButtonElement>('[data-presence-item]')];
  const slides = [...demo.querySelectorAll<HTMLElement>('[data-presence-slide]')];
  const label = demo.querySelector<HTMLElement>('[data-presence-label]');
  if (buttons.length === 0 || slides.length === 0) continue;

  const activate = (id: string, text?: string) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.presenceItem === id));
    for (const slide of slides) slide.classList.toggle('is-active', slide.dataset.presenceSlide === id);
    if (label && text) label.textContent = text;
  };

  for (const button of buttons) {
    const pick = () => {
      const id = button.dataset.presenceItem;
      if (id) activate(id, button.dataset.label);
    };
    button.addEventListener('click', pick);
    button.addEventListener('focus', pick);
    button.addEventListener('pointerenter', () => {
      if (finePointer.matches) pick();
    });
  }
}

export {};

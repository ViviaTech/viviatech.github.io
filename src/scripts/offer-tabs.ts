/**
 * Work & Services on phones and tablets: the two service panels share one card, with a switch at its
 * top (an ARIA tab list: click, or arrow keys, Home and End). Wider screens, and pages without the
 * script, show both panels. The panels stay stacked in one grid cell, so switching never moves the
 * page below; the one not shown is faded out and inert.
 */
const narrow = window.matchMedia('(max-width: 900px)');

for (const root of document.querySelectorAll<HTMLElement>('[data-offers]')) {
  const list = root.querySelector<HTMLElement>('[role="tablist"]');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') ?? ''));
  if (!list || tabs.length === 0 || panels.some((panel) => !panel)) continue;
  let active = 0;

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

export {};

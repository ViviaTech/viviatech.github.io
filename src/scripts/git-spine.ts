/**
 * The Git Visualizer page as a repository (components/project/GitSpine.astro). Each [data-commit]
 * section is a commit on main, each [data-branch] block a side topic that forks and merges back, and
 * the [data-next] panel is where a last branch leaves for the next project. HEAD is the section being
 * read. The line is drawn in the left margin (wide screens); the log jumper works everywhere.
 */
const product = document.querySelector<HTMLElement>('.product--git-visualizer');
const svg = document.querySelector<SVGSVGElement>('[data-spine-svg]');
const NS = 'http://www.w3.org/2000/svg';

interface SpineNode {
  el: HTMLElement;
  y: number;
  msg: string;
  tag?: string;
  next: boolean;
}

if (product && svg) {
  let nodes: SpineNode[] = [];
  let branches: { id: string; name: string; y0: number; y1: number }[] = [];
  let x = 0;
  let show = false;
  let labels = false;
  let head = '';
  let nextPoint: [number, number] | null = null;
  let lit: SVGPathElement | null = null;
  let litLength = 0;
  let mainEnd = 0;
  const headMsg = document.querySelector<HTMLElement>('[data-head-msg]');

  const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    if (text) e.textContent = text;
    svg!.append(e);
    return e;
  };

  function measure() {
    const top = product!.getBoundingClientRect().top + window.scrollY;
    const container = product!.querySelector<HTMLElement>('.psec .container');
    if (!container) return;
    const box = container.getBoundingClientRect();
    const contentLeft = box.left + parseFloat(getComputedStyle(container).paddingLeft);
    x = Math.round(contentLeft - 26);
    show = window.innerWidth >= 1100 && x >= 18;
    labels = x >= 132;
    nodes = [...document.querySelectorAll<HTMLElement>('[data-commit]')].map((section) => {
      const anchor = section.querySelector<HTMLElement>('.eyebrow, .intro__kicker') ?? section;
      const r = anchor.getBoundingClientRect();
      return { el: section, y: Math.round(r.top + window.scrollY - top + r.height / 2), msg: section.dataset.commit ?? '', tag: section.dataset.tag, next: section.hasAttribute('data-next') };
    });
    branches = [...document.querySelectorAll<HTMLElement>('[data-branch]')].map((b) => {
      const r = b.getBoundingClientRect();
      return { id: b.id, name: b.dataset.branch ?? '', y0: Math.round(r.top + window.scrollY - top - 6), y1: Math.round(r.bottom + window.scrollY - top + 6) };
    });
    draw();
  }

  function draw() {
    svg!.replaceChildren();
    svg!.setAttribute('viewBox', `0 0 ${product!.clientWidth} ${product!.clientHeight}`);
    if (!show || nodes.length < 2) return;
    const main = nodes.filter((n) => !n.next);
    const first = main[0].y;
    mainEnd = main[main.length - 1].y;
    el('path', { class: 'spine__main', d: `M${x} ${first}V${mainEnd}` });
    lit = el('path', { class: 'spine__lit', d: `M${x} ${first}V${mainEnd}` });
    litLength = mainEnd - first;
    lit.setAttribute('stroke-dasharray', `${litLength} ${litLength}`);
    lit.setAttribute('stroke-dashoffset', String(litLength));

    // Side topics: a lane that forks right beside the block and merges back after it.
    const lane = x + 14;
    for (const b of branches) {
      el('path', { class: 'spine__branch', d: `M${x} ${b.y0}C${x} ${b.y0 + 16} ${lane} ${b.y0 + 8} ${lane} ${b.y0 + 26}V${b.y1 - 26}C${lane} ${b.y1 - 8} ${x} ${b.y1 - 16} ${x} ${b.y1}` });
      el('circle', { class: 'spine__node spine__node--branch', cx: lane, cy: b.y0 + 34, r: 3.5 });
      el('circle', { class: 'spine__node', cx: x, cy: b.y1, r: 3.5 });
      if (labels) el('text', { class: 'spine__label spine__label--branch', x: x - 14, y: b.y0 + 38, 'text-anchor': 'end' }, b.name);
    }

    // The last branch leaves main for the next project, into its panel's edge.
    const next = nodes.find((n) => n.next);
    if (next) {
      const card = next.el.querySelector<HTMLElement>('.next__card') ?? next.el;
      const r = card.getBoundingClientRect();
      const top = product!.getBoundingClientRect().top;
      const cy = Math.round(r.top - top + r.height / 2);
      const cx = Math.round(r.left - product!.getBoundingClientRect().left);
      el('path', { class: 'spine__next', d: `M${x} ${mainEnd}V${cy - 30}C${x} ${cy - 8} ${x + 8} ${cy} ${cx} ${cy}` });
      nextPoint = [cx, cy];
      el('circle', { class: 'spine__node spine__node--branch', cx, cy, r: 4 });
      if (labels) el('text', { class: 'spine__label spine__label--branch', x: x - 14, y: cy - 34, 'text-anchor': 'end' }, 'atom-plasma');
    }

    main.forEach((n, i) => {
      el('circle', { class: 'spine__node', cx: x, cy: n.y, r: 5, 'data-i': i });
      if (labels && n.tag) el('text', { class: 'spine__label spine__label--tag', x: x - 14, y: n.y + 4, 'text-anchor': 'end', 'data-tag-label': i }, `tag: ${n.tag}`);
    });
    el('circle', { class: 'spine__ring', cx: x, cy: first, r: 10, 'data-ring': '' });
    if (labels) el('text', { class: 'spine__label spine__label--head', x: x - 14, y: first + 4, 'text-anchor': 'end', 'data-head-label': '' }, 'HEAD → main');
    head = '';
    update();
  }

  /** HEAD: the section being read, a side topic's branch while reading it, or the way to the next project. */
  function update() {
    const main = nodes.filter((n) => !n.next);
    if (!main.length) return;
    const top = product!.getBoundingClientRect().top + window.scrollY;
    const at = window.scrollY + window.innerHeight * 0.45 - top;
    let i = 0;
    while (i < main.length - 1 && main[i + 1].y <= at) i++;
    const branch = branches.find((b) => at >= b.y0 && at <= b.y1);
    const next = nodes.find((n) => n.next);
    const onNext = Boolean(next && at >= next.y - window.innerHeight * 0.25);
    const ref = onNext ? 'atom-plasma' : branch ? branch.name : 'main';
    const key = `${i}:${ref}`;
    if (key === head) return;
    head = key;
    if (headMsg) headMsg.textContent = onNext ? next!.msg : branch ? branch.name : main[i].msg;
    const entry = onNext ? 'next' : branch ? branch.id : main[i].el.id;
    document.querySelectorAll('[data-gitlog-list] li').forEach((li) => li.classList.toggle('is-head', (li as HTMLElement).dataset.entry === entry));
    if (!show) return;
    const y = main[i].y;
    lit?.setAttribute('stroke-dashoffset', String(litLength - (y - main[0].y)));
    svg!.querySelectorAll<SVGCircleElement>('.spine__node[data-i]').forEach((c) => {
      const k = Number(c.dataset.i);
      c.classList.toggle('is-past', k < i || (k === i && ref !== 'main'));
      c.classList.toggle('is-head', k === i && ref === 'main');
    });
    // The ring sits on HEAD: a commit on main, the side topic's branch, or the branch to the next project.
    const [rx, ry] = onNext && nextPoint ? nextPoint : branch ? [x + 14, branch.y0 + 34] : [x, y];
    const ring = svg!.querySelector<SVGCircleElement>('[data-ring]');
    ring?.setAttribute('cx', String(rx));
    ring?.setAttribute('cy', String(ry));
    const label = svg!.querySelector<SVGTextElement>('[data-head-label]');
    if (label) {
      label.textContent = `HEAD → ${ref}`;
      // HEAD and a tag (or a branch name) at the same height: HEAD goes just above.
      const crowded = ref !== 'main' || Boolean(main[i].tag);
      label.setAttribute('y', String(ry + (crowded ? -14 : 4)));
    }
  }

  let queued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    },
    { passive: true },
  );
  let timer = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(measure, 150);
  }).observe(product);
  // Images and fonts settle the layout: measure again once everything has loaded.
  window.addEventListener('load', measure, { once: true });
  measure();
  // The HEAD chip appears once the reader has left the hero (it would sit on the stage there).
  const hero = document.getElementById('top');
  if (hero) new IntersectionObserver(([e]) => document.documentElement.classList.toggle('gitlog-ready', !e.isIntersecting)).observe(hero);
  else document.documentElement.classList.add('gitlog-ready');
}

// ---- The log jumper: `/` opens it; j/k or the arrows move; Enter checks out (scrolls there).
const dialog = document.querySelector<HTMLDialogElement>('[data-gitlog]');
if (dialog) {
  const filter = dialog.querySelector<HTMLInputElement>('[data-gitlog-filter]')!;
  const items = () => [...dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li')].filter((li) => !li.hidden);
  const open = () => {
    if (dialog.open) return;
    filter.value = '';
    dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li').forEach((li) => (li.hidden = false));
    dialog.showModal();
    filter.focus();
  };
  document.querySelector('[data-gitlog-open]')?.addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as Element).closest('input, textarea, select, [contenteditable], iframe, dialog')) return;
    e.preventDefault();
    open();
  });
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li').forEach((li) => (li.hidden = Boolean(q) && !li.textContent!.toLowerCase().includes(q)));
  });
  dialog.addEventListener('keydown', (e) => {
    const list = items();
    const links = list.map((li) => li.querySelector('a')!);
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    // Enter in the filter checks out the first match.
    if (e.key === 'Enter' && e.target === filter && links[0]) {
      e.preventDefault();
      links[0].click();
      return;
    }
    const step = e.key === 'j' || e.key === 'ArrowDown' ? 1 : e.key === 'k' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step || (e.target === filter && (e.key === 'j' || e.key === 'k'))) return;
    e.preventDefault();
    links[at < 0 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length]?.focus();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as Element).closest('a')) dialog.close();
  });
}

export {};

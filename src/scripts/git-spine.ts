/**
 * Rebuilt Git Visualizer repository spine (components/project/GitSpine.astro):
 * - Measures [data-commit] sections and [data-branch] side blocks, drawing a crisp 45° angular Git
 *   graph in the left margin on wide viewports (>= 1120px) with clickable commit nodes.
 * - Tracks HEAD as the reader scrolls, updating the active lit rail, ring position, bottom-right
 *   HEAD pill (short hash + commit name), and the searchable `/` git log dialog.
 */
const product = document.querySelector<HTMLElement>('.product--git-visualizer');
const svg = document.querySelector<SVGSVGElement>('[data-spine-svg]');
const NS = 'http://www.w3.org/2000/svg';

interface SpineNode {
  el: HTMLElement;
  id: string;
  y: number;
  hash: string;
  msg: string;
  tag?: string;
  next: boolean;
}

interface BranchSpan {
  id: string;
  name: string;
  isFix: boolean;
  y0: number;
  y1: number;
}

if (product && svg) {
  let nodes: SpineNode[] = [];
  let branches: BranchSpan[] = [];
  let x = 0;
  let show = false;
  let labels = false;
  let head = '';
  let mainFirst = 0;
  let mainEnd = 0;
  let lit: SVGPathElement | null = null;
  let litLength = 0;
  let ring: SVGCircleElement | null = null;

  const headMsg = document.querySelector<HTMLElement>('[data-head-msg]');
  const headHash = document.querySelector<HTMLElement>('[data-head-hash]');

  const make = <K extends keyof SVGElementTagNameMap>(
    parent: Element,
    tag: K,
    attrs: Record<string, string | number>,
    text?: string,
  ) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    if (text) e.textContent = text;
    parent.append(e);
    return e;
  };

  function measure() {
    const top = product!.getBoundingClientRect().top + window.scrollY;
    const container = product!.querySelector<HTMLElement>('.psec .container');
    if (!container) return;
    const box = container.getBoundingClientRect();
    const contentLeft = box.left + parseFloat(getComputedStyle(container).paddingLeft);
    x = Math.round(contentLeft - 28);
    show = window.innerWidth >= 1120 && x >= 22;
    labels = x >= 116;

    nodes = [...document.querySelectorAll<HTMLElement>('[data-commit]')].map((section) => {
      const anchor = section.querySelector<HTMLElement>('.commit-bar, h2, .intro__kicker') ?? section;
      const r = anchor.getBoundingClientRect();
      return {
        el: section,
        id: section.id,
        y: Math.round(r.top + window.scrollY - top + r.height / 2),
        hash: section.dataset.hash ?? '',
        msg: section.dataset.commit ?? '',
        tag: section.dataset.tag,
        next: section.hasAttribute('data-next'),
      };
    });

    branches = [...document.querySelectorAll<HTMLElement>('[data-branch]')].map((b) => {
      const r = b.getBoundingClientRect();
      const name = b.dataset.branch ?? '';
      return {
        id: b.id,
        name,
        isFix: name.startsWith('fix/'),
        y0: Math.round(r.top + window.scrollY - top - 8),
        y1: Math.round(r.bottom + window.scrollY - top + 8),
      };
    });

    draw();
    syncHead();
  }

  function draw() {
    svg!.replaceChildren();
    svg!.setAttribute('viewBox', `0 0 ${product!.clientWidth} ${product!.clientHeight}`);
    if (!show || nodes.length < 2) return;

    const main = nodes.filter((n) => !n.next);
    if (main.length < 2) return;
    mainFirst = main[0].y;
    mainEnd = main[main.length - 1].y;

    // Main trunk + active scroll-lit overlay
    make(svg!, 'path', { class: 'spine__main', d: `M${x} ${mainFirst}V${mainEnd}` });
    lit = make(svg!, 'path', { class: 'spine__lit', d: `M${x} ${mainFirst}V${mainEnd}` });
    litLength = Math.max(1, mainEnd - mainFirst);
    lit.setAttribute('stroke-dasharray', `${litLength} ${litLength}`);
    lit.setAttribute('stroke-dashoffset', String(litLength));

    // Side branches: crisp 45° fork and 45° merge back onto main
    const laneOffset = 14;
    const lane = x + laneOffset;
    for (const b of branches) {
      const cls = b.isFix ? 'spine__branch spine__branch--fix' : 'spine__branch';
      const nodeCls = b.isFix ? 'spine__node spine__node--fix' : 'spine__node spine__node--branch';
      const lblCls = b.isFix ? 'spine__label spine__label--fix' : 'spine__label spine__label--branch';
      const d = `M${x} ${b.y0}L${lane} ${b.y0 + laneOffset}V${b.y1 - laneOffset}L${x} ${b.y1}`;
      make(svg!, 'path', { class: cls, d });
      const link = make(svg!, 'a', { class: 'spine__link', href: `#${b.id}` });
      make(link, 'circle', { class: 'spine__hit', cx: lane, cy: b.y0 + laneOffset + 16, r: 12 });
      make(link, 'circle', { class: nodeCls, cx: lane, cy: b.y0 + laneOffset + 16, r: 3.5 });
      make(svg!, 'circle', { class: 'spine__node', cx: x, cy: b.y1, r: 3.2 });
      if (labels) {
        make(link, 'text', { class: lblCls, x: x - 14, y: b.y0 + laneOffset + 20, 'text-anchor': 'end' }, b.name);
      }
    }

    // Final checkout branch into NextProject
    const next = nodes.find((n) => n.next);
    if (next) {
      const card = next.el.querySelector<HTMLElement>('.next__card') ?? next.el;
      const r = card.getBoundingClientRect();
      const top = product!.getBoundingClientRect().top;
      const cy = Math.round(r.top - top + r.height / 2);
      const cx = Math.round(r.left - product!.getBoundingClientRect().left);
      const bend = Math.min(18, Math.max(8, cx - x));
      make(svg!, 'path', {
        class: 'spine__next',
        d: `M${x} ${mainEnd}V${cy - bend}L${x + bend} ${cy}H${cx}`,
      });
      make(svg!, 'circle', { class: 'spine__node spine__node--branch', cx, cy, r: 4 });
      if (labels) {
        make(svg!, 'text', { class: 'spine__label spine__label--branch', x: x - 14, y: cy - bend - 6, 'text-anchor': 'end' }, 'atom-desktop');
      }
    }

    // Clickable commit nodes on main
    for (const n of main) {
      const link = make(svg!, 'a', { class: 'spine__link', href: `#${n.id}`, 'data-spine-id': n.id });
      make(link, 'circle', { class: 'spine__hit', cx: x, cy: n.y, r: 13 });
      make(link, 'circle', { class: 'spine__node', cx: x, cy: n.y, r: 4.2, 'data-node-id': n.id });
      if (labels) {
        if (n.tag) {
          make(link, 'text', { class: 'spine__label spine__label--tag', x: x - 14, y: n.y - 4, 'text-anchor': 'end' }, n.tag);
          if (n.hash) {
            make(link, 'text', { class: 'spine__hash', x: x - 14, y: n.y + 10, 'text-anchor': 'end', 'data-hash-id': n.id }, n.hash);
          }
        } else if (n.hash) {
          make(link, 'text', { class: 'spine__hash', x: x - 14, y: n.y + 4, 'text-anchor': 'end', 'data-hash-id': n.id }, n.hash);
        }
      }
    }

    // Active HEAD ring that glides along main
    ring = make(svg!, 'circle', { class: 'spine__ring', cx: x, cy: 0, r: 8.5 });
  }

  function syncHead() {
    const main = nodes.filter((n) => !n.next);
    if (main.length === 0) return;

    const top = product!.getBoundingClientRect().top + window.scrollY;
    const probe = window.scrollY + window.innerHeight * 0.34 - top;
    let active = main[0];
    for (const n of main) {
      if (n.y <= probe) active = n;
    }

    if (active.id !== head) {
      head = active.id;
      if (headMsg) headMsg.textContent = active.msg;
      if (headHash && active.hash) headHash.textContent = active.hash;

      // Move HEAD badge inside git log dialog
      const dialogList = document.querySelector('[data-gitlog-list]');
      if (dialogList) {
        const pill = dialogList.querySelector<HTMLElement>('[data-head-pill]');
        dialogList.querySelectorAll<HTMLLIElement>('li').forEach((li) => {
          const isCur = li.dataset.entry === head;
          li.classList.toggle('is-head', isCur);
          if (isCur && pill) li.querySelector('[data-refs]')?.prepend(pill);
        });
      }
    }

    if (show && lit) {
      const covered = Math.max(0, Math.min(litLength, active.y - mainFirst));
      lit.setAttribute('stroke-dashoffset', String(litLength - covered));
      svg!.querySelectorAll<SVGCircleElement>('[data-node-id]').forEach((c) => {
        const node = main.find((n) => n.id === c.dataset.nodeId);
        c.classList.toggle('is-head', c.dataset.nodeId === head);
        c.classList.toggle('is-past', Boolean(node && node.y <= active.y));
      });
      svg!.querySelectorAll<SVGTextElement>('[data-hash-id]').forEach((t) => {
        t.classList.toggle('is-head', t.dataset.hashId === head);
      });
      if (ring) ring.setAttribute('transform', `translate(0 ${active.y})`);
    }
  }

  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      syncHead();
    });
  };

  const ro = new ResizeObserver(() => measure());
  ro.observe(product);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure, { once: true });
  measure();
}

// Interactive git log dialog (open via button or `/` key)
const dialog = document.querySelector<HTMLDialogElement>('[data-gitlog]');
const openBtn = document.querySelector<HTMLButtonElement>('[data-gitlog-open]');
const filter = document.querySelector<HTMLInputElement>('[data-gitlog-filter]');

if (dialog && openBtn && filter) {
  const items = () => [...dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li')].filter((li) => !li.hidden);

  const open = () => {
    filter.value = '';
    dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li').forEach((li) => (li.hidden = false));
    dialog.showModal();
    filter.focus();
  };

  openBtn.addEventListener('click', open);

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || dialog.open) return;
    const tag = (e.target as Element | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable) return;
    e.preventDefault();
    open();
  });

  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    dialog.querySelectorAll<HTMLLIElement>('[data-gitlog-list] li').forEach((li) => {
      li.hidden = Boolean(q) && !li.textContent!.toLowerCase().includes(q);
    });
  });

  dialog.addEventListener('keydown', (e) => {
    const list = items();
    const links = list.map((li) => li.querySelector('a')!);
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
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

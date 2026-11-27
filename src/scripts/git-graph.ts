/**
 * Git Visualizer's concept graph: the drawing-in (once, when it opens or comes into view) and the
 * lineage highlight (hover, focus or tap a commit: its ancestors stay lit). Captions listen for the
 * `gg-focus` event.
 */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll<SVGSVGElement>('svg[data-git-graph]').forEach((svg) => {
  const mode = svg.dataset.draw;
  if (mode) {
    const done = () => svg.classList.add('is-drawn');
    const play = () => {
      if (reduced) return done();
      svg.classList.add('is-playing');
      window.setTimeout(() => {
        svg.classList.remove('is-playing');
        done();
      }, Number(svg.dataset.span ?? 2.6) * 1000);
    };
    if (mode === 'load') play();
    else {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          play();
        },
        { threshold: 0.3 },
      );
      observer.observe(svg);
    }
  }

  const nodes = [...svg.querySelectorAll<SVGGElement>('.gg-node[tabindex]')];
  if (nodes.length === 0) return;
  const edges = [...svg.querySelectorAll<SVGPathElement>('.gg-edge')];
  const parents = new Map<string, string[]>();
  for (const e of edges) parents.set(e.dataset.to!, [...(parents.get(e.dataset.to!) ?? []), e.dataset.from!]);

  const lineage = (id: string, seen = new Set<string>()) => {
    if (seen.has(id)) return seen;
    seen.add(id);
    for (const p of parents.get(id) ?? []) lineage(p, seen);
    return seen;
  };

  let locked: string | null = null;
  const focus = (id: string | null) => {
    const line = id ? lineage(id) : new Set<string>();
    for (const n of nodes) n.classList.toggle('is-lineage', line.has(n.dataset.id!));
    for (const e of edges) e.classList.toggle('is-lineage', line.has(e.dataset.to!) && line.has(e.dataset.from!));
    if (id) svg.dataset.focus = id;
    else delete svg.dataset.focus;
    const text = id ? nodes.find((n) => n.dataset.id === id)?.dataset.describe : null;
    svg.dispatchEvent(new CustomEvent('gg-focus', { bubbles: true, detail: text }));
  };

  const release = () => {
    locked = null;
    focus(null);
  };
  // A traced commit stays lit until another tap anywhere off a commit, or Escape.
  document.addEventListener('click', (event) => {
    if (locked && !(event.target as Element).closest('.gg-node')) release();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && locked) release();
  });

  for (const node of nodes) {
    node.addEventListener('pointerenter', () => !locked && focus(node.dataset.id!));
    node.addEventListener('pointerleave', () => !locked && focus(null));
    node.addEventListener('focus', () => focus(node.dataset.id!));
    node.addEventListener('blur', () => !locked && focus(null));
    const toggle = () => {
      locked = locked === node.dataset.id ? null : node.dataset.id!;
      focus(locked);
    };
    node.addEventListener('click', toggle);
    node.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      toggle();
    });
  }
});

export {};

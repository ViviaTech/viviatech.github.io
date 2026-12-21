/** Starts every wall on the page. Each kind's code loads only where it is used. */
import { patternWall } from './pattern-wall';

export function start() {
  const each = (kind: string, run: (el: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(`[data-wall="${kind}"]`).forEach(run);

  each('hero', patternWall);
  each('head', patternWall);
  each('project', patternWall);
  if (document.querySelector('[data-wall="lost"]')) import('./lost').then((m) => each('lost', m.lost));
  if (document.querySelector('[data-maker]')) import('./maker').then((m) => m.start());

  // Walls further down are set up as they come near, so the first screen has the GPU to itself.
  const near = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        near.unobserve(entry.target);
        const el = entry.target as HTMLElement;
        if (el.dataset.wall === 'close') patternWall(el);
        if (el.dataset.wall === 'frieze') import('./frieze').then((m) => m.frieze(el));
        if (el.dataset.wall === 'turn') import('./turn').then((m) => m.turnBand(el));
        if (el.dataset.wall === 'stage') import('./stage').then((m) => m.stage(el));
      }
    },
    { rootMargin: '700px 0px' },
  );
  for (const kind of ['close', 'frieze', 'turn', 'stage']) each(kind, (el) => near.observe(el));
}

/**
 * Page views and the brief's conversion events. Anything with `data-track="event"` reports a
 * click; `data-track-where` adds where on the page it happened. See src/scripts/track.ts.
 */
import { track } from './track';

track();

document.addEventListener(
  'click',
  (event) => {
    const element = (event.target as Element).closest<HTMLElement>('[data-track]');
    if (!element?.dataset.track) return;
    const where = element.dataset.trackWhere;
    track(element.dataset.track, where ? { where } : undefined);
  },
  { capture: true },
);

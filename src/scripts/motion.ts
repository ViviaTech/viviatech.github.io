/**
 * Site-wide reduced-motion helper. Everything that animates on its own (the circuit,
 * Logo Flight, card tours, service diagrams) reads OS `prefers-reduced-motion` from here.
 */

const query = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<(paused: boolean) => void>();

/** True when nothing should move on its own. */
export function motionPaused() {
  return query.matches;
}

/** The system setting: transitions are hard cuts under reduced motion. */
export const prefersReducedMotion = () => query.matches;

/** Calls back whenever the OS reduced-motion preference changes. Returns an unsubscribe function. */
export function onMotionChange(listener: (paused: boolean) => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

query.addEventListener('change', () => {
  const paused = query.matches;
  for (const listener of listeners) listener(paused);
});

/**
 * The site's one motion switch. The system's reduced-motion setting decides the default; a visitor's
 * own choice (any Motion button) wins from then on and is remembered. Everything that moves by
 * itself (the circuit, the Aperture, tours) listens here, and <html data-motion> lets CSS follow.
 *
 * Windows turns reduced motion on for "best performance" tuning, which many gaming PCs use, so the
 * toggle lets anyone choose for themselves.
 */

import { t } from '../i18n/client';

const KEY = 'vivia-motion';
const query = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<(paused: boolean) => void>();

// Storage can throw in private windows or with site data blocked.
function saved() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** True when nothing should move on its own. */
export function motionPaused() {
  const choice = saved();
  return choice ? choice === 'paused' : query.matches;
}

/** The system setting alone: transitions are hard cuts under it, whatever the switch says. */
export const prefersReducedMotion = () => query.matches;

function apply() {
  const paused = motionPaused();
  document.documentElement.dataset.motion = paused ? 'paused' : 'on';
  for (const listener of listeners) listener(paused);
}

export function setMotionPaused(paused: boolean) {
  try {
    localStorage.setItem(KEY, paused ? 'paused' : 'playing');
  } catch {
    // The choice just won't be remembered.
  }
  apply();
}

/** Calls back on every change (not immediately). Returns an unsubscribe function. */
export function onMotionChange(listener: (paused: boolean) => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

query.addEventListener('change', apply);

// Another tab changed it: follow.
window.addEventListener('storage', (event) => {
  if (event.key === KEY) apply();
});

/** Wire every [data-motion-toggle] button on the page (aria-pressed = motion is paused). */
function render(paused: boolean) {
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((toggle) => {
    // The accessible name starts with what the button shows ("Motion…"), then says what it does.
    const label = paused
      ? t('Motion paused. Play animations', 'Animação em pausa. Retomar animações')
      : t('Motion on. Pause animations', 'Animação ligada. Pausar animações');
    toggle.dataset.paused = String(paused);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.hidden = false;
  });
}

let wired = false;
export function wireMotionToggles() {
  if (wired) return;
  wired = true;
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((toggle) =>
    toggle.addEventListener('click', () => setMotionPaused(!motionPaused())),
  );
  listeners.add(render);
  render(motionPaused());
  document.documentElement.dataset.motion = motionPaused() ? 'paused' : 'on';
}

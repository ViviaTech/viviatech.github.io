/**
 * Site-wide motion switch. Animations play by default — even on Windows systems that silently
 * enable `prefers-reduced-motion: reduce` under performance profiles — and pause whenever a
 * visitor clicks the Motion toggle (remembered in localStorage across visits and tabs).
 * Everything that moves by itself (the walls, tours, CSS) reads from here.
 */
import { t } from '../i18n/client';

const KEY = 'vivia-motion';
const query = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<(paused: boolean) => void>();
let fallbackPaused: boolean | null = null;

function saved() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** True only when the visitor explicitly paused animations via the motion button. */
export function motionPaused() {
  const s = saved();
  if (s === 'paused') return true;
  if (s === 'playing') return false;
  return fallbackPaused ?? false;
}

/**
 * True when big movement shouldn't start by itself: the system asks for reduced motion and the visitor
 * hasn't answered with the site's own switch. The wall is then laid at once and only turns when asked.
 */
export const motionCalm = () => motionPaused() || (query.matches && saved() === null);

function apply() {
  const paused = motionPaused();
  document.documentElement.dataset.motion = paused ? 'paused' : 'on';
  for (const listener of listeners) listener(paused);
}

export function setMotionPaused(paused: boolean) {
  fallbackPaused = paused;
  try {
    localStorage.setItem(KEY, paused ? 'paused' : 'playing');
  } catch {
    // Storage blocked: change still applies to the current page via fallbackPaused.
  }
  apply();
}

/** Calls back whenever the visitor toggles motion (or another tab changes it). */
export function onMotionChange(listener: (paused: boolean) => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

window.addEventListener('storage', (event) => {
  if (event.key === KEY) apply();
});

function render(paused: boolean) {
  const label = paused
    ? t('Animations paused. Resume animations', 'Animações em pausa. Retomar animações')
    : t('Animations on. Pause animations', 'Animações ligadas. Pausar animações');
  const stateText = paused ? t('Paused', 'Pausa') : t('On', 'Ativo');
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    btn.dataset.paused = String(paused);
    btn.setAttribute('aria-pressed', String(paused));
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.hidden = false;
    const state = btn.querySelector<HTMLElement>('[data-motion-state]');
    if (state) state.textContent = stateText;
  });
}

let wired = false;
export function wireMotionToggles() {
  if (wired) return;
  wired = true;
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => setMotionPaused(!motionPaused())),
  );
  listeners.add(render);
  const paused = motionPaused();
  document.documentElement.dataset.motion = paused ? 'paused' : 'on';
  render(paused);
}

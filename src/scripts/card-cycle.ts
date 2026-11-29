/**
 * The homepage's Atom Plasma card: a slow cross-fade through real desks on different wallpapers,
 * only while it's on screen and not being pointed at, and never under reduced motion.
 */
import { motionPaused, onMotionChange } from './motion';

const INTERVAL = 5500;

document.querySelectorAll<HTMLElement>('[data-card-cycle]').forEach((card) => {
  const frames = [...card.querySelectorAll<HTMLElement>('.pcard__frame')];
  if (frames.length < 2) return;
  let index = 0;
  let timer = 0;
  let inView = false;
  let held = false;

  const step = () => {
    const next = frames[(index + 1) % frames.length];
    const img = next.querySelector('img');
    const ready = img && !img.complete ? new Promise((r) => img.addEventListener('load', r, { once: true })) : Promise.resolve();
    ready.then(() => {
      frames[index].classList.remove('is-active');
      index = (index + 1) % frames.length;
      next.classList.add('is-active');
      card.dataset.look = next.dataset.look;
      schedule();
    });
  };

  function schedule() {
    window.clearTimeout(timer);
    if (inView && !held && !document.hidden && !motionPaused()) timer = window.setTimeout(step, INTERVAL);
  }

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    },
    { threshold: 0.35 },
  ).observe(card);
  const hold = (value: boolean) => {
    held = value;
    schedule();
  };
  card.addEventListener('pointerenter', () => hold(true));
  card.addEventListener('pointerleave', () => hold(false));
  card.addEventListener('focusin', () => hold(true));
  card.addEventListener('focusout', () => hold(false));
  document.addEventListener('visibilitychange', schedule);
  onMotionChange(schedule);
});

export {};

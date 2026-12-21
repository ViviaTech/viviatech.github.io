/**
 * What a project's page says to the wall behind it (scripts/wall/pattern-wall.ts), and the change of
 * capture both project stages share: where the capture stands on tiles they turn over to the next one,
 * and everywhere else the two pictures cross-fade.
 */

type Point = { x: number; y: number };
export type Glazes = readonly [string, string, string, string];

export const SCREEN_EVENT = 'vivia:screen';
export interface ScreenDetail {
  img: HTMLImageElement;
  /** Where on screen the change was asked for; the tiles turn outwards from there. */
  from?: Point;
  done: () => void;
}

export const GLAZE_EVENT = 'vivia:glaze';
export interface GlazeDetail {
  glazes: Glazes;
  from?: Point;
}

/** The page's own glazes (Atom's wallpaper), as set on <html> by whoever themes the page. */
export const glazesNow = () => (document.documentElement.dataset.glazes?.split(' ') as unknown as Glazes | undefined) ?? null;

export function setGlazes(glazes: Glazes, from?: Point) {
  const { dataset } = document.documentElement;
  const next = glazes.join(' ');
  if (dataset.glazes === next) return;
  dataset.glazes = next;
  dispatchEvent(new CustomEvent<GlazeDetail>(GLAZE_EVENT, { detail: { glazes, from } }));
}

export const middleOf = (el?: Element | null): Point | undefined => {
  if (!el) return;
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

/** Load and decode a frame's picture before it is shown. */
export function prepare(frame: HTMLElement) {
  if (!frame.classList.contains('is-active')) frame.classList.add('is-loading');
  const img = frame.querySelector('img')!;
  const loaded = img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }));
  return Promise.race([loaded.then(() => img.decode().catch(() => {})), new Promise((r) => setTimeout(r, 5000))]);
}

/** Put `next` (already prepared) in place of the frame on show. */
export function changeFrame(stage: HTMLElement, frames: HTMLElement[], next: HTMLElement, from?: Point) {
  const current = frames.find((f) => f.classList.contains('is-active'));
  const settle = () => {
    // A later change may have taken over while the tiles were turning.
    if (!next.classList.contains('is-active')) return;
    delete stage.dataset.turning;
    frames.forEach((f) => f !== next && f.classList.remove('is-loading', 'is-leaving'));
  };
  const turned = !stage.dispatchEvent(
    new CustomEvent<ScreenDetail>(SCREEN_EVENT, { cancelable: true, detail: { img: next.querySelector('img')!, from, done: settle } }),
  );
  if (turned) stage.dataset.turning = '';
  current?.classList.remove('is-active');
  current?.classList.add('is-leaving');
  next.classList.remove('is-loading');
  next.classList.add('is-active');
  if (!turned) setTimeout(settle, 950);
}

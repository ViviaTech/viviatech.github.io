/**
 * What the homepage's live logo reacts to, hovered or focused (desktop; LOGO_FLIGHT.md). On the
 * Portuguese commercial homepage: the websites and the videos (light only). On the company homepage: the projects
 * (all three) and the Online presence services lean and turn it toward them; a teammate only changes
 * its light, so the ring around the team stays level, and so does a client's card or logo in Why ViVia. The light runs between the element's --ring-a
 * and --ring-b (set in its CSS). Loaded with the scene, so the page's own script stays small.
 */
import type { Scene } from './scene';

/** A CSS colour as #rrggbb, to 0..1 RGB. */
function rgb(hex: string): [number, number, number] | undefined {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex.trim());
  return m ? ([1, 2, 3].map((k) => parseInt(m[k], 16) / 255) as [number, number, number]) : undefined;
}

export function wireFocus(scene: Scene) {
  const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));
  const centre = (el: Element) => {
    const b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2, b.width, b.height];
  };
  const react = (els: Iterable<HTMLElement>, aim: (el: HTMLElement) => [side: number, lift: number], mix: number) => {
    for (const el of els) {
      const on = () => {
        const css = getComputedStyle(el);
        const a = rgb(css.getPropertyValue('--ring-a'));
        if (!a) return;
        const [side, lift] = aim(el);
        scene.setFocus(side, a, { accent2: rgb(css.getPropertyValue('--ring-b')) ?? a, lift, mix });
      };
      const off = () => scene.setFocus(0);
      el.addEventListener('pointerenter', on);
      el.addEventListener('pointerleave', off);
      el.addEventListener('focusin', on);
      el.addEventListener('focusout', off);
    }
  };
  // Projects: which side of the grid the card is on (the middle one leans a touch right).
  const grid = document.querySelector<HTMLElement>('#projects .projects');
  if (grid)
    react(grid.querySelectorAll<HTMLElement>('.pcard'), (card) => {
      const [gx, , gw] = centre(grid), [cx] = centre(card);
      const dx = (cx - gx) / Math.max(1, gw * 0.33);
      return [Math.abs(dx) < 0.15 ? 0.18 : clamp1(dx), 0];
    }, 0.6);
  // Online presence: toward the service's side of the screen, nodding to its row.
  const list = document.querySelector<HTMLElement>('.presence-list');
  if (list)
    react(list.querySelectorAll<HTMLElement>('[data-presence-item]'), (item) => {
      const [, ly, , lh] = centre(list), [ix, iy] = centre(item);
      return [clamp1((ix - innerWidth / 2) / (innerWidth * 0.33)), clamp1((iy - ly) / Math.max(1, lh / 2))];
    }, 0.65);
  // The team: light only, in each person's two colours.
  react(document.querySelectorAll<HTMLElement>('#about .member'), () => [0, 0], 0.9);
  // Clients (Why ViVia): light only, in their brand colours.
  react(document.querySelectorAll<HTMLElement>('#why [data-client]'), () => [0, 0], 0.9);
  // The Portuguese homepage: a website's window and a video card light it in their colours.
  react(document.querySelectorAll<HTMLElement>('#sites [data-site] .stage'), () => [0, 0], 0.85);
  react(document.querySelectorAll<HTMLElement>('#presenca [data-reel]'), () => [0, 0], 0.8);
}

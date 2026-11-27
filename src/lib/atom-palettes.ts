/**
 * Atom Plasma's wallpaper palettes as page CSS, and the CSP hash helper for generated styles.
 */
import { createHash } from 'node:crypto';
import { LOOKS } from '../data/projects/atomplasma-looks';
import { liftForDark } from './palette';

/**
 * The page tints for each look: Atom's own accents for that wallpaper (`--raw-*`), and the same
 * accents lifted for this site's dark surfaces (`--atom-*`). Keyed on <html data-atom-scene>, so
 * the header, stage and links all follow, and registered @property colours (styles/project.css)
 * let a change of scene glide.
 */
export function lookCss() {
  return LOOKS.map((look) => {
    const [a, b, c] = look.accents.map((hex) => liftForDark(hex).hex);
    const [r1, r2, r3] = look.accents;
    return `[data-atom-scene="${look.id}"]{--atom-1:${a};--atom-2:${b};--atom-3:${c};--raw-1:${r1};--raw-2:${r2};--raw-3:${r3}}`;
  }).join('');
}

/** CSP hash for an inline <style> holding `css`. */
export const styleHash = (css: string): `sha256-${string}` => `sha256-${createHash('sha256').update(css).digest('base64')}`;

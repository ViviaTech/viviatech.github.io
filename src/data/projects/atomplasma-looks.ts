/**
 * The same Atom Plasma desk on six copyright-free photographs (public domain NPS photos, and one CC0
 * photo; credits in WALLPAPERS below), rendered by a sanitized copy of Atom's own showcase tool
 * (Atom Plasma 1.1.2, 2560×1440 at 1.15 scale, 28 Nov 2026): an empty desktop, no personal
 * launchers, games or history (REDESIGN_LOG.md). Each look's mood and accents are the ones Atom's
 * theme engine computed for that wallpaper, as it printed them during the capture. Nothing is retouched.
 */
import aurora from '../../assets/projects/atomplasma/desks/aurora.jpg';
import dunes from '../../assets/projects/atomplasma/desks/dunes.jpg';
import forest from '../../assets/projects/atomplasma/desks/forest.jpg';
import joshua from '../../assets/projects/atomplasma/desks/joshua.jpg';
import milkyway from '../../assets/projects/atomplasma/desks/milkyway.jpg';
import summit from '../../assets/projects/atomplasma/desks/summit.jpg';
import launcherAurora from '../../assets/projects/atomplasma/launcher/aurora.jpg';
import launcherDunes from '../../assets/projects/atomplasma/launcher/dunes.jpg';
import launcherForest from '../../assets/projects/atomplasma/launcher/forest.jpg';
import launcherJoshua from '../../assets/projects/atomplasma/launcher/joshua.jpg';
import launcherMilkyway from '../../assets/projects/atomplasma/launcher/milkyway.jpg';
import launcherSummit from '../../assets/projects/atomplasma/launcher/summit.jpg';
import wallAurora from '../../assets/projects/atomplasma/wallpapers/aurora.jpg';
import wallDunes from '../../assets/projects/atomplasma/wallpapers/dunes.jpg';
import wallForest from '../../assets/projects/atomplasma/wallpapers/forest.jpg';
import wallJoshua from '../../assets/projects/atomplasma/wallpapers/joshua.jpg';
import wallMilkyway from '../../assets/projects/atomplasma/wallpapers/milkyway.jpg';
import wallSummit from '../../assets/projects/atomplasma/wallpapers/summit.jpg';
import type { ImageMetadata } from 'astro';
import { merge, type DeepPartial, type Locale } from '../../i18n/index';

export interface Look {
  id: string;
  label: string;
  /** Atom's mood for this wallpaper. */
  mood: 'neon' | 'soft' | 'light' | 'void' | 'graphite';
  /** Atom's primary, secondary and tertiary accents for this wallpaper. */
  accents: [string, string, string];
  desk: ImageMetadata;
  launcher: ImageMetadata;
  /** The wallpaper itself (1920×1080), for the page's live desktop. */
  wall: ImageMetadata;
  alt: string;
  credit: string;
}

export const LOOKS: Look[] = [
  { id: 'aurora', wall: wallAurora, label: 'Aurora', mood: 'soft', accents: ['#9cd06e', '#9ee083', '#db8ec1'], desk: aurora, launcher: launcherAurora, alt: 'Atom Plasma on the northern lights over a mountain range: green and rose accents', credit: 'C. Adams, NPS (public domain)' },
  { id: 'summit', wall: wallSummit, label: 'Summit', mood: 'soft', accents: ['#acbaf6', '#bfc6ff', '#8fabe2'], desk: summit, launcher: launcherSummit, alt: 'Atom Plasma on a snowy peak above the clouds: periwinkle accents', credit: 'lumoplank (CC0)' },
  { id: 'dunes', wall: wallDunes, label: 'Dunes', mood: 'soft', accents: ['#efa2d0', '#fdb6ad', '#b0a2d2'], desk: dunes, launcher: launcherDunes, alt: 'Atom Plasma on sand dunes at sunrise: pink and peach accents', credit: 'Patrick Myers, NPS (public domain)' },
  { id: 'milkyway', wall: wallMilkyway, label: 'Night sky', mood: 'void', accents: ['#b9bec6', '#81878d', '#d9dfe6'], desk: milkyway, launcher: launcherMilkyway, alt: 'Atom Plasma on the Milky Way over rock arches: quiet silver accents', credit: 'Chris Wonderly, NPS (public domain)' },
  { id: 'forest', wall: wallForest, label: 'Forest', mood: 'light', accents: ['#3b3d40', '#84868a', '#616367'], desk: forest, launcher: launcherForest, alt: 'Atom Plasma on a misty forest: a light interface with graphite accents', credit: 'Jacob W. Frank, NPS (public domain)' },
  { id: 'joshua', wall: wallJoshua, label: 'Sunset', mood: 'soft', accents: ['#deaccb', '#fdb6ac', '#b4a0cf'], desk: joshua, launcher: launcherJoshua, alt: 'Atom Plasma on a desert sunset with a Joshua tree: rose and lilac accents', credit: 'Alessandra Puig-Santana, NPS (public domain)' },
];

const LOOKS_PT: DeepPartial<Look[]> = [
  { label: 'Aurora', alt: 'Atom Plasma sobre a aurora boreal acima de uma cordilheira: tons verdes e rosa', credit: 'C. Adams, NPS (domínio público)' },
  { label: 'Cume', alt: 'Atom Plasma num cume nevado acima das nuvens: tons azul-lavanda', credit: 'lumoplank (CC0)' },
  { label: 'Dunas', alt: 'Atom Plasma em dunas de areia ao nascer do sol: tons rosa e pêssego', credit: 'Patrick Myers, NPS (domínio público)' },
  { label: 'Céu noturno', alt: 'Atom Plasma na Via Láctea sobre arcos rochosos: tons prateados discretos', credit: 'Chris Wonderly, NPS (domínio público)' },
  { label: 'Floresta', alt: 'Atom Plasma numa floresta com nevoeiro: interface clara com tons grafite', credit: 'Jacob W. Frank, NPS (domínio público)' },
  { label: 'Pôr do sol', alt: 'Atom Plasma num pôr do sol no deserto com árvore de Josué: tons rosa e lilás', credit: 'Alessandra Puig-Santana, NPS (domínio público)' },
];

const MERGED_LOOKS_PT = merge(LOOKS, LOOKS_PT);

export const getLooks = (locale: Locale = 'en'): Look[] => (locale === 'pt' ? MERGED_LOOKS_PT : LOOKS);

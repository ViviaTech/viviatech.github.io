/**
 * The same Atom desk on six copyright-free photographs (public domain NPS photos, and one CC0
 * photo; credits in LOOKS below), rendered in an isolated nested KWin + Plasma 6.8 session
 * (Atom Desktop 2.0.0-alpha.2, 2560×1440 at 1.15× scale, 19 Dec 2026): Atom’s own taskbar
 * (`com.viviatech.bar`), live KWin `atom_glass` Liquid Glass islands, full multi-ring orbital
 * launcher, and zero personal data. Each look's mood and accents are the ones Atom's theme engine
 * computed for that wallpaper. Nothing is retouched.
 */
import aurora from '../../assets/projects/atom/desks/aurora.jpg';
import dunes from '../../assets/projects/atom/desks/dunes.jpg';
import joshua from '../../assets/projects/atom/desks/joshua.jpg';
import milkyway from '../../assets/projects/atom/desks/milkyway.jpg';
import snow from '../../assets/projects/atom/desks/snow.jpg';
import summit from '../../assets/projects/atom/desks/summit.jpg';
import launcherAurora from '../../assets/projects/atom/launcher/aurora.jpg';
import launcherDunes from '../../assets/projects/atom/launcher/dunes.jpg';
import launcherJoshua from '../../assets/projects/atom/launcher/joshua.jpg';
import launcherMilkyway from '../../assets/projects/atom/launcher/milkyway.jpg';
import launcherSnow from '../../assets/projects/atom/launcher/snow.jpg';
import launcherSummit from '../../assets/projects/atom/launcher/summit.jpg';
import wallAurora from '../../assets/projects/atom/wallpapers/aurora.jpg';
import wallDunes from '../../assets/projects/atom/wallpapers/dunes.jpg';
import wallJoshua from '../../assets/projects/atom/wallpapers/joshua.jpg';
import wallMilkyway from '../../assets/projects/atom/wallpapers/milkyway.jpg';
import wallSnow from '../../assets/projects/atom/wallpapers/snow.jpg';
import wallSummit from '../../assets/projects/atom/wallpapers/summit.jpg';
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
  { id: 'aurora', wall: wallAurora, label: 'Aurora', mood: 'soft', accents: ['#9cd06e', '#9ee083', '#db8ec1'], desk: aurora, launcher: launcherAurora, alt: 'Atom Desktop on the northern lights over a mountain range: green and rose Liquid Glass islands', credit: 'C. Adams, NPS (public domain)' },
  { id: 'summit', wall: wallSummit, label: 'Summit', mood: 'soft', accents: ['#acbaf6', '#bfc6ff', '#8fabe2'], desk: summit, launcher: launcherSummit, alt: 'Atom Desktop on a snowy peak above the clouds: periwinkle Liquid Glass islands', credit: 'lumoplank (CC0)' },
  { id: 'dunes', wall: wallDunes, label: 'Dunes', mood: 'soft', accents: ['#efa2d0', '#fdb6ad', '#b0a2d2'], desk: dunes, launcher: launcherDunes, alt: 'Atom Desktop on sand dunes at sunrise: pink and peach Liquid Glass islands', credit: 'Patrick Myers, NPS (public domain)' },
  { id: 'milkyway', wall: wallMilkyway, label: 'Night sky', mood: 'void', accents: ['#b9bec6', '#81878d', '#d9dfe6'], desk: milkyway, launcher: launcherMilkyway, alt: 'Atom Desktop on the Milky Way over rock arches: quiet silver Void islands', credit: 'Chris Wonderly, NPS (public domain)' },
  { id: 'snow', wall: wallSnow, label: 'Snowfield', mood: 'light', accents: ['#3b3d40', '#84868a', '#616367'], desk: snow, launcher: launcherSnow, alt: 'Atom Desktop on snowy mountain peaks at sunrise: a crisp light interface with graphite accents', credit: 'Jacob W. Frank, NPS (public domain)' },
  { id: 'joshua', wall: wallJoshua, label: 'Sunset', mood: 'soft', accents: ['#deaccb', '#fdb6ac', '#b4a0cf'], desk: joshua, launcher: launcherJoshua, alt: 'Atom Desktop on a desert sunset with a Joshua tree: rose and lilac Liquid Glass islands', credit: 'Alessandra Puig-Santana, NPS (public domain)' },
];

const LOOKS_PT: DeepPartial<Look[]> = [
  { label: 'Aurora', alt: 'Atom Desktop sobre a aurora boreal acima de uma cordilheira: ilhas Liquid Glass em tons verdes e rosa', credit: 'C. Adams, NPS (domínio público)' },
  { label: 'Cume', alt: 'Atom Desktop num cume nevado acima das nuvens: ilhas Liquid Glass em tons azul-lavanda', credit: 'lumoplank (CC0)' },
  { label: 'Dunas', alt: 'Atom Desktop em dunas de areia ao nascer do sol: ilhas Liquid Glass em tons rosa e pêssego', credit: 'Patrick Myers, NPS (domínio público)' },
  { label: 'Céu noturno', alt: 'Atom Desktop na Via Láctea sobre arcos rochosos: ilhas Void em tons prateados discretos', credit: 'Chris Wonderly, NPS (domínio público)' },
  { label: 'Neve', alt: 'Atom Desktop sobre montanhas nevadas ao nascer do sol: interface clara nítida com tons grafite', credit: 'Jacob W. Frank, NPS (domínio público)' },
  { label: 'Pôr do sol', alt: 'Atom Desktop num pôr do sol no deserto com árvore de Josué: ilhas Liquid Glass em tons rosa e lilás', credit: 'Alessandra Puig-Santana, NPS (domínio público)' },
];

const MERGED_LOOKS_PT = merge(LOOKS, LOOKS_PT);

export const getLooks = (locale: Locale = 'en'): Look[] => (locale === 'pt' ? MERGED_LOOKS_PT : LOOKS);

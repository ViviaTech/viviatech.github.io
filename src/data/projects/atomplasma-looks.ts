/**
 * The same Atom Plasma desk on six wallpapers, rendered by Atom's own showcase tool
 * (tools/nested/showcase.sh, Atom Plasma 1.1.2, 2560×1440 at 1.15 scale) on 27 Nov 2026. Each
 * look's mood and accents are the ones Atom's theme engine computed for that wallpaper, as it
 * printed them during the capture. The desktop icons of the capture machine were painted back
 * from the wallpaper itself; nothing else is retouched.
 */
import clouds from '../../assets/projects/atomplasma/desks/clouds.jpg';
import dusk from '../../assets/projects/atomplasma/desks/dusk.jpg';
import fuji from '../../assets/projects/atomplasma/desks/fuji.jpg';
import night from '../../assets/projects/atomplasma/desks/night.jpg';
import sunset from '../../assets/projects/atomplasma/desks/sunset.jpg';
import launcherClouds from '../../assets/projects/atomplasma/launcher/clouds.jpg';
import launcherDusk from '../../assets/projects/atomplasma/launcher/dusk.jpg';
import launcherFuji from '../../assets/projects/atomplasma/launcher/fuji.jpg';
import launcherNight from '../../assets/projects/atomplasma/launcher/night.jpg';
import launcherSunset from '../../assets/projects/atomplasma/launcher/sunset.jpg';
import type { ImageMetadata } from 'astro';

export interface Look {
  id: string;
  label: string;
  /** Atom's mood for this wallpaper. */
  mood: 'neon' | 'soft' | 'light' | 'void' | 'graphite';
  /** Atom's primary, secondary and tertiary accents for this wallpaper. */
  accents: [string, string, string];
  desk: ImageMetadata;
  launcher: ImageMetadata;
  alt: string;
}

export const LOOKS: Look[] = [
  { id: 'fuji', label: 'Lake', mood: 'soft', accents: ['#88c9e2', '#97d4f3', '#c5a670'], desk: fuji, launcher: launcherFuji, alt: 'Atom Plasma on a mountain lake at sunrise: pale blue and sand accents' },
  { id: 'night', label: 'Night', mood: 'soft', accents: ['#60ccf9', '#8ad6fe', '#3bbcdc'], desk: night, launcher: launcherNight, alt: 'Atom Plasma on a lake town at blue hour: cyan accents' },
  { id: 'sunset', label: 'Sunset', mood: 'neon', accents: ['#d26d1b', '#ea8421', '#c65116'], desk: sunset, launcher: launcherSunset, alt: 'Atom Plasma on a sunset with a tree silhouette: vivid orange accents' },
  { id: 'dusk', label: 'Dusk', mood: 'soft', accents: ['#cdaef1', '#a9cdfd', '#d991b8'], desk: dusk, launcher: launcherDusk, alt: 'Atom Plasma on a starry pink dusk sky: lilac, periwinkle and rose accents' },
  { id: 'clouds', label: 'Clouds', mood: 'light', accents: ['#1d78c2', '#4388d8', '#1e767d'], desk: clouds, launcher: launcherClouds, alt: 'Atom Plasma on a bright painted cloudscape: a light interface with deep blue accents' },
];

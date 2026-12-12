/**
 * Short videos on the Portuguese homepage's Online presence shelf (/pt/, components/sales/ReelShelf.astro).
 * Portuguese only, like the rest of that page.
 *
 * Each entry is one 9:16 card. While an entry has no `video`, its card is a placeholder ("Em breve").
 * To publish a video, fill in its entry (or add one):
 * - `video`: the file in public/videos/ (served from this site, so no other company's player or
 *   cookies load). MP4 (H.264 + AAC), 720×1280, `-movflags +faststart`, a few MB at most; the README
 *   ("Online presence videos") has the ffmpeg line.
 * - `poster`: a still of the video (JPG/PNG in src/assets/reels/), imported at the top of this file.
 *   It's what loads with the page; the video itself only loads when someone presses play.
 * - `client`: who it was for, if they agreed to be named.
 */
import type { ImageMetadata } from 'astro';

export type Platform = 'TikTok' | 'Instagram Reels' | 'YouTube Shorts' | 'Vídeo promocional';

export interface Reel {
  id: string;
  title: string;
  platform: Platform;
  client?: string;
  /** Path under public/, e.g. '/videos/padaria-reel.mp4'. Empty: the card is a placeholder. */
  video?: string;
  poster?: ImageMetadata;
  /** What the video shows, for screen readers. */
  alt?: string;
  /** The card's colour while it's a placeholder: one of the logo's hues. */
  hue: 'cyan' | 'azure' | 'violet' | 'pink';
}

/** Until the real videos arrive: one placeholder per format we make (the brief's examples). */
export const REELS: Reel[] = [
  { id: 'reel-1', title: 'Vídeo promocional', platform: 'Vídeo promocional', hue: 'pink' },
  { id: 'reel-2', title: 'Antes e depois', platform: 'TikTok', hue: 'cyan' },
  { id: 'reel-3', title: 'Apresentação do negócio', platform: 'YouTube Shorts', hue: 'violet' },
  { id: 'reel-4', title: 'Destaque de produto', platform: 'Instagram Reels', hue: 'azure' },
  { id: 'reel-5', title: 'Bastidores', platform: 'TikTok', hue: 'cyan' },
  { id: 'reel-6', title: 'Dica rápida', platform: 'Instagram Reels', hue: 'pink' },
];

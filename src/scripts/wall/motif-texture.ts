/** Paints a motif's inks into separate colour channels, so the shader can pick the glazes (and the light). */
import { SIZE, type Motif } from '../../lib/tile/motif';

const CHANNEL = ['#000', '#f00', '#0f0', '#00f'] as const;

export function paintMotif(m: Motif, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.scale(size / SIZE, size / SIZE);
  for (const { ink, d } of m.strokes) {
    ctx.fillStyle = CHANNEL[ink];
    ctx.fill(new Path2D(d), 'evenodd');
  }
  return canvas;
}

/**
 * Git Visualizer's social preview, rasterized at build time: the concept graph and the ViVia mark,
 * no text (CI has no Geist for librsvg, and the platforms print the title beside the image anyway).
 */
import sharp from 'sharp';
import { EXAMPLE, layout } from '../../lib/dag';

const LANES = ['#5fd3ff', '#b49cff', '#f58fe0'];
const V = ['4,6 57,6 99.5,94 46,94', '254,6 305,6 156.5,314 131,262'];

export async function GET() {
  const g = layout(EXAMPLE);
  const scale = 1040 / g.width;
  const top = (630 - g.height * scale) / 2 + 30;
  const graph = `
    <g transform="translate(80 ${top}) scale(${scale})">
      ${g.lanes.map(({ y }) => `<path d="M12 ${y}H${g.width - 12}" stroke="#ffffff" stroke-opacity=".07" stroke-dasharray="2 6"/>`).join('')}
      ${g.edges.map((e) => `<path d="${e.d}" stroke="${LANES[e.lane]}" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
      ${g.nodes
        .map((n) =>
          n.merge
            ? `<circle cx="${n.x}" cy="${n.y}" r="9" fill="#05070d" stroke="${LANES[n.lane]}" stroke-width="2.4"/><circle cx="${n.x}" cy="${n.y}" r="3.4" fill="${LANES[n.lane]}"/>`
            : `<circle cx="${n.x}" cy="${n.y}" r="5.6" fill="#05070d" stroke="${LANES[n.lane]}" stroke-width="2.6"/>`,
        )
        .join('')}
    </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <radialGradient id="glow" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#8a6cf0" stop-opacity=".22"/><stop offset="1" stop-color="#8a6cf0" stop-opacity="0"/></radialGradient>
      <linearGradient id="v" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="314"><stop offset="0" stop-color="#00e4ef"/><stop offset=".3" stop-color="#2a8cff"/><stop offset=".6" stop-color="#7b6ee7"/><stop offset="1" stop-color="#ee72e8"/></linearGradient>
    </defs>
    <rect width="1200" height="630" fill="#05070d"/>
    <rect width="1200" height="630" fill="url(#glow)"/>
    <g transform="translate(80 72) scale(0.17)">${V.map((p) => `<polygon points="${p}" fill="url(#v)"/>`).join('')}</g>
    ${graph}
  </svg>`;
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}

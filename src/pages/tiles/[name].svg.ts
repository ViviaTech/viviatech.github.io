/** Paintings as files: the house tile by day and by night (what a wall shows without WebGL), and the runner. */
import type { APIRoute } from 'astro';
import { runnerSvg } from '../../lib/tile/figure';
import { HOUSE } from '../../lib/tile/motif';
import { DAY, NIGHT, tileSvg } from '../../lib/tile/svg';

const FILES: Record<string, () => string> = {
  [`${HOUSE}-day`]: () => tileSvg(HOUSE, DAY, 200),
  [`${HOUSE}-night`]: () => tileSvg(HOUSE, NIGHT, 200),
  runner: runnerSvg,
};

export const getStaticPaths = () => Object.keys(FILES).map((name) => ({ params: { name } }));

export const GET: APIRoute = ({ params }) => new Response(FILES[params.name!](), { headers: { 'Content-Type': 'image/svg+xml' } });

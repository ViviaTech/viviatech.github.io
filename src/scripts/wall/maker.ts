/** The tile maker in the hero: a name in, its tile out, and the wall behind repainted with it. */
import { HOUSE, motif } from '../../lib/tile/motif';
import { DAY, strokesSvg, tileSvg, type Glazes } from '../../lib/tile/svg';
import { setTileName, tileName } from './tile-name';

const VARS: Glazes = { 0: 'var(--g0)', 1: 'var(--g1)', 2: 'var(--g2)', 3: 'var(--g3)' };

export function start() {
  document.querySelectorAll<HTMLElement>('[data-maker]').forEach((maker) => {
    const slab = maker.querySelector<HTMLElement>('[data-slab]')!;
    const sides = [...maker.querySelectorAll<SVGElement>('[data-side]')];
    const input = maker.querySelector<HTMLInputElement>('input')!;
    const save = maker.querySelector<HTMLAnchorElement>('[data-save]')!;
    const names = (maker.dataset.names ?? '').split('|');
    let turns = 0;
    let shown = HOUSE;
    let timer = 0;
    let url = '';

    /** Paint the hidden side and turn the slab to it. */
    const show = (name: string) => {
      const seed = name.trim() || HOUSE;
      if (motif(seed).seed === motif(shown).seed) return;
      shown = seed;
      turns++;
      sides[turns % 2].innerHTML = strokesSvg(motif(seed), VARS);
      slab.style.setProperty('--turn', `${turns * 180}deg`);
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([tileSvg(seed, DAY, 1200)], { type: 'image/svg+xml' }));
      save.href = url;
      save.download = `${seed.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}-tile.svg`;
    };
    const origin = () => {
      const box = slab.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    };
    const lay = (name: string, wait = 0) => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setTileName(name, origin()), wait);
    };

    input.addEventListener('input', () => {
      show(input.value);
      lay(input.value, 500);
    });
    input.form?.addEventListener('submit', (event) => {
      event.preventDefault();
      lay(input.value);
    });
    maker.querySelector('[data-shuffle]')?.addEventListener('click', () => {
      const others = names.filter((name) => name !== input.value);
      input.value = others[Math.floor(Math.random() * others.length)];
      show(input.value);
      lay(input.value);
    });

    const kept = tileName();
    if (kept !== HOUSE) {
      input.value = kept;
      show(kept);
    } else {
      url = URL.createObjectURL(new Blob([tileSvg(HOUSE, DAY, 1200)], { type: 'image/svg+xml' }));
      save.href = url;
      save.download = 'vivia-tile.svg';
    }
  });
}

/**
 * Headlines that end on a joint. The display face has a width axis, so each line of a `[data-fit]`
 * heading is stretched or narrowed a little until it is a whole number of tiles (or, for smaller
 * headings, half tiles) wide.
 */
const MIN = 72;
const MAX = 138;

function split(el: HTMLElement) {
  // Work from the text, so running again after a resize starts clean.
  const words = (el.dataset.words ??= (el.textContent ?? '').trim().replace(/\s+/g, ' ')).split(' ');
  el.replaceChildren(
    ...words.flatMap((word, i) => {
      const span = document.createElement('span');
      span.textContent = word;
      return i ? [' ', span] : [span];
    }),
  );
  const spans = [...el.querySelectorAll('span')];
  const lines: string[][] = [];
  let top = NaN;
  for (const span of spans) {
    if (span.offsetTop !== top) lines.push([]);
    top = span.offsetTop;
    lines.at(-1)!.push(span.textContent!);
  }
  const rows = lines.map((line, i) => {
    const row = document.createElement('span');
    row.className = 'fit__line';
    row.textContent = line.join(' ') + (i < lines.length - 1 ? ' ' : '');
    return row;
  });
  el.replaceChildren(...rows);
  return rows;
}

export function fit(el: HTMLElement) {
  const box = el.closest<HTMLElement>('.container') ?? el;
  const tile = box.getBoundingClientRect().width / Number(getComputedStyle(box).getPropertyValue('--cols') || 16);
  const step = el.dataset.fit === 'half' ? tile / 2 : tile;
  const limit = el.getBoundingClientRect().width;
  const width = (row: HTMLElement, stretch: number) => {
    row.style.fontStretch = `${stretch}%`;
    return row.getBoundingClientRect().width;
  };
  for (const row of split(el)) {
    const natural = width(row, 100);
    // The nearest joint the face can reach; round down if the line would leave its column.
    let target = Math.round(natural / step) * step;
    if (target > limit) target = Math.floor(limit / step) * step;
    let [lo, hi] = [MIN, MAX];
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      if (width(row, mid) < target) lo = mid;
      else hi = mid;
    }
    const best = (lo + hi) / 2;
    row.style.setProperty('--wdth', `${best.toFixed(1)}%`);
    row.style.fontStretch = '';
  }
  el.dataset.fitted = '';
}

export function fitAll() {
  const all = [...document.querySelectorAll<HTMLElement>('[data-fit]')];
  if (!all.length) return;
  let last = 0;
  const run = () => {
    if (innerWidth === last) return;
    last = innerWidth;
    all.forEach(fit);
  };
  document.fonts.ready.then(run);
  let timer = 0;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = window.setTimeout(run, 160);
  });
}

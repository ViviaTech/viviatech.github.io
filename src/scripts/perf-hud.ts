/**
 * ?perf: a small fixed readout of frame times (fps, p95, worst) and long tasks over the last two
 * seconds, for checking the animation budget on a real device. Never loaded otherwise.
 */
export function start() {
  const box = document.createElement('output');
  box.setAttribute('aria-hidden', 'true');
  Object.assign(box.style, {
    position: 'fixed', right: '10px', bottom: '10px', zIndex: '1000', padding: '6px 10px', borderRadius: '8px',
    background: 'rgb(0 0 0 / 0.8)', color: '#9fe', font: '11px/1.4 ui-monospace, monospace', whiteSpace: 'pre', pointerEvents: 'none',
  });
  document.body.append(box);
  const frames: number[] = [];
  let longTasks = 0;
  try {
    new PerformanceObserver((list) => (longTasks += list.getEntries().length)).observe({ type: 'longtask', buffered: false });
  } catch {
    // Long tasks aren't reported in this browser.
  }
  let last = performance.now();
  let shown = last;
  const loop = (now: number) => {
    frames.push(now - last);
    last = now;
    if (frames.length > 240) frames.shift();
    if (now - shown > 500) {
      shown = now;
      const recent = frames.slice(-120);
      const sorted = [...recent].sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
      const avg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
      box.textContent = `${(1000 / avg).toFixed(0)} fps  p95 ${p95.toFixed(1)} ms  max ${(sorted.at(-1) ?? 0).toFixed(1)} ms  long ${longTasks}`;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

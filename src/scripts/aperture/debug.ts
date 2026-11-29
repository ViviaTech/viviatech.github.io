/**
 * On-screen renderer diagnostic HUD activated by `?aperture=debug` on any Aperture / ContactRing page.
 * Works across desktop (Windows Chrome/Opera/Edge/Firefox) and mobile with a 1-tap Copy button.
 */
import type { report as SceneReport, Scene } from './scene';

export const debugOn = /aperture=[^&]*debug/.test(location.search);

let box: HTMLElement | null = null;
let pre: HTMLElement | null = null;

function ensureHud() {
  if (pre) return;
  box = document.createElement('div');
  Object.assign(box.style, {
    position: 'fixed', left: '8px', right: '8px', bottom: '8px', zIndex: '99999',
    maxHeight: '46vh', display: 'flex', flexDirection: 'column',
    background: 'rgba(4,6,11,.92)', border: '1px solid #3aa', borderRadius: '8px',
    color: '#cfe', font: '11px/1.38 monospace', pointerEvents: 'auto',
    boxShadow: '0 12px 36px rgba(0,0,0,.7)',
  });
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
    padding: '5px 8px', borderBottom: '1px solid rgba(51,170,170,.35)', color: '#7ee',
  });
  const title = document.createElement('span');
  title.textContent = `Aperture debug · ${location.pathname}`;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Copy';
  Object.assign(copy.style, {
    padding: '2px 8px', border: '1px solid #3aa', borderRadius: '4px',
    background: 'rgba(51,170,170,.16)', color: '#eff', font: 'inherit', cursor: 'pointer',
  });
  copy.addEventListener('click', () => {
    navigator.clipboard?.writeText(pre?.textContent ?? '').then(() => {
      copy.textContent = 'Copied';
      setTimeout(() => (copy.textContent = 'Copy'), 1200);
    });
  });
  pre = document.createElement('pre');
  Object.assign(pre.style, {
    margin: '0', padding: '8px', overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
  });
  bar.append(title, copy);
  box.append(bar, pre);
  document.body.append(box);
}

export function dlog(msg: string) {
  if (!debugOn) return;
  ensureHud();
  pre!.textContent += `${(performance.now() / 1000).toFixed(1)}s ${msg}\n`;
}

export function initDebug(env: Record<string, unknown>) {
  if (!debugOn) return;
  addEventListener('error', (e) => dlog(`error: ${e.message} @ ${e.filename}:${e.lineno}`));
  addEventListener('unhandledrejection', (e) => dlog(`rejection: ${String(e.reason?.stack || e.reason)}`));
  dlog(`ua: ${navigator.userAgent}`);
  dlog(
    Object.entries(env)
      .map(([k, v]) => `${k}=${v}`)
      .join(' '),
  );
}

export function logScene(canvas: HTMLCanvasElement, scene: Scene | null, rep: typeof SceneReport, mode: string) {
  if (!debugOn) return;
  dlog(`mode=${mode} vendor="${rep.vendor}" renderer="${rep.renderer}" fallbackCtx=${rep.fallbackCtx}`);
  if (!scene) {
    dlog(`no scene: ${rep.why || 'unknown'}`);
    return;
  }
  dlog(`bench: ${scene.bench(2).toFixed(1)} / ${scene.bench(6).toFixed(1)} ms`);
  window.setTimeout(() => {
    let n = 0;
    const t0 = performance.now();
    const count = () =>
      performance.now() - t0 < 1500
        ? (n++, requestAnimationFrame(count))
        : dlog(`rAF: ${(n / 1.5).toFixed(0)} fps glError=${rep.glError}`);
    requestAnimationFrame(count);
    const r = canvas.getBoundingClientRect();
    const cs = getComputedStyle(canvas);
    const bs = getComputedStyle(document.body);
    dlog(
      `canvas ${canvas.width}x${canvas.height} rect=${r.width.toFixed(0)}x${r.height.toFixed(0)}@${r.top.toFixed(0)} op=${cs.opacity} z=${cs.zIndex} bodyBg=${bs.backgroundColor} html.${document.documentElement.className.replace(/ /g, '.')}`,
    );
    dlog(`state: ${JSON.stringify(scene.state()).slice(0, 320)}`);
  }, 1500);
}

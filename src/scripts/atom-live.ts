/**
 * Atom Plasma, live on its own page (components/project/AtomDesk.astro). The page is one more screen
 * Atom themes: pick a wallpaper (or drop your own), a mood, a material and a launcher, and the page
 * takes Atom's palette from its own engine (lib/atom-engine.ts, ported from atom/palette.py).
 * Choices are remembered, and kept in the address (?look=…&mood=…) so a look can be shared.
 */
import { t } from '../i18n/client';
import { analysePixels, buildScheme, liftForDark, schemeVars, type Analysis, type Mood } from '../lib/atom-engine';
import { track } from './track';

interface LookData {
  id: string;
  label: string;
  credit: string;
  analysis: Analysis;
}
type Material = 'solid' | 'satin' | 'aurora' | 'matte' | 'blur' | 'clear' | 'liquid';
interface State {
  look: string;
  mood: Mood | 'auto';
  material: Material;
  launcher: 'atom' | 'simple';
}

const desk = document.querySelector<HTMLElement>('[data-desk]');
const root = document.documentElement;
const KEY = 'atom-demo';
const MATERIALS: Material[] = ['solid', 'satin', 'aurora', 'matte', 'blur', 'clear', 'liquid'];
const MOODS = ['auto', 'neon', 'soft', 'light', 'void', 'graphite'] as const;
const DEFAULTS: State = { look: 'aurora', mood: 'auto', material: 'liquid', launcher: 'atom' };

if (desk) {
  const { looks } = JSON.parse(desk.dataset.atom ?? '{"looks":[]}') as { looks: LookData[] };
  const bar = document.querySelector<HTMLElement>('[data-bar]')!;
  const sheet = document.querySelector<HTMLElement>('[data-sheet]')!;
  const status = document.querySelector<HTMLButtonElement>('[data-status]')!;
  const launcher = document.querySelector<HTMLDialogElement>('[data-launcher]')!;
  const custom = document.querySelector<HTMLCanvasElement>('[data-wall-custom]')!;
  const input = document.querySelector<HTMLInputElement>('[data-own-input]')!;
  let customLook: LookData | null = null;
  let customBitmap: ImageBitmap | null = null;

  // ---- State: the address first, then what this visitor chose last time, then Atom's defaults.
  const read = (): State => {
    let saved: Partial<State> = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      // Storage blocked: start fresh.
    }
    const q = new URLSearchParams(location.search);
    const pick = <T extends string>(name: keyof State, allowed: readonly T[]) => {
      const v = q.get(name) ?? (saved[name] as string | undefined);
      return v && (allowed as readonly string[]).includes(v) ? (v as T) : (DEFAULTS[name] as T);
    };
    return {
      look: pick('look', looks.map((l) => l.id)),
      mood: pick('mood', MOODS),
      material: pick('material', MATERIALS),
      launcher: pick('launcher', ['atom', 'simple'] as const),
    };
  };
  let state = read();

  const save = () => {
    const keep: Partial<State> = { ...state };
    if (keep.look === 'custom') keep.look = DEFAULTS.look;
    try {
      localStorage.setItem(KEY, JSON.stringify(keep));
    } catch {
      // Not remembered; the address still carries it.
    }
    const q = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(state) as [keyof State, string][]) {
      if (v === DEFAULTS[k] || v === 'custom') q.delete(k);
      else q.set(k, v);
    }
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  };

  // ---- Wallpaper layers: a built-in one is shown once its image has decoded (or failed, or 5 s passed).
  const settled = async (img: HTMLImageElement | null) => {
    if (!img) return;
    const loaded = img.complete
      ? Promise.resolve()
      : new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
        });
    await Promise.race([loaded.then(() => img.decode().catch(() => {})), new Promise((r) => setTimeout(r, 5000))]);
  };
  let wallToken = 0;
  async function showWall(id: string) {
    const mine = ++wallToken;
    const layers = [...document.querySelectorAll<HTMLElement>('.desk__img')];
    const next = id === 'custom' ? custom : document.querySelector<HTMLElement>(`[data-wall="${id}"]`);
    if (!next) return;
    if (next.classList.contains('is-on')) {
      // Already showing (a second image of your own): the glass still needs the new picture.
      if (id === 'custom') glass?.setWallpaper(customBitmap);
      return;
    }
    next.classList.add('is-loading');
    const img = next.querySelector('img');
    await settled(img);
    if (mine !== wallToken) return;
    layers.forEach((l) => l !== next && l.classList.remove('is-on'));
    next.classList.remove('is-loading');
    next.classList.add('is-on');
    window.setTimeout(() => layers.forEach((l) => !l.classList.contains('is-on') && l.classList.remove('is-loading')), 1200);
    glass?.setWallpaper(id === 'custom' ? customBitmap : (img as HTMLImageElement | null));
  }

  // ---- Apply: Atom's scheme as tokens, and everything that shows the choice.
  function apply(changed: Partial<Record<keyof State, boolean>> = { look: true, mood: true, material: true, launcher: true }) {
    const look = state.look === 'custom' && customLook ? customLook : looks.find((l) => l.id === state.look) ?? looks[0];
    const scheme = buildScheme(look.analysis, state.mood === 'auto' ? undefined : state.mood);
    for (const [k, v] of schemeVars(scheme)) root.style.setProperty(k, v);
    // The page's own accents (links, eyebrows, the header): Atom's, lifted to read on the dark page.
    [scheme.primary, scheme.secondary, scheme.tertiary].forEach((hex, i) => {
      root.style.setProperty(`--atom-${i + 1}`, liftForDark(hex));
    });
    root.dataset.atomScene = look.id;
    root.dataset.material = state.material;
    root.dataset.atomMood = scheme.mood;
    root.toggleAttribute('data-atom-light', scheme.light);
    desk!.dataset.mood = scheme.mood;

    document.querySelectorAll<HTMLElement>('[data-mood-name]').forEach((el) => (el.textContent = scheme.mood));
    document.querySelectorAll<HTMLElement>('[data-auto-mood]').forEach((el) => (el.textContent = scheme.auto));
    document.querySelectorAll<HTMLElement>('[data-credit]').forEach((el) => (el.textContent = look.id === 'custom' ? t('your own image (never uploaded)', 'a sua imagem (nunca enviada)') : `${look.label}, ${look.credit}`));
    const a = look.analysis;
    const meters: Record<string, [number, string]> = {
      L: [a.L, a.L.toFixed(2)],
      C: [Math.min(1, a.C / 0.2), a.C.toFixed(3)],
      V: [a.vivid, `${Math.round(a.vivid * 100)}%`],
    };
    for (const [k, [v, text]] of Object.entries(meters)) {
      document.querySelector<SVGElement>(`[data-meter="${k}"]`)?.style.setProperty('--v', Math.max(2, v * 100).toFixed(1));
      const el = document.querySelector(`[data-meter-text="${k}"]`);
      if (el) el.textContent = text;
    }
    const why = document.querySelector<HTMLElement>('[data-why]');
    if (why) why.textContent = `${t('Lightness', 'Luminosidade')} ${a.L.toFixed(2)} · ${t('chroma', 'croma')} ${a.C.toFixed(3)} · ${Math.round(a.vivid * 100)}% ${t('vivid', 'vívido')}`;
    [scheme.primary, scheme.secondary, scheme.tertiary].forEach((hex, i) =>
      document.querySelector<HTMLElement>(`[data-why-dot="${i}"]`)?.style.setProperty('background', hex),
    );
    document.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === look.id)));
    for (const name of ['mood', 'material', 'launcher'] as const) {
      document.querySelectorAll<HTMLButtonElement>(`[data-choose="${name}"] [data-value]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === state[name])));
    }
    launcher.dataset.style = state.launcher;
    if (changed.look) {
      showWall(look.id);
      document.dispatchEvent(new CustomEvent('atom:look', { detail: look.id }));
    }
    if (changed.material || changed.look || changed.mood) syncGlass(scheme);
    save();
  }

  // ---- Choosing.
  document.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) =>
    b.addEventListener('click', () => {
      state.look = b.dataset.pick!;
      apply({ look: true });
      track('showcase_step', { look: state.look });
    }),
  );
  document.querySelectorAll<HTMLElement>('[data-choose]').forEach((group) =>
    group.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('[data-value]');
      if (!b) return;
      const name = group.dataset.choose as 'mood' | 'material' | 'launcher';
      (state as unknown as Record<string, string>)[name] = b.dataset.value!;
      apply({ [name]: true });
      track('showcase_view', { [name]: b.dataset.value! });
    }),
  );
  const shuffle = () => {
    const others = looks.filter((l) => l.id !== state.look);
    state.look = others[Math.floor(Math.random() * others.length)].id;
    state.material = MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
    apply({ look: true, material: true });
  };
  document.querySelector('[data-shuffle]')?.addEventListener('click', shuffle);
  document.querySelector('[data-reset]')?.addEventListener('click', () => {
    state = { ...DEFAULTS, look: state.look === 'custom' ? 'custom' : state.look };
    apply();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'r' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!sheet.matches(':popover-open') || launcher.open) return;
    if ((e.target as Element).closest('input, textarea, select, [contenteditable]')) return;
    shuffle();
  });

  // ---- Your own image: analysed here, never uploaded.
  async function useImage(file: Blob) {
    if (!file.type.startsWith('image/')) return;
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return;
    }
    // Atom reads a thumbnail no larger than 96 px.
    const scale = Math.min(1, 96 / Math.max(bitmap.width, bitmap.height));
    const tw = Math.max(1, Math.round(bitmap.width * scale));
    const th = Math.max(1, Math.round(bitmap.height * scale));
    const thumb = document.createElement('canvas');
    thumb.width = tw;
    thumb.height = th;
    const tctx = thumb.getContext('2d', { willReadFrequently: true })!;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(bitmap, 0, 0, tw, th);
    const analysis = analysePixels(tctx.getImageData(0, 0, tw, th).data, 4);
    // Camera photos can be huge: keep at most 2560 px on the long side (the texture and the canvas).
    const big = Math.max(bitmap.width, bitmap.height);
    if (big > 2560) {
      const k = 2560 / big;
      const c = document.createElement('canvas');
      c.width = Math.round(bitmap.width * k);
      c.height = Math.round(bitmap.height * k);
      c.getContext('2d')!.drawImage(bitmap, 0, 0, c.width, c.height);
      bitmap.close();
      bitmap = await createImageBitmap(c);
    }
    customBitmap?.close();
    customBitmap = bitmap;
    customLook = { id: 'custom', label: t('Your image', 'A sua imagem'), credit: '', analysis };
    paintCustom();
    state.look = 'custom';
    apply({ look: true });
    track('lab_paint', { where: 'atom' });
  }

  function paintCustom() {
    if (!customBitmap) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = (custom.width = Math.round(desk!.clientWidth * dpr));
    const h = (custom.height = Math.round(desk!.clientHeight * dpr));
    const s = Math.max(w / customBitmap.width, h / customBitmap.height);
    const ctx = custom.getContext('2d')!;
    ctx.drawImage(customBitmap, (w - customBitmap.width * s) / 2, (h - customBitmap.height * s) / 2, customBitmap.width * s, customBitmap.height * s);
  }

  document.querySelectorAll('[data-own]').forEach((b) => b.addEventListener('click', () => input.click()));
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.value = '';
    if (file) useImage(file);
  });
  let depth = 0;
  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer?.types.includes('Files')) return;
    depth++;
    root.classList.add('is-dropping');
  });
  window.addEventListener('dragleave', (e) => {
    depth = Math.max(0, depth - 1);
    if (!depth || !e.relatedTarget) {
      depth = 0;
      root.classList.remove('is-dropping');
    }
  });
  window.addEventListener('dragend', () => {
    depth = 0;
    root.classList.remove('is-dropping');
  });
  window.addEventListener('dragover', (e) => e.dataTransfer?.types.includes('Files') && e.preventDefault());
  window.addEventListener('drop', (e) => {
    depth = 0;
    root.classList.remove('is-dropping');
    const file = e.dataTransfer?.files[0];
    if (!file) return;
    e.preventDefault();
    useImage(file);
  });
  window.addEventListener('paste', (e) => {
    const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
    const file = item?.getAsFile();
    if (file) useImage(file);
  });

  // ---- The bar: flush on the desk, floating after it, docked under a "maximized window".
  let floating = false;
  const docked = new Set<Element>();
  const place = () => {
    const nowFloating = desk!.getBoundingClientRect().bottom < window.innerHeight - 2;
    if (nowFloating !== floating) {
      floating = nowFloating;
      bar.classList.toggle('is-floating', floating);
      glass?.setActive(!floating);
    }
    bar.classList.toggle('is-docked', floating && docked.size > 0);
    if (!floating) glass?.draw();
  };
  let queued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        place();
      });
    },
    { passive: true },
  );
  let dockObserver: IntersectionObserver | null = null;
  const watchWindows = () => {
    dockObserver?.disconnect();
    docked.clear();
    // The band where the bar lives: a full-width image crossing it counts as a maximized window.
    dockObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? docked.add(e.target) : docked.delete(e.target));
        place();
      },
      { rootMargin: `-${Math.max(0, window.innerHeight - 72)}px 0px 0px 0px` },
    );
    document.querySelectorAll('[data-window]').forEach((w) => dockObserver!.observe(w));
  };
  watchWindows();
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      watchWindows();
      paintCustom();
      glass?.resize();
      place();
      if (sheet.matches(':popover-open')) placeSheet();
      if (launcher.open) layout();
    }, 120);
  });

  // ---- The Theme sheet grows out of the status island.
  function placeSheet() {
    const s = status.getBoundingClientRect();
    const w = Math.min(440, window.innerWidth - 24);
    const left = Math.min(window.innerWidth - w - 12, Math.max(12, s.left + s.width / 2 - w / 2));
    sheet.style.setProperty('--sheet-left', `${left}px`);
    sheet.style.setProperty('--sheet-bottom', `${window.innerHeight - s.top + 8}px`);
    sheet.style.setProperty('--from', `calc(100% - 2px) ${Math.max(0, left + w - s.right)}px 0 ${Math.max(0, s.left - left)}px`);
  }
  sheet.addEventListener('beforetoggle', ((e: ToggleEvent) => e.newState === 'open' && placeSheet()) as EventListener);
  // The bar moves from flush to floating as the page scrolls: the open sheet stays on its island.
  window.addEventListener('scroll', () => sheet.matches(':popover-open') && requestAnimationFrame(placeSheet), { passive: true });

  // ---- The launcher: this page and ViVia's other work, on Atom's rings or as rows.
  const items = [...launcher.querySelectorAll<HTMLAnchorElement>('[data-launch-item]')];
  const focusName = launcher.querySelector('[data-launch-focus]')!;
  const layout = () => {
    // Rings need room: small screens get Atom's Simplified rows.
    launcher.dataset.style = window.innerWidth < 640 ? 'simple' : state.launcher;
    const stage = launcher.querySelector<HTMLElement>('.launcher__stage')!;
    const r = stage.clientWidth * 0.38;
    items.forEach((a, i) => {
      const li = a.parentElement!;
      li.style.setProperty('--i', String(i));
      li.style.setProperty('--a', `${(i * 360) / items.length - 90}deg`);
      li.style.setProperty('--r', `${r}px`);
    });
  };
  document.querySelector('[data-open-launcher]')?.addEventListener('click', () => {
    launcher.showModal();
    layout();
    // showModal focuses the first item; the core keeps the page's name until the reader moves.
    focusName.textContent = 'Atom Plasma';
  });
  launcher.querySelector('[data-close-launcher]')?.addEventListener('click', () => launcher.close());
  launcher.addEventListener('click', (e) => {
    if (e.target === launcher || (e.target as Element).closest('[data-launch-item]')) launcher.close();
  });
  items.forEach((a, i) => {
    a.addEventListener('focus', () => (focusName.textContent = a.querySelector('b')?.textContent ?? ''));
    a.addEventListener('pointerenter', () => (focusName.textContent = a.querySelector('b')?.textContent ?? ''));
    a.addEventListener('keydown', (e) => {
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        items[e.key === 'Home' ? 0 : items.length - 1].focus();
        return;
      }
      const step = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      items[(i + step + items.length) % items.length].focus();
    });
  });
  launcher.addEventListener('close', () => (focusName.textContent = 'Atom Plasma'));

  // ---- The clock island.
  const clock = document.querySelector<HTMLTimeElement>('[data-clock]');
  const tick = () => {
    if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };
  tick();
  window.setInterval(tick, 15_000);

  // ---- Liquid glass and Aurora on the desk: Atom's own shader, ported to WebGL2 (loaded on demand).
  type Glass = Awaited<ReturnType<typeof import('./atom-glass').createGlass>>;
  let glass: Glass | null = null;
  let loadingGlass = false;
  function syncGlass(scheme: ReturnType<typeof buildScheme>) {
    const wanted = state.material === 'liquid' || state.material === 'aurora';
    if (!wanted) {
      glass?.setMode(null);
      root.removeAttribute('data-glass-live');
      return;
    }
    if (glass) {
      glass.setScheme(scheme);
      glass.setMode(state.material === 'liquid' ? 0 : 1);
      root.toggleAttribute('data-glass-live', glass.ok && !floating);
      return;
    }
    if (loadingGlass) return;
    loadingGlass = true;
    import('./atom-glass')
      .then(async ({ createGlass }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-glass]')!;
        glass = await createGlass(canvas, desk!, bar);
        if (!glass.ok) return;
        const on = document.querySelector<HTMLElement>('.desk__img.is-on');
        const img = on === custom ? null : on?.querySelector('img') ?? null;
        await settled(img);
        glass.setWallpaper(on === custom ? customBitmap : img);
        glass.setActive(!floating);
        syncGlass(buildScheme((state.look === 'custom' && customLook ? customLook : looks.find((l) => l.id === state.look) ?? looks[0]).analysis, state.mood === 'auto' ? undefined : state.mood));
      })
      .catch(() => (loadingGlass = false));
  }

  apply();
  place();

}

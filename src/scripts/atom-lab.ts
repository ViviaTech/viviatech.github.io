/**
 * Atom's palette lab (components/project/AtomLab.astro). Runs Atom's own palette engine
 * (lib/atom-engine.ts) on a wallpaper or a dropped image, themes the page and glazes its walls with the
 * result, and loads Atom's glass shader when the lab comes near. In step with AtomStage above.
 */
import { t } from '../i18n/client';
import { analysePixels, buildScheme, liftForDark, schemeVars, toOklch, type Analysis, type Mood } from '../lib/atom-engine';
import { middleOf, setGlazes } from './screen';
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
}

/** `b`'s share of a mix of two hex colours. */
const mixHex = (a: string, b: string, share: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - share) + parseInt(b.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`;

const lab = document.querySelector<HTMLElement>('[data-atom-lab]');
const root = document.documentElement;
const KEY = 'atom-demo';
const MATERIALS: Material[] = ['solid', 'satin', 'aurora', 'matte', 'blur', 'clear', 'liquid'];
const MOODS = ['auto', 'neon', 'soft', 'light', 'void', 'graphite'] as const;
const DEFAULTS: State = { look: 'aurora', mood: 'auto', material: 'liquid' };

if (lab) {
  const parsed = JSON.parse(lab.dataset.atom ?? '{"looks":[],"materials":{}}') as {
    looks: LookData[];
    materials: Record<Material, { label: string; desc: string }>;
  };
  const { looks, materials } = parsed;
  const stage = lab.querySelector<HTMLElement>('[data-specimen-stage]')!;
  const custom = lab.querySelector<HTMLCanvasElement>('[data-wall-custom]')!;
  const input = lab.querySelector<HTMLInputElement>('[data-own-input]')!;

  let customLook: LookData | null = null;
  let customBitmap: ImageBitmap | null = null;
  let currentWallSrc: HTMLImageElement | ImageBitmap | null = null;
  let labNear = false;

  const read = (): State => {
    let saved: Partial<State> = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      // Storage blocked: use defaults.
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
    };
  };
  let state = read();

  const save = () => {
    const keep: Partial<State> = { ...state };
    if (keep.look === 'custom') keep.look = DEFAULTS.look;
    try {
      localStorage.setItem(KEY, JSON.stringify(keep));
    } catch {
      // Ignore blocked storage.
    }
    const q = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(state) as [keyof State, string][]) {
      if (v === DEFAULTS[k] || v === 'custom') q.delete(k);
      else q.set(k, v);
    }
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  };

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
    const layers = [...stage.querySelectorAll<HTMLElement>('.specimen-img')];
    const next = id === 'custom' ? custom : stage.querySelector<HTMLElement>(`[data-wall="${id}"]`);
    if (!next) return;
    if (next.classList.contains('is-on')) {
      const src = id === 'custom' ? customBitmap : (next.querySelector('img') as HTMLImageElement | null);
      if (id !== 'custom') await settled(src as HTMLImageElement | null);
      if (mine !== wallToken) return;
      currentWallSrc = src;
      glass?.setWallpaper(currentWallSrc);
      return;
    }
    next.classList.add('is-loading');
    const img = next.querySelector('img');
    await settled(img);
    if (mine !== wallToken) return;
    layers.forEach((l) => l !== next && l.classList.remove('is-on'));
    next.classList.remove('is-loading');
    next.classList.add('is-on');
    window.setTimeout(() => layers.forEach((l) => !l.classList.contains('is-on') && l.classList.remove('is-loading')), 950);
    currentWallSrc = id === 'custom' ? customBitmap : (img as HTMLImageElement | null);
    glass?.setWallpaper(currentWallSrc);
  }

  let activeAccents = ['#9CD06E', '#9FE083', '#CE96C4'];

  function apply(
    changed: Partial<Record<keyof State, boolean>> = { look: true, mood: true, material: true },
    { persist = true, tour = false } = {},
  ) {
    const look = state.look === 'custom' && customLook ? customLook : looks.find((l) => l.id === state.look) ?? looks[0];
    const scheme = buildScheme(look.analysis, state.mood === 'auto' ? undefined : state.mood);

    for (const [k, v] of schemeVars(scheme)) root.style.setProperty(k, v);
    const rawAccents = [scheme.primary, scheme.secondary, scheme.tertiary];
    activeAccents = rawAccents.map((h) => h.toUpperCase());
    rawAccents.forEach((hex, i) => {
      root.style.setProperty(`--atom-${i + 1}`, liftForDark(hex));
      const [L, C, H] = toOklch(hex);
      lab!.querySelectorAll<HTMLElement>(`[data-hex="${i}"]`).forEach((el) => (el.textContent = hex.toUpperCase()));
      lab!.querySelectorAll<HTMLElement>(`[data-oklch="${i}"]`).forEach((el) => (el.textContent = `${L.toFixed(2)} / ${C.toFixed(2)} / ${Math.round(H)}°`));
    });

    // The wall at the top is glazed in the same three colours, over the page's own ground.
    const ground = scheme.light ? '#05070d' : scheme.surfaceLowest;
    const chip = document.querySelector(`[data-stage-pick="${look.id}"]`);
    setGlazes([mixHex(ground, liftForDark(scheme.primary), 0.08), mixHex(liftForDark(scheme.primary), ground, 0.28), scheme.secondary, scheme.tertiary], middleOf(chip));

    root.dataset.atomScene = look.id;
    root.dataset.material = state.material;
    root.dataset.atomMood = scheme.mood;
    root.toggleAttribute('data-atom-light', scheme.light);
    lab!.dataset.mood = scheme.mood;

    lab!.querySelectorAll<HTMLElement>('[data-look-name]').forEach((el) => (el.textContent = look.label));
    lab!.querySelectorAll<HTMLElement>('[data-mood-name]').forEach((el) => (el.textContent = scheme.mood));
    lab!.querySelectorAll<HTMLElement>('[data-auto-mood]').forEach((el) => (el.textContent = scheme.auto));
    lab!.querySelectorAll<HTMLElement>('[data-credit]').forEach(
      (el) => (el.textContent = look.id === 'custom' ? t('Your own image (never uploaded)', 'A sua imagem (nunca enviada)') : `${look.label}, ${look.credit}`),
    );

    const matMeta = materials[state.material];
    if (matMeta) {
      const mName = lab!.querySelector<HTMLElement>('[data-material-name]');
      const mDesc = lab!.querySelector<HTMLElement>('[data-material-desc]');
      if (mName) mName.textContent = matMeta.label;
      if (mDesc) mDesc.textContent = matMeta.desc;
    }

    const a = look.analysis;
    const meters: Record<string, [number, string]> = {
      L: [a.L, a.L.toFixed(2)],
      C: [Math.min(1, a.C / 0.2), a.C.toFixed(3)],
      V: [a.vivid, `${Math.round(a.vivid * 100)}%`],
    };
    for (const [k, [v, text]] of Object.entries(meters)) {
      lab!.querySelector<SVGElement>(`[data-meter="${k}"]`)?.style.setProperty('--v', Math.max(2, v * 100).toFixed(1));
      const el = lab!.querySelector(`[data-meter-text="${k}"]`);
      if (el) el.textContent = text;
    }

    lab!.querySelectorAll<HTMLButtonElement>('[data-lab-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.labPick === look.id)));
    for (const name of ['mood', 'material'] as const) {
      lab!.querySelectorAll<HTMLButtonElement>(`[data-choose="${name}"] [data-value]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === state[name])));
    }

    if (changed.look) {
      showWall(look.id);
      document.dispatchEvent(new CustomEvent('atom:look', { detail: { id: look.id, tour } }));
    }
    if (changed.material || changed.look || changed.mood) syncGlass(scheme);
    if (persist) save();
  }

  function pickLook(id: string, tour = false) {
    if (!looks.some((l) => l.id === id)) return;
    state.look = id;
    apply({ look: true }, { persist: !tour, tour });
    if (!tour) track('showcase_step', { look: state.look });
  }

  lab.querySelectorAll<HTMLButtonElement>('[data-lab-pick]').forEach((b) =>
    b.addEventListener('click', () => pickLook(b.dataset.labPick!, false)),
  );

  document.addEventListener('atom:pick', ((e: CustomEvent<string | { id: string; tour?: boolean }>) => {
    const id = typeof e.detail === 'string' ? e.detail : e.detail.id;
    const tour = typeof e.detail === 'object' && Boolean(e.detail.tour);
    pickLook(id, tour);
  }) as EventListener);

  lab.querySelectorAll<HTMLElement>('[data-choose]').forEach((group) =>
    group.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('[data-value]');
      if (!b) return;
      const name = group.dataset.choose as 'mood' | 'material';
      (state as unknown as Record<string, string>)[name] = b.dataset.value!;
      apply({ [name]: true });
      track('showcase_view', { [name]: b.dataset.value! });
    }),
  );

  // Copy accent hex on swatch click.
  lab.querySelectorAll<HTMLButtonElement>('[data-copy-accent]').forEach((card) => {
    const i = Number(card.dataset.copyAccent);
    const hexEl = card.querySelector<HTMLElement>(`[data-hex="${i}"]`);
    let resetTimer = 0;
    card.addEventListener('click', async () => {
      const hex = activeAccents[i];
      if (!hex) return;
      try {
        await navigator.clipboard.writeText(hex);
      } catch {
        return;
      }
      clearTimeout(resetTimer);
      card.dataset.copied = '1';
      if (hexEl) hexEl.textContent = t('Copied', 'Copiado');
      resetTimer = window.setTimeout(() => {
        delete card.dataset.copied;
        if (hexEl) hexEl.textContent = activeAccents[i];
      }, 1200);
    });
  });

  const shuffle = () => {
    const others = looks.filter((l) => l.id !== state.look);
    state.look = others[Math.floor(Math.random() * others.length)].id;
    state.material = MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
    apply({ look: true, material: true });
  };
  lab.querySelectorAll('[data-shuffle]').forEach((b) => b.addEventListener('click', shuffle));
  lab.querySelector('[data-reset]')?.addEventListener('click', () => {
    state = { ...DEFAULTS, look: state.look === 'custom' ? 'custom' : state.look };
    apply();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'r' || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as Element).closest('input, textarea, select, [contenteditable]')) return;
    const rect = lab.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) shuffle();
  });

  // ---- Local image analysis (never uploaded).
  async function useImage(file: Blob) {
    if (!file.type.startsWith('image/')) return;
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return;
    }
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

    const big = Math.max(bitmap.width, bitmap.height);
    if (big > 2048) {
      const k = 2048 / big;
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
    const w = (custom.width = Math.max(1, Math.round(stage.clientWidth * dpr)));
    const h = (custom.height = Math.max(1, Math.round(stage.clientHeight * dpr)));
    const s = Math.max(w / customBitmap.width, h / customBitmap.height);
    custom.getContext('2d')!.drawImage(customBitmap, (w - customBitmap.width * s) / 2, (h - customBitmap.height * s) / 2, customBitmap.width * s, customBitmap.height * s);
  }

  lab.querySelectorAll('[data-own]').forEach((b) => b.addEventListener('click', () => input.click()));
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

  // ---- Lazy WebGL2 optical glass shader: only loads once the lab nears the viewport.
  type Glass = Awaited<ReturnType<typeof import('./atom-glass').createGlass>>;
  let glass: Glass | null = null;
  let loadingGlass = false;

  const currentScheme = () => {
    const look = state.look === 'custom' && customLook ? customLook : looks.find((l) => l.id === state.look) ?? looks[0];
    return buildScheme(look.analysis, state.mood === 'auto' ? undefined : state.mood);
  };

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
      return;
    }
    if (!labNear || loadingGlass) return;
    loadingGlass = true;
    import('./atom-glass')
      .then(async ({ createGlass }) => {
        const canvas = stage.querySelector<HTMLCanvasElement>('[data-glass]')!;
        glass = await createGlass(canvas, stage);
        if (!glass.ok) return;
        const targetEl = state.look === 'custom' ? custom : stage.querySelector<HTMLElement>(`[data-wall="${state.look}"]`);
        const targetImg = targetEl === custom ? null : targetEl?.querySelector('img') ?? null;
        if (targetImg) await settled(targetImg);
        glass.setWallpaper(currentWallSrc ?? (state.look === 'custom' ? customBitmap : targetImg));
        syncGlass(currentScheme());
      })
      .catch(() => (loadingGlass = false));
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        labNear = true;
        io.disconnect();
        syncGlass(currentScheme());
      },
      { rootMargin: '250px 0px' },
    );
    io.observe(stage);
  } else {
    labNear = true;
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      paintCustom();
      glass?.resize();
    }, 120);
  });

  // ---- Release channels: keep #install's channel card and #release's per-channel tabs in sync.
  const channelCard = document.querySelector<HTMLElement>('[data-channel-card]');
  const channelOut = channelCard?.querySelector<HTMLElement>('[data-channel-out]');
  const channelVer = channelCard?.querySelector<HTMLElement>('[data-channel-ver]');
  const channelButtons = [...(channelCard?.querySelectorAll<HTMLButtonElement>('[data-channel]') ?? [])];

  const releaseRoot = document.querySelector<HTMLElement>('[data-release-root]');
  const relVer = releaseRoot?.querySelector<HTMLElement>('[data-rel-version]');
  const relDate = releaseRoot?.querySelector<HTMLTimeElement>('[data-rel-date]');
  const relTabs = [...(releaseRoot?.querySelectorAll<HTMLButtonElement>('[data-rel-tab]') ?? [])];

  let syncingChannel = false;

  const setInstallChannel = (ch: string) => {
    const match = channelButtons.find((b) => b.dataset.channel === ch);
    if (!match) return;
    channelButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === match)));
    if (channelOut && match.dataset.channelCmd) channelOut.textContent = match.dataset.channelCmd;
    if (channelVer) {
      const ver = match.dataset.channelVersion;
      channelVer.textContent = ver ? `v${ver}` : t('Empty for now', 'Vazio por agora');
    }
  };

  const syncReleaseHeader = (ch: string) => {
    const tab = relTabs.find((b) => b.dataset.relTab === ch);
    if (!tab) return;
    if (relVer && tab.dataset.relVer) relVer.textContent = tab.dataset.relVer;
    if (relDate && tab.dataset.relDay) {
      relDate.textContent = tab.dataset.relDay;
      if (tab.dataset.relIso) relDate.dateTime = tab.dataset.relIso;
    }
  };

  channelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.dataset.channel;
      if (!ch) return;
      setInstallChannel(ch);
      if (syncingChannel) return;
      const tab = relTabs.find((b) => b.dataset.relTab === ch);
      if (tab && tab.getAttribute('aria-selected') !== 'true') {
        syncingChannel = true;
        tab.click();
        syncingChannel = false;
      }
    });
  });

  releaseRoot?.addEventListener('tabchange', ((e: CustomEvent<string>) => {
    const ch = e.detail;
    if (!ch) return;
    syncReleaseHeader(ch);
    if (!syncingChannel) {
      syncingChannel = true;
      setInstallChannel(ch);
      syncingChannel = false;
    }
  }) as EventListener);

  releaseRoot?.querySelectorAll<HTMLAnchorElement>('[data-rel-install]').forEach((link) => {
    link.addEventListener('click', () => {
      const ch = link.dataset.relInstall;
      if (ch) setInstallChannel(ch);
    });
  });

  // Initial sync (don't overwrite URL unless parameters already exist).
  apply({ look: true, mood: true, material: true }, { persist: false, tour: true });
}

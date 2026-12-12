/**
 * Two languages: English at the root, European Portuguese under /pt/ (Astro i18n, astro.config.mjs).
 * A Portuguese page is a one-line wrapper around the English one (src/pages/pt/); every component
 * reads the locale from Astro.currentLocale and picks its words with t({ en, pt }), so the two
 * versions of a sentence always sit side by side.
 */
export type Locale = 'en' | 'pt';
export const LOCALES: Locale[] = ['en', 'pt'];

export const localeOf = (current?: string): Locale => (current === 'pt' ? 'pt' : 'en');

/** Pick a string (or anything) by locale: `const t = tr(locale); t({ en: 'Book', pt: 'Marcar' })`. */
export const tr =
  (locale: Locale) =>
  <T>(v: { en: T; pt: T }): T =>
    v[locale];

/** Paths that exist in one language only (files, feeds, the demo). */
const SHARED = /^\/(demo|og|_astro)\/|\.(xml|txt|png|jpe?g|svg|json|webp|avif)$/;

/**
 * The Portuguese homepage (/pt/) is a commercial page of its own (src/pages/pt/index.astro); the
 * company page that the English homepage is lives at /pt/sobre/, with its sections' anchors. So a
 * Portuguese link to a homepage section goes there ('/#work' → '/pt/sobre/#work'), unless it is one
 * of the Portuguese homepage's own sections, listed here.
 */
export const PT_HOME_IDS = ['top', 'sites', 'presenca', 'estrategia', 'contacto'];

/** Portuguese pages with no English twin, and where their language switch goes instead. */
const PT_ONLY: Record<string, string> = { '/pt/sobre/': '/' };

/** Pages with the same content in both languages (search engines get them as alternates). */
export const hasCounterpart = (pathname: string) => !(pathname in PT_ONLY);

/** A path without its /pt prefix: '/pt/atom/' → '/atom/'. */
export const stripLocale = (pathname: string) => pathname.replace(/^\/pt(?=\/)/, '') || '/';

/** A site path in this locale: '/services/#video' → '/pt/services/#video'. Other URLs pass through. */
export function localize(href: string, locale: Locale) {
  if (locale === 'en' || !href.startsWith('/') || href.startsWith('/pt/') || SHARED.test(href.split(/[?#]/)[0])) return href;
  const section = /^\/#(.+)$/.exec(href);
  if (section && !PT_HOME_IDS.includes(section[1])) return `/pt/sobre/#${section[1]}`;
  return `/pt${href}`;
}

/** The same page in the other language. */
export function counterpart(pathname: string, locale: Locale) {
  if (locale === 'pt') return PT_ONLY[pathname] ?? stripLocale(pathname);
  return localize(pathname, 'pt');
}

export const LANG_NAMES: Record<Locale, string> = { en: 'English', pt: 'Português' };
export const HTML_LANG: Record<Locale, string> = { en: 'en', pt: 'pt-PT' };

export type DeepPartial<T> = T extends readonly (infer U)[]
  ? readonly (DeepPartial<U> | undefined)[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/** Deep-merge a partial locale override onto English data so assets, versions, commands and URLs stay single-source. */
export function merge<T>(base: T, patch?: DeepPartial<T>): T {
  if (patch === undefined) return base;
  if (Array.isArray(base) && Array.isArray(patch)) {
    return base.map((item, i) => (patch[i] === undefined ? item : merge(item, patch[i]))) as unknown as T;
  }
  if (base && typeof base === 'object' && patch && typeof patch === 'object' && !Array.isArray(base)) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
      if (v !== undefined) out[k] = merge(out[k], v);
    }
    return out as T;
  }
  return patch as T;
}

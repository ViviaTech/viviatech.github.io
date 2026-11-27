/**
 * First-party analytics sender for Umami (https://umami.is/docs/api/sending-stats).
 * No cookies, no storage, no third-party script: pageviews and named events go straight to
 * Umami's collection endpoint. Does nothing until the site has an Umami id (src/lib/site.ts),
 * and never sends for visitors with Global Privacy Control or Do Not Track, for automated
 * browsers, or on localhost.
 */

const root = document.documentElement;
const website = root.dataset.umami;
const host = root.dataset.umamiHost;

const optedOut = () =>
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true ||
  navigator.doNotTrack === '1' ||
  navigator.webdriver ||
  ['localhost', '127.0.0.1'].includes(location.hostname);

const enabled = Boolean(website && host) && !optedOut();

/** Umami may answer with a cache token for the rest of this page view. Kept in memory only. */
let cache = '';

export function track(name?: string, data?: Record<string, string | number>) {
  if (!enabled) return;
  const payload = {
    website,
    hostname: location.hostname,
    // The path only: query strings can carry things nobody should be logging.
    url: location.pathname,
    title: document.title,
    referrer: document.referrer,
    language: navigator.language,
    screen: `${screen.width}x${screen.height}`,
    ...(name ? { name, data } : {}),
  };
  fetch(`${host}/api/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cache ? { 'x-umami-cache': cache } : {}) },
    body: JSON.stringify({ type: 'event', payload }),
    keepalive: true,
    credentials: 'omit',
  })
    .then(async (response) => {
      const text = await response.text();
      try {
        cache = JSON.parse(text).cache ?? cache;
      } catch {
        if (text && !text.startsWith('<')) cache = text;
      }
    })
    .catch(() => {
      // Blocked or offline: analytics must never get in a visitor's way.
    });
}

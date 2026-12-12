import type { Locale } from '../i18n/index';

/** Single source of truth for facts repeated across the site. */
export const SITE = {
  name: 'ViVia Technologies',
  short: 'ViVia',
  url: 'https://viviatechnologies.com',
  slogan: 'Making Technology Affordable for Everyone.',
  description:
    'ViVia Technologies is a technology company in Lisbon. From reinventing motion capture to developing accessible technological solutions, we turn ambitious ideas into practical innovations.',
  /** Footer and RSS: one line about the company. */
  summary: 'A technology company in Lisbon turning ambitious ideas into practical, affordable technology.',
  email: 'general@viviatechnologies.com',
  infoEmail: 'info@viviatechnologies.com',
  phone: '+351 928 214 629',
  phoneHref: 'tel:+351928214629',
  /** The same number on WhatsApp: opens a chat, no message filled in. */
  whatsapp: 'https://wa.me/351928214629',
  github: 'https://github.com/ViviaTech',
  location: 'Lisbon, Portugal',
  timezone: 'Europe/Lisbon',
  founded: 2026,
} as const;

const SITE_PT = {
  slogan: 'Tornar a tecnologia acessível a todos.',
  description:
    'A ViVia Technologies é uma empresa de tecnologia em Lisboa. Da reinvenção da captura de movimento ao desenvolvimento de soluções tecnológicas acessíveis, transformamos ideias ambiciosas em inovações práticas.',
  summary: 'Uma empresa de tecnologia em Lisboa que transforma ideias ambiciosas em tecnologia prática e acessível.',
  email: 'geral@viviatechnologies.com',
  location: 'Lisboa, Portugal',
} as const;

export const getSite = (locale: Locale = 'en') => (locale === 'pt' ? { ...SITE, ...SITE_PT } : SITE);

/** The brief's navigation, identical on every English page. */
export const NAV = [
  { label: 'Home', pt: 'Início', href: '/' },
  { label: 'About Us', pt: 'Sobre nós', href: '/#about' },
  { label: 'Work & Services', pt: 'Trabalho & Serviços', href: '/#work' },
  { label: 'Contact', pt: 'Contacto', href: '/contact/' },
  { label: 'Journal', pt: 'Diário', href: '/#journal' },
] as const;

/**
 * The Portuguese site's navigation (brief of 2026-12-12): /pt/ is the commercial homepage (our
 * websites, online presence, contact) and the company page moved to /pt/sobre/. Paths are written
 * without /pt/, like NAV; localize() adds it.
 */
export const NAV_PT = [
  { label: 'Home', pt: 'Início', href: '/' },
  { label: 'Our Websites', pt: 'Os nossos sites', href: '/#sites' },
  { label: 'Online Presence', pt: 'Presença online', href: '/#presenca' },
  { label: 'About Us', pt: 'Sobre nós', href: '/sobre/' },
  { label: 'Contact', pt: 'Contacto', href: '/#contacto' },
] as const;

export const getNav = (locale: Locale = 'en') => (locale === 'pt' ? NAV_PT : NAV);

export const BOOK_HREF = '/contact/#book';

/** Social profiles shown in the footer. Add one here and it appears everywhere. */
export const SOCIAL = [{ label: 'GitHub', href: SITE.github }] as const;

/**
 * In-page contact form on /contact/. Submits to our Cloudflare Worker (worker/, POST /contact),
 * which delivers straight to our inbox via Cloudflare Email Routing and protects against bots with
 * Cloudflare Turnstile. Leave `api` empty to fall back to the visitor's own email app.
 * Note: ONLY the public Turnstile site key goes here; the secret key lives in Wrangler secrets.
 */
export const CONTACT: { api: string; turnstileSiteKey: string } = {
  api: 'https://api.viviatechnologies.com',
  turnstileSiteKey: '0x4AAAAAAGYlFJSW_K2Z-yAz',
};

/**
 * Booking a meeting. /book/ uses the first of these that is set:
 *
 * 1. `api` + `turnstileSiteKey`: ViVia's own booking flow, in the site's design. The site asks the
 *    booking Worker (worker/, on Cloudflare) for free times and books through it; the Worker holds
 *    the Google credentials, creates the event with a Meet link and has Google email the invitation.
 *    `api` is the Worker's address (e.g. https://vivia-booking.<account>.workers.dev), and
 *    `turnstileSiteKey` is the public key of a Cloudflare Turnstile widget (the spam check).
 *    For local testing, PUBLIC_BOOKING_API in the environment overrides `api`.
 * 2. `embedUrl` / `url`: a Google Calendar appointment schedule, embedded or linked.
 *    - `url`: the booking page's share link (Calendar → appointment schedule → Share → Booking page link).
 *    - `embedUrl`: Share → Website embed → Inline → the iframe's `src`. Must start with
 *      https://calendar.google.com/calendar/appointments/schedules/ (short links refuse to load in a frame).
 * 3. Nothing set: /book/ offers email instead, and every "Book a Meeting" still works.
 *
 * `url` also serves as a fallback link if the booking Worker can't be reached.
 */
export const BOOKING: { api: string; turnstileSiteKey: string; url: string; embedUrl: string } = {
  api: '',
  turnstileSiteKey: '',
  url: 'https://calendar.app.google/pUaAtLPALfZvwupB6',
  embedUrl: '',
};

export const EMBED_PREFIX = 'https://calendar.google.com/calendar/appointments/schedules/';

/**
 * Privacy-friendly analytics (Umami: no cookies, no personal data). Off until `websiteId` is set.
 * Events are sent straight to Umami's collection endpoint by src/scripts/analytics.ts, so no
 * third-party script runs on the site.
 */
export const ANALYTICS: { websiteId: string; host: string } = {
  websiteId: '',
  /** Umami Cloud's collection host. Self-hosted Umami: your own origin. */
  host: 'https://cloud.umami.is',
};

export const ENQUIRY_TYPES = [
  { id: 'project', label: 'A project', pt: 'Um projeto' },
  { id: 'presence', label: 'Online presence', pt: 'Presença online' },
  { id: 'partnership', label: 'A partnership', pt: 'Uma parceria' },
  { id: 'investment', label: 'Investment', pt: 'Investimento' },
  { id: 'business', label: 'Something else', pt: 'Outro assunto' },
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number]['id'];

export const getEnquiryTypes = (locale: Locale = 'en') =>
  ENQUIRY_TYPES.map(({ id, label, pt }) => ({ id, label: locale === 'pt' ? pt : label }));

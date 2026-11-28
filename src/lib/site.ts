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
  phone: '+351 928 214 629',
  phoneHref: 'tel:+351928214629',
  github: 'https://github.com/ViviaTech',
  location: 'Lisbon, Portugal',
  timezone: 'Europe/Lisbon',
  founded: 2026,
} as const;

/** The brief's navigation, identical on every page. */
export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/#about' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Services', href: '/#services' },
  { label: 'ViVia Journal', href: '/#journal' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const BOOK_HREF = '/book/';

/** Social profiles shown in the footer. Add one here and it appears everywhere. */
export const SOCIAL = [{ label: 'GitHub', href: SITE.github }] as const;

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
  url: '',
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
  { id: 'project', label: 'A project' },
  { id: 'presence', label: 'Online presence' },
  { id: 'partnership', label: 'A partnership' },
  { id: 'investment', label: 'Investment' },
  { id: 'business', label: 'Something else' },
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number]['id'];

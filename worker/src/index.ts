/**
 * ViVia's contact & booking API, a Cloudflare Worker. The static site calls it:
 *
 *   POST /contact  delivers a contact form message via Cloudflare Email Routing (send_email binding)
 *                  to CONTACT_TO, with Reply-To set to the visitor's email
 *   GET  /slots    the bookable times for the next few weeks (cached for a minute; ?fresh=1 skips
 *                  the cache, which the site uses after a time turned out to be taken)
 *   POST /book     books one: checks it is still free, creates the event with a Google Meet link,
 *                  and has Google email the invitation to the visitor
 *
 * Double bookings are guarded twice: the slot is re-checked against the calendar just before the
 * event is made, and after it is made any overlapping booking created first wins (the later one
 * is removed before anyone is invited).
 */
import { EmailMessage } from 'cloudflare:email';
import { LIMITS, SCHEDULE, TOPICS } from './config';
import { buildContactMime } from './email';
import { busyBetween, deleteEvent, eventsBetween, GoogleError, insertEvent, patchEvent, type CalendarEvent, type GoogleEnv } from './google';
import { candidateSlots, freeSlots, type Interval } from './slots';

export interface Env extends GoogleEnv {
  /** Comma-separated origins allowed to call the API, e.g. "https://viviatechnologies.com". */
  ALLOWED_ORIGINS: string;
  /** Cloudflare Email Routing send_email binding for POST /contact. */
  CONTACT_MAIL?: SendEmail;
  /** Verified Cloudflare Email Routing destination address (stored as a Worker secret). */
  CONTACT_TO?: string;
  /** Sender address on the Email Routing domain, e.g. "contact@viviatechnologies.com". */
  CONTACT_FROM?: string;
  /** Cloudflare Turnstile secret. Submissions are refused without it unless ALLOW_NO_TURNSTILE is "1". */
  TURNSTILE_SECRET?: string;
  /** For local development only. */
  ALLOW_NO_TURNSTILE?: string;
}

const MINUTE = 60_000;
const SLOTS_TTL = 60_000;
let slotsCache: { at: number; body: string } | null = null;

/** For tests. */
export const resetSlotsCache = () => (slotsCache = null);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim());
    const cors: Record<string, string> =
      origin && allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
    const json = (status: number, data: unknown, extra: Record<string, string> = {}) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors, ...extra },
      });

    // A browser on another site may not use the API (it could still read nothing, but it must not book).
    if (origin && !allowed.includes(origin)) return json(403, { error: 'origin' });

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
      });
    }

    try {
      if (url.pathname === '/contact' && request.method === 'POST') {
        const [status, data] = await contact(request, env);
        return json(status, data);
      }
      if (url.pathname === '/slots' && request.method === 'GET') return json(200, JSON.parse(await slots(env, url.searchParams.has('fresh'))));
      if (url.pathname === '/book' && request.method === 'POST') {
        const [status, data] = await book(request, env);
        return json(status, data);
      }
      if (url.pathname === '/') return json(200, { service: 'vivia-api', ok: true });
      return json(404, { error: 'not-found' });
    } catch (error) {
      console.error(error instanceof GoogleError ? error.message : error);
      return json(502, { error: 'unavailable' });
    }
  },
};

/** Free slots over the horizon, as JSON. Cached briefly: many visitors, one calendar query a minute. */
async function slots(env: Env, fresh: boolean): Promise<string> {
  const now = Date.now();
  if (!fresh && slotsCache && now - slotsCache.at < SLOTS_TTL) return slotsCache.body;
  const candidates = candidateSlots(now);
  const free = candidates.length
    ? freeSlots(candidates, await busyBetween(env, candidates[0].start - SCHEDULE.buffer * MINUTE, candidates.at(-1)!.end + SCHEDULE.buffer * MINUTE))
    : [];
  const body = JSON.stringify({
    timeZone: SCHEDULE.timeZone,
    duration: SCHEDULE.duration,
    slots: free.map((s) => new Date(s.start).toISOString()),
  });
  slotsCache = { at: now, body };
  return body;
}

interface ContactRequest {
  name?: string;
  email: string;
  topic: string;
  message: string;
  token?: string;
  /** Honeypot: a field people never see. */
  website?: string;
}

interface BookingRequest {
  start: string;
  name: string;
  email: string;
  company?: string;
  topic: string;
  message: string;
  token?: string;
  /** Honeypot: a field people never see. */
  website?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

async function contact(request: Request, env: Env): Promise<[number, unknown]> {
  if (Number(request.headers.get('Content-Length') ?? 0) > 8192) return [413, { error: 'too-large' }];
  let input: ContactRequest;
  try {
    input = (await request.json()) as ContactRequest;
  } catch {
    return [400, { error: 'invalid', field: 'body' }];
  }

  const name = clean(input.name, LIMITS.name);
  const email = clean(input.email, 254).toLowerCase();
  const message = clean(input.message, LIMITS.message);
  const topic = TOPICS[input.topic] ? input.topic : '';
  if (input.website) return [400, { error: 'invalid', field: 'website' }];
  if (!EMAIL.test(email)) return [400, { error: 'invalid', field: 'email' }];
  if (!topic) return [400, { error: 'invalid', field: 'topic' }];
  if (!message) return [400, { error: 'invalid', field: 'message' }];

  if (env.TURNSTILE_SECRET) {
    if (!(await humanCheck(env.TURNSTILE_SECRET, input.token, request.headers.get('CF-Connecting-IP')))) return [403, { error: 'challenge' }];
  } else if (env.ALLOW_NO_TURNSTILE !== '1') {
    console.error('TURNSTILE_SECRET is not set: refusing contact messages');
    return [503, { error: 'unavailable' }];
  }

  const to = clean(env.CONTACT_TO, 254);
  const from = clean(env.CONTACT_FROM || 'contact@viviatechnologies.com', 254);
  if (!env.CONTACT_MAIL || !EMAIL.test(to)) {
    console.error('CONTACT_MAIL binding or CONTACT_TO secret is not configured');
    return [503, { error: 'unavailable' }];
  }

  const raw = buildContactMime({
    from,
    to,
    replyToEmail: email,
    replyToName: name || undefined,
    topicLabel: TOPICS[topic],
    message,
  });

  await env.CONTACT_MAIL.send(new EmailMessage(from, to, raw));
  return [200, { ok: true }];
}

async function book(request: Request, env: Env): Promise<[number, unknown]> {
  if (Number(request.headers.get('Content-Length') ?? 0) > 8192) return [413, { error: 'too-large' }];
  let input: BookingRequest;
  try {
    input = (await request.json()) as BookingRequest;
  } catch {
    return [400, { error: 'invalid', field: 'body' }];
  }

  const name = clean(input.name, LIMITS.name);
  const email = clean(input.email, 254).toLowerCase();
  const company = clean(input.company, LIMITS.company);
  const message = clean(input.message, LIMITS.message);
  const topic = TOPICS[input.topic] ? input.topic : '';
  if (input.website) return [400, { error: 'invalid', field: 'website' }];
  if (!name) return [400, { error: 'invalid', field: 'name' }];
  if (!EMAIL.test(email)) return [400, { error: 'invalid', field: 'email' }];
  if (!topic) return [400, { error: 'invalid', field: 'topic' }];
  if (!message) return [400, { error: 'invalid', field: 'message' }];

  if (env.TURNSTILE_SECRET) {
    if (!(await humanCheck(env.TURNSTILE_SECRET, input.token, request.headers.get('CF-Connecting-IP')))) return [403, { error: 'challenge' }];
  } else if (env.ALLOW_NO_TURNSTILE !== '1') {
    console.error('TURNSTILE_SECRET is not set: refusing bookings');
    return [503, { error: 'unavailable' }];
  }

  // The slot must be one the schedule offers right now (not in the past, not off-hours).
  const now = Date.now();
  const start = Date.parse(input.start);
  const slot = candidateSlots(now).find((s) => s.start === start);
  if (!slot) return [409, { error: 'taken' }];
  const pad = SCHEDULE.buffer * MINUTE;
  if (freeSlots([slot], await busyBetween(env, slot.start - pad, slot.end + pad)).length === 0) return [409, { error: 'taken' }];

  // One person can't fill the calendar.
  const theirs = await eventsBetween(env, now, now + (SCHEDULE.horizon + 1) * 1440 * MINUTE, `viviaEmail=${email}`);
  if (theirs.filter((e) => e.status !== 'cancelled').length >= SCHEDULE.perPerson) return [429, { error: 'limit' }];

  const event = {
    summary: `ViVia × ${name}${company ? ` (${company})` : ''}`,
    description: [
      `Booked on viviatechnologies.com`,
      ``,
      `Topic: ${TOPICS[topic]}`,
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Company: ${company}` : '',
      ``,
      message,
    ]
      .filter((line, i, all) => line !== '' || all[i - 1] !== '')
      .join('\n'),
    start: { dateTime: new Date(slot.start).toISOString(), timeZone: SCHEDULE.timeZone },
    end: { dateTime: new Date(slot.end).toISOString(), timeZone: SCHEDULE.timeZone },
    extendedProperties: { private: { vivia: 'booking', viviaEmail: email } },
    reminders: { useDefault: true },
    guestsCanInviteOthers: false,
    guestsCanSeeOtherGuests: false,
  };

  // With a Meet link if the account can make one; without it otherwise (still a valid invitation).
  let created: CalendarEvent;
  try {
    created = await insertEvent(env, { ...event, conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: 'hangoutsMeet' } } } }, true);
  } catch (error) {
    if (!(error instanceof GoogleError) || error.status !== 400) throw error;
    created = await insertEvent(env, event, false);
  }

  if (await lostRace(env, created, slot, pad)) {
    await deleteEvent(env, created.id);
    return [409, { error: 'taken' }];
  }

  // Only now is the visitor added, so Google's invitation goes out for a booking that stands.
  const invited = await patchEvent(env, created.id, { attendees: [{ email, displayName: name }] });
  slotsCache = null;
  return [200, { ok: true, start: event.start.dateTime, end: event.end.dateTime, meet: invited.hangoutLink ?? created.hangoutLink ?? null }];
}

/** Did something else take this slot between our check and our insert? The earlier one keeps it. */
async function lostRace(env: Env, ours: CalendarEvent, slot: Interval, pad: number): Promise<boolean> {
  const around = await eventsBetween(env, slot.start - pad, slot.end + pad);
  const mine = ours.created ?? '';
  return around.some((e) => {
    if (e.id === ours.id || e.status === 'cancelled' || e.transparency === 'transparent' || !e.start?.dateTime || !e.end?.dateTime) return false;
    const [start, end] = [Date.parse(e.start.dateTime), Date.parse(e.end.dateTime)];
    if (!(slot.start - pad < end && slot.end + pad > start)) return false;
    if (e.extendedProperties?.private?.vivia !== 'booking') return true;
    const theirs = e.created ?? '';
    return theirs < mine || (theirs === mine && e.id < ours.id);
  });
}

async function humanCheck(secret: string, token: string | undefined, ip: string | null): Promise<boolean> {
  if (!token) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

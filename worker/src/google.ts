/**
 * The three Google Calendar calls the booking needs, authorised by one refresh token for the
 * calendar's own account. The access token is kept for the life of the isolate.
 */
import type { Interval } from './slots';

export interface GoogleEnv {
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REFRESH_TOKEN: string;
  /** The calendar bookings go into; "primary" is the account's own. */
  CALENDAR_ID?: string;
  /** More calendars (comma-separated IDs the account can see) whose busy times also block slots. */
  BUSY_CALENDARS?: string;
}

const API = 'https://www.googleapis.com/calendar/v3';
let cached: { token: string; until: number } | null = null;

export class GoogleError extends Error {
  readonly status: number;

  constructor(status: number, body: string) {
    super(`Google API ${status}: ${body.slice(0, 300)}`);
    this.status = status;
  }
}

async function accessToken(env: GoogleEnv): Promise<string> {
  if (cached && cached.until > Date.now()) return cached.token;
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!response.ok) throw new GoogleError(response.status, await response.text());
  const data = (await response.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, until: Date.now() + (data.expires_in - 120) * 1000 };
  return cached.token;
}

/** For tests: forget the cached access token. */
export const resetToken = () => (cached = null);

async function call<T>(env: GoogleEnv, method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken(env)}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new GoogleError(response.status, await response.text());
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const calendarId = (env: GoogleEnv) => env.CALENDAR_ID || 'primary';
const enc = encodeURIComponent;

/** Busy intervals across the booking calendar and any extra calendars. */
export async function busyBetween(env: GoogleEnv, start: number, end: number): Promise<Interval[]> {
  const ids = [calendarId(env), ...(env.BUSY_CALENDARS ?? '').split(',').map((s) => s.trim()).filter(Boolean)];
  const data = await call<{ calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>(
    env,
    'POST',
    '/freeBusy',
    { timeMin: new Date(start).toISOString(), timeMax: new Date(end).toISOString(), items: ids.map((id) => ({ id })) },
  );
  const busy: Interval[] = [];
  for (const [id, calendar] of Object.entries(data.calendars)) {
    // A calendar we can't read must not look free.
    if (calendar.errors?.length) throw new GoogleError(502, `freeBusy could not read ${id}`);
    for (const b of calendar.busy ?? []) busy.push({ start: Date.parse(b.start), end: Date.parse(b.end) });
  }
  return busy;
}

export interface CalendarEvent {
  id: string;
  created?: string;
  status?: string;
  transparency?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  hangoutLink?: string;
  extendedProperties?: { private?: Record<string, string> };
}

export function insertEvent(env: GoogleEnv, event: object, withMeet: boolean): Promise<CalendarEvent> {
  const query = withMeet ? '?conferenceDataVersion=1&sendUpdates=none' : '?sendUpdates=none';
  return call(env, 'POST', `/calendars/${enc(calendarId(env))}/events${query}`, event);
}

export function patchEvent(env: GoogleEnv, id: string, patch: object): Promise<CalendarEvent> {
  return call(env, 'PATCH', `/calendars/${enc(calendarId(env))}/events/${enc(id)}?sendUpdates=all&conferenceDataVersion=1`, patch);
}

export function deleteEvent(env: GoogleEnv, id: string): Promise<void> {
  return call(env, 'DELETE', `/calendars/${enc(calendarId(env))}/events/${enc(id)}?sendUpdates=none`);
}

/** Events in the booking calendar overlapping a window (expanded recurrences). */
export async function eventsBetween(env: GoogleEnv, start: number, end: number, property?: string): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({
    timeMin: new Date(start).toISOString(),
    timeMax: new Date(end).toISOString(),
    singleEvents: 'true',
    maxResults: '50',
  });
  if (property) params.set('privateExtendedProperty', property);
  const data = await call<{ items?: CalendarEvent[] }>(env, 'GET', `/calendars/${enc(calendarId(env))}/events?${params}`);
  return data.items ?? [];
}

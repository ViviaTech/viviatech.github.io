import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { ENQUIRY_TYPES } from '../src/lib/site.ts';
import { SCHEDULE, TOPICS } from '../worker/src/config.ts';
import { resetToken } from '../worker/src/google.ts';
import worker, { resetSlotsCache, type Env } from '../worker/src/index.ts';
import { fakeGoogle } from './support/fake-google.ts';
import { candidateSlots, freeSlots, offsetAt, zonedTime } from '../worker/src/slots.ts';

const iso = (t: number) => new Date(t).toISOString();
const at = (s: string) => Date.parse(s);

test('the Worker accepts exactly the topics the site offers', () => {
  assert.deepEqual(TOPICS, Object.fromEntries(ENQUIRY_TYPES.map((t) => [t.id, t.label])));
});

// ── Slot maths ───────────────────────────────────────────────────────────────────────────────

test('knows Lisbon’s offset in winter and in summer', () => {
  assert.equal(offsetAt(at('2026-12-08T12:00:00Z'), 'Europe/Lisbon'), 0);
  assert.equal(offsetAt(at('2026-07-08T12:00:00Z'), 'Europe/Lisbon'), 60);
  assert.equal(zonedTime(2026, 7, 8, 10 * 60, 'Europe/Lisbon'), at('2026-07-08T09:00:00Z'));
});

test('offers weekday slots inside opening hours, after the notice period', () => {
  const now = at('2026-12-07T08:00:00Z'); // Monday 08:00 in Lisbon
  const slots = candidateSlots(now);
  // 12 h notice: the first slot is Tuesday 10:00.
  assert.equal(iso(slots[0].start), '2026-12-08T10:00:00.000Z');
  for (const s of slots) {
    const d = new Date(s.start);
    assert.ok(d.getUTCDay() >= 1 && d.getUTCDay() <= 5, `${iso(s.start)} is on a weekend`);
    const minutes = d.getUTCHours() * 60 + d.getUTCMinutes(); // Lisbon is UTC in December
    const end = minutes + SCHEDULE.duration;
    assert.ok((minutes >= 600 && end <= 780) || (minutes >= 840 && end <= (d.getUTCDay() === 5 ? 1020 : 1080)), `${iso(s.start)} is off-hours`);
  }
  assert.ok(slots.every((s) => s.start >= now + SCHEDULE.notice * 3_600_000));
  assert.ok(slots.at(-1)!.start <= now + (SCHEDULE.horizon + 1) * 86_400_000);
});

test('keeps opening hours in Lisbon time across the clock change', () => {
  // Summer time starts on Sunday 29 March 2026.
  const slots = candidateSlots(at('2026-03-25T08:00:00Z'));
  const first = (day: string) => iso(slots.find((s) => iso(s.start).startsWith(day))!.start);
  assert.equal(first('2026-03-27'), '2026-03-27T10:00:00.000Z'); // Friday, winter: 10:00 = 10:00 UTC
  assert.equal(first('2026-03-30'), '2026-03-30T09:00:00.000Z'); // Monday, summer: 10:00 = 09:00 UTC
});

test('keeps a buffer around anything busy', () => {
  const day = (h: number, m = 0) => at(`2026-12-08T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00Z`);
  const candidates = [10, 10.5, 11, 11.5, 12].map((h) => ({ start: day(Math.floor(h), (h % 1) * 60), end: day(Math.floor(h), (h % 1) * 60) + 1_800_000 }));
  const free = freeSlots(candidates, [{ start: day(11), end: day(11, 30) }]).map((s) => iso(s.start).slice(11, 16));
  assert.deepEqual(free, ['10:00', '12:00']);
});

// ── The Worker, against a fake Google ────────────────────────────────────────────────────────

const ORIGIN = 'https://viviatechnologies.com';
const env: Env = {
  GOOGLE_CLIENT_ID: 'id',
  GOOGLE_CLIENT_SECRET: 'secret',
  GOOGLE_REFRESH_TOKEN: 'refresh',
  ALLOWED_ORIGINS: ORIGIN,
  TURNSTILE_SECRET: 'turnstile',
};
const realFetch = globalThis.fetch;
const NOW = at('2026-12-07T08:00:00Z');
const SLOT = '2026-12-08T10:00:00.000Z';

function request(path: string, init: RequestInit & { origin?: string | null } = {}) {
  const headers = new Headers(init.headers);
  if (init.origin !== null) headers.set('Origin', init.origin ?? ORIGIN);
  return new Request(`https://booking.example${path}`, { ...init, headers });
}

const booking = (over: Record<string, unknown> = {}) =>
  request('/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ start: SLOT, name: 'Ada Lovelace', email: 'Ada@Example.com', topic: 'project', message: 'A small device.', token: 'human', ...over }),
  });

function useGoogle(options?: Parameters<typeof fakeGoogle>[0]) {
  const google = fakeGoogle(options);
  globalThis.fetch = google.fake as typeof fetch;
  return google;
}

beforeEach(() => {
  mock.timers.enable({ apis: ['Date'], now: NOW });
  resetToken();
  resetSlotsCache();
});

afterEach(() => {
  mock.timers.reset();
  globalThis.fetch = realFetch;
});

test('lists free slots, and only to the site’s own origin', async () => {
  useGoogle({ busy: [{ start: '2026-12-08T10:00:00Z', end: '2026-12-08T11:00:00Z' }] });
  const response = await worker.fetch(request('/slots'), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  const data = (await response.json()) as { slots: string[]; timeZone: string; duration: number };
  assert.equal(data.timeZone, 'Europe/Lisbon');
  assert.equal(data.duration, SCHEDULE.duration);
  assert.equal(data.slots[0], '2026-12-08T11:30:00.000Z'); // 10:00–11:00 busy, plus the buffer

  const elsewhere = await worker.fetch(request('/slots', { origin: 'https://evil.example' }), env);
  assert.equal(elsewhere.status, 403);
});

test('books a free slot: Meet link, then the invitation', async () => {
  const google = useGoogle();
  const response = await worker.fetch(booking(), env);
  assert.equal(response.status, 200);
  const data = (await response.json()) as { ok: boolean; start: string; meet: string };
  assert.deepEqual([data.ok, data.start, data.meet], [true, SLOT, 'https://meet.google.com/abc-defg-hij']);

  const [event] = google.events;
  assert.equal(event.extendedProperties?.private?.viviaEmail, 'ada@example.com');
  assert.deepEqual(event.attendees, [{ email: 'ada@example.com', displayName: 'Ada Lovelace' }]);
  // The visitor is added (and invited) only after the double-booking check.
  const order = google.calls.filter((c) => c.includes('/events'));
  assert.deepEqual(order.slice(-3), ['POST www.googleapis.com/calendar/v3/calendars/primary/events', 'GET www.googleapis.com/calendar/v3/calendars/primary/events', 'PATCH www.googleapis.com/calendar/v3/calendars/primary/events/:id']);
});

test('a booked time leaves the free list at once, and ?fresh=1 skips the cache', async () => {
  const google = useGoogle();
  const list = async (path = '/slots') => ((await (await worker.fetch(request(path), env)).json()) as { slots: string[] }).slots;
  assert.ok((await list()).includes(SLOT));
  assert.equal((await worker.fetch(booking(), env)).status, 200);
  assert.ok(!(await list()).includes(SLOT), 'the cache was cleared by the booking');
  // Something added to the calendar directly shows up only after the minute, or with ?fresh=1.
  google.events.push({ id: 'direct', created: '', start: { dateTime: '2026-12-09T10:00:00.000Z' }, end: { dateTime: '2026-12-09T11:00:00.000Z' } });
  assert.ok((await list()).includes('2026-12-09T10:00:00.000Z'));
  assert.ok(!(await list('/slots?fresh=1')).includes('2026-12-09T10:00:00.000Z'));
});

test('still books without Meet when the account can’t make a Meet link', async () => {
  const google = useGoogle({ noMeet: true });
  const response = await worker.fetch(booking(), env);
  assert.equal(response.status, 200);
  assert.equal(((await response.json()) as { meet: unknown }).meet, null);
  assert.equal(google.events.length, 1);
});

test('refuses a slot that is taken, off-hours or in the past', async () => {
  useGoogle({ busy: [{ start: '2026-12-08T09:50:00Z', end: '2026-12-08T10:10:00Z' }] });
  assert.equal((await worker.fetch(booking(), env)).status, 409);
  assert.equal((await worker.fetch(booking({ start: '2026-12-08T13:00:00.000Z' }), env)).status, 409); // lunch
  assert.equal((await worker.fetch(booking({ start: '2026-12-07T10:00:00.000Z' }), env)).status, 409); // inside the notice
});

test('the earlier of two simultaneous bookings wins; the later is removed before anyone is invited', async () => {
  const google = useGoogle({ busy: [] }); // free/busy hasn't caught up with the other booking yet
  google.events.push({
    id: 'other',
    created: new Date(NOW - 1000).toISOString(),
    start: { dateTime: SLOT },
    end: { dateTime: '2026-12-08T10:30:00.000Z' },
    extendedProperties: { private: { vivia: 'booking', viviaEmail: 'someone@example.com' } },
  });
  const response = await worker.fetch(booking(), env);
  assert.equal(response.status, 409);
  assert.deepEqual(google.events.map((e) => e.id), ['other']);
  assert.ok(!google.calls.some((c) => c.startsWith('PATCH')));
});

test('checks for a human, validates fields, and caps bookings per person', async () => {
  useGoogle();
  assert.equal((await worker.fetch(booking({ token: 'bot' }), env)).status, 403);
  assert.equal((await worker.fetch(booking({ email: 'not-an-email' }), env)).status, 400);
  assert.equal((await worker.fetch(booking({ topic: 'other' }), env)).status, 400);
  assert.equal((await worker.fetch(booking({ message: '  ' }), env)).status, 400);
  assert.equal((await worker.fetch(booking({ website: 'spam.example' }), env)).status, 400);

  assert.equal((await worker.fetch(booking({ start: '2026-12-08T10:00:00.000Z' }), env)).status, 200);
  assert.equal((await worker.fetch(booking({ start: '2026-12-09T10:00:00.000Z' }), env)).status, 200);
  assert.equal((await worker.fetch(booking({ start: '2026-12-10T10:00:00.000Z' }), env)).status, 429);
});

test('refuses to book without Turnstile unless told it is local development', async () => {
  useGoogle();
  const { TURNSTILE_SECRET: _, ...bare } = env;
  assert.equal((await worker.fetch(booking(), bare)).status, 503);
  assert.equal((await worker.fetch(booking(), { ...bare, ALLOW_NO_TURNSTILE: '1' })).status, 200);
});

// ── Contact form (Cloudflare Email Routing send_email) ───────────────────────────────────────

const contactReq = (over: Record<string, unknown> = {}, init: RequestInit & { origin?: string | null } = {}) =>
  request('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'Joao@Example.pt',
      name: 'João Silva',
      topic: 'project',
      message: 'Olá ViVia, precisamos de um protótipo.',
      token: 'human',
      ...over,
    }),
    ...init,
  });

test('delivers a contact message via Cloudflare Email Routing with Reply-To and UTF-8', async () => {
  useGoogle();
  const sent: { from: string; to: string; raw: string }[] = [];
  const mailEnv: Env = {
    ...env,
    CONTACT_FROM: 'contact@viviatechnologies.com',
    CONTACT_TO: 'inbox@example.com',
    CONTACT_MAIL: {
      send: async (msg) => {
        sent.push(msg as unknown as { from: string; to: string; raw: string });
      },
    },
  };

  const response = await worker.fetch(contactReq(), mailEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].from, 'contact@viviatechnologies.com');
  assert.equal(sent[0].to, 'inbox@example.com');
  assert.match(sent[0].raw, /Reply-To: =\?UTF-8\?B\?.*\?= <joao@example\.pt>\r\n/);
  assert.match(sent[0].raw, /Content-Type: text\/plain; charset=utf-8\r\n/);
  const bodyB64 = sent[0].raw.split('\r\n\r\n')[1].replace(/\r\n/g, '');
  const decoded = Buffer.from(bodyB64, 'base64').toString('utf8');
  assert.match(decoded, /Olá ViVia, precisamos de um protótipo\./);
  assert.match(decoded, /Topic: A project/);

  // Name is optional; email + topic + message still succeed.
  const nameless = await worker.fetch(contactReq({ name: '' }), mailEnv);
  assert.equal(nameless.status, 200);
  assert.equal(sent.length, 2);
  assert.match(sent[1].raw, /Reply-To: joao@example\.pt\r\n/);
});

test('contact endpoint validates fields, honeypot, origin, Turnstile, and binding config', async () => {
  useGoogle();
  const mailEnv: Env = {
    ...env,
    CONTACT_TO: 'inbox@example.com',
    CONTACT_MAIL: { send: async () => {} },
  };

  assert.equal((await worker.fetch(contactReq({}, { origin: 'https://evil.example' }), mailEnv)).status, 403);
  assert.equal((await worker.fetch(contactReq({ token: 'bot' }), mailEnv)).status, 403);
  assert.equal((await worker.fetch(contactReq({ email: 'bad-email' }), mailEnv)).status, 400);
  assert.equal((await worker.fetch(contactReq({ topic: 'unknown' }), mailEnv)).status, 400);
  assert.equal((await worker.fetch(contactReq({ message: '   ' }), mailEnv)).status, 400);
  assert.equal((await worker.fetch(contactReq({ website: 'spam.example' }), mailEnv)).status, 400);

  // Missing CONTACT_MAIL or CONTACT_TO returns 503.
  assert.equal((await worker.fetch(contactReq(), env)).status, 503);
  const { TURNSTILE_SECRET: _, ...noTs } = mailEnv;
  assert.equal((await worker.fetch(contactReq(), noTs)).status, 503);
  assert.equal((await worker.fetch(contactReq(), { ...noTs, ALLOW_NO_TURNSTILE: '1' })).status, 200);
});

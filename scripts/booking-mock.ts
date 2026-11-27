/**
 * Runs the booking Worker on this computer against a fake, in-memory calendar, so the booking
 * flow can be tried and designed without touching Google:
 *
 *   npm run booking:mock
 *   PUBLIC_BOOKING_API=http://localhost:8787 PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run dev
 *
 * The Worker code is the real one; only Google is faked. Turnstile is real, with Cloudflare's
 * always-passing test keys. Bookings live until the mock stops.
 */
import { createServer } from 'node:http';
import { fakeGoogle } from '../tests/support/fake-google.ts';
import worker, { type Env } from '../worker/src/index.ts';
import { candidateSlots } from '../worker/src/slots.ts';

const port = Number(process.env.PORT ?? 8787);
const google = fakeGoogle({ turnstile: globalThis.fetch });

// A lived-in calendar: some times are already taken.
candidateSlots(Date.now())
  .filter((_, i) => i % 6 === 2)
  .forEach((slot, i) =>
    google.events.push({
      id: `existing-${i}`,
      created: new Date(Date.now() - 86_400_000).toISOString(),
      start: { dateTime: new Date(slot.start).toISOString() },
      end: { dateTime: new Date(slot.end).toISOString() },
    }),
  );
globalThis.fetch = google.fake as typeof fetch;

const env: Env = {
  GOOGLE_CLIENT_ID: 'mock',
  GOOGLE_CLIENT_SECRET: 'mock',
  GOOGLE_REFRESH_TOKEN: 'mock',
  ALLOWED_ORIGINS: 'http://localhost:4321,http://127.0.0.1:4321',
  TURNSTILE_SECRET: '1x0000000000000000000000000000000AA',
};

createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(name, value);
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers,
    body: chunks.length ? Buffer.concat(chunks) : undefined,
  });
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
  if (req.method === 'POST') console.log(`${req.url} → ${response.status}`);
}).listen(port, () => console.log(`Booking mock (fake calendar) on http://localhost:${port}`));

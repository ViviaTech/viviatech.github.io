#!/usr/bin/env node
/**
 * Gets the one Google token the booking Worker needs, by signing in once on this computer.
 *
 *   GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… node scripts/google-token.mjs
 *
 * It prints a Google sign-in link. Sign in with the account whose calendar takes the bookings and
 * allow access; Google sends you back to this script (on 127.0.0.1), which prints the refresh token.
 * Store it with `npx wrangler secret put GOOGLE_REFRESH_TOKEN`. Nothing is written to disk.
 *
 * The OAuth client must be of type "Desktop app" (Google allows its loopback redirect), and the
 * consent screen should be "In production": in "Testing", Google expires the token after 7 days.
 */
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';

const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (from Google Cloud → Clients → your Desktop app client).');
  process.exit(1);
}

// Events (create, read, invite) and free/busy. Nothing else in the account is reachable.
const SCOPES = ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.freebusy'];
const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const state = randomBytes(16).toString('hex');

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname !== '/callback') return res.writeHead(404).end();
  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400, { 'Content-Type': 'text/plain' }).end(`Sign-in failed: ${url.searchParams.get('error') ?? 'unexpected response'}`);
    return finish(1, `Sign-in failed: ${url.searchParams.get('error') ?? 'state mismatch'}`);
  }
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirect,
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  const data = await response.json();
  if (!data.refresh_token) {
    res.writeHead(500, { 'Content-Type': 'text/plain' }).end('No refresh token came back. See the terminal.');
    return finish(1, `Google answered without a refresh token: ${JSON.stringify(data)}`);
  }
  const granted = (data.scope ?? '').split(' ');
  const missing = SCOPES.filter((s) => !granted.includes(s));
  res.writeHead(200, { 'Content-Type': 'text/plain' }).end('Done. You can close this tab and go back to the terminal.');
  finish(
    0,
    [
      missing.length ? `\nWarning: these permissions were not granted, so booking won't work: ${missing.join(', ')}\n` : '',
      '\nRefresh token (keep it secret):\n',
      data.refresh_token,
      '\nNext, from the worker folder:\n  npx wrangler secret put GOOGLE_REFRESH_TOKEN\nand paste it when asked.\n',
    ].join('\n'),
  );
});

let redirect = '';
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}/callback`;
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: 'code',
    scope: SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();
  console.log(`Open this link, sign in with the calendar's Google account and allow access:\n\n${auth}\n`);
  console.log('(An "unverified app" screen is expected for your own app: choose Advanced → Go to … to continue.)\nWaiting…');
});

function finish(code, message) {
  (code ? console.error : console.log)(message);
  server.close();
  setTimeout(() => process.exit(code), 100);
}

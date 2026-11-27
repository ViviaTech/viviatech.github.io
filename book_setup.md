# Book a Meeting — Google Calendar & Google Meet Setup Guide

The `/book/` page on `viviatechnologies.com` supports two Google Calendar setups (and automatically falls back to email while nothing is configured):

| Mode | Experience | Setup time |
| --- | --- | --- |
| **Option A — Integrated Booking Flow (Recommended)** | Native ViVia dark UI on `/book/` (day strip, visitor's local time zone, form, spam protection via Turnstile). A small Cloudflare Worker (`worker/`) talks to the Google Calendar API, creates the event with a **Google Meet** link, prevents double bookings, and has Google email the calendar invitation. | ~15 minutes (one time) |
| **Option B — Google Calendar Appointment Schedule** | Links to or embeds Google's own booking page. No Cloudflare Worker or API keys needed. | ~5 minutes |

`/book/` automatically uses the first configured option in `BOOKING` (`src/lib/site.ts`):
1. `api` + `turnstileSiteKey` → **Option A** (integrated flow)
2. `embedUrl` or `url` → **Option B** (Google Appointment Schedule)
3. Nothing set → **Email fallback** (visitors can still arrange a meeting via email or phone)

> **Tip:** Even when using Option A, you can optionally keep a Google Appointment Schedule link in `BOOKING.url` as a fallback if the Worker is ever unreachable.

---

## Option A: Full Integrated Booking Flow (Cloudflare Worker + Google Calendar + Google Meet)

### Prerequisites

- The **Google account** whose calendar will receive the bookings and send invitations.
- The **Cloudflare account** managing `viviatechnologies.com` (the free Workers & Turnstile tiers are more than enough).
- **Node.js 22.23+** and **npm** installed locally (on Arch/CachyOS: `sudo pacman -S nodejs npm`).

---

### Step 1 — Create a Google Cloud Project & Enable the Calendar API

1. Open the [Google Cloud Console](https://console.cloud.google.com/) signed in with the Google account that owns the booking calendar.
2. Click the project selector at the top left → **New Project**.
   - Name it something clear, e.g. `ViVia Booking`.
   - Click **Create**, then select the new project.
3. Go to **APIs & Services → Library**.
4. Search for **Google Calendar API**, open it, and click **Enable**.

---

### Step 2 — Configure Google Auth Platform (OAuth Consent Screen)

1. In the left sidebar, go to **Google Auth Platform** (or **APIs & Services → OAuth consent screen**).
2. Under **Overview / Get started**:
   - **App name:** `ViVia Booking`
   - **User support email:** your Google account email
   - **Audience:** choose **External**
   - **Contact information:** your email
   - Accept the policy and click **Create**.
3. Go to **Google Auth Platform → Audience** and click **Publish app** so the publishing status changes from *Testing* to **In production**.
   - **Why this matters:** In *Testing* mode, Google automatically expires OAuth refresh tokens after **7 days**, which would break booking every week.
   - You do **not** need to submit the app for Google verification — leaving it unverified in production works permanently for your own account.
4. *(Optional but clean)* Under **Google Auth Platform → Data Access**, you can add these two scopes:
   - `https://www.googleapis.com/auth/calendar.events` (create/read/patch events and send invites)
   - `https://www.googleapis.com/auth/calendar.freebusy` (read busy intervals)
   
   The token script requests only these two scopes; nothing else in the Google account is reachable.

---

### Step 3 — Create a Desktop OAuth Client

1. Go to **Google Auth Platform → Clients** → **Create client**.
2. Set **Application type** to **Desktop app**.
   - *Desktop app* is required because the one-time token script uses a temporary `http://127.0.0.1:<port>/callback` loopback redirect with PKCE.
3. Name it e.g. `ViVia Booking CLI` and click **Create**.
4. Copy both values from the popup (or download the JSON for safekeeping, **never commit it to git**):
   - **Client ID** (`GOOGLE_CLIENT_ID`)
   - **Client secret** (`GOOGLE_CLIENT_SECRET`)

---

### Step 4 — Generate the Refresh Token (One-Time Sign-In)

From the repository root, run the helper script inside `worker/`:

```sh
cd worker
GOOGLE_CLIENT_ID="YOUR_CLIENT_ID" GOOGLE_CLIENT_SECRET="YOUR_CLIENT_SECRET" npm run token
```

1. The script prints a Google sign-in URL and waits locally on `127.0.0.1`.
2. Open that URL in your browser and sign in with the **Google account whose calendar takes bookings**.
3. Google will show an *"App isn't verified"* warning (expected because it is your own unverified app):
   - Click **Advanced** → **Go to ViVia Booking (unsafe)**.
4. Make sure **both** calendar permission checkboxes are ticked, then click **Continue**.
5. Your browser redirects to `127.0.0.1` and confirms *"Done. You can close this tab"*.
6. Back in the terminal, copy the printed **`GOOGLE_REFRESH_TOKEN`** (nothing is written to disk).

---

### Step 5 — Create a Cloudflare Turnstile Widget (Spam Protection)

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Turnstile** → **Add widget**.
2. Configure:
   - **Widget name:** `ViVia Booking`
   - **Hostnames:** add:
     - `viviatechnologies.com`
     - `www.viviatechnologies.com`
     - `localhost` *(optional, useful if testing locally with real keys)*
   - **Widget Mode:** **Managed** (stays invisible for normal visitors and only challenges suspicious traffic).
3. Click **Create** and copy:
   - **Site Key** (public — goes into `src/lib/site.ts`)
   - **Secret Key** (`TURNSTILE_SECRET` — goes into Wrangler secrets only)

---

### Step 6 — Deploy the Cloudflare Worker & Set Secrets

From the `worker/` directory:

```sh
cd worker
npm install
npx wrangler login
npx wrangler deploy
```

Wrangler deploys the Worker and prints its URL, e.g.:
```text
https://vivia-booking.<your-subdomain>.workers.dev
```

Now store the 4 secrets in Cloudflare (Wrangler will prompt you to paste each value safely; secrets are never stored in `wrangler.jsonc` or git):

```sh
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GOOGLE_REFRESH_TOKEN
npx wrangler secret put TURNSTILE_SECRET
```

> **Note:** The Worker deliberately refuses `POST /book` with HTTP `503` if `TURNSTILE_SECRET` is missing, so bookings cannot be abused without spam protection.

---

### Step 7 — Verify the Worker

Test the deployed Worker directly from your terminal:

```sh
# Health check -> {"service":"vivia-booking","ok":true}
curl https://vivia-booking.<your-subdomain>.workers.dev/

# Available slots -> {"timeZone":"Europe/Lisbon","duration":30,"slots":[...]}
curl https://vivia-booking.<your-subdomain>.workers.dev/slots
```

You should see HTTP `200` and a JSON list of ISO timestamps for the next 21 days matching your opening hours and excluding any busy events on your Google Calendar.

---

### Step 8 — Connect the Website & Publish

1. Open [`src/lib/site.ts`](src/lib/site.ts) and fill in `BOOKING`:

   ```ts
   export const BOOKING: { api: string; turnstileSiteKey: string; url: string; embedUrl: string } = {
     api: 'https://vivia-booking.<your-subdomain>.workers.dev', // NO trailing slash
     turnstileSiteKey: '0x4AAAAAAA...',                        // Turnstile Site Key (public)
     url: '',                                                  // Optional fallback Google Appointment URL
     embedUrl: '',
   };
   ```

   > **Important:** `BOOKING.api` must be an `https://` origin with **no trailing slash** and **no path** (validated automatically by `npm test`). At build time, `src/pages/book.astro` automatically adds that exact Worker origin and Cloudflare Turnstile to `/book/`'s Content Security Policy.

2. Run the full validation build locally:

   ```sh
   npm run build
   ```

3. Commit and push to `main`:

   ```sh
   git add src/lib/site.ts
   git commit -m "Enable live Google Calendar booking on /book/"
   git push origin main
   ```

4. Wait for the GitHub Actions **Deploy** workflow to finish, then visit `https://viviatechnologies.com/book/` and book a test meeting using another email address to confirm:
   - Free slots appear in your local time zone.
   - Submitting creates the event in Google Calendar with a **Google Meet** link.
   - Google emails the calendar invitation to the attendee.
   - Re-loading `/book/` no longer offers the booked slot (nor the 15-minute buffer around it).

---

## Customizing Schedule, Calendars & Domain

### Opening Hours, Duration, Buffer & Limits

Edit [`worker/src/config.ts`](worker/src/config.ts) (shared by both the Worker and the website so they never disagree):

| Setting | Default | Meaning |
| --- | --- | --- |
| `timeZone` | `'Europe/Lisbon'` | Time zone for opening hours and calendar events |
| `duration` | `30` | Meeting length in minutes |
| `step` | `30` | Interval between slot start times (minutes) |
| `buffer` | `15` | Minimum free minutes kept before & after existing calendar events |
| `notice` | `12` | Minimum hours in advance a meeting can be booked |
| `horizon` | `21` | How many days ahead slots are offered |
| `hours` | Mon–Thu `10:00–13:00`, `14:00–18:00`; Fri `10:00–13:00`, `14:00–17:00` | Weekday opening windows (`0` = Sunday … `6` = Saturday) |
| `perPerson` | `2` | Maximum upcoming bookings one email address can hold at once |

After editing `worker/src/config.ts`, **both** redeploy the Worker (`cd worker && npx wrangler deploy`) and push the repo to `main` so the site updates too.

### Multiple Busy Calendars or Non-Primary Calendar

Edit `vars` in [`worker/wrangler.jsonc`](worker/wrangler.jsonc) and redeploy with `cd worker && npx wrangler deploy`:

- **`CALENDAR_ID`**: defaults to `"primary"` (the main calendar of the Google account that authorized the token). To book into a secondary calendar instead, paste its Calendar ID (found in Google Calendar → *Settings → Integrate calendar → Calendar ID*).
- **`BUSY_CALENDARS`**: comma-separated list of other Calendar IDs that the authorized Google account can see (for example, team members' shared calendars). Busy events on all listed calendars will also block booking slots.
- **`ALLOWED_ORIGINS`**: comma-separated origins allowed by CORS (`https://viviatechnologies.com,https://www.viviatechnologies.com`).

### Optional Custom Domain (`booking.viviatechnologies.com`)

Because `viviatechnologies.com` is already on Cloudflare, you can serve the Worker on your own subdomain instead of `*.workers.dev`:

1. Uncomment the `routes` line in [`worker/wrangler.jsonc`](worker/wrangler.jsonc):
   ```jsonc
   "routes": [{ "pattern": "booking.viviatechnologies.com", "custom_domain": true }]
   ```
2. Run `cd worker && npx wrangler deploy` (Cloudflare provisions the DNS record and TLS certificate automatically).
3. Set `BOOKING.api` in `src/lib/site.ts` to `'https://booking.viviatechnologies.com'`, then commit and push.

---

## Local Testing

### 1. Mock Calendar (No Google Credentials Needed)

Runs the real Worker code against an in-memory fake calendar with Cloudflare's always-passing Turnstile test key:

```sh
# Terminal 1 — starts the booking mock on http://localhost:8787
npm run booking:mock

# Terminal 2 — runs the site pointing at the mock
PUBLIC_BOOKING_API=http://localhost:8787 \
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA \
npm run dev
```

Open `http://localhost:4321/book/` to test the full flow end to end.

### 2. Local Worker Against Real Google Calendar

1. Copy `worker/.dev.vars.example` to `worker/.dev.vars` (gitignored) and fill in your `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REFRESH_TOKEN`. Keep Cloudflare's test `TURNSTILE_SECRET` (`1x0000000000000000000000000000000AA`) and `ALLOWED_ORIGINS=http://localhost:4321`.
2. Run `cd worker && npm run dev` (starts Wrangler locally on port `8787`).
3. In another terminal, run:
   ```sh
   PUBLIC_BOOKING_API=http://localhost:8787 \
   PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA \
   npm run dev
   ```

---

## Google Meet Links & Account Types

The Worker requests a Google Meet link automatically via `conferenceDataVersion=1` (`hangoutsMeet`).

- **Consumer Gmail** and **Google Workspace** accounts with Google Meet enabled generate a Meet link automatically and include it in the calendar event and confirmation email.
- If a Google account type rejects `conferenceData` (HTTP `400`), the Worker automatically retries without `conferenceData` so the calendar event and email invitation still succeed.

---

## Troubleshooting

| Symptom | Likely cause & fix |
| --- | --- |
| `curl <worker>/slots` returns `502 {"error":"unavailable"}` | Check Worker logs (`cd worker && npx wrangler tail`). Common causes: Google Calendar API not enabled, wrong OAuth secret, unreadable calendar ID in `BUSY_CALENDARS`, or expired token because the OAuth app was left in *Testing* instead of *In production* (publish the app in Step 2 and re-run Step 4). |
| Booking fails with `403 {"error":"origin"}` | The site's origin is not in `ALLOWED_ORIGINS` in `worker/wrangler.jsonc`. Add it and redeploy. |
| Booking fails with `403 {"error":"challenge"}` | Turnstile verification failed: verify `BOOKING.turnstileSiteKey` matches the widget whose Secret Key is stored in `TURNSTILE_SECRET`, and that the site's hostname (`viviatechnologies.com`) is listed on the Turnstile widget. |
| Booking fails with `503 {"error":"unavailable"}` | `TURNSTILE_SECRET` secret is missing on the Worker. Run `cd worker && npx wrangler secret put TURNSTILE_SECRET`. |
| `npm test` fails on `BOOKING.api` | Make sure `BOOKING.api` uses `https://`, has **no trailing slash** and **no path**, and `BOOKING.turnstileSiteKey` is also set. |
| Visitor gets *"You already have upcoming meetings with us"* (`429`) | Expected spam guard: one email address can hold at most `SCHEDULE.perPerson` (default `2`) upcoming bookings at once. |

---

## Option B: Simpler Alternative — Google Calendar Appointment Schedule (No Worker)

If you prefer not to run the Cloudflare Worker, you can use Google Calendar's built-in Appointment Schedule instead:

1. Open [Google Calendar](https://calendar.google.com/) → **Create (+)** → **Appointment schedule**.
2. Configure:
   - Duration: **30 minutes**, time zone: **Europe/Lisbon**
   - Availability hours, buffer time, and booking window
   - Location and conferencing: **Google Meet video conferencing**
   - Booking form fields: add **Company (optional)**, **Enquiry type**, **Meeting purpose**, and **Additional information** (if your Google plan does not support custom fields, ask for them in the schedule description instead).
3. Save the schedule, click **Share**, and copy:
   - **Booking page link** → paste into `BOOKING.url` in `src/lib/site.ts`
   - **Website embed → Inline booking page** → copy only the `<iframe src="…">` URL (it must start with `https://calendar.google.com/calendar/appointments/schedules/`) → paste into `BOOKING.embedUrl` in `src/lib/site.ts`.
4. Leave `BOOKING.api` and `BOOKING.turnstileSiteKey` empty (`''`), then run `npm run build` and push to `main`.

> On `/book/`, the embedded Google schedule loads **only after the visitor clicks "Show Available Times"**, so no data is sent to Google until the visitor asks.

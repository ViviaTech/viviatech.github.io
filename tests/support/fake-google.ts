/**
 * A stand-in for Google's token, free/busy and Calendar events endpoints (and Turnstile's
 * siteverify), kept in memory. Used by the booking tests and by scripts/booking-mock.ts.
 */
const at = (s: string) => Date.parse(s);

export interface FakeEvent {
  id: string;
  created: string;
  status?: string;
  start: { dateTime: string };
  end: { dateTime: string };
  attendees?: { email: string }[];
  hangoutLink?: string;
  conferenceData?: unknown;
  extendedProperties?: { private?: Record<string, string> };
}

export function fakeGoogle(options: { busy?: { start: string; end: string }[]; noMeet?: boolean; turnstile?: typeof fetch } = {}) {
  const events: FakeEvent[] = [];
  const calls: string[] = [];
  let n = 0;
  const overlaps = (e: FakeEvent, min: number, max: number) => at(e.start.dateTime) < max && at(e.end.dateTime) > min;
  const fake = async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const method = init.method ?? 'GET';
    calls.push(`${method} ${url.hostname}${url.pathname.replace(/\/events\/.+$/, '/events/:id')}`);
    if (url.hostname === 'oauth2.googleapis.com') return Response.json({ access_token: 'token', expires_in: 3600 });
    if (url.hostname === 'challenges.cloudflare.com' && options.turnstile) return options.turnstile(input, init);
    if (url.hostname === 'challenges.cloudflare.com') return Response.json({ success: (init.body as FormData).get('response') === 'human' });
    if (url.pathname.endsWith('/freeBusy')) {
      const busy = options.busy ?? events.filter((e) => e.status !== 'cancelled').map((e) => ({ start: e.start.dateTime, end: e.end.dateTime }));
      return Response.json({ calendars: { primary: { busy } } });
    }
    if (url.pathname.endsWith('/events') && method === 'POST') {
      const body = JSON.parse(String(init.body));
      if (options.noMeet && body.conferenceData) return new Response('Invalid conference type value.', { status: 400 });
      const event: FakeEvent = {
        ...body,
        id: `e${++n}`,
        created: new Date(Date.now() + n).toISOString(),
        hangoutLink: body.conferenceData ? 'https://meet.google.com/abc-defg-hij' : undefined,
      };
      events.push(event);
      return Response.json(event);
    }
    if (url.pathname.endsWith('/events') && method === 'GET') {
      const [min, max] = [at(url.searchParams.get('timeMin')!), at(url.searchParams.get('timeMax')!)];
      const property = url.searchParams.get('privateExtendedProperty');
      const items = events.filter((e) => {
        if (!overlaps(e, min, max)) return false;
        if (!property) return true;
        const [key, value] = property.split('=');
        return e.extendedProperties?.private?.[key] === value;
      });
      return Response.json({ items });
    }
    const id = decodeURIComponent(url.pathname.split('/').at(-1)!);
    const event = events.find((e) => e.id === id);
    if (!event) return new Response('not found', { status: 404 });
    if (method === 'PATCH') return Response.json(Object.assign(event, JSON.parse(String(init.body))));
    if (method === 'DELETE') {
      events.splice(events.indexOf(event), 1);
      return new Response(null, { status: 204 });
    }
    return new Response('unexpected', { status: 500 });
  };
  return { events, calls, fake };
}


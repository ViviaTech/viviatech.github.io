/**
 * The booking flow on /book/ (components/BookingFlow.astro), talking to the booking Worker:
 * GET /slots for free times, POST /book to book one. Times are shown in the visitor's own time
 * zone and clock style; the spam check (Cloudflare Turnstile) loads only once someone has picked
 * a time, and stays invisible unless it needs them.
 */
import { pt, t as tr } from '../i18n/client';
import { track } from './track';

interface Turnstile {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(widget: string): void;
}

const root = document.querySelector<HTMLElement>('[data-bk]');

if (root) {
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const api = root.dataset.api!;
  const siteKey = root.dataset.sitekey ?? '';
  const duration = Number(root.dataset.duration) * 60_000;
  const form = $<HTMLFormElement>('[data-bk-form]');
  const sections = { pick: $('[data-bk-pick]'), form, done: $('[data-bk-done]'), down: $('[data-bk-down]') };
  const steps = [...document.querySelectorAll<HTMLElement>('[data-bk-steps] > li')];
  const submit = $<HTMLButtonElement>('[data-bk-submit]');
  const error = $('[data-bk-error]');
  const notice = $('[data-bk-notice]');

  // The visitor's zone and clock (12 or 24 hour), in the page's language.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const hour12 = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(pt ? 'pt-PT' : 'en-GB', options);
  const dayKey = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const [weekday, dayNumber, month, longDay] = [fmt({ weekday: 'short' }), fmt({ day: 'numeric' }), fmt({ month: 'short' }), fmt({ weekday: 'long', day: 'numeric', month: 'long' })];
  const time = new Intl.DateTimeFormat(pt ? 'pt-PT' : hour12 ? 'en-US' : 'en-GB', { hour: 'numeric', minute: '2-digit', hour12 });
  const span = (t: number) => `${longDay.format(t)}, ${time.format(t)}–${time.format(t + duration)}`;

  const z = zone.replace(/_/g, ' ');
  $('[data-bk-zone]').textContent = zone === root.dataset.zone ? tr('Lisbon time', 'Hora de Lisboa') : tr(`Your time (${z})`, `A sua hora (${z})`);

  let days = new Map<string, number[]>();
  let day = '';
  let chosen = 0;
  /** Times this visitor was told are taken: never offered again, even by a slightly stale list. */
  const taken = new Set<number>();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function show(which: keyof typeof sections) {
    for (const [name, section] of Object.entries(sections)) section.hidden = name !== which;
    const step = { pick: 0, form: 1, done: 2, down: -1 }[which];
    steps.forEach((li, i) => li.classList.toggle('is-current', i === step));
  }

  /** Bring the panel's top into view when its content changes (on phones it is often off screen). */
  const panel = root;
  function reveal(target: HTMLElement) {
    const top = panel.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.4) panel.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }

  /** A toggle button. `label` replaces the spoken name only where it still contains the visible text. */
  function button(label: string | null, pressed: boolean, onClick: () => void) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(pressed));
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }

  async function load(message = '', fresh = false) {
    show('pick');
    notice.hidden = !message;
    notice.textContent = message;
    $('[data-bk-loading]').hidden = false;
    $('[data-bk-picker]').hidden = true;
    try {
      const response = await fetch(`${api}/slots${fresh ? '?fresh=1' : ''}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`slots ${response.status}`);
      const { slots } = (await response.json()) as { slots: string[] };
      days = new Map();
      for (const t of slots.map(Date.parse).filter((t) => !taken.has(t))) {
        const key = dayKey.format(t);
        days.set(key, [...(days.get(key) ?? []), t]);
      }
      $('[data-bk-loading]').hidden = true;
      $('[data-bk-empty]').hidden = days.size > 0;
      $('[data-bk-picker]').hidden = days.size === 0;
      if (!days.has(day)) day = days.keys().next().value ?? '';
      renderDays();
    } catch {
      show('down');
    }
  }

  function renderDays() {
    $('[data-bk-days]').replaceChildren(
      ...[...days].map(([key, times]) => {
        const b = button(null, key === day, () => {
          day = key;
          renderDays();
        });
        const parts = [weekday.format(times[0]), dayNumber.format(times[0]), month.format(times[0])];
        b.append(...parts.map((text, i) => Object.assign(document.createElement(i === 1 ? 'b' : 'small'), { textContent: text })));
        // Spoken as "Mon 30 Nov, 8 times": the visible words first (WCAG 2.5.3).
        b.append(
          Object.assign(document.createElement('span'), {
            className: 'sr-only',
            textContent: `, ${times.length} ${times.length === 1 ? tr('time', 'horário') : tr('times', 'horários')}`,
          }),
        );
        return b;
      }),
    );
    const times = days.get(day) ?? [];
    $('[data-bk-day-label]').textContent = times.length ? longDay.format(times[0]) : '';
    $('[data-bk-times]').replaceChildren(
      ...times.map((t) => {
        const b = button(tr(`${time.format(t)} to ${time.format(t + duration)}, ${longDay.format(t)}`, `${time.format(t)} às ${time.format(t + duration)}, ${longDay.format(t)}`), t === chosen, () => pick(t));
        b.textContent = time.format(t);
        return b;
      }),
    );
  }

  function pick(t: number) {
    chosen = t;
    $('[data-bk-chosen]').textContent = span(t);
    error.hidden = true;
    show('form');
    reveal($('#bk-form-title'));
    loadTurnstile();
    track('booking_time');
  }

  // Turnstile: fetched on the first pick, rendered once, a fresh token for every attempt.
  let widget: string | undefined;
  let token = '';
  let waiting: ((value: string) => void) | null = null;

  function loadTurnstile() {
    if (widget !== undefined || !siteKey) return;
    widget = '';
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => {
      widget = (window as Window & { turnstile?: Turnstile }).turnstile?.render($('[data-bk-turnstile]'), {
        sitekey: siteKey,
        theme: 'dark',
        appearance: 'interaction-only',
        size: 'flexible',
        action: 'book',
        callback: (value: string) => {
          token = value;
          waiting?.(value);
          waiting = null;
        },
        'expired-callback': () => (token = ''),
      });
    };
    document.head.append(script);
  }

  const humanToken = () =>
    !siteKey || token
      ? Promise.resolve(token)
      : new Promise<string>((resolve, reject) => {
          waiting = resolve;
          window.setTimeout(() => reject(new Error('turnstile')), 20_000);
        });

  function fail(message: string) {
    error.textContent = message;
    error.hidden = false;
  }

  form.addEventListener('input', (event) => (event.target as HTMLElement).removeAttribute('aria-invalid'));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const checks: [string, boolean][] = [
      ['name', !data.name.trim()],
      ['email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())],
      ['message', !data.message.trim()],
    ];
    for (const [name, bad] of checks) (form.elements.namedItem(name) as HTMLElement).setAttribute('aria-invalid', String(bad));
    const firstBad = checks.find(([, bad]) => bad);
    if (firstBad) {
      fail(
        firstBad[0] === 'email'
          ? tr('Please enter a valid email address.', 'Indique um endereço de email válido.')
          : tr('Please fill in your name, email and what you’d like to discuss.', 'Preencha o seu nome, email e o que gostaria de discutir.'),
      );
      (form.elements.namedItem(firstBad[0]) as HTMLElement).focus();
      return;
    }

    error.hidden = true;
    submit.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(`${api}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, start: new Date(chosen).toISOString(), token: await humanToken() }),
      });
      if (response.ok) {
        $('[data-bk-summary]').textContent = `${span(chosen)}${zone === root.dataset.zone ? '' : tr(', your time', ', hora local')}`;
        $('[data-bk-email]').textContent = data.email.trim();
        show('done');
        reveal($('[data-bk-done]'));
        track('booking_done', { topic: data.topic });
        return;
      }
      if (response.status === 409) {
        taken.add(chosen);
        return void load(tr('That time was just taken. Please choose another.', 'Esse horário acabou de ser ocupado. Escolha outro.'), true);
      }
      fail(
        response.status === 429
          ? tr(
              'You already have upcoming meetings with us. Reply to one of their invitations, or email us, to arrange another.',
              'Já tem reuniões agendadas connosco. Responda a um dos convites, ou envie-nos um email, para marcar outra.',
            )
          : response.status === 403
            ? tr('We couldn’t confirm you’re not a bot. Please try again.', 'Não foi possível confirmar que não é um bot. Tente novamente.')
            : response.status === 400
              ? tr('Please check your details and try again.', 'Verifique os seus dados e tente novamente.')
              : tr('The booking didn’t go through. Please try again, or email us.', 'Não foi possível concluir a marcação. Tente novamente ou envie-nos um email.'),
      );
    } catch {
      fail(tr('We couldn’t reach our calendar. Please try again, or email us.', 'Não foi possível contactar o nosso calendário. Tente novamente ou envie-nos um email.'));
    } finally {
      submit.removeAttribute('aria-busy');
      // Each Turnstile token works once.
      token = '';
      if (widget) (window as Window & { turnstile?: Turnstile }).turnstile?.reset(widget);
    }
  });

  $('[data-bk-change]').addEventListener('click', () => {
    show('pick');
    renderDays();
    root.querySelector<HTMLElement>('[data-bk-times] [aria-pressed="true"]')?.focus();
  });

  load();
}

export {};

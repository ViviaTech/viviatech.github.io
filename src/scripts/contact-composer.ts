/**
 * In-page contact form controller (loaded lazily by contact.ts).
 * Submits via POST /contact to our Cloudflare Worker (Email Routing + Turnstile). Turnstile loads
 * only once the visitor starts interacting with the form. If the Worker is unreachable, offers
 * immediate email-app and copy fallbacks so nothing typed is lost.
 */
import { t } from '../i18n/client';
import { track } from './track';

interface Turnstile {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(widget: string): void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_URL = 1800;

export function mountContact(root: HTMLElement) {
  const api = root.dataset.api ?? '';
  const siteKey = root.dataset.sitekey ?? '';
  const to = root.dataset.email ?? '';
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]')!;
  const done = root.querySelector<HTMLElement>('[data-contact-done]')!;
  const doneEmail = root.querySelector<HTMLElement>('[data-done-email]')!;
  const feedback = root.querySelector<HTMLElement>('[data-feedback]')!;
  const feedbackText = root.querySelector<HTMLElement>('[data-feedback-text]')!;
  const fallback = root.querySelector<HTMLElement>('[data-fallback]')!;
  const submit = root.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = root.querySelector<HTMLElement>('[data-submit-label]')!;
  const turnstileBox = root.querySelector<HTMLElement>('[data-turnstile]');

  const field = (name: string) => form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;
  const emailInput = field('email');
  const nameInput = field('name');
  const messageInput = field('message');
  const hpInput = field('website');
  const required = [emailInput, messageInput];
  const defaultLabel = submitLabel.textContent ?? '';

  const bad = (input: HTMLInputElement | HTMLTextAreaElement) => {
    const value = input.value.trim();
    if (!value) return true;
    return input.name === 'email' && !EMAIL_RE.test(value);
  };

  const mark = (input: HTMLInputElement | HTMLTextAreaElement, invalid: boolean) => {
    input.setAttribute('aria-invalid', String(invalid));
    const err = document.getElementById(`${input.id}-error`);
    if (err) err.hidden = !invalid;
  };

  for (const input of required) {
    input.addEventListener('blur', () => {
      if (input.value.trim()) mark(input, bad(input));
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true' && !bad(input)) mark(input, false);
    });
  }

  // Lazy-load Cloudflare Turnstile on first interaction with the form.
  let widget: string | undefined;
  let token = '';
  let waiting: ((value: string) => void) | null = null;

  function loadTurnstile() {
    if (!api || !siteKey || !turnstileBox || widget !== undefined) return;
    widget = '';
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => {
      widget = (window as Window & { turnstile?: Turnstile }).turnstile?.render(turnstileBox, {
        sitekey: siteKey,
        theme: document.documentElement.dataset.light === 'night' ? 'dark' : 'light',
        appearance: 'interaction-only',
        size: 'flexible',
        action: 'contact',
        callback: (value: string) => {
          token = value;
          waiting?.(value);
          waiting = null;
        },
        'expired-callback': () => {
          token = '';
        },
      });
    };
    document.head.append(script);
  }

  form.addEventListener('focusin', loadTurnstile, { once: true });
  form.addEventListener('pointerdown', loadTurnstile, { once: true });

  const humanToken = () => {
    if (!siteKey) return Promise.resolve('');
    loadTurnstile();
    if (token) return Promise.resolve(token);
    return new Promise<string>((resolve, reject) => {
      waiting = resolve;
      window.setTimeout(() => {
        waiting = null;
        reject(new Error('turnstile'));
      }, 15_000);
    });
  };

  const selectedTopic = () => {
    const checked = form.querySelector<HTMLInputElement>('input[name="topic"]:checked');
    return {
      id: checked?.value ?? 'project',
      label: checked?.nextElementSibling?.textContent?.trim() ?? t('Enquiry', 'Contacto'),
    };
  };

  const composeText = () => {
    const topic = selectedTopic();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();
    const subject = name ? `${topic.label} · ${name}` : topic.label;
    const body = [
      t('Hello ViVia,', 'Olá ViVia,'),
      '',
      message,
      '',
      '—',
      ...(name ? [`${t('Name', 'Nome')}: ${name}`] : []),
      ...(email ? [`Email: ${email}`] : []),
      `${t('Topic', 'Assunto')}: ${topic.label}`,
    ].join('\n');
    return { subject, body, topic: topic.id };
  };

  const showError = (msg: string, withFallback = false) => {
    feedbackText.textContent = msg;
    fallback.hidden = !withFallback;
    feedback.hidden = false;
  };

  const openMailto = () => {
    const { subject, body, topic } = composeText();
    const url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (url.length > MAX_URL) {
      showError(t('Your message is too long for an email link. Copy it instead.', 'A mensagem é longa demais para abrir num link. Copie-a em vez disso.'), true);
      return;
    }
    location.href = url;
    track('contact_action', { channel: 'mailto', type: topic });
  };

  root.querySelectorAll<HTMLButtonElement>('[data-mailto]').forEach((btn) => btn.addEventListener('click', openMailto));

  root.querySelector<HTMLButtonElement>('[data-copy-msg]')?.addEventListener('click', async () => {
    const { subject, body, topic } = composeText();
    try {
      await navigator.clipboard.writeText(`${t('To', 'Para')}: ${to}\n${t('Subject', 'Assunto')}: ${subject}\n\n${body}`);
      feedbackText.textContent = t(`Copied. Paste it into an email to ${to}.`, `Copiado. Cole num email para ${to}.`);
      track('contact_action', { channel: 'copy', type: topic });
    } catch {
      feedbackText.textContent = t(`Copy blocked by browser. Write directly to ${to}.`, `Cópia bloqueada pelo navegador. Escreva para ${to}.`);
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalid = required.filter(bad);
    required.forEach((input) => mark(input, invalid.includes(input)));
    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }

    if (!api) {
      openMailto();
      return;
    }

    feedback.hidden = true;
    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = t('Sending…', 'A enviar…');

    try {
      const response = await fetch(`${api}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic().id,
          email: emailInput.value.trim(),
          name: nameInput.value.trim(),
          message: messageInput.value.trim(),
          website: hpInput.value,
          token: await humanToken(),
        }),
      });

      if (response.ok) {
        doneEmail.textContent = emailInput.value.trim();
        form.hidden = true;
        done.hidden = false;
        done.focus();
        // The wall behind the page takes the pattern of their name (scripts/wall/pattern-wall.ts).
        const name = nameInput.value.trim();
        const own = root.querySelector<HTMLElement>('[data-done-tile]');
        if (own) own.hidden = !name || !document.querySelector('[data-wall-canvas][data-ready]');
        if (name) {
          const box = root.getBoundingClientRect();
          dispatchEvent(new CustomEvent('vivia:tile', { detail: { seed: name, from: { x: box.left, y: box.top + box.height / 2 } } }));
        }
        track('contact_action', { channel: 'form', type: selectedTopic().id });
        return;
      }

      if (response.status === 403) {
        showError(t('Verification didn’t pass. Try again, or use your email app.', 'A verificação falhou. Tente novamente ou use a sua app de email.'), true);
      } else if (response.status === 400) {
        showError(t('Please check your email and message and try again.', 'Verifique o seu email e mensagem e tente novamente.'));
      } else {
        showError(t('Couldn’t send right now. You can open it directly in your email app or copy it below.', 'Não foi possível enviar agora. Pode abrir diretamente na app de email ou copiar abaixo.'), true);
      }
    } catch {
      showError(t('Couldn’t reach the server. Open your message in your email app or copy it below.', 'Não foi possível contactar o servidor. Abra a mensagem na app de email ou copie abaixo.'), true);
    } finally {
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = defaultLabel;
      token = '';
      if (widget) (window as Window & { turnstile?: Turnstile }).turnstile?.reset(widget);
    }
  });

  root.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', () => {
    form.reset();
    feedback.hidden = true;
    done.hidden = true;
    form.hidden = false;
    messageInput.focus();
  });
}

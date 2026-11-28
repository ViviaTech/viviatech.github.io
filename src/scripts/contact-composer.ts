/**
 * The contact composer (loaded by contact.ts). Nothing is submitted from the site (the CSP has
 * `form-action 'none'` and there is no server): the message is composed here and handed to the
 * visitor's own email, in their email app, in Gmail, or on the clipboard. Fields are checked when
 * they're left, errors clear as soon as they're fixed.
 */
import { t } from '../i18n/client';
import { track } from './track';

export function mountComposer(root: HTMLElement) {
  const to = root.dataset.email ?? '';
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const field = (name: string) => root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;
  const required = ['name', 'email', 'message'].map(field);
  const MAX_URL = 1800; // mail apps and Gmail truncate longer links

  const problem = (input: HTMLInputElement | HTMLTextAreaElement) => {
    const value = input.value.trim();
    if (!value) return true;
    return input.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const show = (input: HTMLInputElement | HTMLTextAreaElement, invalid: boolean) => {
    input.setAttribute('aria-invalid', String(invalid));
    const error = document.getElementById(`${input.id}-error`);
    if (error) error.hidden = !invalid;
  };

  for (const input of required) {
    input.addEventListener('blur', () => {
      if (input.value.trim()) show(input, problem(input));
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true' && !problem(input)) show(input, false);
    });
  }

  const compose = () => {
    const type = root.querySelector<HTMLInputElement>('input[name="type"]:checked');
    const label = type?.nextElementSibling?.textContent?.trim() ?? t('Enquiry', 'Contacto');
    const name = field('name').value.trim();
    const company = field('company').value.trim();
    const subject = `${label} · ${name}${company ? ` (${company})` : ''}`;
    const body = [
      t('Hello ViVia,', 'Olá ViVia,'),
      '',
      field('message').value.trim(),
      '',
      '—',
      `${t('Name', 'Nome')}: ${name}`,
      `Email: ${field('email').value.trim()}`,
      ...(company ? [`${t('Company', 'Empresa')}: ${company}`] : []),
      `${t('About', 'Assunto')}: ${label}`,
    ].join('\n');
    return { subject, body, type: type?.value ?? 'business' };
  };

  const send = async (channel: string) => {
    const invalid = required.filter(problem);
    required.forEach((input) => show(input, invalid.includes(input)));
    if (invalid.length > 0) {
      invalid[0].focus();
      status.textContent = t('A few details are missing. They’re marked above.', 'Faltam alguns dados. Estão assinalados acima.');
      return;
    }

    const { subject, body, type } = compose();
    const query = (s: string, b: string) => `${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
    const mailto = `mailto:${to}?subject=${query(subject, body)}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${query(subject, body)}`;

    if (channel === 'copy') {
      try {
        await navigator.clipboard.writeText(`${t('To', 'Para')}: ${to}\n${t('Subject', 'Assunto')}: ${subject}\n\n${body}`);
        status.textContent = t(`Copied. Paste it into a new email to ${to}.`, `Copiado. Cole num novo email para ${to}.`);
      } catch {
        status.textContent = t(
          `Your browser blocked copying. Select the message above and copy it, then send it to ${to}.`,
          `O navegador bloqueou a cópia. Selecione a mensagem acima, copie-a e envie para ${to}.`,
        );
      }
    } else {
      const url = channel === 'gmail' ? gmail : mailto;
      if (url.length > MAX_URL) {
        status.textContent = t(
          'This message is too long to hand over in a link. Use Copy Message and paste it into an email instead.',
          'Esta mensagem é longa demais para abrir num link. Use Copiar mensagem e cole-a num email.',
        );
        return;
      }
      if (channel === 'gmail') window.open(url, '_blank', 'noopener');
      else location.href = url;
      status.textContent =
        channel === 'gmail'
          ? t('Gmail opened in a new tab with your message. Check it and press Send.', 'O Gmail abriu num novo separador com a sua mensagem. Reveja-a e clique em Enviar.')
          : t(
              'Your email app should open with the message ready. If nothing happened, try Gmail or Copy Message.',
              'A sua app de email deverá abrir com a mensagem pronta. Se nada acontecer, experimente Gmail ou Copiar mensagem.',
            );
    }
    track('contact_action', { channel, type });
  };

  root.querySelectorAll<HTMLButtonElement>('[data-send]').forEach((button) =>
    button.addEventListener('click', () => send(button.dataset.send!)),
  );
}

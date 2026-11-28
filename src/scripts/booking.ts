/** Loads Google's appointment schedule only when the visitor asks for it. */
import { t } from '../i18n/client';
import { track } from './track';

const root = document.querySelector<HTMLElement>('[data-booking]');
const button = root?.querySelector<HTMLButtonElement>('[data-booking-load]');
const sheet = root?.querySelector<HTMLElement>('[data-booking-sheet]');

button?.addEventListener('click', () => {
  if (!root || !sheet || sheet.querySelector('iframe')) return;
  const frame = document.createElement('iframe');
  frame.src = root.dataset.src ?? '';
  frame.title = t('Google Calendar appointment schedule for ViVia Technologies', 'Agenda de marcações do Google Calendar da ViVia Technologies');
  frame.loading = 'eager';
  sheet.append(frame);
  sheet.hidden = false;
  root.querySelector('.facade__cover')?.setAttribute('hidden', '');
  frame.focus();
  track('booking_open');
});

/**
 * Turning opening hours and a calendar's busy times into bookable slots, with time zones done by
 * hand (Intl only), so it runs the same in a Worker, in Node and in tests.
 */
import { SCHEDULE } from './config';

export interface Interval {
  start: number;
  end: number;
}

const MINUTE = 60_000;
const formatters = new Map<string, Intl.DateTimeFormat>();

/** The zone's offset from UTC at an instant, in minutes (Lisbon: 0 in winter, 60 in summer). */
export function offsetAt(instant: number, timeZone: string): number {
  let format = formatters.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(timeZone, format);
  }
  const part = Object.fromEntries(format.formatToParts(new Date(instant)).map((p) => [p.type, Number(p.value)]));
  const wall = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
  return Math.round((wall - Math.floor(instant / 1000) * 1000) / MINUTE);
}

/** The instant a wall-clock time happens in a zone. */
export function zonedTime(year: number, month: number, day: number, minutes: number, timeZone: string): number {
  const wall = Date.UTC(year, month - 1, day) + minutes * MINUTE;
  let instant = wall - offsetAt(wall, timeZone) * MINUTE;
  // Near a DST change the first guess can sit on the other side of it: settle once more.
  const corrected = wall - offsetAt(instant, timeZone) * MINUTE;
  if (corrected !== instant) instant = corrected;
  return instant;
}

/** The calendar date (in the zone) of an instant. */
export function dateIn(instant: number, timeZone: string) {
  const shifted = new Date(instant + offsetAt(instant, timeZone) * MINUTE);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Every slot the opening hours allow between `now + notice` and the horizon, busy or not. */
export function candidateSlots(now: number, schedule = SCHEDULE): Interval[] {
  const { timeZone, duration, step, notice, horizon, hours } = schedule;
  const earliest = now + notice * 60 * MINUTE;
  const first = dateIn(now, timeZone);
  const slots: Interval[] = [];
  for (let offset = 0; offset <= horizon; offset++) {
    const date = new Date(Date.UTC(first.year, first.month - 1, first.day + offset));
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
    for (const [from, to] of hours[date.getUTCDay()] ?? []) {
      for (let at = toMinutes(from); at + duration <= toMinutes(to); at += step) {
        const start = zonedTime(y, m, d, at, timeZone);
        if (start >= earliest) slots.push({ start, end: start + duration * MINUTE });
      }
    }
  }
  return slots;
}

/** Slots that keep `buffer` minutes clear of everything busy. */
export function freeSlots(candidates: Interval[], busy: Interval[], buffer = SCHEDULE.buffer): Interval[] {
  const pad = buffer * MINUTE;
  return candidates.filter((slot) => !busy.some((b) => slot.start - pad < b.end && slot.end + pad > b.start));
}

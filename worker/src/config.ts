/**
 * When people can book a meeting. Shared by the Worker (which enforces it) and the site (which
 * shows the meeting length and time zone), so the two can never disagree.
 */
export const SCHEDULE = {
  /** Where ViVia is: opening hours below are in this zone, and so is the calendar event. */
  timeZone: 'Europe/Lisbon',
  /** Meeting length, in minutes. */
  duration: 30,
  /** A slot starts every this many minutes. */
  step: 30,
  /** Kept free around anything else in the calendar, in minutes. */
  buffer: 15,
  /** How soon a meeting can be booked, in hours from now. */
  notice: 12,
  /** How far ahead, in days. */
  horizon: 21,
  /**
   * Opening hours per weekday (0 = Sunday … 6 = Saturday), as [from, to] in 24-hour "HH:MM".
   * A meeting must end by `to`.
   */
  hours: {
    1: [['10:00', '13:00'], ['14:00', '18:00']],
    2: [['10:00', '13:00'], ['14:00', '18:00']],
    3: [['10:00', '13:00'], ['14:00', '18:00']],
    4: [['10:00', '13:00'], ['14:00', '18:00']],
    5: [['10:00', '13:00'], ['14:00', '17:00']],
  } as Record<number, [string, string][]>,
  /** Upcoming bookings one email address may hold at once (keeps the calendar from being flooded). */
  perPerson: 2,
} as const;

/** What a meeting can be about (mirrors ENQUIRY_TYPES in src/lib/site.ts). */
export const TOPICS: Record<string, string> = {
  project: 'A project',
  presence: 'Online presence',
  partnership: 'A partnership',
  investment: 'Investment',
  business: 'Something else',
};

export const LIMITS = { name: 100, company: 120, message: 1500 } as const;

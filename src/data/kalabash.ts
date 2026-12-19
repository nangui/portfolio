/**
 * Kalabash as its App Store listing describes it. The figures are those of version 1.0 and the
 * policy's date is the day its text last changed: update both with the game, never ahead of it.
 */
export const game = {
  name: 'Kalabash Match-3',
  levels: 306,
  places: 38,
  countries: 29,
  /** ISO date of the last change to the privacy policy's text */
  policyUpdated: '2026-12-19',
  supportSubject: 'Kalabash support',
} as const;

export const policyDate = (locale: 'en-GB' | 'fr-FR') =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(game.policyUpdated));

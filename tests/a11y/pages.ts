/** Port of the server the gate starts: not 4173, which Lighthouse CI takes for itself. */
export const PORT = 4176;
export const BASE = `https://localhost:${PORT}`;

/**
 * Pages the gate holds to zero axe violations: the redesigned home pages and the offer page.
 * Task 9 adds the project, blog and 404 pages here as it restyles them.
 */
export const PAGES = ['/fr', '/en', '/fr/offre'] as const;

/** Pages with the poster motion layers, where the keyboard, text-spacing and motion checks run. */
export const HOME_PAGES = ['/fr', '/en'] as const;

/** The offer page: French only, in the poster style, with the calendar but without the travelling sun. */
export const OFFER_PAGE = '/fr/offre';

/** Every page in the poster style: the keyboard, text-spacing and rest checks run on each. */
export const POSTER_PAGES = [...HOME_PAGES, OFFER_PAGE] as const;

export const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

export const MOTIONS = ['no-preference', 'reduce'] as const;

/** Port of the server the gate starts: not 4173, which Lighthouse CI takes for itself. */
export const PORT = 4176;
export const BASE = `https://localhost:${PORT}`;

/**
 * Pages the gate holds to zero axe violations. Only the redesigned home pages for now:
 * Task 9 adds the offer, project, blog and 404 pages here as it restyles them.
 */
export const PAGES = ['/fr', '/en'] as const;

/** Pages with the poster motion layers, where the keyboard, text-spacing and motion checks run. */
export const HOME_PAGES = ['/fr', '/en'] as const;

export const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

export const MOTIONS = ['no-preference', 'reduce'] as const;

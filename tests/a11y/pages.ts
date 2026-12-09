/** Port of the server the gate starts: not 4173, which Lighthouse CI takes for itself. */
export const PORT = 4176;
export const BASE = `https://localhost:${PORT}`;

/** One case study, in both languages (with screenshots), and the one with every structured block. */
export const PROJECT_PAGES = ['/fr/projects/gebeya', '/en/projects/gebeya', '/fr/projects/institut-pasteur-dakar'] as const;

export const BLOG_INDEX = '/fr/blog';

/** Two articles: the one with the figure and its link, and the one with the most code. */
export const ARTICLE_PAGES = ['/fr/blog/trajet-tap-react-native', '/fr/blog/zustand-performance-re-renders-optimises'] as const;

/** The 404 page, as the build writes it (the test server answers unknown URLs in plain text). */
export const NOT_FOUND_PAGE = '/404.html';

/** The pages restyled after the home and offer pages: case studies, blog, 404. */
export const INNER_PAGES = [...PROJECT_PAGES, BLOG_INDEX, ...ARTICLE_PAGES, NOT_FOUND_PAGE] as const;

/** The interactive figure an article links to: a page of its own, outside the site's layout. */
export const FIGURE_PAGE = '/figures/duo-tap.html';

/** Pages the gate holds to zero axe violations. */
export const PAGES = ['/fr', '/en', '/fr/offre', '/en/offer', ...INNER_PAGES, FIGURE_PAGE] as const;

/** Pages with the poster motion layers, where the keyboard, text-spacing and motion checks run. */
export const HOME_PAGES = ['/fr', '/en'] as const;

/** The offer page, in both languages: in the poster style, with the calendar but without the travelling sun. */
export const OFFER_PAGES = ['/fr/offre', '/en/offer'] as const;

/** Every page in the poster style: the keyboard, text-spacing and rest checks run on each. */
export const POSTER_PAGES = [...HOME_PAGES, ...OFFER_PAGES] as const;

export const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

export const MOTIONS = ['no-preference', 'reduce'] as const;

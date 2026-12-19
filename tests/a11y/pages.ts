import { projects } from '../../src/data/projects';
import { stack } from '../../src/data/stack';

/** Port of the server the gate starts: not 4173, which Lighthouse CI takes for itself. */
export const PORT = 4176;
export const BASE = `https://localhost:${PORT}`;

/** Two articles: the one with a figure and its link, and the one with the most code. */
export const ARTICLES = ['/fr/blog/trajet-tap-react-native', '/fr/blog/zustand-performance-re-renders-optimises'] as const;

/** Every page of the site, and the 404 as the build writes it. */
export const PAGES = [
  '/',
  '/offer',
  '/work',
  '/lab',
  '/kalabash',
  '/kalabash/support',
  '/kalabash/privacy',
  ...projects.map((project) => `/work/${project.slug}`),
  ...stack.map((tech) => `/stack/${tech.slug}`),
  ...ARTICLES,
  '/404.html',
];

/** One page of each kind, for the checks that take longer. */
export const KINDS = ['/', '/offer', '/work', '/work/pacify', '/stack/nextjs', '/lab', '/kalabash/privacy', ARTICLES[1]];

/** The interactive figure an article links to: a page of its own, outside the site's layout. */
export const FIGURE_PAGE = '/figures/duo-tap.html';

export const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

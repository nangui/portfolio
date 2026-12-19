/**
 * The site was in French and English under /fr and /en. It is now in English only, at the root.
 * Every address that existed points to the page that replaces it, so that links and search
 * results keep working. Plain .mjs: astro.config.mjs imports it, and so do the tests.
 */
const oldProjects = {
  djoubo: 'djoubo',
  duo: 'kola-duo',
  gebeya: 'gebeya',
  'institut-pasteur-dakar': 'institut-pasteur-dakar',
  orange: 'orange',
  socium: 'socium',
};

/** @type {Record<string, string>} */
export const legacyRedirects = {
  '/fr': '/',
  '/en': '/',
  '/offre': '/offer',
  '/fr/offre': '/offer',
  '/en/offer': '/offer',
  '/en/offre': '/offer',
  '/blog': '/lab',
  '/fr/blog': '/lab',
  '/en/blog': '/lab',
  ...Object.fromEntries(
    Object.entries(oldProjects).flatMap(([from, to]) => [
      [`/fr/projects/${from}`, `/work/${to}`],
      [`/en/projects/${from}`, `/work/${to}`],
      [`/projects/${from}-fr`, `/work/${to}`],
      [`/projects/${from}-en`, `/work/${to}`],
    ])
  ),
};

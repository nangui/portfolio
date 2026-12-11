import { describe, expect, test } from 'vitest';
import { offerPath } from '../../src/i18n/config';
import { getAlternateUrls, getLocaleSwitchPath } from '../../src/i18n/utils';

const SITE = 'https://adonainangui.dev';

describe('the offer page has its own path in each language', () => {
  test('offerPath', () => {
    expect(offerPath('fr')).toBe('/fr/offre');
    expect(offerPath('en')).toBe('/en/offer');
  });

  test.each([
    ['/fr/offre', 'en', '/en/offer'],
    ['/fr/offre/', 'en', '/en/offer'],
    ['/en/offer', 'fr', '/fr/offre'],
    ['/en/offer/', 'fr', '/fr/offre'],
    ['/fr/offre', 'fr', '/fr/offre'],
    ['/en/offer', 'en', '/en/offer'],
  ] as const)('the language switch from %s to %s leads to %s', (from, target, to) => {
    expect(getLocaleSwitchPath(from, target)).toBe(to);
  });

  test.each(['/fr/offre', '/en/offer/'])('%s pairs /fr/offre with /en/offer', (path) => {
    expect(getAlternateUrls(path, SITE)).toEqual([
      { lang: 'fr', url: `${SITE}/fr/offre` },
      { lang: 'en', url: `${SITE}/en/offer` },
    ]);
  });
});

describe('the other pages keep their rules', () => {
  test.each([
    ['/fr', 'en', '/en'],
    ['/fr/projects/gebeya', 'en', '/en/projects/gebeya'],
    ['/fr/blog', 'en', '/en/blog'],
    ['/en/404', 'fr', '/fr'],
    // A path that only contains the word is not the offer page
    ['/fr/projects/offre', 'en', '/en/projects/offre'],
  ] as const)('the language switch from %s to %s leads to %s', (from, target, to) => {
    expect(getLocaleSwitchPath(from, target)).toBe(to);
  });

  test('a case study pairs its two languages on the same path', () => {
    expect(getAlternateUrls('/en/projects/gebeya', SITE)).toEqual([
      { lang: 'fr', url: `${SITE}/fr/projects/gebeya` },
      { lang: 'en', url: `${SITE}/en/projects/gebeya` },
    ]);
  });
});

describe('the blog exists in both languages', () => {
  test.each([
    // An article with a version in the target language keeps its path
    ['/fr/blog/jaay-lab-framing', 'en', ['fr', 'en'], '/en/blog/jaay-lab-framing'],
    ['/en/blog/jaay-lab-framing', 'fr', ['fr', 'en'], '/fr/blog/jaay-lab-framing'],
    // Without one, the switch leads to the blog of that language
    ['/fr/blog/trajet-tap-react-native', 'en', ['fr'], '/en/blog'],
    // Unknown languages: the blog of the target language, never a missing page
    ['/fr/blog/trajet-tap-react-native', 'en', undefined, '/en/blog'],
  ] as const)('the language switch from %s to %s (article in %j) leads to %s', (from, target, available, to) => {
    expect(getLocaleSwitchPath(from, target, available)).toBe(to);
  });

  test('an article only lists the languages it exists in', () => {
    expect(getAlternateUrls('/fr/blog/trajet-tap-react-native', SITE, ['fr'])).toEqual([
      { lang: 'fr', url: `${SITE}/fr/blog/trajet-tap-react-native` },
    ]);
    expect(getAlternateUrls('/en/blog/jaay-lab-framing', SITE, ['fr', 'en'])).toEqual([
      { lang: 'fr', url: `${SITE}/fr/blog/jaay-lab-framing` },
      { lang: 'en', url: `${SITE}/en/blog/jaay-lab-framing` },
    ]);
  });
});

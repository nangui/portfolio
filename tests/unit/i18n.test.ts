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
    ['/fr/blog', 'en', '/en'],
    ['/fr/blog/trajet-tap-react-native', 'en', '/en'],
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

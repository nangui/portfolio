import { describe, expect, test } from 'vitest';
import { blogListFor, blogLocalesOf, blogSlug } from '../../src/i18n/blog';

const post = (slug: string, locale: 'fr' | 'en', day: number) => ({ slug, locale, pubDate: new Date(Date.UTC(2026, 11, day)) });

const POSTS = [
  post('ancien', 'fr', 1),
  post('jaay-lab-framing', 'fr', 16),
  post('jaay-lab-framing', 'en', 16),
  post('english-only', 'en', 10),
];

describe('blogSlug', () => {
  test('the slug field wins, else the filename without its language and extension', () => {
    expect(blogSlug('jaay-lab-framing.en.md', 'jaay-lab-framing')).toBe('jaay-lab-framing');
    expect(blogSlug('trajet-tap-react-native.md')).toBe('trajet-tap-react-native');
    expect(blogSlug('jaay-lab-framing.fr.md')).toBe('jaay-lab-framing');
  });
});

describe('blogListFor', () => {
  test('a blog lists its own articles and the untranslated ones of the other language, newest first', () => {
    expect(blogListFor(POSTS, 'en').map((p) => `${p.slug}.${p.locale}`)).toEqual([
      'jaay-lab-framing.en',
      'english-only.en',
      'ancien.fr',
    ]);
    expect(blogListFor(POSTS, 'fr').map((p) => `${p.slug}.${p.locale}`)).toEqual([
      'jaay-lab-framing.fr',
      'english-only.en',
      'ancien.fr',
    ]);
  });
});

describe('blogLocalesOf', () => {
  test('the languages an article exists in, in the site order', () => {
    expect(blogLocalesOf(POSTS, 'jaay-lab-framing')).toEqual(['fr', 'en']);
    expect(blogLocalesOf(POSTS, 'ancien')).toEqual(['fr']);
  });
});

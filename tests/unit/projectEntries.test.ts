import { describe, expect, test } from 'vitest';
import { projectLocale, projectSlug } from '../../src/utils/projectEntries';

describe('projectSlug', () => {
  test('drops the locale suffix of the slug field', () => {
    expect(projectSlug({ id: 'gebeya.fr', data: { slug: 'gebeya-fr' } })).toBe('gebeya');
  });
  test('falls back to the filename without locale and extension', () => {
    expect(projectSlug({ id: 'djoubo.en.md', data: {} })).toBe('djoubo');
    expect(projectSlug({ id: 'nested/socium.md', data: {} })).toBe('socium');
  });
});

describe('projectLocale', () => {
  test('reads the slug suffix first', () => {
    expect(projectLocale({ id: 'x.en.md', data: { slug: 'orange-fr' } })).toBe('fr');
  });
  test('falls back to the filename, else null', () => {
    expect(projectLocale({ id: 'duo.en.md', data: { slug: 'duo' } })).toBe('en');
    expect(projectLocale({ id: 'duo.md', data: {} })).toBeNull();
  });
});

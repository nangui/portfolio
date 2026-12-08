/**
 * Slug and locale of a `projects` collection entry. One file per locale:
 * "gebeya-fr" (slug field) or "gebeya.fr.md" (filename) both give slug "gebeya", locale "fr".
 */
import type { Locale } from '../i18n/config';

interface ProjectLike {
  id: string;
  data: { slug?: string };
}

const fileName = (entry: ProjectLike): string => entry.id.split('/').pop() || entry.id;

/** Locale from the slug suffix, else from the filename; null for a file without locale. */
export function projectLocale(entry: ProjectLike): Locale | null {
  const fromSlug = entry.data.slug?.match(/-(fr|en)$/);
  if (fromSlug) return fromSlug[1] as Locale;
  const fromFile = fileName(entry).match(/\.(fr|en)(\.(md|mdx))?$/);
  return fromFile ? (fromFile[1] as Locale) : null;
}

/** URL slug, without its locale suffix. */
export function projectSlug(entry: ProjectLike): string {
  if (entry.data.slug) return entry.data.slug.replace(/-(fr|en)$/, '');
  return fileName(entry)
    .replace(/\.(md|mdx)$/, '')
    .replace(/\.(fr|en)$/, '');
}

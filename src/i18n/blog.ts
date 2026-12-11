/**
 * The blog in two languages. An article exists in French, in English or in both; both versions
 * share one slug (jaay-lab-framing.fr.md and jaay-lab-framing.en.md, same `slug` field).
 */
import { locales, type Locale } from './config';

export interface BlogPostRef {
  slug: string;
  locale: Locale;
  pubDate: Date;
}

/** Slug of an article: its `slug` field, else its filename without language and extension */
export function blogSlug(id: string, slug?: string): string {
  if (slug) return slug;
  const filename = id.split('/').pop() || id;
  return filename.replace(/\.(md|mdx)$/, '').replace(/\.(fr|en)$/, '');
}

/**
 * The articles listed on the blog of `locale`: its own, plus the other language's articles that
 * have no version in it (shown with their language). Newest first.
 */
export function blogListFor<T extends BlogPostRef>(posts: readonly T[], locale: Locale): T[] {
  const own = new Set(posts.filter((post) => post.locale === locale).map((post) => post.slug));
  return posts
    .filter((post) => post.locale === locale || !own.has(post.slug))
    .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}

/** The languages the article `slug` exists in, in the site order */
export function blogLocalesOf(posts: readonly BlogPostRef[], slug: string): Locale[] {
  return locales.filter((locale) => posts.some((post) => post.slug === slug && post.locale === locale));
}

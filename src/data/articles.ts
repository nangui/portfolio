import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'blog'>;

export const articleSlug = (article: Article): string => article.data.slug;

/** The articles are in French and keep the address they have always had */
export const articlePath = (article: Article): string => `/fr/blog/${articleSlug(article)}`;

/** Newest first */
export async function articles(): Promise<Article[]> {
  const all = await getCollection('blog');
  return all.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

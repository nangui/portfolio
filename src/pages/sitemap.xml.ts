import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { offerPath } from '@i18n/config';
import { blogSlug } from '@i18n/blog';

const locales = ['fr', 'en'] as const;

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.href || 'https://adonainangui.dev').replace(/\/$/, '');

  const blogPosts = await getCollection('blog').catch(() => []);
  const projects = await getCollection('projects').catch(() => []);

  // "/" is only a redirect to /fr: list final URLs only
  const urls = new Set<string>();

  locales.forEach((locale) => {
    urls.add(`/${locale}`);
    urls.add(offerPath(locale));
  });

  // The blog in both languages; an article only under the languages it is written in
  locales.forEach((locale) => urls.add(`/${locale}/blog`));
  blogPosts.forEach((post) => {
    urls.add(`/${post.data.locale}/blog/${blogSlug(post.id, post.data.slug)}`);
  });

  const normalizedProjectSlugs = new Set<string>();
  projects.forEach((project) => {
    const rawSlug = project.data.slug || project.id.replace(/\.(md|mdx)$/, '');
    normalizedProjectSlugs.add(rawSlug.replace(/-(fr|en)$/, ''));
  });

  Array.from(normalizedProjectSlugs).forEach((slug) => {
    locales.forEach((locale) => {
      urls.add(`/${locale}/projects/${slug}`);
    });
  });

  const allUrls = Array.from(urls).sort();

  const getPriority = (url: string): string => {
    if (url === '/' || url === '/fr' || url === '/en') return '1.0';
    if (url.includes('/blog/')) return '0.8';
    if (url.includes('/projects/')) return '0.8';
    return '0.7';
  };

  const getChangeFreq = (url: string): string => {
    if (url === '/' || url === '/fr' || url === '/en') return 'weekly';
    if (url.includes('/blog/')) return 'monthly';
    return 'monthly';
  };

  const now = new Date().toISOString();

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map((url) => `  <url>
    <loc>${baseUrl}${url}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${getChangeFreq(url)}</changefreq>
    <priority>${getPriority(url)}</priority>
  </url>`)
  .join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

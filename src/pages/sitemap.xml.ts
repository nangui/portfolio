import type { APIRoute } from 'astro';
import { projects } from '../data/projects';
import { stack } from '../data/stack';
import { articlePath, articles } from '../data/articles';

/** Final addresses only: no redirect is listed */
export const GET: APIRoute = async ({ site }) => {
  const base = (site?.href ?? 'https://adonainangui.dev').replace(/\/$/, '');
  const posts = await articles();
  const urls: Array<{ path: string; priority: string }> = [
    { path: '', priority: '1.0' },
    { path: '/offer', priority: '0.9' },
    { path: '/work', priority: '0.9' },
    ...stack.map((tech) => ({ path: `/stack/${tech.slug}`, priority: '0.9' })),
    ...projects.map((project) => ({ path: `/work/${project.slug}`, priority: '0.8' })),
    { path: '/kalabash', priority: '0.7' },
    { path: '/kalabash/support', priority: '0.4' },
    { path: '/kalabash/privacy', priority: '0.4' },
    { path: '/lab', priority: '0.6' },
    ...posts.map((post) => ({ path: articlePath(post), priority: '0.6' })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({ path, priority }) => `  <url>\n    <loc>${base}${path || '/'}</loc>\n    <priority>${priority}</priority>\n  </url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

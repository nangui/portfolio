import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

// What a shared link and a browser tab show: the image of the card and the icons. A test cannot
// look at a picture, but it can tell that every file a page names is in the build.

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const SITE = 'https://adonainangui.dev';

const htmlFiles = (dir: string, prefix = ''): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? htmlFiles(join(dir, entry.name), `${prefix}${entry.name}/`)
      : entry.name.endsWith('.html')
        ? [`${prefix}${entry.name}`]
        : [],
  );

// Pages with the site's layout: the figure of an article is a page of its own, never shared
const PAGES = htmlFiles(STATIC_DIR).filter((file) => !file.startsWith('figures/'));

const metaContent = (html: string, attribute: string): string[] =>
  [...html.matchAll(new RegExp(`<meta[^>]*(?:property|name)="${attribute}"[^>]*content="([^"]+)"`, 'g'))].map((m) => m[1]);

test('every page names a share image, and the file is in the build', () => {
  expect(PAGES.length).toBeGreaterThan(10);
  for (const file of PAGES) {
    const html = readPage(file);
    // A redirect page (meta refresh) has no head of its own
    if (/http-equiv="refresh"/i.test(html)) continue;
    const images = [...metaContent(html, 'og:image'), ...metaContent(html, 'og:image:secure_url'), ...metaContent(html, 'twitter:image')];
    expect(images.length, file).toBe(3);
    for (const url of images) {
      expect(url.startsWith(`${SITE}/`), `${file}: ${url}`).toBe(true);
      const path = decodeURIComponent(new URL(url).pathname);
      expect(existsSync(join(STATIC_DIR, path)), `${file}: ${path}`).toBe(true);
    }
  }
});

test.each([
  ['fr/index.html', '/images/og/site-fr.jpg'],
  ['en/index.html', '/images/og/site-en.jpg'],
  ['fr/offre/index.html', '/images/og/offre-fr.jpg'],
  ['en/offer/index.html', '/images/og/offre-en.jpg'],
  ['fr/blog/index.html', '/images/og/site-fr.jpg'],
  ['404.html', '/images/og/site-fr.jpg'],
])('%s shares %s, a 1200 x 630 JPEG of 200 KB at most', async (file, image) => {
  const html = readPage(file);
  expect(metaContent(html, 'og:image')).toEqual([`${SITE}${image}`]);
  expect(metaContent(html, 'twitter:image')).toEqual([`${SITE}${image}`]);
  const path = join(STATIC_DIR, image);
  const { format, width, height } = await sharp(path).metadata();
  expect({ format, width, height }).toEqual({ format: 'jpeg', width: 1200, height: 630 });
  expect(statSync(path).size).toBeLessThanOrEqual(200 * 1024);
});

test('no page names the image of the old brand', () => {
  for (const file of PAGES) expect(readPage(file), file).not.toContain('hero-image.jpeg');
});

test('the icons a page links to are in the build, at the size they say', async () => {
  const html = readPage('fr/index.html');
  const links = [...html.matchAll(/<link[^>]*rel="(icon|apple-touch-icon|manifest)"[^>]*>/g)].map((m) => ({
    href: m[0].match(/href="([^"]+)"/)![1],
    sizes: m[0].match(/sizes="(\d+)x\d+"/)?.[1],
  }));
  expect(links.map((l) => l.href).sort()).toEqual(
    ['/apple-touch-icon.png', '/favicon-16x16.png', '/favicon-32x32.png', '/favicon-48x48.png', '/favicon.ico', '/favicon.svg', '/site.webmanifest'].sort(),
  );
  for (const { href, sizes } of links) {
    const path = join(STATIC_DIR, href);
    expect(existsSync(path), href).toBe(true);
    if (sizes) expect((await sharp(path).metadata()).width, href).toBe(Number(sizes));
  }
  const manifest = JSON.parse(readFileSync(join(STATIC_DIR, 'site.webmanifest'), 'utf8')) as { icons: { src: string; sizes: string }[] };
  for (const icon of manifest.icons) {
    const { width, height } = await sharp(join(STATIC_DIR, icon.src)).metadata();
    expect(`${width}x${height}`, icon.src).toBe(icon.sizes);
  }
  // The icon is drawn with the palette: indigo ground, ochre sun, its brick pass off-register
  const svg = readFileSync(join(STATIC_DIR, 'favicon.svg'), 'utf8');
  expect([...svg.matchAll(/#[0-9A-Fa-f]{6}/g)].map((m) => m[0].toUpperCase())).toEqual(['#1B1F5E', '#C8452C', '#E8A33D']);
});

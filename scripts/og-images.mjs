// Draws the share images (1200 x 630) in the site's own design: paper, ink, one accent, the
// title in very large capitals. One for the site, one for the offer, one per project and one
// per technology, written to public/images/og. Run it after a project or a technology is added
// or renamed: `pnpm og`. It needs Chrome, like the accessibility tests.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
// Vite as Vitest ships it: it reads the TypeScript data files without a build
import { createViteServer as createServer } from 'vitest/node';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}public/images/og`;
const font = readFileSync(`${root}src/assets/fonts/anybody-latin.woff2`).toString('base64');

const vite = await createServer({ root, configFile: false, appType: 'custom', server: { middlewareMode: true }, logLevel: 'error' });
const { projects } = await vite.ssrLoadModule('/src/data/projects.ts');
const { stack } = await vite.ssrLoadModule('/src/data/stack.ts');
await vite.close();

const escape = (text) => text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);

/** `title` may hold one <mark>; `size` is the title's font size in pixels */
const page = ({ over, title, under, size }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Anybody; font-weight: 100 900; src: url(data:font/woff2;base64,${font}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
body { inline-size: 1200px; block-size: 630px; background: #f5efe6; color: #0d0d0d; font: 500 30px/1.25 system-ui, sans-serif; padding: 56px 64px; display: grid; grid-template-rows: auto 1fr auto; }
.over { display: flex; justify-content: space-between; font-family: Anybody; font-weight: 900; text-transform: uppercase; font-size: 28px; }
h1 { align-self: center; font-family: Anybody; font-weight: 900; text-transform: uppercase; font-size: ${size}px; line-height: .86; letter-spacing: -.012em; }
mark { background: #ff6b2c; color: inherit; padding: .04em .12em 0; margin-inline-start: -.12em; }
.under { border-block-start: 4px solid #0d0d0d; padding-block-start: 22px; max-inline-size: 30em; }
</style></head><body><p class="over"><span>Adonai Nangui</span><span>${escape(over)}</span></p><h1>${title}</h1><p class="under">${escape(under)}</p></body></html>`;

/** The largest size at which a name fits the width, in one or two lines */
const fit = (name) => Math.round(Math.min(230, 1700 / Math.max(4, name.length > 14 ? name.length / 2 + 2 : name.length)));

const images = [
  { file: 'site', over: 'Dakar, remote', title: 'I design, build and <mark>ship</mark> digital products.', under: 'Fullstack developer and product engineer. Next.js, React Native, Node.js.', size: 104 },
  { file: 'offer', over: 'The offer', title: 'Your SaaS MVP, live in <mark>21 days.</mark>', under: 'A scoping you approve, then a product in production on day 21. From $7,500.', size: 118 },
  { file: 'kalabash', over: 'The game', title: 'Kalabash', under: 'A match-3 that travels across Africa, one real place at a time.', size: fit('Kalabash') },
  ...projects.map((project) => ({ file: `work-${project.slug}`, over: `Work · ${project.years}`, title: escape(project.name), under: project.label, size: fit(project.name) })),
  ...stack.map((tech) => ({ file: `stack-${tech.slug}`, over: 'Stack', title: escape(tech.name), under: `Freelance ${tech.name} developer, remote from Dakar.`, size: fit(tech.name) })),
];

mkdirSync(out, { recursive: true });
let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const image of images) {
  await tab.setContent(page(image));
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: `${out}/${image.file}.jpg`, type: 'jpeg', quality: 82 });
}
await browser.close();
console.log(`${images.length} share images written to public/images/og`);

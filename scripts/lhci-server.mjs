// Static server for Lighthouse CI. Serves .vercel/output/static and emulates the Vercel-only
// endpoints the pages call, so the console stays clean outside Vercel:
//   /_vercel/insights/script.js, /_vercel/speed-insights/script.js -> empty JS
//   /_vercel/image?url=<path>&w=..&q=..                           -> the original file, unresized
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../.vercel/output/static', import.meta.url));
const port = Number(process.env.PORT) || 4173;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function resolveInside(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  const target = path.resolve(root, `.${path.posix.normalize(`/${decoded}`)}`);
  return target === root || target.startsWith(root + path.sep) ? target : null;
}

async function resolveFile(target) {
  try {
    const info = await stat(target);
    if (info.isDirectory()) return resolveFile(path.join(target, 'index.html'));
    return info.isFile() ? target : null;
  } catch {
    return null;
  }
}

async function send(res, file, headType) {
  const body = await readFile(file);
  res.writeHead(200, { 'content-type': types[path.extname(file).toLowerCase()] ?? headType ?? 'application/octet-stream' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const notFound = () => {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  };
  try {
    if (url.pathname === '/_vercel/insights/script.js' || url.pathname === '/_vercel/speed-insights/script.js') {
      res.writeHead(200, { 'content-type': 'application/javascript' });
      return res.end('');
    }
    const target =
      url.pathname === '/_vercel/image' ? resolveInside(url.searchParams.get('url') ?? '') : resolveInside(url.pathname);
    const file = target && (await resolveFile(target));
    if (!file) return notFound();
    await send(res, file);
  } catch {
    notFound();
  }
});

server.listen(port, () => console.log(`lhci-server listening on http://localhost:${port}`));

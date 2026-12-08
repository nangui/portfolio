// Static server for Lighthouse CI. Serves .vercel/output/static and emulates the Vercel-only
// endpoints the pages call, so the console stays clean outside Vercel:
//   /_vercel/insights/script.js, /_vercel/speed-insights/script.js -> empty JS
//   /_vercel/image?url=<path>&w=..&q=..                           -> the file resized to w, as webp at
//                                                                    quality q, like Vercel's optimizer
//
// It answers as Vercel's CDN answers, because Lighthouse simulates the page load from the
// transfer sizes and the protocol it observes. Both were measured on the production site:
//   - HTML, CSS and JS come back with `content-encoding: br` at the size of brotli quality 3
//     (to the byte); fonts and images are sent as they are; a 375-byte script is not compressed.
//   - HTTP/2: every file travels on the one connection that brought the HTML. Over HTTP/1.1
//     Lighthouse simulates a new connection, with its handshake and slow start, per parallel file.
// Browsers speak HTTP/2 over TLS only, so the server creates a certificate for localhost when
// it starts (openssl, kept in a temporary folder and deleted at once). lighthouserc.json starts
// Chrome with --ignore-certificate-errors for that reason.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createSecureServer } from 'node:http2';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import sharp from 'sharp';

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
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

// What Vercel compresses among the types served here. woff2 and raster images already are.
const compressible = new Set(['.html', '.css', '.js', '.mjs', '.svg', '.json', '.xml', '.txt', '.webmanifest']);
// Production leaves a 375-byte file alone and compresses an 875-byte one. Where its threshold
// sits in between is not known: 1 KB here, so this server never compresses more than Vercel.
const MIN_COMPRESSED_SIZE = 1024;
const BROTLI_QUALITY = 3;

const encoders = {
  br: (body) => brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: BROTLI_QUALITY } }),
  gzip: (body) => gzipSync(body),
};

/** A self-signed certificate for localhost, valid two days: nothing to keep, nothing to commit. */
function localhostCertificate() {
  const dir = mkdtempSync(path.join(tmpdir(), 'lhci-server-'));
  const keyFile = path.join(dir, 'key.pem');
  const certFile = path.join(dir, 'cert.pem');
  try {
    execFileSync(
      'openssl',
      [
        'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2',
        '-keyout', keyFile, '-out', certFile,
        '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1',
      ],
      { stdio: 'ignore' },
    );
    return { key: readFileSync(keyFile), cert: readFileSync(certFile) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** The encoding to answer with: brotli when the client takes it, else gzip, else none. */
function pickEncoding(acceptEncoding) {
  const accepted = String(acceptEncoding ?? '')
    .split(',')
    .map((part) => part.trim().split(';'))
    .filter(([, q]) => !/^\s*q=0(\.0*)?$/.test(q ?? ''))
    .map(([name]) => name.toLowerCase());
  return ['br', 'gzip'].find((name) => accepted.includes(name)) ?? null;
}

// Compressed once per file and encoding: the build output does not change while this runs
const compressed = new Map();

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

async function send(req, res, file) {
  const extension = path.extname(file).toLowerCase();
  const headers = { 'content-type': types[extension] ?? 'application/octet-stream' };
  let body = await readFile(file);
  if (compressible.has(extension) && body.length >= MIN_COMPRESSED_SIZE) {
    headers.vary = 'Accept-Encoding';
    const encoding = pickEncoding(req.headers['accept-encoding']);
    if (encoding) {
      const key = `${encoding}:${file}`;
      if (!compressed.has(key)) compressed.set(key, encoders[encoding](body));
      body = compressed.get(key);
      headers['content-encoding'] = encoding;
    }
  }
  headers['content-length'] = body.length;
  res.writeHead(200, headers);
  res.end(body);
}

// Vercel's image optimizer: the file at the width asked for, never enlarged, as webp. Sent at
// full size, a 2 MB screenshot made Lighthouse simulate an LCP of 15 s that production never has.
// Each answer is made once and kept in memory, for the same reason as `compressed`.
const RASTER = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
const optimized = new Map();

function optimize(file, width, quality) {
  const key = `${width}:${quality}:${file}`;
  if (!optimized.has(key)) {
    optimized.set(
      key,
      sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer(),
    );
  }
  return optimized.get(key);
}

/** Width and quality of an image request, or null when they are not the numbers Vercel takes. */
function imageParams(searchParams) {
  const width = Number(searchParams.get('w'));
  const quality = Number(searchParams.get('q') ?? 75);
  if (!Number.isInteger(width) || width < 1 || width > 3840) return null;
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) return null;
  return { width, quality };
}

async function sendImage(req, res, file, searchParams) {
  const params = imageParams(searchParams);
  const takesWebp = String(req.headers.accept ?? '').includes('image/webp');
  // An SVG, a client without webp or a request without a width: the file as it is
  if (!params || !takesWebp || !RASTER.has(path.extname(file).toLowerCase())) return send(req, res, file);
  const body = await optimize(file, params.width, params.quality);
  res.writeHead(200, { 'content-type': 'image/webp', 'content-length': body.length, vary: 'Accept' });
  res.end(body);
}

/** Every image the built pages ask the optimizer for, made before the first request comes. */
async function warmImages() {
  const pages = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? pages(path.join(dir, entry.name)) : entry.name.endsWith('.html') ? [path.join(dir, entry.name)] : [],
    );
  const requests = new Set();
  for (const page of pages(root)) {
    for (const [request] of readFileSync(page, 'utf8').matchAll(/\/_vercel\/image\?[^"'\s,)]+/g)) requests.add(request.replaceAll('&amp;', '&'));
  }
  await Promise.all(
    [...requests].map(async (request) => {
      const { searchParams } = new URL(request, 'http://localhost');
      const params = imageParams(searchParams);
      const target = resolveInside(searchParams.get('url') ?? '');
      const file = target && (await resolveFile(target));
      if (!params || !file || !RASTER.has(path.extname(file).toLowerCase())) return;
      await optimize(file, params.width, params.quality).catch(() => {});
    }),
  );
}

// allowHTTP1: curl and other plain clients still get an answer
const server = createSecureServer({ ...localhostCertificate(), allowHTTP1: true }, async (req, res) => {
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
    const isImage = url.pathname === '/_vercel/image';
    const target = isImage ? resolveInside(url.searchParams.get('url') ?? '') : resolveInside(url.pathname);
    const file = target && (await resolveFile(target));
    if (!file) return notFound();
    if (isImage) await sendImage(req, res, file, url.searchParams);
    else await send(req, res, file);
  } catch {
    notFound();
  }
});

await warmImages();
server.listen(port, () => console.log(`lhci-server listening on https://localhost:${port}`));

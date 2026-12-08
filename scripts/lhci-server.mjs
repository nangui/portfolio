// Static server for Lighthouse CI. Serves .vercel/output/static and emulates the Vercel-only
// endpoints the pages call, so the console stays clean outside Vercel:
//   /_vercel/insights/script.js, /_vercel/speed-insights/script.js -> empty JS
//   /_vercel/image?url=<path>&w=..&q=..                           -> the original file, unresized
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
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createSecureServer } from 'node:http2';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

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
    const target =
      url.pathname === '/_vercel/image' ? resolveInside(url.searchParams.get('url') ?? '') : resolveInside(url.pathname);
    const file = target && (await resolveFile(target));
    if (!file) return notFound();
    await send(req, res, file);
  } catch {
    notFound();
  }
});

server.listen(port, () => console.log(`lhci-server listening on https://localhost:${port}`));

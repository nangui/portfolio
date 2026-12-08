import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PORT } from './pages';

const script = fileURLToPath(new URL('../../scripts/lhci-server.mjs', import.meta.url));
const built = fileURLToPath(new URL('../../.vercel/output/static/fr/index.html', import.meta.url));

let server: ChildProcess | undefined;

/** Serves the build the way Lighthouse CI sees it, for the length of the run. */
export async function setup(): Promise<void> {
  if (!existsSync(built)) throw new Error('No build to test: run `npm run build` first.');
  server = spawn(process.execPath, [script], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The server did not start within 20 s')), 20_000);
    server!.once('exit', (code) => reject(new Error(`The server stopped at once (code ${code})`)));
    server!.stdout!.on('data', (chunk: Buffer) => {
      if (!chunk.toString().includes('lhci-server listening')) return;
      clearTimeout(timer);
      resolve();
    });
  });
}

export async function teardown(): Promise<void> {
  server?.kill();
}

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = join(process.cwd(), '.vercel', 'output', 'static');

/** Returns the built HTML of a static page, e.g. readPage('fr/index.html'). */
export function readPage(path: string): string {
  return readFileSync(join(OUTPUT_DIR, path), 'utf8');
}

/** Every stylesheet of the build, one after the other. */
export function readAllCss(): string {
  const dir = join(OUTPUT_DIR, '_astro');
  return readdirSync(dir)
    .filter((file) => file.endsWith('.css'))
    .map((file) => readFileSync(join(dir, file), 'utf8'))
    .join('\n');
}

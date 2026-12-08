import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = join(process.cwd(), '.vercel', 'output', 'static');

/** Returns the built HTML of a static page, e.g. readPage('fr/index.html'). */
export function readPage(path: string): string {
  return readFileSync(join(OUTPUT_DIR, path), 'utf8');
}

/** The pictures of src/assets/work, by file name: projects name their images, pages resolve them here. */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/work/*.{jpg,png}', { eager: true });

export function workImage(file: string): ImageMetadata {
  const found = Object.entries(files).find(([path]) => path.endsWith(`/${file}`));
  if (!found) throw new Error(`No picture named ${file} in src/assets/work`);
  return found[1].default;
}

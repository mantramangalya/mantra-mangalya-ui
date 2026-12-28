import { statSync } from 'node:fs';
import { join } from 'node:path';
import type { ImageMetadata } from 'astro';

const FOLDER = '/src/assets/downloads/';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/{downloads,images}/**/*.{webp,png,jpg,jpeg}',
  { eager: true },
);
const documents = import.meta.glob<string>('/src/assets/downloads/**/*.{docx,pdf}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Turns "../images/a.webp" or "logos/a.webp" into a path from the project root. */
const resolve = (path: string) => new URL(path, `file://${FOLDER}`).pathname;

export function getImage(path: string): ImageMetadata | undefined {
  return images[resolve(path)]?.default;
}

/** Address, type and size of a file, or an error that names what is missing. */
export function getFile(path: string) {
  const key = resolve(path);
  const href = images[key]?.default.src ?? documents[key];
  if (!href) throw new Error(`Downloads: src/assets/downloads/${path} was not found`);
  const kb = statSync(join(process.cwd(), key)).size / 1024;
  return {
    href,
    name: path.split('/').at(-1)!,
    size: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`,
  };
}

const types: Record<string, string> = { docx: 'Word', pdf: 'PDF' };

export const fileType = (name: string): string => {
  const extension = name.split('.').at(-1)!.toLowerCase();
  return types[extension] ?? extension.toUpperCase();
};

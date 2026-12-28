import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/gallery/*.{webp,jpg,jpeg,png}',
  { eager: true },
);

/** Every photo in src/assets/images/gallery, in file name order. */
export const galleryPhotos = Object.keys(files)
  .sort()
  .map((path) => files[path].default);

import type { ImageMetadata } from 'astro';

type Files = Record<string, { default: ImageMetadata }>;

const inOrder = (files: Files) =>
  Object.keys(files)
    .sort()
    .map((path) => files[path].default);

/** Every photo in src/assets/images/gallery, in file name order. */
export const galleryPhotos = inOrder(
  import.meta.glob('/src/assets/images/gallery/*.{webp,jpg,jpeg,png}', { eager: true }),
);

/** Every photo in src/assets/images/couples, in file name order. */
export const couplePhotos = inOrder(
  import.meta.glob('/src/assets/images/couples/*.{webp,jpg,jpeg,png}', { eager: true }),
);

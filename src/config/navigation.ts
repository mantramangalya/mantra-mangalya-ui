/**
 * Main menu, in display order. Labels are in src/i18n (under "nav").
 * When a page has been rebuilt here, change its `rebuilt` value to true.
 */
export const navigation = [
  { id: 'home', path: '/', rebuilt: false },
  { id: 'about', path: '/about/', rebuilt: true },
  { id: 'guidance', path: '/guidance/', rebuilt: false },
  { id: 'downloads', path: '/downloads/', rebuilt: false },
  { id: 'community', path: '/community/', rebuilt: false },
  { id: 'contact', path: '/contact/', rebuilt: true },
] as const;

export type PageId = (typeof navigation)[number]['id'];

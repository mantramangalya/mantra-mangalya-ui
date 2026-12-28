/**
 * Main menu, in display order. Labels are in src/i18n (under "nav").
 */
export const navigation = [
  { id: 'home', path: '/' },
  { id: 'about', path: '/about/' },
  { id: 'guidance', path: '/guidance/' },
  { id: 'downloads', path: '/downloads/' },
  { id: 'community', path: '/community/' },
  { id: 'contact', path: '/contact/' },
] as const;

export type PageId = (typeof navigation)[number]['id'];

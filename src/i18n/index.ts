import en from './en.json';
import kn from './kn.json';

export const locales = ['kn', 'en'] as const;
export type Locale = (typeof locales)[number];
export type Dictionary = typeof kn;

const dictionaries: Record<Locale, Dictionary> = { kn, en };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export const otherLocale = (locale: Locale): Locale => (locale === 'kn' ? 'en' : 'kn');

/** Kannada keeps the existing addresses (/about/); English adds a prefix (/en/about/). */
export const localePath = (path: string, locale: Locale): string =>
  locale === 'kn' ? path : `/en${path}`;

/** Builds each page once per language. Used by every file in src/pages/[...locale]. */
export const localeStaticPaths = () => [
  { params: { locale: undefined }, props: { locale: 'kn' as Locale } },
  { params: { locale: 'en' }, props: { locale: 'en' as Locale } },
];

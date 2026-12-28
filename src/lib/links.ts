import { navigation } from '@/config/navigation';
import { site } from '@/config/site';
import { localePath, type Locale } from '@/i18n';

/** Link to a page in the visitor's language, or on the current website if it is not rebuilt yet. */
export function pageHref(path: string, locale: Locale): string {
  const page = navigation.find((item) => item.path !== '/' && path.startsWith(item.path));
  return page?.rebuilt ? localePath(path, locale) : site.currentSiteUrl + path;
}

import { site } from '@/config/site';

/** While allowSearchEngines is false, pages carry a noindex tag, which crawlers must be able to read. */
export const GET = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap-index.xml\n`);

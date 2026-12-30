/** Loads Google Tag Manager. Included only when analytics is enabled in src/config/site.ts. */
const id = document.querySelector<HTMLMetaElement>('meta[name="gtm-id"]')?.content;

const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
/** Test addresses are not counted as visitors. */
const isLive = Boolean(canonical) && new URL(canonical!).host === location.host;

if (id && isLive) {
  const w = window as unknown as { dataLayer?: object[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

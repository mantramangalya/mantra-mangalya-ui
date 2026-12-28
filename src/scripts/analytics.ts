/** Loads Google Tag Manager. Included only when analytics is enabled in src/config/site.ts. */
const id = document.querySelector<HTMLMetaElement>('meta[name="gtm-id"]')?.content;

if (id) {
  const w = window as unknown as { dataLayer?: object[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

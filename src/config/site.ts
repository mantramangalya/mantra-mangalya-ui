/**
 * Site settings. This is the only file to edit for links, the backend address and launch switches.
 * Everything here is visible to visitors, so never put a password or secret key in it.
 */
export const site = {
  /** Public address of the website, without a slash at the end. */
  url: 'https://mantramangalya.in',

  /** The current website. Menu items that are not rebuilt yet open there. */
  currentSiteUrl: 'https://mantramangalya.in',

  /**
   * Keep false while this site is only on its workers.dev test address, so search
   * engines do not list it twice. Change to true when mantramangalya.in points here.
   */
  allowSearchEngines: false,

  /** Google Apps Script web app that saves forms to the Google Sheet. */
  apiUrl:
    'https://script.google.com/macros/s/AKfycbxYRef7jBJbZ6Tthd9lxmDClC5f1lCRucTUwpm1_U-n9ZtkcCW6L-g_KCn85I8OSlvQ/exec',

  /** Google Tag Manager. Kept off during testing so test visits are not counted. */
  analytics: { enabled: false, gtmId: 'GTM-W94Q4SH7' },

  email: 'mantramangalya1966@gmail.com',
  instagram: {
    handle: 'mantramangalya.maduve',
    url: 'https://www.instagram.com/mantramangalya.maduve',
  },
  facebook: {
    handle: 'mantramangalya.maduve',
    url: 'https://www.facebook.com/mantramangalya.maduve',
  },
  blogs: {
    kuvempu: 'https://nammakuvempu.wordpress.com/',
    tejaswi: 'https://nammatejaswi.wordpress.com/',
  },
  credit: {
    handle: 'poornachandra.tejaswi.kp',
    url: 'https://www.instagram.com/poornachandra.tejaswi.kp',
  },
} as const;

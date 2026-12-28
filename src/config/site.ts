/**
 * Site settings. This is the only file to edit for links, the backend address and launch switches.
 * Everything here is visible to visitors, so never put a password or secret key in it.
 */
export const site = {
  /** Public address of the website, without a slash at the end. */
  url: 'https://mantramangalya.in',

  /** Lets Google and other search engines list the website. */
  allowSearchEngines: true,

  /** Google Apps Script web app that saves forms to the Google Sheet. */
  apiUrl:
    'https://script.google.com/macros/s/AKfycbxYRef7jBJbZ6Tthd9lxmDClC5f1lCRucTUwpm1_U-n9ZtkcCW6L-g_KCn85I8OSlvQ/exec',

  /** Google Tag Manager, for visitor counts. */
  analytics: { enabled: true, gtmId: 'GTM-W94Q4SH7' },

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

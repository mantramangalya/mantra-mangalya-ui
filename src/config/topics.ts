/**
 * Topics in the "Send your query" form.
 * `value` is what is saved in the Google Sheet, so keep it in English and unchanged.
 */
export const topics = [
  { value: 'General guidance', kn: 'ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ', en: 'General guidance' },
  { value: 'Wedding procedure', kn: 'ಮದುವೆ ವಿಧಾನ', en: 'Wedding procedure' },
  { value: 'Wedding venue', kn: 'ಮದುವೆ ಸ್ಥಳ', en: 'Wedding venue' },
  { value: 'Someone to conduct wedding', kn: 'ಮದುವೆ ನಡೆಸಿಕೊಡುವವರು', en: 'Someone to conduct wedding' },
  {
    value: 'Marriage registration / Legal',
    kn: 'ವಿವಾಹ ನೋಂದಣಿ / ಕಾನೂನು',
    en: 'Marriage registration / Legal',
  },
  { value: 'Others', kn: 'ಇತರೆ', en: 'Others' },
] as const;

/** Topic saved for call back requests. */
export const CALLBACK_TOPIC = 'Call back request';

/** Choosing this topic switches the contact form to the shorter call back version. */
export const CALLBACK_TOPIC = 'Call back request';

/**
 * Topics in the contact form. The first one is selected by default.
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
  { value: CALLBACK_TOPIC, kn: 'ಕರೆ ಮಾಡಲು ಕೋರಿ', en: 'Call back request' },
] as const;

/** Topics on the Guidance page, in display order. Titles and summaries are in src/i18n. */
export const guidanceTopics = [
  { id: 'steps', path: '/guidance/steps/' },
  { id: 'marriage-code', path: '/guidance/marriage-code/' },
  { id: 'venues', path: '/guidance/venues/' },
  { id: 'gallery', path: '/guidance/gallery/' },
  { id: 'faq', path: '/guidance/faq/' },
] as const;

export type GuidanceTopic = (typeof guidanceTopics)[number]['id'];

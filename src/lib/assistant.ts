import type { Dictionary, Locale } from '../i18n';
import type { Answer } from './answers.ts';
import type { PageLink, PlanPart } from './plan.ts';

/** What the wedding assistant loads when it is first opened. Built by src/pages/assistant. */
export interface AssistantData {
  locale: Locale;
  apiUrl: string;
  text: Dictionary['assistant'] & {
    callback: string;
    query: string;
    venueCall: string;
    venueMap: string;
    sending: string;
    failure: string;
    errors: Dictionary['errors'];
  };
  districts: { en: string; kn: string; label: string }[];
  parts: PlanPart[];
  faq: { title: string; items: Answer[] }[];
  links: Record<'venues' | 'callback' | 'query' | 'codeRead' | 'codePdf' | 'codeWord', string>;
  files: PageLink[];
}

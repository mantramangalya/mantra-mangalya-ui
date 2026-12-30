/** Text of the wedding assistant, one file per language. The browser loads it on first use. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import pdfEn from '@/assets/marriage-code/en.pdf?url';
import pdfKn from '@/assets/marriage-code/kn.pdf?url';
import { sortedDistricts } from '@/config/districts';
import { site } from '@/config/site';
import { getDictionary, localePath, locales, type Locale } from '@/i18n';
import type { AssistantData } from '@/lib/assistant';
import { marriageCodeFile } from '@/lib/marriage-code';

export const getStaticPaths = () => locales.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params }) => {
  const locale = params.locale as Locale;
  const t = getDictionary(locale);
  const toLink = (link: { to: string; kn: string; en: string }) => ({
    href: localePath(link.to, locale),
    label: link[locale],
  });
  const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
    a.data.order - b.data.order;

  const steps = await getCollection('steps');
  const plan = (await getCollection('plan')).sort(byOrder);
  const faq = (await getCollection('faq')).sort(byOrder);
  const downloads = (await getCollection('downloads')).sort(byOrder);

  const data: AssistantData = {
    locale,
    apiUrl: site.apiUrl,
    text: {
      ...t.assistant,
      callback: t.callback.title,
      query: t.query.title,
      venueCall: t.venues.call,
      venueMap: t.venues.map,
      sending: t.form.sending,
      failure: t.query.failure,
      errors: t.errors,
    },
    districts: sortedDistricts(locale),
    parts: plan.map(({ id, data: part }) => ({
      id,
      title: part.title[locale],
      due: part.due,
      items: part.steps
        ? steps
            .find((step) => step.id === part.steps)!
            .data.items.map((item, index) => ({ id: String(index + 1), title: item.title[locale] }))
        : part.items.map((item) => ({
            id: item.id,
            title: item.title[locale],
            text: item.text?.[locale],
            when: item.when,
            note: item.note && { when: item.note.when, text: item.note[locale] },
            link: item.link && toLink(item.link),
          })),
    })),
    faq: faq.map(({ id, data: group }) => ({
      title: group.title[locale],
      items: group.items.map((item, index) => ({
        id: `${id}-${index + 1}`,
        question: item.question[locale],
        answer: item.answer[locale],
        links: item.links.map(toLink),
        words: `${item.question.kn} ${item.question.en} ${item.keywords}`,
      })),
    })),
    links: {
      venues: localePath('/guidance/venues/', locale),
      callback: `${localePath('/contact/', locale)}#callback`,
      query: `${localePath('/contact/', locale)}#query`,
      codeRead: localePath('/guidance/marriage-code/', locale),
      codePdf: locale === 'kn' ? pdfKn : pdfEn,
      codeWord: `/guidance/marriage-code/${marriageCodeFile(locale)}.docx`,
    },
    files: downloads.map(({ id, data: section }) => ({
      href: `${localePath('/downloads/', locale)}#${id}`,
      label: section.title[locale],
    })),
  };
  return Response.json(data);
};

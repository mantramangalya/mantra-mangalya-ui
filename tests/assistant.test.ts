import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
import en from '../src/i18n/en.json';
import kn from '../src/i18n/kn.json';
import { findAnswers, isGreeting, type Answer } from '../src/lib/answers';
import { buildPlan, isWeddingDate, toDay, type PlanAnswers, type PlanPart } from '../src/lib/plan';
import { inDistrict } from '../src/lib/sheet';

const read = (path: string) => parse(readFileSync(`src/content/${path}`, 'utf8'));
type Text = { kn: string; en: string };

const parts: PlanPart[] = read('assistant/plan.yaml').map(
  (part: { id: string; due?: number; title: Text; items?: any[] }) => ({
    ...part,
    title: part.title.en,
    items: (part.items ?? [{ id: '1', title: { en: 'Day' } }]).map((item) => ({
      ...item,
      title: item.title.en,
      text: item.text?.en,
      note: item.note && { when: item.note.when, text: item.note.en },
      link: undefined,
    })),
  }),
);
const answers: PlanAnswers = {
  date: '2027-06-20',
  district: 'Mysuru',
  guests: 'some',
  venue: 'yes',
  reader: 'yes',
};
const today = new Date(2026, 11, 30, 19);
const plan = (change: Partial<PlanAnswers> = {}, now = today) =>
  buildPlan(parts, { ...answers, ...change }, now, 'Now');
const ids = (groups: ReturnType<typeof plan>) =>
  groups.flatMap((group) => group.items.map((item) => item.id));

it('leaves out steps that are already settled', () => {
  expect(ids(plan())).not.toEqual(expect.arrayContaining(['early-date']));
  expect(ids(plan())).not.toContain('early-venue');
  expect(ids(plan())).not.toContain('middle-reader');
  const open = ids(plan({ date: '', venue: 'no', reader: 'no' }));
  expect(open).toEqual(expect.arrayContaining(['early-date', 'early-venue', 'middle-reader']));
});

it('gives each part a date counted back from the wedding', () => {
  const groups = plan();
  expect(groups.map((group) => group.by && toDay(group.by))).toEqual([
    '2027-04-21',
    '2027-05-21',
    '2027-06-06',
    '2027-06-13',
    undefined,
    undefined,
  ]);
  expect(plan({ date: '' }).every((group) => !group.by)).toBe(true);
});

it('puts late steps first when the wedding is close', () => {
  const groups = plan({ date: '2027-01-20' });
  expect(groups.map((group) => group.id)).toEqual(['now', 'weeks', 'week', 'day', 'after']);
  expect(groups[0].items.map((item) => item.id)).toContain('middle-guests');
  // A step due today is not late yet.
  expect(plan({ date: '2027-01-13' })[1].id).toBe('weeks');
});

it('keeps only the last part after the wedding', () => {
  expect(plan({}, new Date(2027, 5, 21)).map((group) => group.id)).toEqual(['after']);
});

it('adds notes for many guests and for help with a reader', () => {
  const notes = (change: Partial<PlanAnswers>) =>
    JSON.stringify(plan(change).flatMap((group) => group.items.map((item) => item.text)));
  expect(notes({ guests: 'many' })).toContain('200 guests');
  expect(notes({})).not.toContain('200 guests');
  expect(notes({ reader: 'help' })).toContain('Send to our team');
  expect(notes({ reader: 'no' })).not.toContain('Send to our team');
});

it('accepts real dates from today up to three years ahead', () => {
  expect(isWeddingDate('2026-12-30', today)).toBe(true);
  expect(isWeddingDate('2029-12-30', today)).toBe(true);
  for (const value of ['', '2026-12-29', '2029-12-31', '2027-02-30', '14/03/2027'])
    expect(isWeddingDate(value, today)).toBe(false);
});

const faq: Answer[] = read('guidance/faq.yaml').flatMap(
  (group: { id: string; items: { question: Text; keywords: string }[] }) =>
    group.items.map((item, index) => ({
      id: `${group.id}-${index + 1}`,
      question: item.question.en,
      answer: '',
      links: [],
      words: `${item.question.kn} ${item.question.en} ${item.keywords}`,
    })),
);

it.each([
  ['What is Mantra Mangalya?', 'basics-1'],
  ['ಮಂತ್ರ ಮಾಂಗಲ್ಯ ಎಂದರೇನು', 'basics-1'],
  ['can inter caste couples marry', 'basics-2'],
  ['do we need a priest', 'basics-3'],
  ['ಪುರೋಹಿತರು ಬೇಕಾ?', 'basics-3'],
  ['ಮುಹೂರ್ತ ನೋಡಬೇಕಾ', 'basics-4'],
  ['is dowry allowed', 'basics-5'],
  ['marriage hall', 'wedding-2'],
  ['ಛತ್ರ ಎಲ್ಲಿ ಸಿಗುತ್ತೆ', 'wedding-2'],
  ['how many people can we call', 'wedding-3'],
  ['ಎಷ್ಟು ಅತಿಥಿಗಳನ್ನು ಕರೆಯಬಹುದು', 'wedding-3'],
  ['food menu', 'wedding-4'],
  ['ಊಟ ಹೇಗಿರಬೇಕು', 'wedding-4'],
  ['who signs', 'code-3'],
  ['invitation card', 'files-1'],
  ['ಆಮಂತ್ರಣ ಪತ್ರಿಕೆ', 'files-1'],
  ['how to register marriage', 'after-1'],
  ['ಮದುವೆ ನೋಂದಣಿ ಹೇಗೆ', 'after-1'],
  ['join community', 'after-3'],
])('answers "%s"', (typed, id) => {
  expect(findAnswers(typed, faq)[0]?.id).toBe(id);
});

it('says nothing when it has no answer', () => {
  for (const typed of ['cricket score today', 'honeymoon in goa', 'ಕ್ರಿಕೆಟ್ ಫಲಿತಾಂಶ', '???', 'how'])
    expect(findAnswers(typed, faq)).toEqual([]);
});

it('recognises a greeting', () => {
  expect(isGreeting(' Hello! ')).toBe(true);
  expect(isGreeting('ನಮಸ್ಕಾರ')).toBe(true);
  expect(isGreeting('hi, is dowry allowed')).toBe(false);
});

it('matches districts as they are typed in the sheet', () => {
  const urban = { en: 'Bengaluru Urban', kn: 'ಬೆಂಗಳೂರು ನಗರ' };
  const mysuru = { en: 'Mysuru', kn: 'ಮೈಸೂರು' };
  expect(inDistrict('bengaluru ', urban)).toBe(true);
  expect(inDistrict('ಬೆಂಗಳೂರು', urban)).toBe(true);
  expect(inDistrict('Bengaluru Rural', urban)).toBe(false);
  expect(inDistrict('ಮೈಸೂರು', mysuru)).toBe(true);
  expect(inDistrict('', mysuru)).toBe(false);
  expect(inDistrict(undefined, mysuru)).toBe(false);
});

it('has the same texts in both languages', () => {
  const keys = (value: object, path = ''): string[] =>
    Object.entries(value).flatMap(([key, child]) =>
      typeof child === 'object' ? keys(child, `${path}${key}.`) : [`${path}${key}`],
    );
  expect(keys(kn.assistant)).toEqual(keys(en.assistant));
});

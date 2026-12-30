/** Turns the five planner answers into a personal list of steps. */
export const planConditions = [
  'no-date',
  'no-venue',
  'no-reader',
  'reader-help',
  'many-guests',
] as const;
export type PlanCondition = (typeof planConditions)[number];

export interface PlanAnswers {
  /** YYYY-MM-DD, or empty when not decided. */
  date: string;
  /** English name from src/config/districts.ts, or empty when not decided. */
  district: string;
  guests: 'few' | 'some' | 'many';
  venue: 'yes' | 'no' | 'home';
  reader: 'yes' | 'no' | 'help';
}

export interface PageLink {
  href: string;
  label: string;
}
export interface PlanItem {
  id: string;
  title: string;
  text?: string;
  link?: PageLink;
  when?: PlanCondition;
  note?: { when: PlanCondition; text: string };
}
export interface PlanPart {
  id: string;
  title: string;
  due?: number;
  items: PlanItem[];
}
export interface PlanGroup {
  id: string;
  title: string;
  /** Day by which these steps should be finished. */
  by?: Date;
  /** Their time has passed, so they come first. */
  now: boolean;
  items: { id: string; title: string; text: string[]; link?: PageLink }[];
}

const DAY = /^(\d{4})-(\d\d)-(\d\d)$/;

/** Reads a date as a local day. `new Date('2027-03-14')` would mean midnight in London. */
export const parseDay = (value: string): Date | null => {
  const [, year, month, day] = DAY.exec(value)?.map(Number) ?? [];
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};

export const toDay = (date: Date): string =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Dates the planner accepts: today up to three years ahead. */
export const dateLimits = (today: Date) => ({
  min: toDay(today),
  max: toDay(new Date(today.getFullYear() + 3, today.getMonth(), today.getDate())),
});

export const isWeddingDate = (value: string, today: Date): boolean => {
  const { min, max } = dateLimits(today);
  return parseDay(value) !== null && value >= min && value <= max;
};

const conditionsOf = (answers: PlanAnswers): Record<PlanCondition, boolean> => ({
  'no-date': !answers.date,
  'no-venue': answers.venue === 'no',
  'no-reader': answers.reader !== 'yes',
  'reader-help': answers.reader === 'help',
  'many-guests': answers.guests === 'many',
});

export function buildPlan(
  parts: PlanPart[],
  answers: PlanAnswers,
  now: Date,
  nowTitle: string,
): PlanGroup[] {
  const applies = conditionsOf(answers);
  const today = startOfDay(now);
  const wedding = parseDay(answers.date);
  const groups: PlanGroup[] = [];
  const late: PlanGroup = { id: 'now', title: nowTitle, now: true, items: [] };

  for (const part of parts) {
    // After the wedding, only the last part is still useful.
    if (wedding && wedding < today && part.id !== 'after') continue;
    const items = part.items
      .filter((item) => !item.when || applies[item.when])
      .map(({ id, title, text, link, note }) => ({
        id: `${part.id}-${id}`,
        title,
        text: [text, note && applies[note.when] ? note.text : ''].filter(
          (line) => line,
        ) as string[],
        link,
      }));
    if (!items.length) continue;

    const by =
      wedding && part.due
        ? new Date(wedding.getFullYear(), wedding.getMonth(), wedding.getDate() - part.due)
        : undefined;
    if (by && by < today) late.items.push(...items);
    else groups.push({ id: part.id, title: part.title, by, now: false, items });
  }
  return late.items.length ? [late, ...groups] : groups;
}

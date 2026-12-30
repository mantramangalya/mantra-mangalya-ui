/** Finds the question on the website that is closest to what a visitor typed. No AI is involved. */
export interface Answer {
  id: string;
  question: string;
  answer: string;
  links: { href: string; label: string }[];
  /** The question in both languages and its keywords. */
  words: string;
}

/** Words that say nothing about the subject. */
const COMMON = new Set(
  `a allowed an and any are at be can do does for from get have how i if in is it me my need of on or our
   please should tell the there they this to us want we what when where which who will with you your
   ಏನು ಹೇಗೆ ಯಾವ ಯಾವುದು ಯಾರು ಎಲ್ಲಿ ಯಾವಾಗ ಎಷ್ಟು ಬೇಕು ಬೇಕೇ ಬೇಕಾ ಇದೆಯೇ ಇದೆಯಾ ಮಾಡಬೇಕು ಮಾಡಬಹುದೇ ಮಾಡುವುದು
   ನನ್ನ ನಮ್ಮ ನಾನು ನಾವು ನಮಗೆ ನನಗೆ ಮತ್ತು ಅಥವಾ ತಿಳಿಸಿ ಹೇಳಿ
   enu hege yava yaru elli yavaga eshtu beku beka maduve maduvege`.split(/\s+/),
);

/** Shared by nearly every question, so they count only when nothing else was typed. */
const SUBJECT = new Set(
  'mantra mangalya wedding marriage ಮಂತ್ರ ಮಾಂಗಲ್ಯ ಮದುವೆ ಮದುವೆಯ ಮದುವೆಗೆ ವಿವಾಹ'.split(' '),
);

export const tokens = (text: string): string[] =>
  (
    text
      .normalize('NFC')
      .toLowerCase()
      .replace(/\u200c|\u200d/g, '')
      .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  ).filter((word) => !COMMON.has(word));

const sharedStart = (a: string, b: string): number => {
  let length = 0;
  while (length < a.length && a[length] === b[length]) length += 1;
  return length;
};

/** 1 for the same word; less for another ending, as in guest / guests or ಅತಿಥಿ / ಅತಿಥಿಗಳು. */
const likeness = (typed: string, known: string): number => {
  if (typed === known) return 1;
  const shorter = Math.min(typed.length, known.length);
  const shared = sharedStart(typed, known);
  return shorter >= 4 && shared >= Math.max(4, shorter * 0.8) ? 0.8 : 0;
};

const MINIMUM = 0.5;

/** Best matches first. Empty when nothing is close enough. */
export function findAnswers(typed: string, answers: Answer[], limit = 4): Answer[] {
  const all = [...new Set(tokens(typed))];
  const special = all.filter((word) => !SUBJECT.has(word));
  const words = special.length ? special : all;
  if (!words.length) return [];

  return answers
    .map((answer, order) => {
      const known = tokens(answer.words);
      const total = words.reduce(
        (sum, word) => sum + Math.max(0, ...known.map((other) => likeness(word, other))),
        0,
      );
      return { answer, order, score: total / words.length };
    })
    .filter(({ score }) => score >= MINIMUM)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(({ answer }) => answer);
}

/** A greeting on its own gets the menu instead of "no answer". */
export const isGreeting = (typed: string): boolean =>
  /^(hi+|hello|hey|namaste|namaskara?|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|ಹಲೋ|ಹಾಯ್)[\s!.]*$/iu.test(typed.trim());

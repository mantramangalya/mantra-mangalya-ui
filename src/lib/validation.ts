import type { Dictionary } from '../i18n';

export type ErrorKey = keyof Dictionary['errors'];
type Validator = (value: string) => ErrorKey | null;

const lengthBetween = (value: string, min: number, max: number) =>
  value.length >= min && value.length <= max;

/** Same rules as the current website, so the backend accepts everything that passes here. */
export const validators = {
  name: (v) => (!v ? 'nameRequired' : lengthBetween(v, 3, 30) ? null : 'nameLength'),
  phone: (v) => (!v ? 'phoneRequired' : /^[6-9]\d{9}$/.test(v) ? null : 'phoneFormat'),
  email: (v) =>
    !v ? 'emailRequired' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : 'emailFormat',
  place: (v) => (v ? null : 'placeRequired'),
  topic: (v) => (v ? null : 'topicRequired'),
  message: (v) => (v ? null : 'messageRequired'),
  help: (v) => (!v ? 'helpRequired' : lengthBetween(v, 3, 200) ? null : 'helpLength'),
  commentName: (v) =>
    !v
      ? 'nameRequired'
      : !lengthBetween(v, 3, 30)
        ? 'nameLength'
        : /^[\p{L}\p{M} ]+$/u.test(v)
          ? null
          : 'nameLetters',
  comment: (v) => (!v ? 'commentRequired' : lengthBetween(v, 3, 500) ? null : 'commentLength'),
} satisfies Record<string, Validator>;

export type ValidatorName = keyof typeof validators;

export const validate = (rule: ValidatorName, value: string): ErrorKey | null =>
  validators[rule](value.trim());

/** Keeps digits only and drops a +91 or 0 prefix that phones often autofill. */
export const normalisePhone = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 12);
};

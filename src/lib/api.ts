import { CALLBACK_TOPIC } from '../config/topics.ts';
import type { Locale } from '../i18n';

export type FormKind = 'query' | 'callback';
export type FormValues = Record<string, string>;

export const formKind = (topic: string): FormKind =>
  topic === CALLBACK_TOPIC ? 'callback' : 'query';

/**
 * Random id in the same form as the ids already in the sheet. The backend copies fields into the
 * column with the same heading, so this fills "Query Id".
 */
export const newId = (): string => crypto.randomUUID();

/** Field names match the Google Sheet columns. Changing them breaks the Apps Script backend. */
export function buildPayload(values: FormValues, locale: Locale) {
  const get = (key: string) => (values[key] ?? '').trim();
  return {
    type: 'query',
    'Query Id': newId(),
    Name: get('name'),
    'Contact Number': get('phone'),
    Email: formKind(get('topic')) === 'callback' ? '' : get('email'),
    Place: get('place'),
    Topic: get('topic'),
    Message: get('message'),
    Language: locale === 'kn' ? 'Kannada' : 'English',
    lang: locale,
  };
}

export type SendResult = 'ok' | 'rejected' | 'offline' | 'unavailable';

/** Sends a new comment. It appears on the site after approval in the Google Sheet. */
export const buildComment = (name: string, comment: string, locale: Locale) => ({
  type: 'comment',
  Name: name.trim(),
  'User Comment': comment.trim(),
  lang: locale,
});

export async function sendForm(url: string, payload: { type: string }): Promise<SendResult> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      // Apps Script cannot answer a CORS preflight request; text/plain avoids one.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    const result: { ok?: boolean } | null = await response.json();
    return result?.ok ? 'ok' : 'rejected';
  } catch {
    return navigator.onLine === false ? 'offline' : 'unavailable';
  }
}

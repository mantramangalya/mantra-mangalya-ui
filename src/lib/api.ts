import { CALLBACK_TOPIC } from '../config/topics.ts';
import type { Locale } from '../i18n';

export type FormKind = 'query' | 'callback';
export type FormValues = Record<string, string>;

/** Field names match the Google Sheet columns. Changing them breaks the Apps Script backend. */
export function buildPayload(kind: FormKind, values: FormValues, locale: Locale) {
  const get = (key: string) => (values[key] ?? '').trim();
  const isCallback = kind === 'callback';
  return {
    type: 'query',
    Name: get('name'),
    'Contact Number': get('phone'),
    Email: isCallback ? '' : get('email'),
    Place: get('place'),
    Topic: isCallback ? CALLBACK_TOPIC : get('topic'),
    Message: get('message'),
    Language: locale === 'kn' ? 'Kannada' : 'English',
    lang: locale,
  };
}

export type SendResult = 'ok' | 'rejected' | 'offline' | 'unavailable';

export async function sendForm(
  url: string,
  payload: ReturnType<typeof buildPayload>,
): Promise<SendResult> {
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

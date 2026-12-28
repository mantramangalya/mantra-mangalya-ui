import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPayload, sendForm } from '../src/lib/api';
import { normalisePhone, validate } from '../src/lib/validation';

describe('validate', () => {
  it.each([
    ['name', '', 'nameRequired'],
    ['name', 'ab', 'nameLength'],
    ['name', 'ಗಿರೀಶ್', null],
    ['phone', '5123456789', 'phoneFormat'],
    ['phone', '9876543210', null],
    ['email', 'a@b', 'emailFormat'],
    ['email', 'a@b.in', null],
    ['place', ' ', 'placeRequired'],
    ['placeOptional', '', null],
    ['help', 'ok', 'helpLength'],
    ['help', 'x'.repeat(201), 'helpLength'],
  ] as const)('%s "%s" gives %s', (rule, value, expected) => {
    expect(validate(rule, value)).toBe(expected);
  });
});

it('accepts autofilled phone numbers with a country code or leading zero', () => {
  expect(normalisePhone('+91 98765 43210')).toBe('9876543210');
  expect(normalisePhone('098765 43210')).toBe('9876543210');
});

describe('buildPayload keeps the contract with Apps Script', () => {
  const values = {
    name: ' Test ',
    phone: '9876543210',
    email: 'a@b.in',
    place: 'Mysuru',
    topic: 'Wedding venue',
    message: 'Hello',
  };

  it('query', () => {
    expect(buildPayload('query', values, 'kn')).toEqual({
      type: 'query',
      Name: 'Test',
      'Contact Number': '9876543210',
      Email: 'a@b.in',
      Place: 'Mysuru',
      Topic: 'Wedding venue',
      Message: 'Hello',
      Language: 'Kannada',
      lang: 'kn',
    });
  });

  it('call back', () => {
    const payload = buildPayload('callback', values, 'en');
    expect(payload.Topic).toBe('Call back request');
    expect(payload.Email).toBe('');
    expect(payload.Language).toBe('English');
  });
});

describe('sendForm', () => {
  afterEach(() => vi.unstubAllGlobals());
  const payload = buildPayload('query', {}, 'kn');

  it.each([
    [{ ok: true }, 'ok'],
    [{ ok: false }, 'rejected'],
  ])('%o gives %s', async (body, expected) => {
    vi.stubGlobal('fetch', async () => Response.json(body));
    expect(await sendForm('https://example.test', payload)).toBe(expected);
  });

  it('reports an unreachable service', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('network');
    });
    expect(await sendForm('https://example.test', payload)).toBe('unavailable');
  });
});

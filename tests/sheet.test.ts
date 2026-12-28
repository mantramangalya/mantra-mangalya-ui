import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildComment } from '../src/lib/api';
import { findPhones, loadList } from '../src/lib/sheet';
import { validate } from '../src/lib/validation';

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

it('finds mobile and landline numbers', () => {
  expect(findPhones('Raju: 98765 43210, office 080-23456789').map((p) => p.tel)).toEqual([
    '+919876543210',
    '+918023456789',
  ]);
  expect(findPhones('+91 9876543210')[0].tel).toBe('+919876543210');
  expect(findPhones('Contact the office')).toEqual([]);
});

it('shows the saved list first, then the fresh one', async () => {
  const seen: unknown[] = [];
  const answer = (name: string) => async () => Response.json({ ok: true, guests: [{ name }] });
  const load = () => loadList('https://example.test', 'guests', (rows) => seen.push(rows), vi.fn());
  vi.stubGlobal('fetch', answer('A'));
  await load();
  vi.stubGlobal('fetch', answer('B'));
  await load();
  expect(seen).toEqual([[{ name: 'A' }], [{ name: 'A' }], [{ name: 'B' }]]);
});

it('reports an error only when there is nothing to show', async () => {
  const onError = vi.fn();
  vi.stubGlobal('fetch', async () => Response.json({ ok: false }));
  await loadList('https://example.test', 'venues', vi.fn(), onError);
  expect(onError).toHaveBeenCalledOnce();
});

it('keeps the comment format the backend expects', () => {
  expect(buildComment(' Anu ', ' Nice ', 'kn')).toEqual({
    type: 'comment',
    Name: 'Anu',
    'User Comment': 'Nice',
    lang: 'kn',
  });
  expect(validate('commentName', 'ಗಿರೀಶ್ ಕುಮಾರ್')).toBeNull();
  expect(validate('commentName', 'Anu1')).toBe('nameLetters');
  expect(validate('comment', 'x'.repeat(501))).toBe('commentLength');
});

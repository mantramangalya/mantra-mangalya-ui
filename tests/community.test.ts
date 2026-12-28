import { expect, it, vi } from 'vitest';
import { buildJoin } from '../src/lib/api';
import { messageParts, messagePhoto } from '../src/lib/message-text';
import { loadList } from '../src/lib/sheet';
import { formatDate, validate } from '../src/lib/validation';

it('shows quoted text bold and keeps new lines', () => {
  expect(messageParts('One.\\n"Two" three\n“Four”')).toEqual([
    { text: 'One.\n', bold: false },
    { text: '"Two"', bold: true },
    { text: ' three\n', bold: false },
    { text: '“Four”', bold: true },
  ]);
  expect(messageParts('5" and\n6" tall')).toEqual([{ text: '5" and\n6" tall', bold: false }]);
});

it('finds photos by file name or full link', () => {
  expect(messagePhoto('a b.jpg')).toBe('/images/community/a%20b.jpg');
  expect(messagePhoto('https://example.test/a.jpg')).toBe('https://example.test/a.jpg');
  expect(messagePhoto('  ')).toBeNull();
});

it('checks the date of marriage', () => {
  expect(formatDate('27112020')).toBe('27/11/2020');
  expect(validate('marriageDate', '29/02/2024')).toBeNull();
  expect(validate('marriageDate', '31/02/2024')).toBe('dateFormat');
  expect(validate('marriageDate', '2024')).toBe('dateFormat');
  expect(validate('marriageDate', '01/01/2999')).toBe('dateFuture');
  expect(validate('optionalEmail', '')).toBeNull();
  expect(validate('optionalEmail', 'x')).toBe('emailFormat');
});

it('keeps the Join format the backend expects', () => {
  const values = {
    name: 'Anu',
    spouse: 'Ravi',
    profession: 'Teacher',
    phone: '9000000001',
    email: '',
    district: 'Mysuru',
    date: '27/11/2020',
    place: 'Mysuru',
    message: '',
    help: 'Y',
  };
  expect(buildJoin(values, 'ಮೈಸೂರು', 'ಹೌದು', 'kn')).toEqual({
    type: 'community',
    'Couple Id': expect.any(String),
    Name: 'Anu',
    'Spouse Name': 'Ravi',
    Profession: 'Teacher',
    'Contact Number': '9000000001',
    Email: '',
    District: 'Mysuru',
    DistrictDisplay: 'ಮೈಸೂರು',
    'Marriage Date': '27/11/2020',
    'Marriage Place': 'Mysuru',
    Message: '',
    'Community Help': 'Y',
    'Community HelpDisplay': 'ಹೌದು',
    Language: 'Kannada',
    lang: 'kn',
  });
});

it('reports an error while the backend does not know the messages list', async () => {
  const onError = vi.fn();
  vi.stubGlobal('fetch', async () => Response.json({ ok: true }));
  await loadList('https://example.test', 'messages', vi.fn(), onError);
  expect(onError).toHaveBeenCalledOnce();
  vi.unstubAllGlobals();
});

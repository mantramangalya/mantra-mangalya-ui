import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import source from '../src/assets/marriage-code/source.json';

it.each(['kn', 'en'] as const)('the %s PDF was made from the current text', (locale) => {
  const text = readFileSync(`src/content/guidance/marriage-code/${locale}.yaml`, 'utf8');
  const hash = createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
  expect(source[locale], 'Run: npm run build && npm run pdf').toBe(hash);
});

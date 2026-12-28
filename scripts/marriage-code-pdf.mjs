/**
 * Makes the marriage code PDFs by printing the built page, so Kannada letters are shaped correctly.
 * Run after changing src/content/guidance/marriage-code:  npm run build && npm run pdf
 * Needs Chrome. Set CHROME_PATH if it is not found.
 */
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = join('dist', path.endsWith('/') ? `${path}index.html` : path);
  try {
    const body = await readFile(file);
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const page = await browser.newPage();
const source = {};
for (const locale of ['kn', 'en']) {
  const prefix = locale === 'kn' ? '' : '/en';
  await page.goto(`http://127.0.0.1:${server.address().port}${prefix}/guidance/marriage-code/`, {
    waitUntil: 'networkidle',
  });
  await page.evaluate(() => {
    document.querySelector('details').open = true;
    return document.fonts.ready;
  });
  await page.pdf({
    path: `src/assets/marriage-code/${locale}.pdf`,
    format: 'A4',
    margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' },
  });
  const text = await readFile(`src/content/guidance/marriage-code/${locale}.yaml`, 'utf8');
  source[locale] = createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
}
await writeFile('src/assets/marriage-code/source.json', `${JSON.stringify(source, null, 2)}\n`);
await browser.close();
server.close();
console.log('Marriage code PDFs updated');

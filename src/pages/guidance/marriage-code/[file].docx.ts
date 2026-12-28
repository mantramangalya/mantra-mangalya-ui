import { getEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { getDictionary, locales, type Locale } from '@/i18n';
import { marriageCodeFile } from '@/lib/marriage-code';

/** Builds the Word files from the page text, so the two can never differ. */
export const getStaticPaths = () =>
  locales.map((locale) => ({ params: { file: marriageCodeFile(locale) }, props: { locale } }));

const FONT = 'Nirmala UI';
const LINE = '______________________';

export const GET: APIRoute<{ locale: Locale }> = async ({ props: { locale } }) => {
  const code = (await getEntry('marriageCode', locale))!.data;
  const siteName = getDictionary(locale).site.name;

  const line = (
    text: string,
    options: { bold?: boolean; before?: number; center?: boolean } = {},
  ) =>
    new Paragraph({
      alignment: options.center ? AlignmentType.CENTER : undefined,
      spacing: { before: options.before ?? 0, after: 140, line: 320 },
      children: [new TextRun({ text, bold: options.bold })],
    });

  const heading = (text: string, level: 'HEADING_1' | 'HEADING_2') =>
    new Paragraph({
      heading: HeadingLevel[level],
      alignment: level === 'HEADING_1' ? AlignmentType.CENTER : undefined,
      keepNext: true,
      spacing: { before: 240, after: 160 },
      children: [new TextRun({ text })],
    });

  const document = new Document({
    title: code.title,
    creator: siteName,
    styles: {
      default: {
        document: {
          run: {
            size: 24,
            font: { ascii: FONT, hAnsi: FONT, cs: FONT, eastAsia: FONT },
          },
        },
        heading1: { run: { size: 36, bold: true, color: '7D1021', font: FONT } },
        heading2: { run: { size: 28, bold: true, color: '7D1021', font: FONT } },
      },
    },
    numbering: {
      config: [
        {
          reference: 'pledges',
          levels: [
            {
              level: 0,
              format: 'decimal',
              text: '%1.',
              style: { paragraph: { indent: { left: 560, hanging: 560 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
          },
        },
        children: [
          line(siteName, { bold: true, center: true }),
          heading(code.title, 'HEADING_1'),
          heading(code.background.title, 'HEADING_2'),
          ...code.background.paragraphs.map((text) => line(text)),
          heading(code.title, 'HEADING_1'),
          ...code.addressee.map((text) => line(text, { bold: true })),
          line(code.intro),
          ...code.pledges.map(
            (text) =>
              new Paragraph({
                numbering: { reference: 'pledges', level: 0 },
                spacing: { after: 140, line: 320 },
                children: [new TextRun({ text })],
              }),
          ),
          line(code.closing, { before: 160 }),
          line(`${code.signatures.groom} ${LINE}`, { before: 400 }),
          line(`${code.signatures.bride} ${LINE}`, { before: 240 }),
          line(code.signatures.witnessTitle, { bold: true, before: 280 }),
          ...code.signatures.witnesses.map((text) => line(`${text} ${LINE}`, { before: 200 })),
        ],
      },
    ],
  });

  return new Response(new Uint8Array(await Packer.toBuffer(document)), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
  });
};

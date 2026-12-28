/** Splits a message so that text inside double quotes can be shown bold. */
export function messageParts(message: string): { text: string; bold: boolean }[] {
  return message
    .replace(/\r\n?/g, '\n')
    .replace(/\\n/g, '\n')
    .trim()
    .split(/("[^"\n]+"|“[^”\n]+”)/)
    .filter(Boolean)
    .map((text) => ({ text, bold: /^["“]/.test(text) && text.length > 1 }));
}

/** Photo address for the "Photo" column: a file in public/images/community, or a full https link. */
export function messagePhoto(value = ''): string | null {
  const name = value.trim();
  if (!name) return null;
  return /^https:\/\//i.test(name) ? name : `/images/community/${encodeURIComponent(name)}`;
}

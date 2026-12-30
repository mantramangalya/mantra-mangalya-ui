/** Lists that come live from the Google Sheet through Apps Script. */
export interface Venue {
  district?: string;
  venue?: string;
  address?: string;
  contact?: string;
}
export interface Guest {
  name?: string;
  profession?: string;
  district?: string;
}
export interface Comment {
  id?: string;
  name?: string;
  comment?: string;
  date?: string;
  likes?: number | string;
  reply?: string;
  replyDate?: string;
}
export interface Bilingual {
  kn?: string;
  en?: string;
}
/** A row of the CommunityMessages tab. */
export interface Message {
  id?: string;
  section?: string;
  name?: Bilingual;
  profession?: Bilingual;
  place?: Bilingual;
  message?: Bilingual;
  photo?: string;
}
interface Lists {
  messages: Message;
  venues: Venue;
  guests: Guest;
  comments: Comment;
}

/**
 * Shows the copy saved earlier in this visit at once, then the fresh list.
 * `onError` runs only when there is nothing to show.
 */
export async function loadList<K extends keyof Lists>(
  url: string,
  list: K,
  onData: (rows: Lists[K][]) => void,
  onError: () => void,
): Promise<void> {
  const key = `mm_list_${list}`;
  let shown = false;
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      onData(JSON.parse(saved));
      shown = true;
    }
  } catch {
    // Storage can be blocked; the fresh list below is enough.
  }
  try {
    const response = await fetch(`${url}?action=${list}`, { redirect: 'follow' });
    const result = await response.json();
    if (!response.ok || !result || result.ok === false) throw new Error('rejected');
    // An older backend that does not know this list yet answers without it.
    if (list === 'messages' && !result.messages) throw new Error('not available');
    const rows: Lists[K][] = result[list] ?? [];
    onData(rows);
    try {
      sessionStorage.setItem(key, JSON.stringify(rows));
    } catch {
      // Not saved, so the next page simply waits for the list again.
    }
  } catch {
    if (!shown) onError();
  }
}

/**
 * True when a district typed in the sheet belongs to the chosen one. "Bengaluru" alone matches each
 * of the Bengaluru districts, because the sheet has rows that say only that.
 */
export const inDistrict = (value: unknown, chosen: { en: string; kn: string }): boolean => {
  const typed = String(value ?? '')
    .trim()
    .toLowerCase();
  return (
    typed !== '' &&
    [chosen.en.toLowerCase(), chosen.kn].some(
      (name) => name === typed || name.startsWith(`${typed} `),
    )
  );
};

const PHONE = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|0\d{2,4}[\s-]?\d{6,8}/g;

/** Phone numbers inside a contact text, ready for a tel: link. */
export const findPhones = (text: string): { label: string; tel: string }[] =>
  [...text.matchAll(PHONE)].map(([label]) => {
    const digits = label.replace(/\D/g, '');
    const local = digits.replace(/^0+/, '');
    return { label: label.trim(), tel: `+${digits.length > 11 ? digits : `91${local}`}` };
  });

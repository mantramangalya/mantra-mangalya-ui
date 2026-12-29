import type { Dictionary, Locale } from '../i18n';
import { messageParts, messagePhoto } from '../lib/message-text.ts';
import { loadList, type Bilingual, type Message } from '../lib/sheet.ts';

type Text = Dictionary['community'] & { readMore: string; showLess: string };

const PAGE = 4;
const sections = [...document.querySelectorAll<HTMLElement>('[data-messages]')].map(setup);
if (sections.length) {
  const url = document.querySelector<HTMLElement>('[data-messages]')!.dataset.api!;
  void loadList(
    url,
    'messages',
    (rows) => sections.forEach((section) => section.show(rows)),
    () => sections.forEach((section) => section.fail()),
  );
}

/** A new order on every visit, so each message gets its turn at the top. */
function shuffle<T>(items: T[]): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function setup(root: HTMLElement) {
  const locale = root.dataset.locale as Locale;
  const text: Text = JSON.parse(root.dataset.text!);
  const optional = root.hidden;
  const list = root.querySelector<HTMLElement>('[data-rows]')!;
  const state = root.querySelector<HTMLElement>('[data-state]')!;
  const more = root.querySelector<HTMLButtonElement>('[data-more]')!;
  const template = root.querySelector('template')!;
  let messages: Message[] = [];
  let visible = PAGE;
  let shown = '';

  /** Text in the page's language, or in the other one when only that is filled in. */
  const pick = (value: Bilingual = {}) =>
    (value[locale] || value[locale === 'kn' ? 'en' : 'kn'] || '').trim();

  function item(message: Message): HTMLElement {
    const element = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    element.querySelector('h3')!.textContent = pick(message.name);
    element.querySelector('[data-about]')!.textContent = [message.profession, message.place]
      .map(pick)
      .filter(Boolean)
      .join(', ');

    element.querySelector('[data-message]')!.append(
      ...messageParts(pick(message.message)).map((part) => {
        if (!part.bold) return part.text;
        const strong = document.createElement('strong');
        strong.textContent = part.text;
        return strong;
      }),
    );

    const address = messagePhoto(message.photo);
    if (address) {
      const icon = element.querySelector('.photo svg')!;
      const image = new Image();
      image.alt = '';
      // Google Drive refuses some pictures when it is told which website asks.
      image.referrerPolicy = 'no-referrer';
      // The icon stays when the photo is missing.
      image.addEventListener('load', () => icon.replaceWith(image));
      image.src = address;
    }

    const toggle = element.querySelector<HTMLButtonElement>('.toggle')!;
    toggle.textContent = text.readMore;
    toggle.addEventListener('click', () => {
      const open = element.toggleAttribute('data-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? text.showLess : text.readMore;
      if (!open) element.scrollIntoView({ block: 'nearest' });
    });
    return element;
  }

  /** "Read more" is only for messages that do not fit. */
  function updateToggles() {
    list.querySelectorAll<HTMLElement>('li:not([data-open])').forEach((element) => {
      const body = element.querySelector<HTMLElement>('.text')!;
      element.querySelector<HTMLElement>('.toggle')!.hidden =
        body.scrollHeight <= body.clientHeight + 2;
    });
  }

  function addVisible() {
    list.append(...messages.slice(list.children.length, visible).map(item));
    more.hidden = messages.length <= visible;
    updateToggles();
  }

  window.addEventListener('resize', updateToggles);
  void document.fonts.ready.then(updateToggles);
  more.addEventListener('click', () => {
    const next = visible;
    visible += PAGE;
    addVisible();
    list.children[next]?.querySelector<HTMLElement>('.toggle')?.focus({ preventScroll: true });
  });

  return {
    show(rows: Message[]) {
      const own = rows.filter(
        (row) =>
          row?.section?.trim().toLowerCase() === root.dataset.messages!.toLowerCase() &&
          pick(row.message),
      );
      // The fresh list usually equals the saved one; drawing again would lose the reader's place.
      const signature = JSON.stringify(own);
      if (signature === shown) return;
      shown = signature;
      messages = shuffle(own);
      visible = PAGE;
      root.hidden = optional && !own.length;
      list.replaceChildren();
      addVisible();
      state.textContent = own.length ? '' : text.none;
    },
    fail() {
      state.textContent = text.error;
    },
  };
}

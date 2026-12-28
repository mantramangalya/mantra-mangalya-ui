import type { Dictionary, Locale } from '../i18n';
import { buildComment, sendForm } from '../lib/api.ts';
import { loadList, type Comment } from '../lib/sheet.ts';
import { validate, type ValidatorName } from '../lib/validation.ts';

type Text = Dictionary['comments'] & { errors: Dictionary['errors']; sending: string };

const PAGE = 5;
/** Same key as the earlier website, so visitors keep the likes they gave. */
const LIKED = 'mm_liked';

const root = document.querySelector<HTMLElement>('#comments');
if (root) {
  setupList(root);
  setupForm(root);
}

function likedIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(LIKED) ?? '[]');
  } catch {
    return [];
  }
}

function rememberLike(id: string, liked: boolean) {
  try {
    const others = likedIds().filter((other) => other !== id);
    localStorage.setItem(LIKED, JSON.stringify(liked ? [...others, id] : others));
  } catch {
    // Storage can be blocked; the like itself still counts.
  }
}

function setupList(root: HTMLElement) {
  const text: Text = JSON.parse(root.dataset.text!);
  const url = root.dataset.api!;
  const rows = root.querySelector<HTMLElement>('[data-rows]')!;
  const state = root.querySelector<HTMLElement>('[data-state]')!;
  const more = root.querySelector<HTMLButtonElement>('[data-more]')!;
  const template = root.querySelector<HTMLTemplateElement>('#comment-template')!;
  let comments: Comment[] = [];
  let visible = PAGE;

  function draw() {
    rows.replaceChildren(...comments.slice(0, visible).map(commentItem));
    more.hidden = comments.length <= visible;
    state.textContent = comments.length ? '' : text.none;
  }

  function commentItem(comment: Comment): HTMLElement {
    const item = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const set = (name: string, value?: string) => {
      item.querySelector(`[data-${name}]`)!.textContent = value ?? '';
    };
    set('name', comment.name);
    set('date', comment.date);
    set('comment', comment.comment);
    if (comment.reply) {
      set('reply-text', comment.reply);
      set('reply-date', comment.replyDate);
    } else item.querySelector('[data-reply]')!.remove();

    const button = item.querySelector<HTMLButtonElement>('[data-like]')!;
    if (comment.id) setupLike(button, comment, comment.id);
    else button.remove();
    return item;
  }

  /** One like per visitor. It is taken back on screen if it could not be saved. */
  function setupLike(button: HTMLButtonElement, comment: Comment, id: string) {
    const paint = () => {
      const liked = likedIds().includes(id);
      button.setAttribute('aria-pressed', String(liked));
      button.querySelector('[data-count]')!.textContent = String(Number(comment.likes) || 0);
    };
    let busy = false;
    button.addEventListener('click', async () => {
      if (busy || likedIds().includes(id)) return;
      busy = true;
      const before = Number(comment.likes) || 0;
      comment.likes = before + 1;
      rememberLike(id, true);
      paint();
      const result = await sendForm(url, { type: 'like', 'Comment Id': id } as { type: string });
      if (result !== 'ok') {
        comment.likes = before;
        rememberLike(id, false);
        paint();
      }
      busy = false;
    });
    paint();
  }

  more.addEventListener('click', () => {
    const next = visible;
    visible += PAGE;
    draw();
    // Keyboard users continue at the first newly shown comment.
    rows.children[next]?.querySelector<HTMLElement>('[data-like]')?.focus({ preventScroll: true });
  });

  void loadList(
    url,
    'comments',
    (list) => {
      comments = list.filter((comment) => comment?.comment);
      draw();
    },
    () => (state.textContent = text.error),
  );
}

function setupForm(root: HTMLElement) {
  const text: Text = JSON.parse(root.dataset.text!);
  const form = root.querySelector('form')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const trap = form.querySelector<HTMLInputElement>('[name="website"]')!;
  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-rule]')];

  const check = (field: HTMLInputElement | HTMLTextAreaElement): boolean => {
    const error = validate(field.dataset.rule as ValidatorName, field.value);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    document.getElementById(`${field.id}-error`)!.textContent = error ? text.errors[error] : '';
    return !error;
  };
  for (const field of fields) {
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    });
  }

  const show = (message: string, failed: boolean) => {
    result.toggleAttribute('data-failed', failed);
    result.textContent = message;
    result.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    result.textContent = '';
    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    if (trap.value) {
      show(text.failure, true);
      return;
    }
    button.disabled = true;
    button.textContent = text.sending;
    const [name, comment] = fields.map((field) => field.value);
    const sent = await sendForm(
      root.dataset.api!,
      buildComment(name, comment, root.dataset.locale as Locale),
    );
    button.disabled = false;
    button.textContent = text.submit;
    if (sent === 'ok') {
      form.reset();
      show(text.success, false);
    } else {
      const reasons = {
        rejected: text.failure,
        offline: text.errors.offline,
        unavailable: text.errors.serviceDown,
      };
      show(reasons[sent], true);
    }
  });
  button.disabled = false;
}

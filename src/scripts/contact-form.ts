import { CALLBACK_TOPIC } from '../config/topics.ts';
import type { Dictionary, Locale } from '../i18n';
import { buildPayload, formKind, sendForm, type FormKind } from '../lib/api.ts';
import { normalisePhone, validate, type ValidatorName } from '../lib/validation.ts';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type VersionText = Dictionary['query'] & { messageLabel: string };
type FormText = Record<FormKind, VersionText> & { errors: Dictionary['errors']; sending: string };

const form = document.querySelector<HTMLFormElement>('#contact-form');
if (form) setup(form);

function setup(form: HTMLFormElement) {
  const text: FormText = JSON.parse(form.dataset.text!);
  const locale = form.dataset.locale as Locale;
  const heading = document.querySelector<HTMLElement>('#form-title')!;
  const languageLink = document.querySelector<HTMLAnchorElement>('[data-language]');
  const switches = document.querySelectorAll<HTMLAnchorElement>('[data-switch]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const trap = form.querySelector<HTMLInputElement>('[name="website"]')!;
  const topic = form.querySelector<HTMLSelectElement>('#topic')!;
  const messageLabel = form.querySelector<HTMLElement>('label[for="message"] [data-label]')!;
  const done = document.querySelector<HTMLElement>('#form-done')!;
  const fields = [...form.querySelectorAll<Field>('[data-rule]')];

  const defaultTopic = topic.options[0].value;
  let lastQueryTopic = defaultTopic;
  let sending = false;

  const wrapper = (field: Field) => field.closest<HTMLElement>('.field')!;
  const visibleFields = () => fields.filter((field) => !wrapper(field).hidden);

  const showFailure = (message: string) => {
    status.textContent = message;
    status.focus();
  };

  const showError = (field: Field, message: string) => {
    field.setAttribute('aria-invalid', String(Boolean(message)));
    document.getElementById(`${field.id}-error`)!.textContent = message;
  };

  const check = (field: Field): boolean => {
    const isHelp = field.name === 'message' && formKind(topic.value) === 'callback';
    const rule = isHelp ? 'help' : (field.dataset.rule as ValidatorName);
    const error = validate(rule, field.value);
    showError(field, error ? text.errors[error] : '');
    return !error;
  };

  /** Shows the version of the form that belongs to the chosen topic. Typed details are kept. */
  const showVersion = () => {
    const kind = formKind(topic.value);
    const version = text[kind];
    if (kind === 'query') lastQueryTopic = topic.value;

    heading.textContent = version.title;
    messageLabel.textContent = version.messageLabel;
    if (!sending) button.textContent = version.submit;
    form.querySelectorAll<HTMLElement>('[data-only]').forEach((element) => {
      element.hidden = element.dataset.only !== kind;
    });
    switches.forEach((link) => {
      if (link.dataset.switch === kind) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    fields.forEach((field) => showError(field, ''));
    status.textContent = '';
    done.hidden = true;
    form.hidden = false;
    // Changing language keeps the same version open.
    if (languageLink) languageLink.hash = kind;
  };

  /** Replaces the form with what happens next. */
  const showSuccess = (version: VersionText, values: Record<string, string>) => {
    heading.textContent = version.success.title;
    done.querySelector('[data-steps]')!.replaceChildren(
      ...version.success.steps.map((step) => {
        const item = document.createElement('li');
        item.textContent = step.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
        return item;
      }),
    );
    form.hidden = true;
    done.hidden = false;
    heading.focus();
  };

  const followAddress = () => {
    if (location.hash === '#callback') topic.value = CALLBACK_TOPIC;
    else if (location.hash === '#query' && formKind(topic.value) === 'callback')
      topic.value = lastQueryTopic;
    else if (location.hash !== '' && location.hash !== '#query') return;
    showVersion();
  };

  window.addEventListener('hashchange', followAddress);
  switches.forEach((link) =>
    link.addEventListener('click', () => {
      if (!done.hidden) showVersion();
    }),
  );
  done.querySelector('[data-again]')!.addEventListener('click', () => {
    showVersion();
    topic.focus();
  });
  topic.addEventListener('change', () => {
    history.replaceState(null, '', `#${formKind(topic.value)}`);
    showVersion();
  });

  for (const field of fields) {
    if (field === topic) continue;
    field.addEventListener('blur', () => {
      if (field.value) check(field);
    });
    field.addEventListener('input', () => {
      if (field.dataset.rule === 'phone') field.value = normalisePhone(field.value);
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    status.textContent = '';

    const invalid = visibleFields().filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const sentTopic = topic.value;
    const version = text[formKind(sentTopic)];
    if (trap.value) {
      showFailure(version.failure);
      return;
    }

    sending = true;
    button.disabled = true;
    button.textContent = text.sending;
    const values = Object.fromEntries(fields.map((field) => [field.name, field.value]));
    const result = await sendForm(form.action, buildPayload(values, locale));
    sending = false;
    button.disabled = false;

    if (result === 'ok') {
      form.reset();
      topic.value = sentTopic;
      showVersion();
      showSuccess(version, values);
    } else {
      button.textContent = text[formKind(topic.value)].submit;
      const reasons = {
        rejected: version.failure,
        duplicate: version.failure,
        offline: text.errors.offline,
        unavailable: text.errors.serviceDown,
      };
      showFailure(reasons[result]);
    }
  });

  followAddress();
  // Enabled only now, so the form can never submit before this script is ready.
  button.disabled = false;
}

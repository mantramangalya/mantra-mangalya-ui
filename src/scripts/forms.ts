import type { Dictionary, Locale } from '../i18n';
import { buildPayload, sendForm, type FormKind } from '../lib/api.ts';
import { normalisePhone, validate, type ValidatorName } from '../lib/validation.ts';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Messages = Dictionary['errors'] & { success: string; failure: string; sending: string };

function setupForm(form: HTMLFormElement) {
  const messages: Messages = JSON.parse(form.dataset.messages!);
  const kind = form.dataset.kind as FormKind;
  const locale = form.dataset.locale as Locale;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const trap = form.querySelector<HTMLInputElement>('[name="website"]')!;
  const fields = [...form.querySelectorAll<Field>('[data-rule]')];
  const submitLabel = button.textContent;

  const showStatus = (state: 'success' | 'failure' | '', text = '') => {
    status.dataset.state = state;
    status.textContent = text;
  };

  const check = (field: Field): boolean => {
    const key = validate(field.dataset.rule as ValidatorName, field.value);
    field.setAttribute('aria-invalid', String(Boolean(key)));
    document.getElementById(`${field.id}-error`)!.textContent = key ? messages[key] : '';
    return !key;
  };

  for (const field of fields) {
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
    if (button.disabled) return;
    showStatus('');

    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    if (trap.value) {
      showStatus('failure', messages.failure);
      return;
    }

    button.disabled = true;
    button.textContent = messages.sending;
    const values = Object.fromEntries(fields.map((field) => [field.name, field.value]));
    const result = await sendForm(form.action, buildPayload(kind, values, locale));
    button.disabled = false;
    button.textContent = submitLabel;

    if (result === 'ok') {
      form.reset();
      showStatus('success', messages.success);
    } else {
      const text = {
        rejected: messages.failure,
        offline: messages.offline,
        unavailable: messages.serviceDown,
      };
      showStatus('failure', text[result]);
    }
    status.focus();
  });

  // Enabled only now, so the form can never submit before this script is ready.
  button.disabled = false;
}

document.querySelectorAll<HTMLFormElement>('form[data-kind]').forEach(setupForm);

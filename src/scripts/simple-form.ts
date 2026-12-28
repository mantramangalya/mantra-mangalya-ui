import type { Dictionary } from '../i18n';
import { sendForm, type FormValues } from '../lib/api.ts';
import { validate, type ValidatorName } from '../lib/validation.ts';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface Options {
  url: string;
  text: Record<'submit' | 'sending' | 'success' | 'failure' | 'duplicate', string> & {
    errors: Dictionary['errors'];
  };
  build: (values: FormValues) => { type: string };
  /** Tidies a value while it is typed. */
  tidy?: Partial<Record<string, (value: string) => string>>;
}

/** Checks, sends and answers a form made of <Field /> parts. Used by comments and Join. */
export function setupSimpleForm(form: HTMLFormElement, { url, text, build, tidy = {} }: Options) {
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const trap = form.querySelector<HTMLInputElement>('[name="website"]')!;
  const fields = [...form.querySelectorAll<Field>('[data-rule]')];

  const check = (field: Field): boolean => {
    const error = validate(field.dataset.rule as ValidatorName, field.value);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    document.getElementById(`${field.id}-error`)!.textContent = error ? text.errors[error] : '';
    return !error;
  };

  for (const field of fields) {
    field.addEventListener('blur', () => {
      if (field.value) check(field);
    });
    field.addEventListener('input', (event) => {
      const removing = (event as InputEvent).inputType?.startsWith('delete');
      if (!removing) field.value = tidy[field.name]?.(field.value) ?? field.value;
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
    const sent = await sendForm(
      url,
      build(Object.fromEntries(fields.map((field) => [field.name, field.value]))),
    );
    button.disabled = false;
    button.textContent = text.submit;
    if (sent === 'ok') {
      form.reset();
      show(text.success, false);
      return;
    }
    const reasons = {
      rejected: text.failure,
      duplicate: text.duplicate,
      offline: text.errors.offline,
      unavailable: text.errors.serviceDown,
    };
    show(reasons[sent], true);
  });
  button.disabled = false;
}

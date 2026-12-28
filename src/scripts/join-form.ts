import type { Dictionary, Locale } from '../i18n';
import { buildJoin } from '../lib/api.ts';
import { formatDate, normalisePhone } from '../lib/validation.ts';
import { setupSimpleForm } from './simple-form.ts';

const form = document.querySelector<HTMLFormElement>('#join-form');

if (form) {
  const text: Dictionary['join'] & { errors: Dictionary['errors']; sending: string } = JSON.parse(
    form.dataset.text!,
  );
  const label = (id: string) => form.querySelector<HTMLSelectElement>(id)!.selectedOptions[0].text;
  setupSimpleForm(form, {
    url: form.dataset.api!,
    text,
    tidy: { phone: normalisePhone, date: formatDate },
    build: (values) =>
      buildJoin(values, label('#district'), label('#help'), form.dataset.locale as Locale),
  });
}

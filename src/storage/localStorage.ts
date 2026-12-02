import type { Form, Submission } from '../types';

const FORMS_KEY = 'fb.forms';
const SUBMISSIONS_KEY = 'fb.submissions';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function listForms(): Form[] {
  return read<Form[]>(FORMS_KEY, []);
}

export function getForm(id: string): Form | undefined {
  return listForms().find((f) => f.id === id);
}

export function saveForm(form: Form): void {
  const forms = listForms();
  const idx = forms.findIndex((f) => f.id === form.id);
  if (idx >= 0) forms[idx] = form;
  else forms.push(form);
  write(FORMS_KEY, forms);
}

export function deleteForm(id: string): void {
  write(
    FORMS_KEY,
    listForms().filter((f) => f.id !== id),
  );
}

export function listSubmissions(formId: string): Submission[] {
  return read<Submission[]>(SUBMISSIONS_KEY, []).filter((s) => s.formId === formId);
}

export function saveSubmission(submission: Submission): void {
  const all = read<Submission[]>(SUBMISSIONS_KEY, []);
  all.push(submission);
  write(SUBMISSIONS_KEY, all);
}

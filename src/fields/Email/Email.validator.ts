import type { FieldValidator } from '../../validation/types';
import { ok, fail } from '../../validation/types';
import type { EmailConfig } from './Email.schema';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail: FieldValidator<EmailConfig, string> = (value, config) => {
  const str = (value ?? '').trim();
  if (str.length === 0) return config.required ? fail('REQUIRED') : ok;
  if (!EMAIL_RE.test(str)) return fail('EMAIL_INVALID');
  return ok;
};

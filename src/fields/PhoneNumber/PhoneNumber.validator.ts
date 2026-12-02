import type { FieldValidator } from '../../validation/types';
import { ok, fail } from '../../validation/types';
import type { PhoneNumberConfig } from './PhoneNumber.schema';

// Accepts common human formats: digits plus optional spaces, dashes, dots,
// parens, and a leading '+'. We strip formatting and require 7–15 digits,
// matching the E.164 maximum and a reasonable national minimum.
const ALLOWED_CHARS_RE = /^[+()\-.\s\d]+$/;

export const validatePhoneNumber: FieldValidator<PhoneNumberConfig, string> = (value, config) => {
  const str = (value ?? '').trim();
  if (str.length === 0) return config.required ? fail('REQUIRED') : ok;
  if (!ALLOWED_CHARS_RE.test(str)) return fail('INVALID_PHONE');
  const digits = str.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return fail('INVALID_PHONE');
  return ok;
};

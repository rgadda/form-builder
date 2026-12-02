import type { FieldValidator } from '../../validation/types';
import { ok, fail } from '../../validation/types';
import type { LongTextConfig } from './LongText.schema';

export const validateLongText: FieldValidator<LongTextConfig, string> = (value, config) => {
  const str = (value ?? '').trim();
  if (config.required && str.length === 0) return fail('REQUIRED');
  if (config.maxLength !== undefined && str.length > config.maxLength) {
    return fail('MAX_LENGTH_EXCEEDED', `Max ${config.maxLength} characters`);
  }
  return ok;
};

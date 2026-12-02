import type { FieldValidator } from '../../validation/types';
import { ok, fail } from '../../validation/types';
import type { NumberFieldConfig } from './NumberField.schema';

export const validateNumberField: FieldValidator<NumberFieldConfig, number | ''> = (
  value,
  config,
) => {
  if (value === '' || value === undefined || value === null) {
    return config.required ? fail('REQUIRED') : ok;
  }
  const n = Number(value);
  if (Number.isNaN(n)) return fail('NAN');
  if (config.min !== undefined && n < config.min) {
    return fail('NUMBER_TOO_SMALL', `Must be ≥ ${config.min}`);
  }
  if (config.max !== undefined && n > config.max) {
    return fail('NUMBER_TOO_LARGE', `Must be ≤ ${config.max}`);
  }
  return ok;
};

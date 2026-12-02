import type { FieldValidator } from '../../validation/types';
import { ok, fail } from '../../validation/types';
import type { CurrencyConfig, CurrencyValue } from './Currency.schema';

export const validateCurrency: FieldValidator<CurrencyConfig, CurrencyValue> = (value, config) => {
  const amount = value?.amount;
  const currency = value?.currency ?? '';

  const amountMissing = amount === '' || amount === undefined || amount === null;

  if (amountMissing) {
    return config.required ? fail('REQUIRED') : ok;
  }

  const n = Number(amount);
  if (Number.isNaN(n)) return fail('NAN');

  if (config.min !== undefined && n < config.min) {
    return fail('NUMBER_TOO_SMALL', `Must be ≥ ${config.min}`);
  }
  if (config.max !== undefined && n > config.max) {
    return fail('NUMBER_TOO_LARGE', `Must be ≤ ${config.max}`);
  }

  if (!currency || !config.allowedCurrencies.includes(currency)) {
    return fail('CURRENCY_INVALID');
  }

  return ok;
};

import { describe, it, expect } from 'vitest';
import { validateCurrency } from './Currency.validator';
import type { CurrencyConfig, CurrencyValue } from './Currency.schema';

const baseConfig: CurrencyConfig = {
  id: 'f1',
  kind: 'currency',
  label: 'Amount',
  required: false,
  defaultCurrency: 'USD',
};

const ctx = { formId: 'form-1', allValues: {} };

function v(amount: number | '', currency: CurrencyValue['currency'] = 'USD'): CurrencyValue {
  return { amount, currency };
}

describe('validateCurrency', () => {
  it('empty amount + required:true → REQUIRED', () => {
    const res = validateCurrency(v(''), { ...baseConfig, required: true }, ctx);
    expect(res).toEqual({ ok: false, code: 'REQUIRED', displayHint: undefined });
  });

  it('empty amount + required:false → ok', () => {
    const res = validateCurrency(v(''), baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('undefined value + required:false → ok', () => {
    const res = validateCurrency(undefined as unknown as CurrencyValue, baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('undefined value + required:true → REQUIRED', () => {
    const res = validateCurrency(
      undefined as unknown as CurrencyValue,
      { ...baseConfig, required: true },
      ctx,
    );
    expect(res).toEqual({ ok: false, code: 'REQUIRED', displayHint: undefined });
  });

  it('valid amount → ok', () => {
    const res = validateCurrency(v(100, 'EUR'), baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('amount below min → NUMBER_TOO_SMALL', () => {
    const res = validateCurrency(v(5), { ...baseConfig, min: 10 }, ctx);
    expect(res).toEqual({ ok: false, code: 'NUMBER_TOO_SMALL', displayHint: 'Must be ≥ 10' });
  });

  it('amount above max → NUMBER_TOO_LARGE', () => {
    const res = validateCurrency(v(500), { ...baseConfig, max: 100 }, ctx);
    expect(res).toEqual({ ok: false, code: 'NUMBER_TOO_LARGE', displayHint: 'Must be ≤ 100' });
  });

  it('NaN amount → NAN', () => {
    const res = validateCurrency(
      { amount: Number.NaN as unknown as number, currency: 'USD' },
      baseConfig,
      ctx,
    );
    expect(res).toEqual({ ok: false, code: 'NAN', displayHint: undefined });
  });
});

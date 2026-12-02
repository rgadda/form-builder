import { describe, it, expect } from 'vitest';
import { validatePhoneNumber } from './PhoneNumber.validator';
import type { PhoneNumberConfig } from './PhoneNumber.schema';

const baseConfig: PhoneNumberConfig = {
  id: 'f1',
  kind: 'phone',
  label: 'Phone',
  required: false,
};

const ctx = { formId: 'form-1', allValues: {} };

describe('validatePhoneNumber', () => {
  it('empty + required:true → REQUIRED', () => {
    const res = validatePhoneNumber('', { ...baseConfig, required: true }, ctx);
    expect(res).toEqual({ ok: false, code: 'REQUIRED', displayHint: undefined });
  });

  it('empty + required:false → ok', () => {
    const res = validatePhoneNumber('', baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('whitespace-only + required:false → ok', () => {
    const res = validatePhoneNumber('   ', baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('plain 10-digit number → ok', () => {
    const res = validatePhoneNumber('5551234567', baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('E.164 format → ok', () => {
    const res = validatePhoneNumber('+15551234567', baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('formatted with parens, dashes, spaces → ok', () => {
    const res = validatePhoneNumber('+1 (555) 123-4567', baseConfig, ctx);
    expect(res).toEqual({ ok: true });
  });

  it('letters → INVALID_PHONE', () => {
    const res = validatePhoneNumber('555-CALL-NOW', baseConfig, ctx);
    expect(res).toEqual({ ok: false, code: 'INVALID_PHONE', displayHint: undefined });
  });

  it('too few digits → INVALID_PHONE', () => {
    const res = validatePhoneNumber('12345', baseConfig, ctx);
    expect(res).toEqual({ ok: false, code: 'INVALID_PHONE', displayHint: undefined });
  });

  it('too many digits → INVALID_PHONE', () => {
    const res = validatePhoneNumber('1234567890123456', baseConfig, ctx);
    expect(res).toEqual({ ok: false, code: 'INVALID_PHONE', displayHint: undefined });
  });
});

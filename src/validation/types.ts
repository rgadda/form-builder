// Opinionated validation contract for the form builder.
//
// Rule: validators are pure functions that return a tagged union.
// Never throw. Never use Zod/Yup/Joi. Never return strings.
//
// Error messages live in the UI layer (FieldWrapper), not here —
// validators only emit machine-readable codes + optional display hints.

export type ValidationCode =
  | 'REQUIRED'
  | 'EMAIL_INVALID'
  | 'NUMBER_TOO_SMALL'
  | 'NUMBER_TOO_LARGE'
  | 'MAX_LENGTH_EXCEEDED'
  | 'NAN'
  | 'CURRENCY_INVALID';

export type ValidationResult =
  | { ok: true }
  | { ok: false; code: ValidationCode; displayHint?: string };

export interface ValidationContext {
  formId: string;
  allValues: Record<string, unknown>;
}

export type FieldValidator<TConfig, TValue> = (
  value: TValue,
  config: TConfig,
  context: ValidationContext,
) => ValidationResult;

export const ok: ValidationResult = { ok: true };

export function fail(code: ValidationCode, displayHint?: string): ValidationResult {
  return { ok: false, code, displayHint };
}

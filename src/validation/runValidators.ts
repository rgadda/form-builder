import type { FieldConfig } from '../types';
import type { ValidationContext, ValidationResult } from './types';
import { getFieldDefinition } from '../fields/registry';

export function validateField(
  config: FieldConfig,
  value: unknown,
  context: ValidationContext,
): ValidationResult {
  const def = getFieldDefinition(config.kind);
  return def.validator(value as never, config as never, context);
}

export function validateForm(
  fields: FieldConfig[],
  values: Record<string, unknown>,
  context: ValidationContext,
): Record<string, ValidationResult> {
  const results: Record<string, ValidationResult> = {};
  for (const f of fields) {
    results[f.id] = validateField(f, values[f.id], context);
  }
  return results;
}

export function isFormValid(results: Record<string, ValidationResult>): boolean {
  return Object.values(results).every((r) => r.ok);
}

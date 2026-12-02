// Encodes the project-wide error UX rule:
//   - Errors are hidden until the field has been blurred at least once,
//     OR the form has been submit-attempted (showErrorsNow override).
//   - Exception: MAX_LENGTH_EXCEEDED shows immediately, because the user
//     is actively exceeding a hard limit and needs that signal while typing.
//
// This rule lives in ONE place so UX is consistent across all field types.
// Do not duplicate blur handling inside individual field renderers.

import { useState, type ReactNode } from 'react';
import type { ValidationResult } from '../validation/types';

interface FieldWrapperProps {
  label: string;
  required: boolean;
  result: ValidationResult;
  showErrorsNow: boolean;
  children: ReactNode;
}

const MESSAGES: Record<string, string> = {
  REQUIRED: 'This field is required',
  EMAIL_INVALID: 'Enter a valid email address',
  NUMBER_TOO_SMALL: 'Value is below the minimum',
  NUMBER_TOO_LARGE: 'Value is above the maximum',
  MAX_LENGTH_EXCEEDED: 'Too long',
  NAN: 'Enter a number',
  CURRENCY_INVALID: 'Select a valid currency',
};

export function FieldWrapper({
  label,
  required,
  result,
  showErrorsNow,
  children,
}: FieldWrapperProps) {
  const [touched, setTouched] = useState(false);

  const isMaxLength = !result.ok && result.code === 'MAX_LENGTH_EXCEEDED';
  const shouldShowError = !result.ok && (touched || showErrorsNow || isMaxLength);

  return (
    <div className="field-wrapper" onBlur={() => setTouched(true)}>
      <label className="field-label">
        {label}
        {required && <span className="required-marker"> *</span>}
      </label>
      <div className="field-control">{children}</div>
      {shouldShowError && !result.ok && (
        <div className="field-error">
          {result.displayHint ?? MESSAGES[result.code] ?? 'Invalid'}
        </div>
      )}
    </div>
  );
}

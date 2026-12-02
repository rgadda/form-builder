// Central field registry. Place 6 of 6 — every new field type must be
// registered here or it will not render in the builder or at runtime.

import type { FieldDefinition, FieldKind } from './types';

import {
  createDefaultShortTextConfig,
  type ShortTextConfig,
} from './ShortText/ShortText.schema';
import { validateShortText } from './ShortText/ShortText.validator';
import { ShortTextRenderer } from './ShortText/ShortText.renderer';
import { ShortTextConfigPanel } from './ShortText/ShortText.config';

import { createDefaultEmailConfig, type EmailConfig } from './Email/Email.schema';
import { validateEmail } from './Email/Email.validator';
import { EmailRenderer } from './Email/Email.renderer';
import { EmailConfigPanel } from './Email/Email.config';

import {
  createDefaultNumberFieldConfig,
  type NumberFieldConfig,
} from './NumberField/NumberField.schema';
import { validateNumberField } from './NumberField/NumberField.validator';
import { NumberFieldRenderer } from './NumberField/NumberField.renderer';
import { NumberFieldConfigPanel } from './NumberField/NumberField.config';

import {
  createDefaultCurrencyConfig,
  type CurrencyConfig,
  type CurrencyValue,
} from './Currency/Currency.schema';
import { validateCurrency } from './Currency/Currency.validator';
import { CurrencyRenderer } from './Currency/Currency.renderer';
import { CurrencyConfigPanel } from './Currency/Currency.config';

import {
  createDefaultPhoneNumberConfig,
  type PhoneNumberConfig,
} from './PhoneNumber/PhoneNumber.schema';
import { validatePhoneNumber } from './PhoneNumber/PhoneNumber.validator';
import { PhoneNumberRenderer } from './PhoneNumber/PhoneNumber.renderer';
import { PhoneNumberConfigPanel } from './PhoneNumber/PhoneNumber.config';

const shortTextDef: FieldDefinition<ShortTextConfig, string> = {
  kind: 'short-text',
  displayName: 'Short text',
  createDefault: () => createDefaultShortTextConfig(crypto.randomUUID()),
  validator: validateShortText,
  Renderer: ShortTextRenderer,
  ConfigPanel: ShortTextConfigPanel,
  formatForDisplay: (value) => value ?? '',
};

const emailDef: FieldDefinition<EmailConfig, string> = {
  kind: 'email',
  displayName: 'Email',
  createDefault: () => createDefaultEmailConfig(crypto.randomUUID()),
  validator: validateEmail,
  Renderer: EmailRenderer,
  ConfigPanel: EmailConfigPanel,
  formatForDisplay: (value) => value ?? '',
};

const numberDef: FieldDefinition<NumberFieldConfig, number | ''> = {
  kind: 'number',
  displayName: 'Number',
  createDefault: () => createDefaultNumberFieldConfig(crypto.randomUUID()),
  validator: validateNumberField,
  Renderer: NumberFieldRenderer,
  ConfigPanel: NumberFieldConfigPanel,
  formatForDisplay: (value) => (value === '' || value === undefined ? '' : String(value)),
};

const currencyDef: FieldDefinition<CurrencyConfig, CurrencyValue> = {
  kind: 'currency',
  displayName: 'Currency',
  createDefault: () => createDefaultCurrencyConfig(crypto.randomUUID()),
  validator: validateCurrency,
  Renderer: CurrencyRenderer,
  ConfigPanel: CurrencyConfigPanel,
  formatForDisplay: (value) =>
    !value || value.amount === '' || value.amount === undefined
      ? ''
      : `${value.amount} ${value.currency}`,
};

const phoneDef: FieldDefinition<PhoneNumberConfig, string> = {
  kind: 'phone',
  displayName: 'Phone number',
  createDefault: () => createDefaultPhoneNumberConfig(crypto.randomUUID()),
  validator: validatePhoneNumber,
  Renderer: PhoneNumberRenderer,
  ConfigPanel: PhoneNumberConfigPanel,
  formatForDisplay: (value) => value ?? '',
};

// The registry erases the generic parameters of each FieldDefinition on
// purpose — callers index by kind and treat the result opaquely. Any type
// specificity needed inside a definition's own code is preserved by its own
// module's imports.
type ErasedFieldDefinition = FieldDefinition<never, never>;

const REGISTRY: Record<FieldKind, ErasedFieldDefinition> = {
  'short-text': shortTextDef as unknown as ErasedFieldDefinition,
  email: emailDef as unknown as ErasedFieldDefinition,
  number: numberDef as unknown as ErasedFieldDefinition,
  currency: currencyDef as unknown as ErasedFieldDefinition,
  phone: phoneDef as unknown as ErasedFieldDefinition,
};

export function getFieldDefinition(kind: FieldKind): ErasedFieldDefinition {
  return REGISTRY[kind];
}

export function listFieldDefinitions(): ErasedFieldDefinition[] {
  return Object.values(REGISTRY);
}

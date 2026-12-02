import type { BaseFieldConfig } from './fields/types';
import type { ShortTextConfig } from './fields/ShortText/ShortText.schema';
import type { EmailConfig } from './fields/Email/Email.schema';
import type { NumberFieldConfig } from './fields/NumberField/NumberField.schema';
import type { CurrencyConfig } from './fields/Currency/Currency.schema';

export type FieldConfig = ShortTextConfig | EmailConfig | NumberFieldConfig | CurrencyConfig;

export type { BaseFieldConfig };

export interface Form {
  id: string;
  title: string;
  fields: FieldConfig[];
  createdAt: number;
}

export interface Submission {
  id: string;
  formId: string;
  values: Record<string, unknown>;
  submittedAt: number;
}

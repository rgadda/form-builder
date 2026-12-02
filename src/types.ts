import type { BaseFieldConfig } from './fields/types';
import type { ShortTextConfig } from './fields/ShortText/ShortText.schema';
import type { LongTextConfig } from './fields/LongText/LongText.schema';
import type { EmailConfig } from './fields/Email/Email.schema';
import type { NumberFieldConfig } from './fields/NumberField/NumberField.schema';

export type FieldConfig = ShortTextConfig | LongTextConfig | EmailConfig | NumberFieldConfig;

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

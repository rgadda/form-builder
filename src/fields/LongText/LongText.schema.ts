import type { BaseFieldConfig } from '../types';

export interface LongTextConfig extends BaseFieldConfig {
  kind: 'long-text';
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}

export function createDefaultLongTextConfig(id: string): LongTextConfig {
  return {
    id,
    kind: 'long-text',
    label: 'Long text',
    required: false,
    placeholder: '',
    maxLength: 2000,
    rows: 4,
  };
}

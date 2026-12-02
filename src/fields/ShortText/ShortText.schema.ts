import type { BaseFieldConfig } from '../types';

export interface ShortTextConfig extends BaseFieldConfig {
  kind: 'short-text';
  placeholder?: string;
  maxLength?: number;
}

export function createDefaultShortTextConfig(id: string): ShortTextConfig {
  return {
    id,
    kind: 'short-text',
    label: 'Short text',
    required: false,
    placeholder: '',
    maxLength: 120,
  };
}

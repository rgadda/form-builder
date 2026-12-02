import type { BaseFieldConfig } from '../types';

export interface NumberFieldConfig extends BaseFieldConfig {
  kind: 'number';
  min?: number;
  max?: number;
}

export function createDefaultNumberFieldConfig(id: string): NumberFieldConfig {
  return {
    id,
    kind: 'number',
    label: 'Number',
    required: false,
  };
}

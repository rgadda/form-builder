import type { BaseFieldConfig } from '../types';

export interface PhoneNumberConfig extends BaseFieldConfig {
  kind: 'phone';
  placeholder?: string;
}

export function createDefaultPhoneNumberConfig(id: string): PhoneNumberConfig {
  return {
    id,
    kind: 'phone',
    label: 'Phone number',
    required: false,
    placeholder: '+1 555 123 4567',
  };
}

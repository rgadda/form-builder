import type { BaseFieldConfig } from '../types';

export interface EmailConfig extends BaseFieldConfig {
  kind: 'email';
  placeholder?: string;
}

export function createDefaultEmailConfig(id: string): EmailConfig {
  return {
    id,
    kind: 'email',
    label: 'Email',
    required: true,
    placeholder: 'you@example.com',
  };
}

import type { FieldRendererProps } from '../types';
import type { EmailConfig } from './Email.schema';

export function EmailRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<EmailConfig, string>) {
  return (
    <input
      type="email"
      value={value ?? ''}
      placeholder={config.placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

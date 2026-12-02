import type { FieldRendererProps } from '../types';
import type { PhoneNumberConfig } from './PhoneNumber.schema';

export function PhoneNumberRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<PhoneNumberConfig, string>) {
  return (
    <input
      type="tel"
      value={value ?? ''}
      placeholder={config.placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

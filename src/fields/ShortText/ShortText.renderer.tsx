import type { FieldRendererProps } from '../types';
import type { ShortTextConfig } from './ShortText.schema';

export function ShortTextRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<ShortTextConfig, string>) {
  return (
    <input
      type="text"
      value={value ?? ''}
      placeholder={config.placeholder}
      maxLength={config.maxLength}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

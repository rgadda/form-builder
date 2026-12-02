import type { FieldRendererProps } from '../types';
import type { LongTextConfig } from './LongText.schema';

export function LongTextRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<LongTextConfig, string>) {
  return (
    <textarea
      value={value ?? ''}
      placeholder={config.placeholder}
      maxLength={config.maxLength}
      rows={config.rows}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

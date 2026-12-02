import type { FieldRendererProps } from '../types';
import type { NumberFieldConfig } from './NumberField.schema';

export function NumberFieldRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<NumberFieldConfig, number | ''>) {
  return (
    <input
      type="number"
      value={value ?? ''}
      min={config.min}
      max={config.max}
      onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
    />
  );
}

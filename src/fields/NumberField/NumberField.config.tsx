import type { FieldConfigPanelProps } from '../types';
import type { NumberFieldConfig } from './NumberField.schema';

export function NumberFieldConfigPanel({
  config,
  onChange,
}: FieldConfigPanelProps<NumberFieldConfig>) {
  return (
    <>
      <label>
        Label
        <input
          type="text"
          value={config.label}
          onChange={(e) => onChange({ ...config, label: e.target.value })}
        />
      </label>
      <label>
        Min
        <input
          type="number"
          value={config.min ?? ''}
          onChange={(e) =>
            onChange({
              ...config,
              min: e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
        />
      </label>
      <label>
        Max
        <input
          type="number"
          value={config.max ?? ''}
          onChange={(e) =>
            onChange({
              ...config,
              max: e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={config.required}
          onChange={(e) => onChange({ ...config, required: e.target.checked })}
        />
        Required
      </label>
    </>
  );
}

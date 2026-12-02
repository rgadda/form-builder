import type { FieldConfigPanelProps } from '../types';
import type { ShortTextConfig } from './ShortText.schema';

export function ShortTextConfigPanel({
  config,
  onChange,
}: FieldConfigPanelProps<ShortTextConfig>) {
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
        Placeholder
        <input
          type="text"
          value={config.placeholder ?? ''}
          onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
        />
      </label>
      <label>
        Max length
        <input
          type="number"
          value={config.maxLength ?? ''}
          onChange={(e) =>
            onChange({
              ...config,
              maxLength: e.target.value === '' ? undefined : Number(e.target.value),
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

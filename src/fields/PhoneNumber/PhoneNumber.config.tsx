import type { FieldConfigPanelProps } from '../types';
import type { PhoneNumberConfig } from './PhoneNumber.schema';

export function PhoneNumberConfigPanel({
  config,
  onChange,
}: FieldConfigPanelProps<PhoneNumberConfig>) {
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

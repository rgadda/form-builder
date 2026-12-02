import type { FieldConfigPanelProps } from '../types';
import {
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
} from './Currency.schema';

export function CurrencyConfigPanel({
  config,
  onChange,
}: FieldConfigPanelProps<CurrencyConfig>) {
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
        Default currency
        <select
          value={config.defaultCurrency}
          onChange={(e) =>
            onChange({ ...config, defaultCurrency: e.target.value as CurrencyCode })
          }
        >
          {SUPPORTED_CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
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

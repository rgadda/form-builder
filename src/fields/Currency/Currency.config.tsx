import type { FieldConfigPanelProps } from '../types';
import type { CurrencyConfig } from './Currency.schema';

export function CurrencyConfigPanel({
  config,
  onChange,
}: FieldConfigPanelProps<CurrencyConfig>) {
  const codesText = config.allowedCurrencies.join(', ');

  function updateAllowed(nextText: string) {
    const codes = nextText
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => s.length > 0);
    const defaultCurrency = codes.includes(config.defaultCurrency)
      ? config.defaultCurrency
      : (codes[0] ?? config.defaultCurrency);
    onChange({ ...config, allowedCurrencies: codes, defaultCurrency });
  }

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
        Allowed currencies (ISO codes, comma-separated)
        <input
          type="text"
          value={codesText}
          onChange={(e) => updateAllowed(e.target.value)}
        />
      </label>
      <label>
        Default currency
        <select
          value={config.defaultCurrency}
          onChange={(e) => onChange({ ...config, defaultCurrency: e.target.value })}
        >
          {config.allowedCurrencies.map((code) => (
            <option key={code} value={code}>
              {code}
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

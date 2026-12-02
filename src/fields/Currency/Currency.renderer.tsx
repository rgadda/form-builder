import type { FieldRendererProps } from '../types';
import type { CurrencyConfig, CurrencyValue } from './Currency.schema';

export function CurrencyRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<CurrencyConfig, CurrencyValue>) {
  const amount = value?.amount ?? '';
  const currency = value?.currency ?? config.defaultCurrency;

  return (
    <div className="currency-field">
      <select
        value={currency}
        onChange={(e) => onChange({ amount, currency: e.target.value })}
      >
        {config.allowedCurrencies.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
      <input
        type="number"
        value={amount}
        min={config.min}
        max={config.max}
        onChange={(e) =>
          onChange({
            amount: e.target.value === '' ? '' : Number(e.target.value),
            currency,
          })
        }
      />
    </div>
  );
}

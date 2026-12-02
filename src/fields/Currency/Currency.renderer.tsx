import type { FieldRendererProps } from '../types';
import {
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  type CurrencyValue,
} from './Currency.schema';

export function CurrencyRenderer({
  config,
  value,
  onChange,
}: FieldRendererProps<CurrencyConfig, CurrencyValue>) {
  const amount = value?.amount ?? '';
  const currency = value?.currency ?? config.defaultCurrency;

  function emit(next: Partial<CurrencyValue>) {
    onChange({ amount, currency, ...next });
  }

  return (
    <div className="currency-input">
      <input
        type="number"
        value={amount}
        min={config.min}
        max={config.max}
        onChange={(e) =>
          emit({ amount: e.target.value === '' ? '' : Number(e.target.value) })
        }
      />
      <select
        value={currency}
        onChange={(e) => emit({ currency: e.target.value as CurrencyCode })}
      >
        {SUPPORTED_CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );
}

import type { BaseFieldConfig } from '../types';

export interface CurrencyValue {
  amount: number | '';
  currency: string;
}

export interface CurrencyConfig extends BaseFieldConfig {
  kind: 'currency';
  allowedCurrencies: string[];
  defaultCurrency: string;
  min?: number;
  max?: number;
}

export const DEFAULT_ALLOWED_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR'];

export function createDefaultCurrencyConfig(id: string): CurrencyConfig {
  return {
    id,
    kind: 'currency',
    label: 'Amount',
    required: false,
    allowedCurrencies: [...DEFAULT_ALLOWED_CURRENCIES],
    defaultCurrency: 'USD',
  };
}

export function createEmptyCurrencyValue(config: CurrencyConfig): CurrencyValue {
  return { amount: '', currency: config.defaultCurrency };
}

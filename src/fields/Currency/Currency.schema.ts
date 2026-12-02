import type { BaseFieldConfig } from '../types';

export const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'INR',
  'JPY',
  'CAD',
  'AUD',
  'CHF',
  'CNY',
  'SGD',
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export interface CurrencyValue {
  amount: number | '';
  currency: CurrencyCode;
}

export interface CurrencyConfig extends BaseFieldConfig {
  kind: 'currency';
  min?: number;
  max?: number;
  defaultCurrency: CurrencyCode;
}

export function createDefaultCurrencyConfig(id: string): CurrencyConfig {
  return {
    id,
    kind: 'currency',
    label: 'Amount',
    required: false,
    defaultCurrency: 'USD',
  };
}

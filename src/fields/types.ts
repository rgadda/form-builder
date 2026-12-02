// Central field-kind union. When adding a new field type,
// this is place 1 of 6 (see README "6-place rule").

import type { FieldValidator } from '../validation/types';
import type { ComponentType } from 'react';

export const FIELD_KINDS = ['short-text', 'email', 'number', 'currency', 'phone'] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];

export interface BaseFieldConfig {
  id: string;
  kind: FieldKind;
  label: string;
  required: boolean;
}

export interface FieldRendererProps<TConfig extends BaseFieldConfig, TValue> {
  config: TConfig;
  value: TValue | undefined;
  onChange: (next: TValue) => void;
}

export interface FieldConfigPanelProps<TConfig extends BaseFieldConfig> {
  config: TConfig;
  onChange: (next: TConfig) => void;
}

export interface FieldDefinition<TConfig extends BaseFieldConfig, TValue> {
  kind: FieldKind;
  displayName: string;
  createDefault: () => TConfig;
  validator: FieldValidator<TConfig, TValue>;
  Renderer: ComponentType<FieldRendererProps<TConfig, TValue>>;
  ConfigPanel: ComponentType<FieldConfigPanelProps<TConfig>>;
  // How a submitted value should appear in the responses table and anywhere
  // else values are rendered outside their own input. Required for every
  // field, especially those with compound (non-string) value types.
  formatForDisplay: (value: TValue | undefined, config: TConfig) => string;
}

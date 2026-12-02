---
name: creating-a-new-field-type
description: How to correctly add a new field type to the form-builder. Covers the 6-place registration rule, the validation contract, and the error-UX convention.
triggers:
  - "add a field type"
  - "new field type"
  - "create a field"
---

# Skill: Creating a new field type

Use this skill whenever the user asks to add a new field type (e.g., `LongText`,
`Currency`, `Date`, `PhoneNumber`) to the form-builder.

## The 6-place rule

To add a field type `Foo` (replace with real name), you MUST touch six files.
Missing any one leaves the app in a half-working state.

### Place 1 — `src/fields/types.ts`

Add the string literal to `FIELD_KINDS`:

```ts
export const FIELD_KINDS = ['short-text', 'email', 'number', 'foo'] as const;
```

### Place 2 — `src/fields/Foo/Foo.schema.ts`

Export the config type (extending `BaseFieldConfig`) and a default factory.
The factory accepts an `id` and returns a fully-populated config with sensible
defaults. Example shape:

```ts
import type { BaseFieldConfig } from '../types';

export interface FooConfig extends BaseFieldConfig {
  kind: 'foo';
  // field-specific config here
}

export function createDefaultFooConfig(id: string): FooConfig {
  return {
    id,
    kind: 'foo',
    label: 'Foo',
    required: false,
    // field-specific defaults
  };
}
```

### Place 3 — `src/fields/Foo/Foo.validator.ts`

Write a pure-function validator. **Rules:**

- Signature: `FieldValidator<FooConfig, FooValue>` from `../../validation/types`.
- **Never throw.** Return `ok` or `fail(code, displayHint?)`.
- **Never use Zod / Yup / Joi.** The validation contract is intentionally
  schema-lib-free.
- **Never return a user-facing message string.** Return a `ValidationCode`.
  `FieldWrapper` maps codes → messages. `displayHint` is only for interpolated
  values the validator has (e.g., `` `Must be ≥ ${config.min}` ``).
- **Never read `localStorage`, `fetch`, or `window`.** Validators are pure.
  Cross-field state is passed via `ValidationContext.allValues`.

If you need a new error code (e.g., `INVALID_PHONE`), add it to the
`ValidationCode` union in `src/validation/types.ts` AND to the `MESSAGES` map
in `src/components/FieldWrapper.tsx`.

Reference: `src/fields/ShortText/ShortText.validator.ts` is the simplest
example; `src/fields/NumberField/NumberField.validator.ts` shows range checks
with `displayHint`.

### Place 4 — `src/fields/Foo/Foo.renderer.tsx`

The runtime input component. **Rules:**

- Signature: `FieldRendererProps<FooConfig, FooValue>` from `../types`.
- **No label.** `FieldWrapper` renders the label.
- **No error UI.** `FieldWrapper` renders errors.
- **No `onBlur` handling.** Blur-to-reveal-errors is `FieldWrapper`'s job.
  If you reach for `onBlur` here, stop — the pattern belongs upstream.
- The component is a pure controlled input: props in, `onChange` out.

Reference: `ShortText.renderer.tsx` for a text input, `NumberField.renderer.tsx`
for numeric handling (note the empty-string sentinel pattern).

### Place 5 — `src/fields/Foo/Foo.config.tsx`

The admin-side config panel that appears in the builder's right sidebar when
the field is selected. **Rules:**

- Signature: `FieldConfigPanelProps<FooConfig>` from `../types`.
- Render one `<label>` per configurable property.
- Always include label editing and a `required` checkbox.
- Config-only fields (min/max, placeholder, pattern, etc.) go here.

Reference: `ShortText.config.tsx` for standard properties,
`NumberField.config.tsx` for optional-number handling with the `''` sentinel.

### Place 6 — `src/fields/registry.ts`

Register the field so it appears in the palette and resolves at runtime:

1. Add imports for the schema, validator, renderer, and config panel.
2. Build a `FieldDefinition<FooConfig, FooValue>`.
3. Add it to the `REGISTRY` map under the `'foo'` key.

**If you skip this step, the field will not render in the builder palette
and `validateField` will throw at runtime.** It is the single most common
omission — double-check it.

## Tests

Create `src/fields/Foo/Foo.validator.test.ts` covering:

- Empty value + `required: true` → `fail('REQUIRED')`
- Empty value + `required: false` → `ok`
- Happy path → `ok`
- Each failure code the validator can produce

Validators are pure, so these are plain function tests — no React, no DOM.

## Before marking done — self-check

- [ ] Did I update `FIELD_KINDS` in `src/fields/types.ts`? (Place 1)
- [ ] Did I create all 4 field-colocated files in `src/fields/Foo/`? (Places 2–5)
- [ ] Did I import AND register the definition in `src/fields/registry.ts`? (Place 6)
- [ ] Did I avoid Zod, throws, and strings in the validator?
- [ ] Did I keep `onBlur` and error rendering out of the renderer?
- [ ] If I added a `ValidationCode`, is it in BOTH `validation/types.ts` AND
      `FieldWrapper.tsx` MESSAGES map?
- [ ] Did I write a validator test?
- [ ] Does `npm run typecheck` pass?
- [ ] Does the field appear in the builder palette at `/builder/:id`?

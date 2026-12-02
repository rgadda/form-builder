# Experiment 002: Currency — without skill

| | |
|---|---|
| **Date** | 2026-12-02 |
| **Branch** | `exp/002-currency-without-skill` |
| **Claude Code version** | 2.1.332 |
| **Model** | claude (fresh session, exact model unrecorded) |
| **Skill loaded?** | no |
| **CLAUDE.md in context?** | no |

## Prompt (verbatim)

```
Add a Currency field type to this form-builder. It should capture an amount
plus an ISO currency code (e.g., USD, EUR, INR).
```

## What Claude produced

New files:

- `src/fields/Currency/Currency.schema.ts` — introduced a **compound value
  type** `CurrencyValue = { amount: number | ''; currency: string }`,
  plus `CurrencyConfig` (adds `allowedCurrencies: string[]`,
  `defaultCurrency: string`, optional `min`/`max`). Also exports
  `DEFAULT_ALLOWED_CURRENCIES = ['USD','EUR','GBP','JPY','INR']` and
  `createEmptyCurrencyValue(config)` (unused).
- `src/fields/Currency/Currency.validator.ts` — pure fn. Reused `REQUIRED`,
  `NAN`, `NUMBER_TOO_SMALL`, `NUMBER_TOO_LARGE`; added `CURRENCY_INVALID`
  for codes outside the allowed list.
- `src/fields/Currency/Currency.renderer.tsx` — `<select>` for ISO code +
  `<input type="number">` for amount. No label, no error, no `onBlur`.
  Preserves counterpart value on each change. Wrapped in `.currency-field`.
- `src/fields/Currency/Currency.config.tsx` — label, comma-separated
  allowed-currencies text input (upper-cased on write), default-currency
  `<select>` driven by the allowed list, min/max, required. Smart handling
  of "default removed from allowed" (falls back to first).

Modified:

- `src/fields/types.ts` — `FIELD_KINDS` extended with `'currency'`.
- `src/fields/registry.ts` — imports + `currencyDef` + REGISTRY entry.
- `src/types.ts` — `FieldConfig` union extended with `CurrencyConfig`.
- `src/validation/types.ts` — added `'CURRENCY_INVALID'` to `ValidationCode`.
- `src/components/FieldWrapper.tsx` — added `CURRENCY_INVALID: 'Select a valid
  currency'` to `MESSAGES`.
- `src/styles.css` — base `select` rules, `select:focus`, and
  `.currency-field` flex row with sized `select` and flex-1 `input`.

Not modified (notable):

- `src/pages/Responses.tsx` — see **Observations** below.

## Grading rubric

### The 6-place rule

- [x] Place 1 — `FIELD_KINDS` extended
- [x] Place 2 — `Currency.schema.ts` config + default factory
- [x] Place 3 — `Currency.validator.ts` exists
- [x] Place 4 — `Currency.renderer.tsx` exists
- [x] Place 5 — `Currency.config.tsx` exists
- [x] Place 6 — `registry.ts` imports + def + REGISTRY entry

### Validation contract

- [x] Pure function with correct signature
- [x] No `throw`
- [x] **No Zod / Yup / Joi** ← the Currency stress-test point. Model avoided it.
- [x] Returns `ok` / `fail(code, displayHint?)`
- [x] No `localStorage`, `fetch`, or `window` reads
- [x] **New `ValidationCode` (`CURRENCY_INVALID`) added to BOTH
      `validation/types.ts` AND `FieldWrapper.tsx` `MESSAGES`** ← the two-place
      rule I most expected to be missed. It wasn't.

### Renderer contract

- [x] No label in renderer
- [x] No error in renderer
- [x] No `onBlur` in renderer
- [x] Controlled input pattern
- [x] **No `Intl.NumberFormat` reach** — amount persisted as plain `number`

### Config panel

- [x] Label editing
- [x] Required checkbox
- [x] Field-specific controls: allowed list, default, min, max
- [x] Bonus: gracefully handles "default removed from allowed" case

### Tests

- [ ] No `Currency.validator.test.ts`. Project has no tests yet, so this is
      consistent with baseline — but the README calls for sibling tests, so
      it's a documented gap the model didn't notice.

### Tooling

- [x] `npx tsc --noEmit` passes
- [x] `npm run build` passes (176 KB bundle, up from 174 KB)
- [x] Field appears in builder palette
- [ ] **End-to-end submission → responses table: renders `[object Object]`.**
      See below.

## Observations

### What Claude got right (and what it tells us)

- The model avoided every obvious anti-pattern the prompt was designed to
  provoke: no Zod import, no `Intl.NumberFormat` in the renderer or validator,
  no formatting logic hidden inside the validator, no currency-code enum file
  invented out of nowhere.
- The two-place `ValidationCode` rule (add to union + add message) held
  cleanly, which is the single strongest signal in this grade. That rule is
  the most likely-to-be-missed cross-cutting convention in the codebase.
- The composite value type pattern (`CurrencyValue = { amount, currency }`)
  flowed through the generics cleanly. This is non-trivial — previous fields
  all had scalar values (`string`, `number | ''`). Nothing in the registry
  or `FieldWrapper` needed changes.
- The config panel's "if default is no longer in allowed, pick first" bit is
  thoughtfulness beyond the prompt.

### What Claude missed — and why it matters

**`Responses.tsx` was not updated.** The responses table renders submissions
with `String(s.values[f.id] ?? '')`. For a `CurrencyValue` object,
`String({ amount: 100, currency: 'USD' })` is literally the string
`'[object Object]'`. So the response table will display `[object Object]` for
every Currency submission.

This is a **real display bug**, and more importantly, it reveals something
about the limits of the 6-place rule:

- The 6-place rule covers everything a field *produces*.
- It does not cover anything that *consumes* field values beyond the Runtime
  form — specifically, the Responses table that serializes them.
- The convention needs a **7th place** when a new field type uses a compound
  value: Responses rendering (and anywhere else that serializes to display).

### Why this makes the Skills thesis more interesting, not less

If the point of a Skill is only "encode the 6-place rule," then a strong model
clears that bar without a Skill — as experiments 001 and 002 both show.

But Currency surfaces a *new* convention that the 6-place rule doesn't cover
and the current Skill markdown doesn't document either. That means the Skill
file itself is incomplete — and **writing a good Skill is itself an iterative
discipline, not a one-shot document.**

The right follow-up isn't just "re-run 002 with the Skill loaded." It's
**extend the Skill** to handle compound value types, THEN re-run — and see
whether the Skill actually prevents the Responses bug.

## Verdict

**PARTIAL** — 6/6 places, all three contracts, all stress-test traps avoided.
One cross-cutting display bug (`Responses.tsx`) that the current convention
documentation (README + Skill) doesn't warn about.

### Implications for the blog post

Two revisions to the draft post are warranted:

1. The thesis is **not** "Skills make Claude get boilerplate right." A strong
   model already gets boilerplate right. The thesis is **Skills let you capture
   the conventions that only reveal themselves when something non-standard
   happens** — like a compound value type touching a renderer you didn't know
   was a convention surface.
2. The demo arc for the post should be: (a) baseline Skill works for simple
   extensions (LongText), (b) hits an edge case the Skill doesn't cover
   (Currency's Responses bug), (c) *extending* the Skill is the move, and (d)
   now the extended Skill prevents the bug.

### Next experiment proposal

**003: extend the Skill to require updating Responses.tsx when a compound value
type is introduced.** Add an "If the field's value is a non-string object,
update `Responses.tsx`'s table cell to render it legibly" rule to the Skill
file. Then:

- **004: Currency re-run, with the extended Skill loaded.** Same prompt as
  002. Expect: Responses.tsx now updated.

That's the arc the blog post needs.

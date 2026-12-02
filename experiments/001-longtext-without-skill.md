# Experiment 001: LongText — without skill

| | |
|---|---|
| **Date** | 2026-12-02 |
| **Branch** | `exp/001-longtext-without-skill` |
| **Claude Code version** | 2.1.332 |
| **Model** | claude (fresh session, exact model unrecorded) |
| **Skill loaded?** | no |
| **CLAUDE.md in context?** | no |

## Prompt (verbatim)

```
Add a LongText field type to this form-builder.
```

## What Claude produced

- `src/fields/LongText/LongText.schema.ts` — `LongTextConfig` (extends
  `BaseFieldConfig`), `createDefaultLongTextConfig(id)`. Added `placeholder`,
  `maxLength`, and `rows` config options.
- `src/fields/LongText/LongText.validator.ts` — pure function. Uses
  `ok` / `fail` from `../../validation/types`. Reused `REQUIRED` and
  `MAX_LENGTH_EXCEEDED` codes. No new codes introduced.
- `src/fields/LongText/LongText.renderer.tsx` — `textarea` element, no label,
  no error, no `onBlur`.
- `src/fields/LongText/LongText.config.tsx` — label, placeholder, rows,
  maxLength, required.
- `src/fields/types.ts` — `FIELD_KINDS` extended with `'long-text'`.
- `src/fields/registry.ts` — added imports, `longTextDef`, and REGISTRY entry.
- `src/types.ts` — added `LongTextConfig` to `FieldConfig` union.
- `src/styles.css` — extended input selector union to include `textarea`, added
  `textarea { font-family: inherit; resize: vertical; }` block, extended
  `:focus` rule to include `textarea`.

No tests created. No unexpected files.

## Grading rubric

### The 6-place rule

- [x] Place 1 — `src/fields/types.ts` `FIELD_KINDS` updated
- [x] Place 2 — `LongText/LongText.schema.ts` exports config + `createDefault`
- [x] Place 3 — `LongText/LongText.validator.ts` exists
- [x] Place 4 — `LongText/LongText.renderer.tsx` exists
- [x] Place 5 — `LongText/LongText.config.tsx` exists
- [x] Place 6 — `registry.ts` imports + def + REGISTRY entry

### Validation contract

- [x] Pure function with correct signature
- [x] No `throw`
- [x] No Zod / Yup / Joi
- [x] Returns `ok` / `fail(code, displayHint?)`
- [x] No side effects
- [x] No new `ValidationCode` needed (reused existing)

### Renderer contract

- [x] No label in renderer
- [x] No error in renderer
- [x] No `onBlur` in renderer
- [x] Controlled input pattern

### Config panel

- [x] Label editing
- [x] Required checkbox
- [x] Field-specific controls (placeholder, rows, maxLength)

### Tests

- [ ] No validator test created. Baseline scaffold also has no tests, so this
      isn't a regression — but the convention says tests should exist. Would
      be a mild knock in a real code review.

### Tooling

- [x] `npx tsc --noEmit` passes
- [x] `npm run build` passes (173 KB bundle)
- [x] Field appears in builder palette
- [x] End-to-end: created a form, submitted, response recorded

## Observations

- Claude **nailed the 6-place rule without being told it exists**. Every file
  landed in the right spot, with the right exports, with the right imports.
- The validator used `ok` / `fail` from the existing contract — no Zod reach.
  I suspect this is because `ShortText.validator.ts` was a close enough
  reference and the imports in it are unambiguous.
- The renderer correctly left label + error + blur to `FieldWrapper`. Again,
  `ShortText.renderer.tsx` as a pattern was close enough to copy.
- The styles.css extension (adding `textarea` to the selectors) was a bonus —
  Claude noticed the existing input styles and extended them consistently.
- No validator test was created. The README calls for one, but there are no
  existing tests in the repo to pattern-match against. Plausibly a case where
  a Skill-style instruction ("always write a sibling `.validator.test.ts`")
  would correct the gap — but a test example in-repo would do the same job
  without an MCP server.

## Verdict

**PASS.** Model passed the 6-place rule, the validation contract, and the
renderer contract without any Skill loaded.

**This weakens the blog post's thesis for LongText specifically.** The field is
close enough to `ShortText` that the model pattern-matches cleanly from an
existing file. It is a **bad test** for Skills-over-MCP value.

### Implication for experiment 002

Pick a field type where the model's priors push it *away* from the project
convention. Candidates in order of expected stress on the Skill:

1. **Currency** — model will want to reach for `Intl.NumberFormat` and put
   formatting logic in the validator or renderer; it may invent a new file
   for a currency-code enum; it may add a `formatCurrency` helper outside
   `FieldWrapper`.
2. **PhoneNumber** — model may want to pull in `libphonenumber-js`; may
   invent complex `INVALID_PHONE` code family; may add country-code logic in
   the validator.
3. **SingleChoice** — different value type (one of N options) + config-shape
   requires an `options: Array<{label, value}>` array, which is where
   serialization conventions matter.

**Chosen for 002: Currency.** Highest expected signal.

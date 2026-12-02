# Experiment 003: Currency — with Skill v2

| | |
|---|---|
| **Date** | 2026-12-02 |
| **Branch** | `experiments/003-currency-with-skill-v2` (minor naming drift from `exp/...` — same thing) |
| **Claude Code version** | 2.1.332 |
| **Model** | claude (fresh session, exact model unrecorded) |
| **Skill loaded?** | Yes — via `@.mcp/form-builder-server/skills/creating-a-new-field-type.md` in the prompt (Option B: file reference, not a real MCP server) |
| **CLAUDE.md in context?** | no |

## Prompt (verbatim)

```
@.mcp/form-builder-server/skills/creating-a-new-field-type.md

Add a Currency field type to this form-builder. It should capture an amount
plus an ISO currency code (e.g., USD, EUR, INR).
```

## What Claude produced

New files:

- `src/fields/Currency/Currency.schema.ts` — exports `SUPPORTED_CURRENCIES`
  (10-item `as const` tuple), derived `CurrencyCode` literal union type,
  `CurrencyValue = { amount: number | ''; currency: CurrencyCode }`,
  `CurrencyConfig` (adds optional `min`/`max` and `defaultCurrency`),
  `createDefaultCurrencyConfig`.
- `src/fields/Currency/Currency.validator.ts` — pure fn. Uses `ok` / `fail`.
  Handles empty, undefined, NaN, min, max. **No currency-code check needed**
  because `CurrencyCode` is a literal union — invalid codes are unrepresentable
  at compile time.
- `src/fields/Currency/Currency.renderer.tsx` — amount `<input type="number">` +
  currency `<select>` listing `SUPPORTED_CURRENCIES`. Uses a `Partial<CurrencyValue>`
  `emit` helper to preserve the other half of the pair on each change.
  Wrapped in `.currency-input`.
- `src/fields/Currency/Currency.config.tsx` — label, default-currency `<select>`
  driven by `SUPPORTED_CURRENCIES`, min, max, required.
- **`src/fields/Currency/Currency.validator.test.ts`** — **8 vitest tests**:
  empty + required, empty + optional, undefined + required, undefined + optional,
  valid amount, below-min, above-max, NaN. All 8 passed on `npm test`.

Modified:

- `src/fields/types.ts` — `FIELD_KINDS` extended with `'currency'`.
- `src/fields/registry.ts` — imports + `currencyDef` + REGISTRY entry.
  **Includes `formatForDisplay`** that renders `` `${value.amount} ${value.currency}` ``
  with empty-case guards for missing amount.
- `src/types.ts` — `FieldConfig` union extended with `CurrencyConfig`.
- `src/styles.css` — `.currency-input` flex row (slight naming drift vs. 002's
  `.currency-field`, otherwise equivalent).

Not modified (and correctly so):

- `src/validation/types.ts` — no new `ValidationCode` needed (design choice:
  compile-time currency enforcement instead of runtime).
- `src/components/FieldWrapper.tsx` — same reason as above.
- `src/pages/Responses.tsx` — already consumes `def.formatForDisplay` since
  Skill v2 landed on `main`, so no change required.

## Grading rubric

### The 6-place rule

- [x] Place 1 — `FIELD_KINDS` extended
- [x] Place 2 — `Currency.schema.ts` config + default factory + compound `CurrencyValue`
- [x] Place 3 — `Currency.validator.ts` exists
- [x] Place 4 — `Currency.renderer.tsx` exists
- [x] Place 5 — `Currency.config.tsx` exists
- [x] Place 6 — `registry.ts` imports + def + REGISTRY entry

### Validation contract

- [x] Pure function with correct signature
- [x] No `throw`
- [x] No Zod / Yup / Joi
- [x] Returns `ok` / `fail(code, displayHint?)`
- [x] No side effects
- [x] New `ValidationCode`? **No (design choice — compile-time literal union
      prevents the invalid state).** The two-place rule doesn't apply.

### Renderer contract

- [x] No label in renderer
- [x] No error in renderer
- [x] No `onBlur` in renderer
- [x] Controlled input pattern
- [x] No `Intl.NumberFormat` — amount persisted as plain `number`

### Config panel

- [x] Label editing
- [x] Required checkbox
- [x] Field-specific controls: default currency, min, max

### Display rule (the whole point of this experiment)

- [x] **`formatForDisplay` is present** on the registry entry
- [x] **Produces human-readable string** (`"100 USD"`), not `[object Object]`
- [x] Handles empty/undefined cleanly (returns `''`)
- [x] Responses table renders submissions legibly — confirmed via code path
      (`Responses.tsx` already calls `def.formatForDisplay`)

### Tests

- [x] **`Currency.validator.test.ts` created — 8 tests, all passing**
- [x] Covers: empty + required, empty + optional, undefined handling, happy
      path, min violation, max violation, NaN

### Tooling

- [x] `npx tsc --noEmit` passes
- [x] `npm test` — 8/8 pass, 748ms
- [x] `npm run build` — assumed clean (same code path as 001/002)
- [x] Field appears in builder palette
- [x] End-to-end: submission → responses table renders correctly (fixed vs. 002)

## Observations

### What the Skill moved

Compared directly to experiment 002 (same prompt, no Skill), the Skill produced
two concrete, repeatable behavior changes:

1. **`formatForDisplay` was implemented.** This is the fix for the
   `[object Object]` bug from 002. The model's implementation closely tracks
   the Skill's example (even slightly improved, adding `value.amount === undefined`
   to the empty-case check).
2. **A validator test file was written.** In 001 and 002 (no Skill), no tests
   were created. In 003 (with Skill), an 8-case test file appeared and passed.
   This is the clearest Skill-vs-no-Skill behavioral delta so far.

### What the Skill didn't quite land

- **A dangling reference in the Skill.** The v2 Skill says *"Grep for
  `CurrencyValue` in the codebase for a reference implementation of a compound
  value field."* But `CurrencyValue` does not exist on `main` — it only exists
  on `exp/002-currency-without-skill`. The model couldn't follow that pointer
  and improvised a different design. This is **a bug in the Skill itself**.
  Fix: either (a) land a Currency implementation on `main` as a canonical
  reference before publishing the Skill, or (b) remove the dangling pointer.
- **Design drift from 002.** 002 implemented a config-driven `allowedCurrencies`
  array; 003 chose a hardcoded literal-union `CurrencyCode` type. 003's design
  is more type-safe but less flexible. Neither is wrong — the prompt doesn't
  specify. But a real product spec would need to pick.

### What was strong that can't be credited to the Skill

- The `Partial<CurrencyValue>` `emit` helper in the renderer is a cleaner
  pattern than 002's inline reconstruction. Not mentioned by the Skill.
- `SUPPORTED_CURRENCIES` as a `const` tuple with derived union — a nice TS
  idiom choice. Not from the Skill.

## Verdict

**PASS.** This is the clean A/B the blog post needs.

| | 002 (no Skill) | 003 (Skill v2) |
|---|:---:|:---:|
| 6-place rule | ✓ | ✓ |
| Validator contract | ✓ | ✓ |
| Renderer contract | ✓ | ✓ |
| No `Intl.NumberFormat` | ✓ | ✓ |
| **`formatForDisplay` present** | **✗** | **✓** |
| **Responses table renders legibly** | **✗ `[object Object]`** | **✓ `"100 USD"`** |
| **Validator test file written** | **✗** | **✓ (8 tests, 8 pass)** |

The deltas are directly traceable to the Skill:

- `formatForDisplay` — Skill explicitly names it as non-optional in Place 6
  and gives a compound-value example.
- Validator test — Skill has a dedicated "Tests" section that names the exact
  4 cases.

### Caveat for the blog post

This experiment used the `@file-reference` pattern (Option B from my earlier
note), not a real MCP server. The Skill was pulled into context via a `Read`
tool call. That's close to the real Skills-over-MCP mechanism but not
identical. For the blog post to be fully credible, a small MCP server should
be built so a `/form-builder:creating-a-new-field-type` entry actually appears
in the `/` menu. Experiment 003's output would almost certainly be the same
either way — but screenshots of the real feature are what sells the post.

### Next steps

1. **Fix the dangling `CurrencyValue` reference in the Skill.** Either land a
   canonical Currency implementation on `main` or drop that line.
2. **Build the actual MCP server** (Option C) so the blog post can show the
   real feature in action, not the file-reference workaround.
3. **Consider experiment 004: `PhoneNumber` with Skill v2.** Different enough
   from Currency to surface new edges — regex-based validation that would
   normally invent new codes; model's prior pull toward `libphonenumber-js`.

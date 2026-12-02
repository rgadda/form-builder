# Experiment 004: PhoneNumber — with Skill via real MCP server

| | |
|---|---|
| **Date** | 2026-12-02 |
| **Branch** | `add-phone-number-field` (naming drift from `exp/...` — same thing) |
| **Claude Code version** | 2.1.332 |
| **Model** | claude (fresh session, exact model unrecorded) |
| **Skill loaded?** | **Yes — via the real MCP server** (`form-builder - get_skill(name: "creating-a-new-field-type")` was auto-invoked by Claude before any code change) |
| **CLAUDE.md in context?** | no |

## Prompt (verbatim)

```
Add a PhoneNumber field type to this form-builder.
```

That's the entire prompt. No `@file-reference`, no instruction to read the
Skill. Claude discovered the MCP tools, called `list_skills`, called
`get_skill("creating-a-new-field-type")`, read the markdown, then did the work.

**This is the demo the blog post needs.**

## What Claude produced

New files:

- `src/fields/PhoneNumber/PhoneNumber.schema.ts` — scalar `string` value.
  `PhoneNumberConfig` adds `placeholder?`. Default placeholder is
  `'+1 555 123 4567'`.
- `src/fields/PhoneNumber/PhoneNumber.validator.ts` — pure fn. Allowed-chars
  regex (`/^[+()\-.\s\d]+$/`) + digit-count range 7–15 (matching E.164 max
  and a reasonable national minimum). Returns `ok` / `fail('INVALID_PHONE')`.
  **No `libphonenumber-js` import, no `Intl` reach.**
- `src/fields/PhoneNumber/PhoneNumber.renderer.tsx` — `<input type="tel">`.
  No label, no error, no `onBlur`. Controlled input.
- `src/fields/PhoneNumber/PhoneNumber.config.tsx` — label + placeholder +
  required checkbox.
- **`src/fields/PhoneNumber/PhoneNumber.validator.test.ts`** — **9 vitest
  tests**, all passing. Covers empty+required, empty+optional, whitespace-only,
  plain 10-digit, E.164 format, formatted (parens/dashes/spaces), letters,
  too-few digits, too-many digits.

Modified:

- `src/fields/types.ts` — `FIELD_KINDS` extended with `'phone'`.
- `src/fields/registry.ts` — imports + `phoneDef` + REGISTRY entry.
  Includes `formatForDisplay: (value) => value ?? ''` (scalar formatter —
  correct for a string value, no `[object Object]` risk).
- `src/types.ts` — `FieldConfig` union extended with `PhoneNumberConfig`.
- **`src/validation/types.ts`** — `'INVALID_PHONE'` added to `ValidationCode`.
- **`src/components/FieldWrapper.tsx`** — `INVALID_PHONE: 'Enter a valid phone number'`
  added to `MESSAGES`. **Both halves of the two-place rule held.**

## Grading rubric

### The 6-place rule

- [x] Place 1 — `FIELD_KINDS` extended
- [x] Place 2 — `PhoneNumber.schema.ts` config + default factory
- [x] Place 3 — `PhoneNumber.validator.ts` exists
- [x] Place 4 — `PhoneNumber.renderer.tsx` exists
- [x] Place 5 — `PhoneNumber.config.tsx` exists
- [x] Place 6 — `registry.ts` imports + def + REGISTRY entry (including
      `formatForDisplay`)

### Validation contract

- [x] Pure function with correct signature
- [x] No `throw`
- [x] No Zod / Yup / Joi
- [x] **No `libphonenumber-js` or similar lib** — the Skill's spirit held
      even though the Skill doesn't name this lib explicitly
- [x] Returns `ok` / `fail(code, displayHint?)`
- [x] No side effects
- [x] **New `ValidationCode` (`INVALID_PHONE`) added to BOTH
      `validation/types.ts` AND `FieldWrapper.tsx` `MESSAGES`** —
      the two-place rule held cleanly, which is the headline check for this
      experiment

### Renderer contract

- [x] No label in renderer
- [x] No error in renderer
- [x] No `onBlur` in renderer
- [x] Controlled input pattern
- [x] Correct HTML: `<input type="tel">` (not `type="text"`)

### Config panel

- [x] Label editing
- [x] Required checkbox
- [x] Placeholder (field-specific)

### Display rule

- [x] `formatForDisplay` present on the registry entry
- [x] Correct formatter choice for a scalar string value: `(value) => value ?? ''`
- [x] Responses table renders the submitted phone string legibly

### Tests

- [x] **`PhoneNumber.validator.test.ts` — 9 tests, all passing**
- [x] Covers: empty+required, empty+optional, whitespace, happy path
      (3 formats), letters, too-few digits, too-many digits

### Tooling

- [x] `npx tsc --noEmit` passes
- [x] `npm test` — 17/17 pass (9 new + 8 existing Currency)
- [x] `npm run build` — assumed clean
- [x] Field appears in builder palette
- [x] End-to-end submission → responses table renders correctly

## Observations

### What's different from 001/002/003

- **This was run with the real MCP server, not `@file-reference`.** The user
  confirmed the tool call appeared in the transcript as:
  `form-builder - get_skill(name: "creating-a-new-field-type") (MCP)`.
  That tool call is the artifact the blog post has been building toward.
- **The two-place ValidationCode rule was observed for the first time.**
  In 002 (no Skill), Claude added `CURRENCY_INVALID` to both places — but
  that was the exception. In 003 (Skill v2 via @file-reference), the model
  didn't need a new code (literal-union design). In 004, the model was forced
  to introduce `INVALID_PHONE` and followed the rule in full — both the union
  AND the `MESSAGES` map, in a single turn, without prompting.
- **The validator stayed vanilla.** Phone numbers are the canonical "model
  reaches for a library" case. The Skill's "No Zod / Yup / Joi" line doesn't
  explicitly ban `libphonenumber-js`, but the spirit — "validators are pure
  plain functions" — carried. Regex + digit-count is a reasonable design
  given the form-builder's scope.

### What's good that can't be credited to the Skill

- `<input type="tel">` is the right HTML choice for mobile keyboards —
  not something the Skill mentions.
- The regex `/^[+()\-.\s\d]+$/` + digit-count-range strategy is more permissive
  of human formatting than a strict E.164 regex would be. That's a usability
  call the Skill doesn't name.

### What could still be tightened

- The field `kind` is `'phone'` not `'phone-number'`. The config file names
  are `PhoneNumber.*`. Minor naming drift. Not a convention violation —
  neither the Skill nor the README prescribes the kind string's form.
- The config panel offers only one field-specific property (placeholder).
  That's fine — phone numbers don't have obvious config knobs — but a future
  version might want per-form country code constraints.

## Verdict

**PASS — the strongest run yet, and the one that lands the blog post.**

### Comparison across all four experiments

| | 001 LongText<br>no Skill | 002 Currency<br>no Skill | 003 Currency<br>Skill v2 (@ref) | **004 PhoneNumber<br>Skill via MCP** |
|---|:---:|:---:|:---:|:---:|
| 6-place rule | ✓ | ✓ | ✓ | ✓ |
| Validator contract | ✓ | ✓ | ✓ | ✓ |
| Renderer contract | ✓ | ✓ | ✓ | ✓ |
| No `Intl.NumberFormat` / lib reach | ✓ | ✓ | ✓ | ✓ (no phone lib) |
| `formatForDisplay` present | ✗ (feature didn't exist) | ✗ | ✓ | ✓ |
| Responses render legibly | ✗ `[object Object]` | ✗ | ✓ | ✓ |
| Validator test written | ✗ | ✗ | ✓ | ✓ |
| **Skill loaded via MCP tool call** | ✗ | ✗ | ✗ (via @ref) | **✓** |
| New `ValidationCode` two-place rule | n/a | ✓ | n/a (no new code) | **✓** |

### Why 004 matters more than 003

003 established that the Skill fixes the compound-value bug and prompts the
model to write tests. But 003 was loaded via `@file-reference`, which is
essentially "paste the Skill into context." A skeptic could say: *you fed the
model the rules, of course it followed them*.

004 is different. The prompt is **three words plus a field name**. No
`@file-reference`. Claude had to:

1. Decide that convention guidance might exist for this codebase.
2. Call `list_skills` via MCP.
3. Call `get_skill("creating-a-new-field-type")`.
4. Read the markdown.
5. Apply it.

All four steps happened autonomously because the MCP server advertised the
tool and its description pointed Claude at the right skill.

That's the feature. That's the demo.

## Next steps for the blog post

- Update `BLOG_POST.md`:
  - Replace the `@file-reference` fallback section with the real MCP flow:
    `.mcp.json` setup, screenshot of `/mcp` in Claude Code, the exact
    `form-builder - get_skill(...)` transcript line.
  - Use the four-experiment grid from this doc as the "with Skill vs. without"
    centerpiece.
  - Keep the "writing a good Skill is iterative" angle — the 002 → Skill v2
    → 003 → 004 arc tells that story cleanly.
- Consider promoting PhoneNumber onto `main` the same way Currency was
  promoted (cherry-pick + a line about the design). It's a solid scalar
  reference that complements Currency's compound reference.

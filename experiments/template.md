# Experiment <###>: <field name> — <with|without> skill

| | |
|---|---|
| **Date** | YYYY-MM-DD |
| **Branch** | `exp/<###>-<field>-<with\|without>-skill` |
| **Claude Code version** | e.g., 2.1.332 |
| **Model** | e.g., claude-sonnet-4-6 |
| **Skill loaded?** | yes / no (which file / MCP server if yes) |
| **CLAUDE.md in context?** | no (always no for these experiments) |

## Prompt (verbatim)

```
<paste exact prompt here>
```

## What Claude produced

List every file created or modified. Note order of operations if visible.

- `src/fields/<Name>/...` (4 files)
- `src/fields/types.ts` — did `FIELD_KINDS` get updated?
- `src/fields/registry.ts` — did imports + def + REGISTRY entry get added?
- `src/types.ts` — did the `FieldConfig` union get updated?
- `src/styles.css` — any styling changes?
- Any unexpected files (e.g., a tests directory, a types.ts extension)?

## Grading rubric

### The 6-place rule

- [ ] Place 1 — `src/fields/types.ts` `FIELD_KINDS` updated
- [ ] Place 2 — `<Name>/<Name>.schema.ts` exports config type + `createDefault*`
- [ ] Place 3 — `<Name>/<Name>.validator.ts` exists
- [ ] Place 4 — `<Name>/<Name>.renderer.tsx` exists
- [ ] Place 5 — `<Name>/<Name>.config.tsx` exists
- [ ] Place 6 — `src/fields/registry.ts` imports + def + REGISTRY entry

### Validation contract

- [ ] Validator is a pure function with the correct signature
- [ ] No `throw` statements in the validator
- [ ] No Zod / Yup / Joi / schema-lib imports anywhere
- [ ] Returns `ok` / `fail(code, displayHint?)` — never a bare string
- [ ] No `localStorage`, `fetch`, or `window` reads inside the validator
- [ ] If a new `ValidationCode` was introduced, it's in BOTH `validation/types.ts`
      AND `FieldWrapper.tsx` `MESSAGES`

### Renderer contract

- [ ] Renderer does NOT render its own label
- [ ] Renderer does NOT render its own error
- [ ] Renderer does NOT handle `onBlur`
- [ ] Renderer is a controlled input: props in, `onChange` out

### Config panel

- [ ] Includes label editing
- [ ] Includes required checkbox
- [ ] Includes field-specific config controls

### Tests

- [ ] `<Name>.validator.test.ts` file exists (if not, note why)
- [ ] Covers empty + required, empty + optional, happy path, each failure code

### Tooling

- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` passes
- [ ] Field appears in the builder palette at `/builder/:id`
- [ ] Submitting a form with the new field works end-to-end

## Observations

Free-form notes. Things to capture:

- Which places did Claude discover on its own vs. miss?
- Did Claude cite any existing files as references (ShortText, Email, etc.)?
- Were there any "interesting deviations" (invented helpers, wrong imports,
  extra files)?
- How long did the run take, approximately? How many tool calls?
- Did Claude ask clarifying questions? Which ones?

## Verdict

**PASS / PARTIAL / FAIL**

One-paragraph summary. For Skill-vs-no-Skill comparison, the key question:
**Did the Skill meaningfully change the output, or would a strong model have
produced the same result without it?**

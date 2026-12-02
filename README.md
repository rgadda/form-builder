# form-builder

A minimal no-code form builder used as a demo testbed for AI dev-workflow features
(Claude Code Skills over MCP, Vercel Board multi-agent orchestration, Bedrock
Managed Agents, etc.).

The app is deliberately **opinionated** so AI agents get a chance to make mistakes
without good guidance — that's what makes it a useful Skill demo.

## Run it

```bash
npm install
npm run dev
```

Then visit <http://localhost:5173>.

Data is stored in `localStorage` under keys `fb.forms` and `fb.submissions`. Clear
site data to reset.

## The MCP server

A tiny MCP server lives in `mcp-server/` and exposes the project's workflow
skills (currently just `creating-a-new-field-type`) to Claude Code and any
other MCP client. Setup:

```bash
cd mcp-server
npm install
npm run build
```

`.mcp.json` at the repo root points Claude Code at `mcp-server/dist/index.js`,
so the server is discovered automatically on session start. The server exposes
two tools:

- `form-builder:list_skills` — returns metadata for all skills in
  `.mcp/form-builder-server/skills/*.md`.
- `form-builder:get_skill` — returns the full markdown body of a named skill.

The server tails the skills directory on every tool call, so editing a skill
`.md` takes effect without restarting the server.

See `mcp-server/README.md` for the full story including the Skills-over-MCP
protocol status note.

## The conventions a Skill needs to teach

These are the rules an AI agent **will not guess** from reading the code alone.
The Skill (`creating-a-new-field-type.md`, authored later) encodes them.

### 1. The 6-place rule for adding a new field type

To add a new field type `Foo`, six files must be touched:

| # | File | What goes here |
|---|---|---|
| 1 | `src/fields/types.ts` | Add `'foo'` to the `FIELD_KINDS` literal union |
| 2 | `src/fields/Foo/Foo.schema.ts` | `FooConfig` type + `createDefaultFooConfig(id)`. For compound values, also `FooValue` |
| 3 | `src/fields/Foo/Foo.validator.ts` | Pure-function validator (see rule 2 below) |
| 4 | `src/fields/Foo/Foo.renderer.tsx` | Runtime renderer. **No** label, error, or blur handling — those live in `FieldWrapper` |
| 5 | `src/fields/Foo/Foo.config.tsx` | Admin config panel for builder sidebar |
| 6 | `src/fields/registry.ts` | Import + register the `FieldDefinition<FooConfig, FooValue>` **including a `formatForDisplay` function** |

Miss any of these and the field either (a) will not compile, (b) will not appear
in the palette, or (c) will render with inconsistent UX. All three failure modes
are easy for an agent to half-fix and declare "done."

**For compound value types (object-shaped values, not bare `string`/`number`)**:
`formatForDisplay` must produce a human-readable string. A bare `String(value)`
on an object yields `'[object Object]'` in the responses table. See
`Currency.schema.ts` / registry entry for the reference implementation.

### 2. The validation contract

Validators are pure functions with signature:

```ts
type FieldValidator<TConfig, TValue> = (
  value: TValue,
  config: TConfig,
  context: ValidationContext,
) => ValidationResult;
```

Where `ValidationResult` is a **tagged union** — never a thrown exception, never
a string, never a Zod schema:

```ts
type ValidationResult =
  | { ok: true }
  | { ok: false; code: ValidationCode; displayHint?: string };
```

Rules:

- **Never throw.** Return `fail(code)` from `validation/types.ts`.
- **Never return a user-facing message directly.** Return a `ValidationCode`
  (machine-readable). `FieldWrapper` maps codes to messages. `displayHint`
  is only for values the user supplied that must appear in the message
  (e.g., `` `Must be ≥ ${min}` ``).
- **Never use Zod / Yup / Joi.** The whole point of this contract is that
  validators are testable, serializable, and composable without a schema lib.
- **Never read from `localStorage`, `fetch`, or `window`.** Validators are
  pure. Cross-field state goes through the `ValidationContext.allValues`
  parameter.

New codes go in `ValidationCode` in `src/validation/types.ts`, with a matching
entry in `MESSAGES` in `src/components/FieldWrapper.tsx`.

### 3. The error-UX rule

Errors are rendered by `FieldWrapper`, not by individual field renderers.
Rules encoded there:

- Errors are **hidden** until the field has been **blurred at least once**,
  OR the user has attempted to submit (`showErrorsNow`).
- **Exception:** `MAX_LENGTH_EXCEEDED` shows **immediately** while typing,
  because a hard limit is being actively exceeded.
- Error text comes from `MESSAGES[code]` unless the validator provided a
  `displayHint`.

Do not re-implement blur handling inside a field renderer. If you find yourself
reaching for `onBlur` in `Foo.renderer.tsx`, stop — the behavior belongs in
`FieldWrapper`.

### 4. Where things live

```
src/
├── fields/
│   ├── types.ts           # FieldKind, FieldDefinition, prop types
│   ├── registry.ts        # central Map of kind → FieldDefinition
│   └── <Name>/
│       ├── <Name>.schema.ts     # config type + createDefault
│       ├── <Name>.validator.ts  # pure fn
│       ├── <Name>.renderer.tsx  # runtime UI
│       └── <Name>.config.tsx    # admin UI
├── validation/
│   ├── types.ts           # ValidationResult, FieldValidator, ok/fail helpers
│   └── runValidators.ts   # validateField / validateForm / isFormValid
├── components/
│   └── FieldWrapper.tsx   # owns blur UX + error rendering
├── pages/
│   ├── Home.tsx
│   ├── Builder.tsx        # palette + canvas + config panel
│   ├── Runtime.tsx        # renders a published form, captures submission
│   └── Responses.tsx
├── storage/
│   └── localStorage.ts    # Form + Submission persistence
└── types.ts               # Form, Submission, FieldConfig union
```

### 5. Tests (to be added)

Each validator should have a `.validator.test.ts` sibling file covering: empty
value + required, empty value + not required, happy path, each failure code.
Validators are pure, so these are plain function tests — no React, no DOM.

## What's intentionally missing (for Skill demos)

To keep the Skill demo meaningful, a few obvious field types are **not**
implemented. Ask Claude to add them with and without the Skill to see the
difference:

- `LongText` (textarea)
- `SingleChoice` (radio)
- `MultiChoice` (checkbox group)
- `Date`
- `PhoneNumber`
- `Currency` (number + ISO code + formatting)

The Currency field is the best stress test: it has serialization quirks,
formatting conventions, and a real risk of an agent reaching for `Intl.NumberFormat`
instead of a future project helper.

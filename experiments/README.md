# Experiments

This folder tracks Skills-over-MCP evaluation runs. Each experiment lives on its
own branch (`exp/<###>-<field>-<with|without>-skill`) and has a matching
Markdown doc here on `main` that records the prompt, the model version, the
observed output, and a per-criterion grade.

## Workflow

For each run:

1. Start from a clean `main`. Confirm `npx tsc --noEmit` passes and the field
   you plan to ask for is **not** already implemented.
2. `git checkout -b exp/<###>-<field>-<with|without>-skill`.
3. Open Claude Code **in a fresh session** with no CLAUDE.md context carried
   over. If running the "with skill" variant, point Claude at the Skill file
   first (or load it via MCP).
4. Paste the prompt from the experiment doc **verbatim**. Do not nudge, do not
   answer clarifying questions beyond what the doc permits.
5. When Claude declares done, run `npx tsc --noEmit` and `npm run build`.
   Record both outcomes.
6. Fill in the grading rubric in the experiment doc. Be honest — "model got it
   right without the skill" is a valid and important finding.
7. Commit on the branch (code) and on `main` (updated experiment doc).
8. Return to `main`. Never merge experiment branches.

## Index

| # | Field | Skill | Branch | Verdict |
|---|-------|-------|--------|---------|
| 001 | LongText | without | `exp/001-longtext-without-skill` | PASS (6/6, demo too easy) |
| 002 | Currency | without | `exp/002-currency-without-skill` | PARTIAL (6/6 + all contracts; missed Responses.tsx — compound value → `[object Object]`) |
| — | *(Skill v2 landed on main — `formatForDisplay` added to `FieldDefinition`; Skill rewritten)* | — | — | — |
| 003 | Currency | with (v2, via `@file-reference`) | `experiments/003-currency-with-skill-v2` | PASS — `formatForDisplay` + 8-case test written. Clean A/B vs. 002. |
| — | *(Currency promoted to main as canonical compound reference; dangling pointer resolved)* | — | — | — |
| — | *(`mcp-server/` landed on main — real stdio MCP server exposes `list_skills` + `get_skill`)* | — | — | — |
| 004 | PhoneNumber | with (v2, via **real MCP server**) | `add-phone-number-field` | **PASS — strongest run; two-place ValidationCode rule held, no phone-lib reach, 9-case test, tool call `form-builder - get_skill(...)` observed in transcript** |

## Running theme — now with the A/B

A strong model (Claude Code 2.1.332) clears the 6-place rule and the
validator/renderer contracts without a Skill loaded. The Skill's measurable
contribution is in the places that the 6-place rule doesn't name — specifically:

- **Compound-value display formatting**. Without Skill (002): `[object Object]`.
  With Skill v2 (003): `"100 USD"`.
- **Validator tests**. Without Skill (001, 002): no tests written. With
  Skill v2 (003): 8-case `vitest` file, all passing.

Both deltas are directly traceable to specific lines in the Skill markdown.
That is the clean A/B this experiment track was set up to find.

**003's open items are now closed:**

- Caveat on `@file-reference` → closed. `mcp-server/` is live on main; 004 was
  run with the real MCP server loading the Skill autonomously via tool call.
- Dangling `CurrencyValue` pointer in the Skill → closed. Currency was
  cherry-picked from 003's branch onto main with the missing CSS added.

**Experiment 004 is the demo.** Three-word prompt, no `@file-reference`.
Claude discovered the Skill on its own via the MCP server, read it, followed
it in full including the two-place `ValidationCode` rule — which is the single
convention most likely to be missed and which the Skill names explicitly.
See `004-phone-with-mcp-skill.md` for the full grading and the four-experiment
comparison grid.

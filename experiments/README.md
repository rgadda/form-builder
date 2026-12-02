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
| 003 | — | — | *(planned: extend Skill to cover compound value types → Responses.tsx)* | pending |
| 004 | Currency | with (extended) | *(planned)* | pending |

## Running theme so far

A strong model (Claude Code 2.1.332) clears the 6-place rule and the
validator/renderer contracts without a Skill loaded. The value of a Skill
appears to be in capturing **cross-cutting conventions that the 6-place rule
doesn't name** — e.g., compound value types need a Responses.tsx update, which
is not in the current Skill. The right next move is to extend the Skill before
re-running Currency.

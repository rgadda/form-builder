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
| 001 | LongText | without | `exp/001-longtext-without-skill` | PASS (demo too easy) |
| 002 | Currency | without | `exp/002-currency-without-skill` | pending |
| 003 | Currency | with | `exp/003-currency-with-skill` | pending |

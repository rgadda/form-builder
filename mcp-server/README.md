# form-builder MCP server

A minimal MCP server that exposes the form-builder's workflow skills to Claude
Code (and any other MCP client that supports stdio tools).

## What it exposes

Two tools:

- **`list_skills`** — returns JSON metadata for every skill in
  `.mcp/form-builder-server/skills/*.md`. Use this when you (the agent) don't
  know which conventions apply to the task at hand.
- **`get_skill`** — takes `{ name }`, returns the full markdown body of the
  named skill (front matter stripped).

Skills are currently surfaced as plain tools rather than as the
`skills/list`-style capability from the Nov 2026 Skills-over-MCP beta,
because the protocol is still settling and tools are supported by every
MCP client today. When the protocol stabilizes, advertise the `skills`
capability in the `Server` handshake in `src/index.ts` and keep these
tools as a compatibility shim.

## Setup

From the `form-builder/mcp-server/` directory:

```bash
npm install
npm run build
```

Then, from the repo root (`form-builder/`), make sure `.mcp.json` exists and
points at this server — it's committed alongside this README.

## Try it manually

Stdio MCP servers communicate over JSON-RPC on stdin/stdout. The quickest
sanity check:

```bash
node dist/index.js <<< '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

You should see a JSON response listing `list_skills` and `get_skill`.

## Using with Claude Code

Claude Code reads `.mcp.json` at the project root on startup. If this server
is listed there, you should see tools prefixed with `form-builder:` appear in
`/mcp` once the session starts — e.g., `form-builder:list_skills` and
`form-builder:get_skill`.

Typical invocation during an experiment: ask Claude a convention-sensitive
question like "add a new field type" and watch it call `list_skills` →
`get_skill("creating-a-new-field-type")` before writing any code.

## Adding new skills

Drop a new Markdown file into `.mcp/form-builder-server/skills/` with the
front matter shape documented in `creating-a-new-field-type.md`. No code
change here — the server scans the directory on every tool call, so edits
are picked up without a restart.

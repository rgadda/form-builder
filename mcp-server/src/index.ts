#!/usr/bin/env node
//
// form-builder MCP server
//
// Exposes workflow skills (currently just `creating-a-new-field-type`) to
// Claude Code and any other MCP client. Skills are plain Markdown with YAML
// front matter and live in .mcp/form-builder-server/skills/ relative to the
// repo root.
//
// Transport: stdio. Claude Code launches this process via .mcp.json and
// communicates over stdin/stdout.
//
// Skills-over-MCP status (Nov 2026 beta): the spec is still settling, so this
// server surfaces skills as plain MCP *tools* (`list_skills`, `get_skill`).
// Every MCP client supports tools today. When the Skills protocol stabilizes,
// advertise the `skills` capability in the Server handshake and keep the
// tools as a compatibility shim.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Skills live outside the server dir, co-located with the convention they
// describe: form-builder/.mcp/form-builder-server/skills/*.md
const SKILLS_DIR = join(__dirname, '..', '..', '.mcp', 'form-builder-server', 'skills');

interface Skill {
  name: string;
  description: string;
  triggers: string[];
  version?: number | string;
  body: string;
  file: string;
}

async function loadSkills(): Promise<Skill[]> {
  const entries = await readdir(SKILLS_DIR).catch(() => [] as string[]);
  const skills: Skill[] = [];
  for (const entry of entries) {
    if (!entry.endsWith('.md')) continue;
    const file = join(SKILLS_DIR, entry);
    const content = await readFile(file, 'utf8');
    const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) continue;
    const meta = (YAML.parse(match[1]) ?? {}) as {
      name?: string;
      description?: string;
      triggers?: string[];
      version?: number | string;
    };
    skills.push({
      name: meta.name ?? entry.replace(/\.md$/, ''),
      description: meta.description ?? '',
      triggers: meta.triggers ?? [],
      version: meta.version,
      body: match[2],
      file,
    });
  }
  return skills;
}

const server = new Server(
  { name: 'form-builder', version: '0.1.0' },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  const skills = await loadSkills();
  const skillNames = skills.map((s) => s.name).join(', ') || '(none loaded)';
  return {
    tools: [
      {
        name: 'list_skills',
        description:
          'List all form-builder workflow skills. Call this BEFORE modifying ' +
          'the form-builder codebase so you know which conventions apply. ' +
          `Available: ${skillNames}.`,
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
      },
      {
        name: 'get_skill',
        description:
          'Get the full text of a form-builder skill by name. Read the ' +
          'returned markdown in full and follow its instructions before ' +
          `making code changes. Available skill names: ${skillNames}.`,
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description:
                'The skill name as returned by list_skills (e.g., "creating-a-new-field-type")',
            },
          },
          required: ['name'],
          additionalProperties: false,
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  const skills = await loadSkills();

  if (name === 'list_skills') {
    const summary = skills.map((s) => ({
      name: s.name,
      description: s.description,
      triggers: s.triggers,
      version: s.version,
    }));
    return {
      content: [
        {
          type: 'text',
          text:
            summary.length === 0
              ? 'No skills loaded. Check that .mcp/form-builder-server/skills/*.md files exist.'
              : JSON.stringify(summary, null, 2),
        },
      ],
    };
  }

  if (name === 'get_skill') {
    const skillName = (args as { name?: string } | undefined)?.name;
    if (!skillName) {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Missing required argument: name' }],
      };
    }
    const skill = skills.find((s) => s.name === skillName);
    if (!skill) {
      const available = skills.map((s) => s.name).join(', ') || '(none)';
      return {
        isError: true,
        content: [
          { type: 'text', text: `Skill '${skillName}' not found. Available: ${available}` },
        ],
      };
    }
    return {
      content: [{ type: 'text', text: skill.body }],
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);

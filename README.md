# Tenured Plugin (MCP + Agent Skill)

Bundles the [Tenured](https://asktenured.com) remote MCP server and the auto-trigger Agent Skill (`SKILL.md`) for Claude Code, Cursor, Codex, VS Code, Gemini CLI / Antigravity, and any `agentskills.io`-compatible agent.

## Install

### Claude Code (Plugin Marketplace)

```bash
/plugin marketplace add adamsebti/tenured-plugin
/plugin install tenured@tenured
```

### Universal Agent Skill (`npx skills`)

```bash
npx skills add adamsebti/tenured-plugin
```

### All Agents at Once (`npx tenured`)

```bash
npx tenured
```

### Cursor / VS Code / Claude / ChatGPT (OAuth — no API key to copy)

Add the remote Streamable HTTP endpoint `https://asktenured.com/mcp` and sign in with your email when prompted.

## What's included

- **`.mcp.json`**: Remote Streamable HTTP MCP server (`find_lessons`, `get_lessons`, `request_subject`, plus `/consult`, `/audit`, `/lesson` prompts, `tenured://` resources, and Skills-over-MCP).
- **`skills/tenured/SKILL.md`**: Teaches your agent when to call Tenured automatically before starting work.
- **`.cursor/rules/tenured.mdc`**: Always-on Cursor rule paired with the MCP server.
- **`gemini-extension.json` + `GEMINI.md`**: Gemini CLI / Antigravity extension manifest.

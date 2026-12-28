# Connect Tenured to your agent

Choose **one** setup method per client. The MCP server delivers lessons, while the optional skill tells your agent what the catalog covers and when to call it. Installing the skill file alone leaves the server disconnected.

## Terminal setup

With Node.js 20 or newer, run `npx tenured` to auto-detect supported agents, or target a single client directly:

| Client | Command |
| --- | --- |
| Claude Code | `npx tenured setup --agent claude-code` |
| Codex | `npx tenured setup --agent codex` |
| Cursor | `npx tenured setup --agent cursor` |
| VS Code | `npx tenured setup --agent vscode` |

Follow the OAuth sign-in prompts. The installer also supports Windsurf, OpenCode, Antigravity, and Zed; run `npx tenured --help` for all flags.

By default, the installer leaves your project instruction files untouched. To add a Tenured block to the current repo, run `npx tenured setup --agents-md` or `npx tenured setup --claude-md` and review the diff before committing.

## Claude Code plugin

If you prefer the two-step marketplace setup (or use an earlier Claude Code version), run these commands inside Claude Code:

```text
/plugin marketplace add adamsebti/tenured-plugin
/plugin install tenured@tenured
```

Start a new session and open `/mcp` to confirm the connection and sign in if prompted. For Claude on the web or desktop, choose **Claude** in the [connection guide](https://asktenured.com/docs#mcp).

## Manual MCP connection

Point your client at `https://asktenured.com/mcp` using Streamable HTTP and OAuth. Keep credentials out of version-controlled files, and merge only the `tenured` entry into existing config objects.

### Cursor · `~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "tenured": {
      "url": "https://asktenured.com/mcp"
    }
  }
}
```

### VS Code · `.vscode/mcp.json`

```json
{
  "servers": {
    "tenured": {
      "type": "http",
      "url": "https://asktenured.com/mcp"
    }
  }
}
```

### Optional standalone skill

If your client already has the Tenured MCP server connected and supports Agent Skills, you can install the [catalog skill](skills/tenured/SKILL.md) on its own:

```sh
npx skills add adamsebti/tenured-plugin --skill tenured
```

## Verify the connection

In a fresh chat, ask your agent to list Tenured's SEO lessons and check that it calls `find_lessons` and returns subject IDs with revision dates. For a full end-to-end test, try the [comparison page review](workflows/comparison-page.md).

If your client exposes a tool inspector, run `find_lessons` first to confirm the subject ID is live, then fetch the lesson:

**`find_lessons`**

```json
{ "courses": ["seo"] }
```

**`get_lessons`**

```json
{ "subjects": ["seo/get-brand-recommended"], "detail": "full" }
```

If no tools show up, verify the server is enabled and signed in. After a CLI install, run `npx tenured doctor`. If a subject ID isn't found, search the current catalog with `find_lessons` instead of relying on an older slug.

Clients that support MCP prompts can also invoke `consult`, `audit`, and `lesson`. Exposed resources include `tenured://catalog`, `tenured://lessons/{course}/{lesson}` (plus `/full`), and `skill://tenured/SKILL.md`. See the [server card](https://asktenured.com/.well-known/mcp/server-card.json) and [full docs](https://asktenured.com/docs).

## What this repository installs

- [MCP server config](.mcp.json) and [Agent Skill](skills/tenured/SKILL.md)
- Three free skills that work without the connection: [design](skills/tenured-design/SKILL.md), [SEO and AI search](skills/tenured-seo-aeo/SKILL.md) and [a check for outdated advice](skills/outdated-advice-check/SKILL.md)
- [Claude Code marketplace](.claude-plugin/marketplace.json) and [plugin manifest](.claude-plugin/plugin.json)
- [Cursor plugin manifest](.cursor-plugin/plugin.json) and [optional Cursor rule](.cursor/rules/tenured.mdc)
- [Gemini CLI extension](gemini-extension.json) and [context file](GEMINI.md)

The [MCP Registry manifest](server.json) registers `com.asktenured/mcp`. [Glama verification](glama.json) is separate from client configuration.

[Back to Tenured](README.md)

# Connect Tenured to your agent

Choose **one** setup method per client. The MCP server delivers lessons. The optional skill describes the catalog and the tools. Installing a skill file alone leaves the server disconnected.

## Terminal setup

With Node.js 20 or newer, run `npx tenured` to detect supported agents. To limit configuration to a specific client, choose the matching command instead.

| Client | Command |
| --- | --- |
| Claude Code | `npx tenured setup --agent claude-code` |
| Codex | `npx tenured setup --agent codex` |
| Cursor | `npx tenured setup --agent cursor` |
| VS Code | `npx tenured setup --agent vscode` |

Follow the sign-in prompts. The installer also supports Windsurf, OpenCode, Antigravity and Zed. Run `npx tenured --help` for all options.

By default the installer leaves project instructions alone. To add a Tenured instruction block in the current project, use `npx tenured setup --agents-md` or `npx tenured setup --claude-md`. Review the diff before sharing it.

## Claude Code plugin

As an alternative to the one-step install, run these commands inside Claude Code. The first registers this repository as a marketplace. The second installs the plugin.

```text
/plugin marketplace add adamsebti/tenured-plugin
/plugin install tenured@tenured
```

Start a new session. Open `/mcp` to check the connection and authenticate if prompted. For Claude on the web or desktop, select **Claude** in the [connection guide](https://asktenured.com/docs#mcp) and follow the sign-in steps.

## Manual MCP connection

Use `https://asktenured.com/mcp` with Streamable HTTP and OAuth. Keep credentials out of project files. For existing configs, merge only the Tenured entry into the appropriate object.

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

For a client that already has the MCP connection and supports Agent Skills, install the [catalog skill](skills/tenured/SKILL.md) separately.

```sh
npx skills add adamsebti/tenured-plugin
```

## Verify the connection

In a fresh chat, ask your agent to list the SEO lessons using Tenured. Check that it calls `find_lessons` and returns subject IDs and dates. For a first read, try the [comparison page review](workflows/comparison-page.md).

For clients with a tool inspector, these are tool arguments. Run the search first and confirm that the subject is available.

**`find_lessons`**

```json
{ "courses": ["seo"] }
```

**`get_lessons`**

```json
{ "subjects": ["seo/get-brand-recommended"], "detail": "full" }
```

If no tools appear, check that the server is enabled and signed in. After a CLI install, run `npx tenured doctor`. If the subject is missing, search the current catalog before relying on an old ID.

Clients that expose MCP prompts can also use `consult`, `audit` and `lesson`. Resources include `tenured://catalog`, `tenured://lessons/{course}/{lesson}`, its `/full` variant and `skill://tenured/SKILL.md`. See the [server card](https://asktenured.com/.well-known/mcp/server-card.json) and [connection docs](https://asktenured.com/docs).

## What this repository installs

- [MCP connection](.mcp.json) and [Agent Skill](skills/tenured/SKILL.md)
- [Claude Code marketplace](.claude-plugin/marketplace.json) and [plugin](.claude-plugin/plugin.json)
- [Cursor plugin](.cursor-plugin/plugin.json) and [optional rule](.cursor/rules/tenured.mdc)
- [Gemini CLI extension](gemini-extension.json) and [context](GEMINI.md)

The [MCP Registry manifest](server.json) identifies `com.asktenured/mcp`. [Glama verification](glama.json) is separate from client configuration.

[Back to Tenured](README.md)

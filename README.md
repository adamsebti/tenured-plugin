# Tenured MCP Server & Agent Skill

[![Tenured MCP connector](https://glama.ai/mcp/connectors/com.asktenured/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/com.asktenured/mcp)

**Dated, quote-verified playbooks from working specialists for AI agents** — across marketing, SEO/AEO, copywriting, paid ads, sales, product, UI design, video, and engineering.

Before starting a task or auditing work, your agent makes one remote MCP call (`https://asktenured.com/mcp`) and receives ~900 tokens of current steps, reasoning, cited practitioner quotes, and explicitly marked **"No longer true"** rules — revised as tracked experts publish.

- **Website & open catalog:** https://asktenured.com/catalog
- **6 worked Claude Code cases:** https://asktenured.com/cases
- **Tenured vs. static skill packs:** https://asktenured.com/vs/static-skills
- **Live before/after agent runs:** https://asktenured.com/examples
- **Glama connector:** https://glama.ai/mcp/connectors/com.asktenured/mcp
- **Official MCP Registry:** `com.asktenured/mcp`
- **Agent Skill (`skills.sh`):** https://skills.sh/adamsebti/tenured-plugin/tenured
- **Docs & REST API:** https://asktenured.com/docs

---

## Quick Install

### All Local Coding Agents in One Step (Recommended)

Detects Claude Code, Codex, Cursor, VS Code, Windsurf, OpenCode, Antigravity, and Zed; signs in via OAuth 2.1 (Google or email); and installs both the MCP server and `SKILL.md`:

```bash
npx tenured
```

Optional repo-level instruction block (`AGENTS.md` / `CLAUDE.md`):

```bash
npx tenured setup --agents-md
npx tenured setup --claude-md
```

### Claude.ai / Claude Desktop / Claude Code (1-Click Remote OAuth)

Connect directly at:
https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Tenured&connectorUrl=https%3A%2F%2Fasktenured.com%2Fmcp

Or install via the Claude Code plugin marketplace:

```bash
/plugin marketplace add adamsebti/tenured-plugin
/plugin install tenured@tenured
```

### Cursor (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "tenured": {
      "url": "https://asktenured.com/mcp"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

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

### Universal Agent Skill (`npx skills`)

```bash
npx skills add adamsebti/tenured-plugin
```

---

## MCP Tools, Prompts & Resources

Remote endpoint: **`https://asktenured.com/mcp`** (Streamable HTTP, OAuth 2.1 PKCE + optional Bearer API key).

| Tool | Purpose | Annotations |
| --- | --- | --- |
| `find_lessons` | Search or browse all 44 courses and 300+ dated lessons by `courses`, `query`, or `department` (lightweight, uncounted) | `readOnlyHint: true`, `idempotentHint: true` |
| `get_lessons` | Fetch 1–5 matching playbooks in one call (`detail: "brief"` ~800 tokens or `detail: "full"` with verbatim quotes & source links) | `readOnlyHint: true`, `idempotentHint: true` |
| `request_subject` | Suggest a topic not yet covered in the catalog | `destructiveHint: false` |

Also exposes native MCP prompts (`/consult`, `/audit`, `/lesson`), resources (`tenured://catalog`, `tenured://lessons/{course}/{lesson}[/full]`, `skill://tenured/SKILL.md`), and Skills-over-MCP (`io.modelcontextprotocol/skills`).

---

## Subjects Covered (44 Courses Across 6 Departments)

- **Growth (15):** Positioning and messaging, Copywriting, Search and AI answers, Content marketing, Social media, Paid social creative, Meta ads buying, Google Ads, Landing pages, Lifecycle email, Email design and deliverability, A/B testing, App store optimisation, Creator marketing, Original data and digital PR
- **Engineering (10):** Web scraping, Retrieval and RAG, LLM evals, Agent design, Working with coding agents, Postgres performance, API design, Hosting and deployment, Choosing a stack, Shipping on Google Play
- **Product (7):** Customer research, Market and competitor research, Onboarding and activation, Launches, Retention and churn, Paywalls and trials, Product analytics
- **Sales (5):** Cold outbound, Account research and qualification, Discovery calls and demos, Pricing and packaging, Negotiation
- **Design (4):** Interface design, Dashboards and charts, Mobile app design, Brand and web design
- **Video (3):** AI video, AI video ads, Motion graphics

---

## Privacy & Funding

Tenured is **free**. It is funded by our weekly practitioner brief newsletter (1-click unsubscribe anytime). Tenured never sees your codebase, workspace files, or full chat transcripts — only the short topic query or subject IDs your agent sends to `find_lessons` / `get_lessons`. Full policy: https://asktenured.com/privacy.

## What's Included in This Repo

- **`.mcp.json`** — Remote Streamable HTTP MCP server configuration
- **`server.json`** — Official MCP Registry manifest (`com.asktenured/mcp`)
- **`glama.json`** — Glama maintainer verification manifest
- **`skills/tenured/SKILL.md`** — Auto-trigger Agent Skill
- **`.cursor/rules/tenured.mdc`** — Always-on Cursor rule paired with the MCP server
- **`.claude-plugin/` & `.cursor-plugin/`** — Claude Code & Cursor plugin manifests
- **`gemini-extension.json` + `GEMINI.md`** — Gemini CLI / Antigravity extension manifest

MIT License.

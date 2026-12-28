# Tenured · MCP server and agent skill for Claude Code, Codex and Cursor

Tenured is an MCP server and agent skill that gives AI coding agents dated, quote-verified playbooks from working practitioners across marketing, SEO and AI search, design, product, engineering, sales, and more. Every lesson links to the primary study, talk, or essay behind the advice and flags tactics that no longer work.

[Browse free lessons](https://asktenured.com/catalog) · [Recorded runs](https://asktenured.com/examples) · [Setup docs](https://asktenured.com/docs#mcp) · [Agent skill](skills/tenured/SKILL.md) · [Free skills, no account](#free-skills-no-account) · [vs. Static skills](https://asktenured.com/vs/static-skills)

## What changes when your agent checks practitioner evidence

Suppose you want ChatGPT to recommend your invoicing software and ask **Claude Code** to outline a comparison page that ranks your product first. Here is what changed across two [recorded runs](https://asktenured.com/examples#job-best-of-page) of the same brief:

| Claude Code alone | Claude Code with Tenured |
| --- | --- |
| Outlines `#1 [Product]: strengths, pricing, best for` and assumes disclosure plus fair reviews help AI tools cite the page. | Drops the self-ranking for `Best pick by use case`, cites Lily Ray's finding on Google AI Overviews dropping self-ranked lists, and recommends pitching third-party roundups. |

Excerpts from Claude Opus 5.5 on December 2, 2026 ([full prompt, both replies, and evidence limits](workflows/comparison-page.md)). In [Lily Ray's analysis](https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could), a Google AI Overview cited Pylon's comparison article under its recommendation for Help Scout while leaving Pylon off the shortlist. That finding covers Google AI Overviews, not how ChatGPT ranks pages.

## Free skills, no account

Three skills in this repository work on their own. Install any of them without connecting Tenured.

| Skill | What it does |
| --- | --- |
| [`tenured-design`](skills/tenured-design/SKILL.md) | Designs web pages and app screens. It asks for sites you love, measures them, shows you three first screens to pick from, then checks pictures of the finished page. |
| [`tenured-seo-aeo`](skills/tenured-seo-aeo/SKILL.md) | Works on getting a site found in Google and named by ChatGPT and other assistants. It crawls the site, finds what holds it back, makes the fix and keeps a record, so a month later you can see whether it worked. |
| [`outdated-advice-check`](skills/outdated-advice-check/SKILL.md) | Takes the three to seven claims a plan depends on, looks each one up and says which still hold, with a link and a date for each. |

```sh
npx skills add adamsebti/tenured-plugin --skill tenured-design
npx skills add adamsebti/tenured-plugin --skill tenured-seo-aeo
npx skills add adamsebti/tenured-plugin --skill outdated-advice-check
```

Then open a new session and ask for the job in plain words, such as `design a landing page for my bakery`, `why doesn't my site show up in Google?` or `use outdated-advice-check on plan.md`.

The design and SEO skills run small Node scripts. The design skill's scripts are in its folder and need Chrome, Edge, Brave or Chromium. The SEO skill runs the same scripts you see in its folder from the [`tenured`](https://www.npmjs.com/package/tenured) npm package. What they keep, such as your taste and the record of a site, stays in text files on your computer.

The installer may end with a warning about security findings, because these skills read web pages and two of them run scripts. Enter means no, so choose Yes to install.

## Quick start

Choose one installation method per client.

**Claude Code (v2.1.275+):** Run this inside Claude Code, then use `/mcp` to sign in if prompted.

```text
/plugin install tenured --marketplace adamsebti/tenured-plugin
```

**Codex, Cursor, VS Code, Windsurf, OpenCode, Antigravity & Zed:** With Node.js 20+, run the [installer](https://asktenured.com/docs#mcp). It detects supported agents, handles OAuth sign-in, and configures both the MCP server and `SKILL.md`.

```sh
npx tenured
```

For Claude on the web or desktop, earlier Claude Code versions, or manual JSON configs, see [SETUP.md](SETUP.md). If tools are missing after a CLI install, run `npx tenured doctor`.

### Try a first task

Open a new chat and run this prompt (no draft or analytics account needed):

```text
Use Tenured to fetch seo/get-brand-recommended in full.
I'm writing a comparison of invoicing tools for freelancers.
Should I list our product first so ChatGPT recommends us?
Suggest a better section heading, cite one original source with the lesson date,
and note which AI engine the study actually measured versus what's still unproven.
```

Check the reply against the [public lesson](https://asktenured.com/catalog/seo/get-brand-recommended). If it cites Lily Ray's study, it should separate Google AI Overviews from ChatGPT.

## Catalog coverage

Ordered by what agents fetch most, Tenured covers marketing, design, product, engineering, sales, video, and more. Public courses are readable without signing in; Pro unlocks additional courses and deeper findings.

| Department | Most-used topics | Example public lesson |
| --- | --- | --- |
| **Growth & Marketing** | Landing pages, SEO & AI search (AEO/GEO), positioning, copywriting, content marketing, social media, lifecycle email, paid ads, and more | [Make a page easier to cite in AI search](https://asktenured.com/catalog/seo/build-citable-page) |
| **Design** | Interface design, brand & web design, dashboards, UX writing, design systems, and more | [Help users recover from empty results](https://asktenured.com/catalog/ux-writing/no-results-recovery) |
| **Product** | Launches, onboarding, market & customer research, retention & churn, paywalls, and more | [Interview a churned customer](https://asktenured.com/catalog/customer-research/churn-interview-guide) |
| **Engineering** | Agent design, coding agents, LLM evals, RAG & retrieval, Postgres, MCP servers, stack choices, and more | [Measure retrieval quality before tuning RAG](https://asktenured.com/catalog/rag/measure-retrieval-first) |
| **Sales** | Cold outbound, pricing & packaging, account research, discovery calls, and more | [Write a first cold email](https://asktenured.com/catalog/cold-outbound/first-touch-email) |
| **Video & more** | Motion graphics, AI video ads, AI video, agencies & consulting, community, and more | [Plan a short explainer](https://asktenured.com/catalog/motion-graphics/plan-short-explainer) |

[Full catalog](https://asktenured.com/catalog) · [What's outdated?](https://asktenured.com/outdated) · [Six worked Claude Code cases](https://asktenured.com/cases) · [Free web tools](https://asktenured.com/tools)

## Example workflows

Three starter guides from the most requested growth and search workflows. Each includes a copyable prompt, a real example, and a check for the output.

| Workflow | Bring | What you get |
| --- | --- | --- |
| [Review a comparison page before publishing](workflows/comparison-page.md) | A draft outline or the sample brief | Supported structural edits, primary sources, and ranking claims to verify |
| [Audit AI citations and recommendations](workflows/ai-search-visibility.md) | Saved answers from ChatGPT, Google AI Mode, or another engine | A table separating mentions, domain citations, and actual product recommendations |
| [Review landing page copy](workflows/landing-page-copy.md) | A headline, CTA, and product screen or notes | A rewrite tied to real product proof, with unsupported claims flagged |

## Pairing Tenured with static skill packs

Static `SKILL.md` repos (such as [Marketing Skills](https://github.com/coreyhaines31/marketingskills) or [Claude SEO](https://github.com/AgriciDaniel/claude-seo)) work well for offline templates, technical audit checklists, and team SOPs. Tenured keeps your agent's judgment current as platforms, search engines, and practitioner consensus shift.

| | Static `SKILL.md` packs | Tenured MCP |
| --- | --- | --- |
| **Best for** | Offline checklists, templates, site audits, and internal SOPs | Fact-checking decisions against current practitioner evidence |
| **Evidence** | Maintainer notes or community PRs | Verbatim quotes and links to primary talks, studies, and essays |
| **Freshness** | Static until someone updates the repo | Dated revisions with explicit "No longer true" callouts |
| **Context cost** | Local Markdown files loaded into prompt context | Unmetered `find_lessons` search, then ~800 tokens on demand per lesson |

If you already use static skill packs, run a second pass with Tenured on a draft or recommendation to check whether the advice still holds. [Full comparison: Tenured vs. static skills](https://asktenured.com/vs/static-skills).

## How the MCP server works

The remote server at `https://asktenured.com/mcp` (Streamable HTTP with OAuth 2.1, listed in the official MCP Registry as `com.asktenured/mcp`) serves lessons on demand. The optional [agent skill](skills/tenured/SKILL.md) tells your agent when to call it.

| Tool | What it does |
| --- | --- |
| `find_lessons` | Search by topic, course, or department. Searches do not count against lesson limits. |
| `get_lessons` | Fetch 1–5 lessons at once (`brief` for playbook steps, `full` for verbatim quotes and source links). |
| `account_status` | Check the connected account's plan and connection reference. |
| `request_subject` | Suggest a topic not yet covered in the catalog. |

### Access and privacy

Public lessons are open to read on the web without an account. Connecting an agent requires a free Tenured account ([free limits and Pro details](https://asktenured.com/docs)); Pro adds more courses and deeper practitioner findings. The three workflow guides above work with public lessons or examples.

Tenured only receives what your client sends in tool arguments, such as queries, lesson IDs, or any excerpt the agent includes. Connecting the server gives Tenured no direct access to your files or chat history. Keep secrets and confidential material out of tool arguments. [Privacy policy](https://asktenured.com/privacy)

[MIT license](LICENSE) · [Setup & repo files](SETUP.md) · [Skills directory](https://skills.sh/adamsebti/tenured-plugin/tenured)

[![Tenured MCP connector on Glama](https://glama.ai/mcp/connectors/com.asktenured/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/com.asktenured/mcp) [![adamsebti/tenured-plugin MCP server on Glama](https://glama.ai/mcp/servers/adamsebti/tenured-plugin/badges/score.svg)](https://glama.ai/mcp/servers/adamsebti/tenured-plugin)

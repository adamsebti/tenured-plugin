# Tenured · MCP server and agent skill for Claude Code, Codex and Cursor

Tenured is a free MCP server and API that gives your agent dated, quote-verified lessons from working practitioners. Check an SEO recommendation, review a marketing draft or challenge a technical decision. Each lesson links to the talk, article or study behind the advice.

[Browse free lessons](https://asktenured.com/catalog) · [See recorded runs](https://asktenured.com/examples) · [Connect an agent](https://asktenured.com/docs#mcp) · [Agent skill](skills/tenured/SKILL.md)

## Should your comparison page rank your product first?

Suppose you want ChatGPT to recommend your invoicing software. Here's how **Claude Code** outlined the same page in two [recorded runs](https://asktenured.com/examples#job-best-of-page).

| Claude Code alone | Claude Code with Tenured |
| --- | --- |
| “#1 [Product]: strengths, pricing, best for” | “Best pick by use case” |

Why change the outline? In [Lily Ray’s study](https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could), a Google AI Overview cited Pylon’s article under its recommendation for Help Scout. Pylon didn’t make the shortlist.

These are excerpts from Claude Opus 5.5 on December 2, 2026. The runs demonstrate a change in advice. They didn’t measure rankings or sales. [Read the prompt, both replies and the limits of the evidence](workflows/comparison-page.md).

## Quick start

Choose one installation method.

**Claude Code** · In version 2.1.275 or later, run this inside Claude Code and use `/mcp` to sign in if prompted.

```text
/plugin install tenured --marketplace adamsebti/tenured-plugin
```

**Codex, Cursor or multiple agents** · In a terminal with Node.js 20 or newer, run the [installer](https://asktenured.com/docs#mcp). It detects supported clients, offers sign-in and configures the connection and skill.

```sh
npx tenured
```

### Try a first task

Open a new chat and try this prompt. It works without a draft or an analytics account.

```text
Use Tenured to fetch seo/get-brand-recommended in full.
I'm writing a comparison of invoicing tools for freelancers.
Should I list our product first to get recommended by ChatGPT?
Give me a better section heading, one original source and the lesson date.
Explain which search engine the source studied and what remains unknown.
```

Check the answer against the [public lesson](https://asktenured.com/catalog/seo/get-brand-recommended). If it cites Ray’s study, it should distinguish Google AI Overviews from ChatGPT.

[Other install options and troubleshooting](SETUP.md) cover earlier Claude Code versions, individual clients and manual setup. If the tools are missing after a CLI install, run `npx tenured doctor`.

## SEO and marketing workflows

Pick a task. Each guide includes a copyable prompt, an example and a way to check the result.

| Task | Bring | Get back |
| --- | --- | --- |
| [Review a comparison page before publishing](workflows/comparison-page.md) | A draft outline or the sample brief | One supported change, its source and a claim to verify |
| [Audit AI citations and recommendations](workflows/ai-search-visibility.md) | Saved answers from ChatGPT, Google AI Mode or another engine | A table showing who was cited, who was recommended and where those differ |
| [Review landing page copy](workflows/landing-page-copy.md) | A headline and product evidence | A rewrite tied to a buyer decision and a check for invented claims |

**Already using [Marketing Skills](https://github.com/coreyhaines31/marketingskills) or [Claude SEO](https://github.com/AgriciDaniel/claude-seo)?** Try a second pass on one draft or audit finding. Ask your agent to check the evidence behind the recommendation with Tenured, then compare the original and revised advice. Neither package is required. Bring your own analytics or search results for measurements. [How a skill and an MCP server work together](https://asktenured.com/vs/static-skills).

## More tasks to try

| Area | Example lesson |
| --- | --- |
| Growth | [Make a page easier to cite in AI search](https://asktenured.com/catalog/seo/build-citable-page) |
| Sales | [Write a first cold email](https://asktenured.com/catalog/cold-outbound/first-touch-email) |
| Product | [Interview a churned customer](https://asktenured.com/catalog/customer-research/churn-interview-guide) |
| Design | [Help users recover from empty results](https://asktenured.com/catalog/ux-writing/no-results-recovery) |
| Engineering | [Measure retrieval quality before tuning RAG](https://asktenured.com/catalog/rag/measure-retrieval-first) |
| Video | [Plan a short explainer](https://asktenured.com/catalog/motion-graphics/plan-short-explainer) |

[Full catalog](https://asktenured.com/catalog) · [Advice practitioners have revised](https://asktenured.com/outdated) · [Six worked Claude Code cases](https://asktenured.com/cases)

## How the MCP server works

The [agent skill](skills/tenured/SKILL.md) describes the catalog. The remote server at `https://asktenured.com/mcp` supplies the lessons.

| Tool | What it does |
| --- | --- |
| `find_lessons` | Search by topic, course or department. Searches don’t use lesson reads. |
| `get_lessons` | Read one to five subjects. Choose `brief` for steps or `full` for quotes and source links. |
| `account_status` | Check the connected account’s plan and connection reference. |
| `request_subject` | Submit a topic suggestion to Tenured. This writes a request. |

### Access and privacy

You can read public lessons on the web without signing in. Connecting an agent requires an account. Free accounts have [lesson limits](https://asktenured.com/docs). Some courses and additional findings require Pro. The three guides above use public lessons or examples.

Tenured receives what the client sends, including queries, lesson IDs and any excerpts included in a request. Connecting the server gives it no direct access to your files or chat history. Keep confidential material out of tool arguments. [Privacy policy](https://asktenured.com/privacy)

[MIT license](LICENSE) · [Plugin files and setup](SETUP.md) · [Skills directory](https://skills.sh/adamsebti/tenured-plugin/tenured)

[![Tenured MCP connector on Glama](https://glama.ai/mcp/connectors/com.asktenured/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/com.asktenured/mcp)

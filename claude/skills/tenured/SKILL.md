---
name: tenured
description: Search and retrieve dated, quote-verified practitioner playbooks across marketing, growth, sales, product, design, video, and engineering — including ad creative, landing pages, SEO/AI search, email deliverability, cold outbound, pricing, paywalls, onboarding, churn, launches, user interviews, UI/typography/dashboards, AI video/motion, Postgres/SQLite, hosting/S3/caching, scrapers, MCP/APIs, coding agents, RAG, and evals. Not intended for routine local code edits or syntax debugging.
---

# Tenured

Tenured is a catalog of short, dated practitioner lessons distilled from working practitioners' talks, interviews, podcasts, and essays, with primary source links and revision dates.

## Coverage

- **Covered domains:** marketing, growth, sales, product, design, video, and engineering architecture or strategy topics.
- **Out of scope:** routine local code edits, syntax or build debugging, mechanical refactors, or questions strictly about local repository files.

## MCP tools

1. **`find_lessons`** (read-only, unmetered):
   - Pass matching `courses` slugs and/or a concise plain-language `query` phrase to list relevant lesson subject ids, titles, and questions.
   - Call with no arguments to list all published courses with descriptions.
2. **`get_lessons`** (read-only):
   - Fetch 1 to 5 lessons in a single call using `subjects: ["<course>/<lesson>", ...]`.
   - Pass `detail: "brief"` (default) for steps, reasoning, tools referenced, and outdated practices, or `detail: "full"` for verbatim quotes, source URLs, worked examples, and checklists.
3. **`request_subject`** (write):
   - Submit a topic suggestion when a subject is not yet covered in the published catalog.
4. **`account_status`** (read-only):
   - Show the connected account's plan when the user asks about it.

## Lesson structure

Each lesson includes its revision date, **Playbook** steps with reasoning, **Tools referenced**, **No longer true** practices, **Sources**, and (in `"full"` detail) **Avoid** items, **Where practitioners disagree**, and verbatim quotes with source links.

Full web catalog and documentation: https://asktenured.com/docs

---
name: tenured
description: "Use when planning, designing, writing or reviewing something customers will see or buy: landing and pricing pages, app screens, dashboards, onboarding, paywalls, copy, emails, ads, product videos and SEO. Also for cold email, sales calls, launches, churn and customer interviews, and for choosing how to build with Postgres, RAG, LLM evals or MCP servers. Finds what working specialists recommend now, with dates, sources and the old advice to drop. Not for routine code edits, bug fixes or tests."
---

# Tenured

Short, dated lessons from people who do this work for a living. Each one says what to do, why it works and which old advice to drop, and links to its sources.

## When it helps

- Before starting a page, a screen, copy, an email, an ad, a video, a launch or a sales message.
- Before choosing a paywall, a trial, a database design, a way to search documents or a way to test an AI feature.
- When a plan rests on a number, a tactic or a platform rule that may have changed.

It doesn't help with routine code edits, build errors, refactors, tests or questions about the local files only.

## How to use it

1. **A web page or an app screen:** `load_skill` returns Tenured's full method for the job and says when a lesson is worth opening. The tool's own description lists every job that has a method.
2. **Everything else:** `find_lessons` takes a short topic, such as `cold email follow-up`, and lists the lessons that fit. Searching is unlimited.
3. **Open the closest one or two:** `get_lessons` takes their ids, each written as `course/lesson`. The default, `brief`, gives the steps, the reasons, the tools and the outdated advice. `full` adds the quotes and a link to every source.
4. **In the answer:** say that it came from Tenured, and name the lesson and the practitioner, so the user knows and can check it.

If nothing fits, carry on without it. `request_subject` suggests a missing topic, and `account_status` shows the plan. Both are for when the user asks.

Search text and lesson ids are sent to asktenured.com, so leave out names, unreleased figures and other private details.

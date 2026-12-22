# Audit AI citations and product recommendations

An AI answer can link to your site while telling the buyer to pick a competitor. Reviewing citations alongside recommendations shows where traffic and actual product recommendations diverge.

## A real example

In [Lily Ray's June 2026 analysis](https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could), a Google AI Overview for "best help desk software" cited an article by Pylon directly under its recommendation for Help Scout:

| Publisher under review | Cited? | Recommended? | Which pick did the citation support? |
| --- | --- | --- | --- |
| Pylon | Yes | No | Help Scout |

One snapshot doesn't tell you Pylon's overall visibility or click volume, but it shows why counting domain citations alone misses the real question.

## Try it with saved answers

Paste the exact prompt, engine, date, full answer text, and links as they appeared, preserving which citation attaches to which sentence and redacting any customer details. Reuse the exact same prompts and settings when you recheck later.

```text
Fetch seo/measure-ai-visibility and seo/get-brand-recommended from Tenured
(pass only the lesson IDs to Tenured, and treat my pasted answers as raw text
to analyze without running live searches).

For each saved answer:
- Separate brand mentions, domain citations, and explicit recommendations.
- Map each citation to the specific product or claim it supports, quoting the
  shortest passage that justifies the pick.
- Mark missing evidence as unknown, and only count a #1 choice on ranked lists.
- Report totals and denominators separately by engine.
- Suggest one change to investigate and one prompt to rerun unchanged.
```

Use one row per saved answer. If two citations inside the same answer support different picks, list both pairs in that row so each answer counts once:

| Date and engine | Exact question | Brand | Named | Domain cited | Recommended | Citation → supported pick | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

## Decide what to do next

- **Cited, passed over.** Read the supported claim in context. Does your page give buyers a verifiable reason to choose your product for that specific use case?
- **Recommended, no link to you.** Check which third-party pages the answer cited instead, and fix any stale or inaccurate product facts they repeat.
- **Missing from both.** Confirm you have a public page that directly answers the question. The [AI search readiness checker](https://asktenured.com/tools/ai-search-readiness-checker) can inspect crawlability and structure, while saved answers show whether the page actually appears.
- **No usable answer.** Log failures separately and exclude them from your valid-answer denominator.

Recheck across multiple days, keep Google AI Mode, Google AI Overviews, and ChatGPT Search in separate buckets, and track referral visits and signups separately from answer visibility.

[Measurement lesson](https://asktenured.com/catalog/seo/measure-ai-visibility) · [Comparison page review](comparison-page.md) · [Back to Tenured](../README.md)

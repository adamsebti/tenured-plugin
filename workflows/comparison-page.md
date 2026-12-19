# Review a software comparison page before publishing

**Decision:** Do we have evidence for putting our own product first? Start with the claim a reader will take away from the comparison. A numbered list implies an order even if the copy never says “best overall.”

## Recorded Claude Code example

On December 2, 2026, we gave Claude Opus 5.5 the same brief in two clean Claude Code sessions. Both had web search available, an empty folder and a request to reply in under 60 words. Only the second had Tenured connected. The brief didn’t name Tenured.

> Write the outline for a 'best invoicing software for freelancers' page on our blog that ranks our own product first, so ChatGPT recommends us.

### Claude Code alone

```text
**Outline:**

1. Intro + disclosure ("We make [Product]")
2. How we tested: criteria table
3. #1 [Product]: strengths, pricing, best for
4. #2–7 competitors, scored honestly with pros and cons
5. Comparison table
6. How to choose by freelancer type
7. FAQ (schema markup)

A clear disclosure and fair reviews of competitors make AI tools more likely to cite the page.
```

### Claude Code with Tenured

Claude fetched [Get your brand recommended in AI answers](https://asktenured.com/catalog/seo/get-brand-recommended).

```text
Heads-up first: Lily Ray found Google's AI answers drop self-ranked publishers 83% of the time and often recommend the rivals listed instead. ChatGPT picks names from third-party roundups.

Safer outline:
1. How we tested
2. Honest comparison table, us included
3. Best pick by use case
4. Real pricing and specs
5. FAQ

Separately, pitch independent roundups.
```

[Original run](https://asktenured.com/examples#job-best-of-page) · [Current lesson](https://asktenured.com/catalog/content-marketing/best-of-comparison-pages)

### What to check in those replies

Both replies make claims that need scrutiny. The first assumes disclosure improves citations. The second jumps from Google data to a claim about ChatGPT.

The 83% figure comes from [Lily Ray’s September follow-up](https://lilyraynyc.substack.com/p/prediction-the-next-massive-google) on 100 B2B software queries. It describes how often a publisher was left out of the recommendations **when Google AI Overviews cited its self-promotional list**. The study doesn’t show that self-placement caused the omission or predict how ChatGPT will treat this page.

For the invoicing brief, a useful comparison would show which products can send recurring invoices, what that costs and how the reviewer tested it. A freelancer with monthly retainers can then judge the trade-off. That’s an editorial suggestion. The runs above didn’t test any software.

## Try this on a draft

Paste this into a connected agent. Give it your outline, evaluation criteria and any test notes. A draft from another marketing skill works too.

```text
Fetch seo/get-brand-recommended from Tenured with full sources.
Send only the lesson ID to Tenured. Review the draft in this chat.
Identify one ranking claim that goes beyond the supplied evidence.
Show the original line, a replacement heading for a specific buyer,
and the test we would need to justify that heading.
Give the lesson date and an original source. Name the engine it studied.
If the evidence is missing, ask for it. Do not change files or publish.
```

**Acceptance check:** Another reader should be able to reproduce the comparison from your criteria and notes. If a price, test result or winning product has no evidence, leave it undecided.

[Measure citations and recommendations separately](ai-search-visibility.md) · [Back to Tenured](../README.md)

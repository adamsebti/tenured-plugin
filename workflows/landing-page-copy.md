# Review landing page copy against product evidence

Start with a headline your agent drafted. Turn its promise into a question a visitor can answer by looking at the product.

## Three headlines from the same brief

[Plainbooks](https://asktenured.com/example) is a fictional bookkeeping app for freelancers. These are recorded outputs from Claude Fable 5.2 in Claude Code on November 22, 2026. The web search run also asked the agent to search first.

| Run | Headline |
| --- | --- |
| [Claude Code alone](https://asktenured.com/examples/landing-page/on-its-own) | Your books, in plain English. |
| [With web search](https://asktenured.com/examples/landing-page/web-search) | Your books, in plain English. |
| [With Tenured](https://asktenured.com/examples/landing-page/tenured) | Every time you get paid, see how much of it is actually yours. |

The third line suggests a concrete test. Find a payment on the page. Can you tell what goes toward taxes and what is left to spend? If the screen shows only the gross payment, the promise needs work. No conversion rates were measured.

## Try it on your page

Bring a headline, its button label and a screenshot or description of the next screen. For a public URL, you can start with the [landing page roaster](https://asktenured.com/tools/landing-page-roaster). It reads public HTML, so check anything rendered by JavaScript yourself.

```text
Review my headline and CTA against the product evidence I provide.
What decision is the visitor trying to make? Quote one promise and
show the exact screen or fact that supports it. Flag any gap.
Suggest one rewrite using only verified facts and one thing to
check after the click. Don't invent metrics, customers or features.
If you need a missing screen, ask for it. Leave the files unchanged.
```

**With the Tenured hero lesson (Pro):** Ask your agent to fetch [landing-pages/hero-above-the-fold](https://asktenured.com/catalog/landing-pages/hero-above-the-fold) by ID and explain which suggestion the lesson changes. Keep the draft and screen in your agent. The public example and the prompt above work without that lesson.

[Back to Tenured](../README.md)

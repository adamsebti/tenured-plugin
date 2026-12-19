# Review landing page copy against product evidence

Take a headline your agent drafted and turn its promise into a question a visitor can verify by looking at the product itself.

## Three headlines from the same brief

[Plainbooks](https://asktenured.com/example) is a fictional bookkeeping app for freelancers. These are recorded outputs from Claude Fable 5.2 in Claude Code on November 22, 2026 (the second run also asked Claude to search the web first):

| Run | Headline |
| --- | --- |
| [Claude Code alone](https://asktenured.com/examples/landing-page/on-its-own) | Your books, in plain English. |
| [With web search](https://asktenured.com/examples/landing-page/web-search) | Your books, in plain English. |
| [With Tenured](https://asktenured.com/examples/landing-page/tenured) | Every time you get paid, see how much of it is actually yours. |

Whether that third line converts better still depends on live testing, but it immediately gives you a concrete product check: look at a payment screen and ask whether a freelancer can actually see what goes to taxes versus what is safe to spend. If the UI only shows gross revenue, either the copy or the screen needs work.

## Try it on your page

Bring your headline, primary CTA label, and a screenshot or short description of the screen visitors land on next. For a live URL, you can also run the [landing page roaster](https://asktenured.com/tools/landing-page-roaster) first. It reads public HTML, so check any client-rendered elements yourself.

```text
Review my headline and CTA against the product evidence I provide.
1. Name the decision the visitor is trying to make.
2. Quote one promise in the copy and point to the exact screen or fact that backs it up, or flag the gap.
3. Suggest one rewrite using only verified product facts, plus one thing to verify after the click.
Don't invent metrics, customers, or features. Ask if a screen is missing, and don't edit files.
```

**Using Tenured Pro?** Ask your agent to fetch [landing-pages/hero-above-the-fold](https://asktenured.com/catalog/landing-pages/hero-above-the-fold) by ID and note what the lesson changes in its review (keep your draft and screenshots in chat). The example and prompt above work without Pro.

[Back to Tenured](../README.md)

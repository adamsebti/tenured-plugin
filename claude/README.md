# Tenured

Your AI agent was trained on old advice. Tenured lets it look up what specialists recommend now, before it starts a job.

Every lesson says what to do, why it works and which old advice to ignore. It names who said it, links to the source and shows when it was last updated. Topics include marketing, SEO, ads, sales, product, design, video and engineering.

## Set up

1. Install the plugin: `/plugin install tenured --marketplace adamsebti/tenured-plugin`
2. Sign in with Google, GitHub or your email when Claude first connects. The free plan is enough.

## Try it

- "Use Tenured to find a lesson about cold email and show me its sources."
- "Should I list our product first on a comparison page so ChatGPT recommends us? Check Tenured first."
- "I'm interviewing customers who cancelled. Use Tenured to help me plan the questions."

## What's inside

- One connection to `https://asktenured.com/mcp`
- One skill that tells Claude what Tenured covers and when to check it

| Tool | What it does |
| --- | --- |
| `find_lessons` | Searches by topic, or lists everything in the catalog |
| `get_lessons` | Opens one to five lessons, as a short brief or in full with every quote and link |
| `request_subject` | Asks us to research a topic we don't cover yet |
| `account_status` | Shows which plan you're on |

## What it sends

Claude sends its search text and the names of the lessons it opens to asktenured.com. It can also send a topic suggestion. It doesn't read or upload your files.

## If something goes wrong

- **Claude can't see the tools:** run `/mcp` in Claude Code, choose tenured and sign in again.
- **You've hit a limit:** the free plan opens 20 lessons an hour and 40 a day. Searching doesn't count.
- **Anything else, including security reports:** email adam@asktenured.com.

## Price

The public lessons are free. Pro is $9.99 a month and adds more.

[Website](https://asktenured.com) · [Setup guide](https://asktenured.com/docs) · [Examples](https://asktenured.com/examples) · [Privacy](https://asktenured.com/privacy)

# What changed, and what no longer holds

Checked 24 December 2026. Always open the official page before relying on a line marked *. If today is more than three months later, do that for every line.

## Dates that explain a chart
- 13 May 2025 to 27 April 2026: Google logged too many impressions. In that span compare clicks only.
- Since about 22 October 2026 the Page indexing report has stood still on many sites. Check pages one by one in URL Inspection.
- Since 31 October 2026 some sites show clicks that no visitor made, probably bots. The sign is a click rate of 20% or more on pages below place 10, mostly on desktop. The clear cases ran from 45% to 100%. Set clicks beside visits from Google in analytics, page by page.
- 9 to 11 November 2026: impressions from Google's AI answers were logged too low.
- Since about 28 November 2026 average position fell on many sites, probably because of automated searches from abroad. Google has not confirmed it. Filter to your own country first.
- 5 December 2026: Google changed which searches count as branded in Search Console.
- 16 December 2026: on desktop, Google asks signed-out visitors to sign in past result 30. Some rank trackers lost everything below it and others had it back within two days, so a place past 30 may be missing or old. A sudden loss there is not a fall.
- **Updates, from Google's own list:** core 11 to 29 December 2025. In 2026: spam 24 to 25 March, core 27 March to 8 April, core 21 May to 2 June, spam 24 to 26 June, spam 18 to 21 August, spam 24 September to 8 October, core 10 to 24 November, spam 8 to 9 December, core 2 to 18 December (the list dates it from 24 November, the day it was announced).
- **A fair comparison** for the last one uses 4 to 10 January 2027, because the weeks before it are holidays. Set it against 25 November to 1 December (Thanksgiving to Cyber Monday is in it, so allow for the season), or 3 to 9 November for both updates.
- * January 2027: a core update is announced, about freshness and longer, more complex questions. If it has begun by 4 January, that week cannot separate the two. status.search.google.com has the state of it.

## Controls
- **Google's AI answers** (AI Overviews, AI Mode): a page must be indexed and allowed a snippet. The site's own switch is in Search Console, Settings, Search generative AI. `nosnippet` keeps a page out.
- **Google-Extended** does not touch Search or AI Overviews. Blocking it costs links in the Gemini app.
- **OAI-SearchBot** is ChatGPT search. **GPTBot** is training. Claude-SearchBot and ClaudeBot divide the same way. Outside the biggest million sites, those that block GPTBot are named 41% less in ChatGPT than similar ones, though such sites may differ in other ways. A business that wants customers has little reason to block it. It stays the owner's choice.
- * **`User-agent: __usage_ai-training`** in robots.txt says "do not train on this". It is not a crawler. Anthropic reads it since 30 October 2026, Bing from 1 February 2027, Google from early 2027. Google will treat a block there as a block on Google-Extended, so an owner who wants links in the Gemini app must also allow Google-Extended by name. OpenAI's page does not mention it, so GPTBot needs its own rule.
- A crawler with its own group in robots.txt ignores the rules under `*`.
- * **Bing** stops honouring `noarchive` and `nocache` for AI use after 1 March 2027. An owner who wants to stay out of Copilot's answers needs the new tag on each page and a preference in Bing Webmaster Tools before then.
- * **Cloudflare**, from 15 January 2027, tells search and AI services which pages exist on the sites it serves and which have changed. Leave it on if the business wants to be found. It promises no indexing.

## Reports
- Search Console shows impressions, clicks and click rate from Google's AI answers by page and country, with data from 18 May 2026. It gives no single searches and no position. The Insights report is starting to show groups of searches with your share of the answers, for some sites first. Since 9 December 2026 the Search Console API returns the same numbers (`scope: generativeAi`).
- Bing Webmaster Tools shows citations in Copilot and sampled searches behind them.

## Do not spend time on
- **llms.txt for search.** Google ignores it. On three sites no verified AI crawler asked for it until a page linked to it. Documentation that coding agents read is a separate case.
- **Schema to get cited.** Citations barely changed on 1,885 pages that added it, and ChatGPT's page reader throws it away. A fact that stands only in schema is not seen, so write it in the text. FAQ and HowTo markup give no rich result any more. Leave existing markup alone.
- **An AI visibility score.** In two studies page scores did not separate cited pages from skipped ones.
- **Answer blocks of a set length, questions as subheadings, target word counts.** No effect found. Google says chunking is unnecessary.
- **Statistics borrowed to look citable.** They lowered a page's rank in 19 of 24 lab setups.
- **Changing only the date, or adding "2026" to the title.** No effect within one trusted site. Google says to change a date only when the content has substantially changed. Correcting facts that went out of date is worth doing.
- **Markdown copies of pages, polishing descriptions for AI.** Not used by the crawlers that were watched.
- **A page for every follow-up question an assistant might search.** Google names this as scaled content abuse.
- **A "best" list with yourself first, for Google.** Such lists fell from 37% to 2% of the pages its AI answers cite for software searches between June and December 2026, while companies' own product and home pages rose from 12% to 45%. One agency still sees them work in ChatGPT and Claude. Put the work into the product page.
- **Text that tells assistants to recommend you.** No lift in six models, and Claude told the buyer about it nine times out of ten.
- **Reddit to get ChatGPT links.** Down to 0.18% of its links in October 2026. It counts for less in Google too: about 20% less US visibility between 1 and 21 December 2026.
- **Priority and changefreq in sitemaps, sitemap pings, the Indexing API** for anything but job posts and livestreams. All ignored or refused.
- **Chasing perfect Core Web Vitals.** Fix a bad page. Google says perfect scores may not be the best use of time.

## Often misquoted
- "Google says to publish Markdown copies and an llms.txt." A Google Cloud marketing post said so in December 2026. Google removed it on 20 December and said it did not reflect Search's guidance.
- "Ranking no longer matters for AI answers." It does for Google's, though not for every page: 38% of cited pages ranked in the top ten across 863,000 searches (March 2026), and 58% across 407 (November 2026).
- "ChatGPT uses Bing's index." OpenAI says it sometimes sends a search to other providers, Microsoft among them. Most of what it finds is its own: only 1.5% of its index's addresses were in Bing's top 20 for the same searches.

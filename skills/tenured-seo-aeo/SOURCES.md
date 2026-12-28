# Where each rule comes from

Checked 24 December 2026. The skill is written in our own words. This file says who found what, so you can judge a rule or drop it.

**How strong it is:** “Official” is the company’s own documentation. “Controlled test” compared changed with unchanged. “Many sites, a correlation” does not show cause. “One site or one person” may not repeat for you. “Practitioner’s judgment” has no measurement behind it.

## What the tools check and the order of work

| Rule | How strong | From |
|---|---|---|
| Text added by scripts is missed by ChatGPT, Claude and Perplexity, so send it in the HTML. Two crawlers now run some scripts: OAI-SearchBot (one page, 8 to 16 December 2026, and about 1% of fetches in a second log) and Meta's search crawler (one site, not another) | Tests on a few small sites | [Glenn Gabe, 2026-10-19](https://www.gsqi.com/marketing-blog/can-ai-search-platforms-render-javascript/)<br>[Jakub Sawa, 2026-12-17](https://jsseo.dev/findings/oai-searchbot-runs-javascript/)<br>[Jakub Sawa on Meta, 2026-12-17](https://jsseo.dev/findings/meta-webindexer-runs-javascript/)<br>[Tygart Media, 2026-11-23](https://tygartmedia.com/do-ai-crawlers-render-javascript-server-log-white-paper/) |
| A check that borrows a crawler's name can pass while the real one is refused | One site or one person | [Yunus Ertürk, 2026-12-11](https://blog.yunuserturk.com/cloudflare-ai-crawler-settings-tested/) |
| “Crawled, currently not indexed” pages were rebuilt and indexed within about a week | One site or one person | [Stephane Morera, 2026-12-20](https://aeoscientist.com/lab/) |
| Free ChatGPT mostly sees the title and about 200 characters from the main heading, and ignores the description | Controlled test | [Olivier de Segonzac, 2026-08-17](https://searchengineland.com/chatgpt-retrieval-stack-index-cache-pages-485036)<br>[Olivier de Segonzac, 2026-07-26](https://think.resoneo.com/chatgpt-retrieval/) |
| Which crawlers decide search and which decide training | Official | [OpenAI, read 2026-12-22](https://developers.openai.com/api/docs/bots)<br>[Anthropic, 2026-11-04](https://support.claude.com/en/articles/8896518)<br>[Google, 2026-11-24](https://developers.google.com/crawling/docs/google-extended) |
| ChatGPT-User and Perplexity-User fetch a page someone asked for, and do not decide who is found | Official | [OpenAI, read 2026-12-24](https://developers.openai.com/api/docs/bots)<br>[Perplexity, read 2026-12-24](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| “Discovered, currently not indexed” means the page has not been read, so links come before rewriting | One site or one person | [Aliaksandr Bandziuk, 2026-10-15](https://www.bandziuk.com/blog/discovered-currently-not-indexed-new-site-data)<br>[Vinicius Stanula, 2026-08-19](https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228) |
| Redirect dead addresses that other sites link to | Practitioner’s judgment. Redirects are official, the gain is not measured | [Ian Nuttall, read 2026-12-24](https://github.com/iannuttall/seo-skills) |
| The order of the five questions | Practitioner’s judgment | Ours. No study tests the order. |
| Call a changed page better or worse only when the gap to the pages left alone is larger than chance, and count too few clicks as no answer | Arithmetic | Ours. The tool prints the numbers. |

## page.md

| Rule | How strong | From |
|---|---|---|
| A form can look fine and reject every enquiry | One site or one person | [Noah Igler, 2026](https://x.com/noahiglerseo/status/2129270910515323141) |
| Pages without a price send assistants to third parties | Many sites, a correlation | [Kevin Indig, 2026-11-16](https://www.growth-memo.com/p/ai-search-meta-analysis-q4-2026)<br>[Suganthan Mohanadasan, 2026-06-24](https://suganthan.com/blog/how-chatgpt-picks-sources/) |
| State every condition a buyer checks on the page itself | One site or one person | [Lily Ray, 2026-08-17](https://lilyraynyc.substack.com/p/what-we-can-learn-from-evolving-chatgpt) |
| The buyer’s question as the page title helped a little. Borrowed statistics lowered a page’s rank in 19 of 24 lab setups | Many sites, a correlation, and a lab test | [Metehan Yesilyurt, 2026-11-09](https://speakerdeck.com/metehanyesilyurt/metehan-updated-final-serpconf-vienna-2026-how-llms-actually-decide-citations)<br>[Kevin Indig, 2026-11-16](https://www.growth-memo.com/p/ai-search-meta-analysis-q4-2026) |
| Google’s “Add to favorites” button | Official | [Google, 2026-12-04](https://developers.google.com/search/docs/appearance/favorites) |

## plan.md

| Rule | How strong | From |
|---|---|---|
| Searches with buying intent convert best | One site or one person, agency’s own counts | [Benji Hyam, 2026-03-03](https://www.growandconvert.com/seo/seo-isnt-working/) |
| Obstacle searches beat pages per industry at one lender | One site or one person | [Fractl, 2026-12-17](https://www.frac.tl/conversion-content/) |
| A model invents search volumes | One site or one person | [Christopher Jan Benitez, 2026-11-18](https://christopherjanb.com/blog/seo-content-brief/) |
| Two posts 74% alike shared no searches | One site or one person | [Michael Rode, 2026-08-08](https://gainframe.app/blog/seo-weekly-audit-loop/) |
| Tools and data earn links, general guides hardly do | Many sites, a correlation | [Cyrus Shepard, 2026-11-18](https://signal.zyppy.com/p/seo-backlinks) |
| General posts lost and pages that sell gained in the November 2026 update | Many sites, a correlation | [Common Thread Collective, 2026-12-06](https://commonthreadco.com/blogs/coachs-corner/googles-core-update-cut-blog-traffic-13-while-product-pages-rose-21-what-should-every-ecommerce-brand-do-now)<br>[Marie Haynes, 2026-12-08](https://www.mariehaynes.com/november-2026-core-update/) |
| The swap test and one sentence per page | Practitioner’s judgment | [Lily Ray, 2026-10-04](https://lilyraynyc.substack.com/p/prediction-the-next-massive-google)<br>[Google, 2026-12-02](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| A human check does not make mass pages safe | Many sites, a correlation | [Lily Ray, 2026-10-04](https://lilyraynyc.substack.com/p/prediction-the-next-massive-google) |
| Batches of 10 to 20 | Practitioner’s judgment | [Koray Tuğberk GÜBÜR, 2026-11-01](https://x.com/koraygubur/status/2119812342858842400) |
| Pages that drop out of the index are the first warning | One site or one person | [Glenn Gabe, 2026-12-16](https://x.com/glenngabe/status/2133195289313919127) |
| When to double a batch and when to stop | Practitioner’s judgment | Ours. No study is behind the numbers. |
| Searches Google answers itself brought no visits | One site or one person | [Aliaksandr Bandziuk, 2026-10-15](https://www.bandziuk.com/blog/discovered-currently-not-indexed-new-site-data)<br>[Michael Rode, 2026-08-08](https://gainframe.app/blog/seo-weekly-audit-loop/) |
| Results for one search changed completely on a second look, so do not count shared results | One site or one person | [Christopher Jan Benitez, 2026-11-18](https://christopherjanb.com/blog/dataforseo-review/) |

## answers.md

| Rule | How strong | From |
|---|---|---|
| Cited and named are different | Many sites, a correlation | [Kevin Indig, 2026-11-16](https://www.growth-memo.com/p/ai-search-meta-analysis-q4-2026) |
| Your own fitting page is the best way to a name for a narrow question (73% against 6% in ChatGPT, 90% against 25% in AI Overviews) | One client of an agency that sells such pages, a correlation | [Grow and Convert, 2026-09-30](https://www.growandconvert.com/research/third-party-citation-research/) |
| Five runs of ten questions, signed in. A move under ten of fifty is no clear change | Arithmetic from a large sample. The split into ten questions is ours | [Graphite, read 2026-12-23](https://graphite.io/research/demystifying-randomness-in-ai) |
| A Temporary Chat set to Unpersonalized turns off memory, custom instructions and plugins, and what decides the order of ChatGPT’s results | Official | [OpenAI, read 2026-12-24](https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization) |
| A light edit to a cited page was followed by a fall from 20 to 3 of 66 answers | One site or one person, cause not known | [Panagiotis Karampetsos, 2026-10-06](https://pkarampetsos.com/blog/how-to-rank-in-chatgpt) |
| A business can claim its details in ChatGPT, which does not raise visibility | Official | [OpenAI, read 2026-12-23](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt) |
| Asking only happy customers for reviews, paying for them or telling people what to write is banned | Official | [Google, read 2026-12-23](https://support.google.com/contributionpolicy/answer/7400114) |
| A page per buyer’s situation got a consultant named, then he slipped back | One site or one person | [Justin McKelvey, 2026-11-19](https://justinmckelvey.com/blog/perplexity-seo)<br>[Justin McKelvey, 2026-12-01](https://justinmckelvey.com/blog/perplexity-vs-claude-recommendations) |
| Names come from lists other people run (nobody has tested asking to be added) | Many sites, a correlation | [Lily Ray, 2026-06-17](https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could)<br>[Christopher Jan Benitez, 2026-11-11](https://christopherjanb.com/blog/aeo-best-practices-study/)<br>[Cyrus Shepard, 2026-07-01](https://www.buzzstream.com/blog/ai-citation-ranking-factors-podcast/) |
| Paid ChatGPT leans on Google results, free ChatGPT on its own index | Controlled test | [Olivier de Segonzac, 2026-08-17](https://searchengineland.com/chatgpt-retrieval-stack-index-cache-pages-485036) |
| Ranking matters for Google’s AI answers (38% of cited pages in the top ten across 863,000 searches, 58% across 407 in Bulgarian, Slovak and English) | Many sites, a correlation | [Louise Linehan, Ahrefs, 2026-03-02](https://ahrefs.com/blog/ai-overview-citations-top-10/)<br>[Stanislav Peev, corrected 2026-11-19](https://stanislav-peev.com/research/ai-citations-vs-google-rankings/) |
| Perplexity cites the most providers’ own sites, and named only big brands in another test | One site or one person | [Aliaksandr Bandziuk, 2026-09-14](https://dev.to/aliaksandrbandziuk/every-ai-assistant-reads-a-different-web-i-counted-the-citations-in-141-answers-387c)<br>[Stanislav Peev, 2026-08-17](https://stanislav-peev.com/research/ai-visibility-tracking-reliability/) |
| Claude goes to third parties less when the price is published (45% against 18%) | Many sites, a correlation | [Kevin Indig, 2026-11-16](https://www.growth-memo.com/p/ai-search-meta-analysis-q4-2026) |
| An untouched site moved from 0% to 20% | One site or one person | [Artur Ferreira, 2026-04-18](https://thegeolab.net/e016-noise-floor-measurement/) |
| AI clicks were 15% of Google clicks on 14 small sites in November | Many sites, a correlation | [Stanislav Peev, 2026-12-14](https://stanislav-peev.com/research/google-ai-clicks-small-sites/) |
| Analytics filed 18 of 24 assistant clicks as Direct | Controlled test, tiny | [Aleyda Solis, 2026-12-15](https://x.com/aleyda/status/2132921188942741911) |

## drop.md

| Rule | How strong | From |
|---|---|---|
| Wait a week after an update, then compare with the week before it | Official | [Google, 2026-12-18](https://status.search.google.com/incidents.json)<br>[Google Search Central, Compare the right dates](https://developers.google.com/search/docs/ranking/core-updates) |
| Four kinds of loss need four answers | Practitioner’s judgment | [Jan-Willem Bobbink, 2026-11-27](https://notprovided.eu/analyse-seo-performance-with-a-gsc-mcp/)<br>[Michael Rode, 2026-08-08](https://gainframe.app/blog/seo-weekly-audit-loop/) |
| A 0 in a Search Console export can mean “not reported” | Official | [Google, read 2026-12-24](https://support.google.com/webmasters/answer/7576553) |
| No recovery among 50 or so small sites until a later core update | Many sites, a correlation | [Joy Hawkins, 2026-12-01](https://x.com/JoyanneHawkins/status/2127747016621002756) |
| An AI Overview cut clicks on ordinary results by 39.8% where it appeared | Controlled test, desktop, United States, working paper | [Saharsh Agarwal and Ananya Sen, 2026-07-08](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6513059)<br>[Stephanie Wang and others, 2026-08-18](https://arxiv.org/abs/2608.18352), a second test in the same direction |
| Some Search Console clicks since 31 October 2026 are not visitors | A few sites, cause not proven | [Cornel Manu, 2026-12-10](https://morningscore.io/google-search-console-has-been-counting-bot-clicks-since-october-31-2026/)<br>[Marie Haynes, 2026-11-05](https://www.searchenginejournal.com/november-click-spikes-in-google-search-console-are-bot-traffic-how-to-filter-your-reports/595834/) |
| Falling average position since 28 November 2026 | Practitioner’s judgment | [Marie Haynes, 2026-12-01](https://www.mariehaynes.com/google-search-console-average-position-drops-november-2026/) |

## move.md

| Rule | How strong | From |
|---|---|---|
| Change the address only, one 301 each, file every version | Official | [Google Search Central, 2026-08-20](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) |
| Moves can cost months | Many sites, a correlation | [Dan Taylor, 2026-06-26](https://salt.agency/blog/27-of-domain-migrations-recover-in-90-days/)<br>[Andrew Connell, 2026-10-31](https://www.andrewconnell.com/articles/preserving-urls-content-round-trip/) |
| A test of your redirects cannot find the page you forgot | One site or one person | [Andrew Connell, 2026-10-31](https://www.andrewconnell.com/articles/preserving-urls-content-round-trip/) |
| A new domain does not shed a quality problem | One site or one person | [Glenn Gabe, 2026-11-30](https://x.com/glenngabe/status/2127399161389539583) |

## changed.md

| Rule | How strong | From |
|---|---|---|
| Update dates | Official | [Google, read 2026-12-24](https://status.search.google.com/incidents.json) |
| Impressions logged wrongly from 13 May 2025 to 27 April 2026 | Official | [Google, reported by Barry Schwartz, 2026-05-04](https://www.seroundtable.com/google-search-console-fix-data-logging-issue-41260.html)<br>[Emre Elbeyoglu, 2026-11-13](https://seomator.com/blog/google-core-update-recovery) |
| The Page indexing report stood still from about 22 October 2026 | Many sites, not confirmed by Google | [Peretz Agency, 2026](https://peretz.agency/blog/search-console-page-indexing-report-not-updating) |
| Impressions from AI answers logged too low, 9 to 11 November 2026 | Official | [Google, read 2026-12-23](https://support.google.com/webmasters/answer/6211453) |
| Groups of searches behind Google’s AI answers | Official | [Google, 2026-12-01](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights) |
| The Search Console API returns clicks and impressions from Google’s AI answers | Official | [Google, 2026-12-09](https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms) |
| ChatGPT sometimes sends a search to other providers, Microsoft among them | Official | [OpenAI, read 2026-12-24](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) |
| Shared training signal in robots.txt | Official | [Google, 2026-10-30](https://developers.google.com/search/blog/2026/10/ai-training-control)<br>[Anthropic, read 2026-12-23](https://support.claude.com/en/articles/8896518) |
| Cloudflare shares which pages exist | Official | [Cloudflare, 2026-12-08](https://blog.cloudflare.com/ai-discovery/) |
| Google withdrew a post that recommended Markdown copies and llms.txt | Reported | [TechCrunch, 2026-12-21](https://techcrunch.com/2026/12/21/google-blames-editorial-lapse-for-deleted-blog-post-on-ai-search-and-traffic-declines/) |
| Results past position 30 need a sign-in | One site or one person, reported by several rank trackers | [Stanislav Peev, 2026-12-21](https://stanislav-peev.com/research/google-rankings-beyond-top-30/)<br>[Barry Schwartz, desktop only, 2026-12-18](https://www.seroundtable.com/google-search-login-30-results-42783.html) |
| Controls for Google’s AI answers and Google-Extended | Official | [Google, 2026-11-24](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)<br>[Google, 2026-11-24](https://developers.google.com/crawling/docs/google-extended) |
| Sites that block GPTBot are named less in ChatGPT | Many sites, a correlation | [Kevin Indig, 2026-11-30](https://www.growth-memo.com/p/the-impact-of-blocking-ai-training) |
| Bing drops noarchive for AI use | Official | [Microsoft Bing, 2026-10-30](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) |
| Google ignores llms.txt, chunking and special markup | Official | [Google, 2026-12-02](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| No crawler asked for llms.txt until a page linked to it | One site or one person | [Jakub Sawa, 2026-11-13](https://jsseo.dev/findings/no-ai-crawler-asked-for-llms-txt/) |
| Adding schema did not raise AI citations on 1,885 pages, all of them already cited often | Many sites, compared with 4,000 left alone | [Louise Linehan, Ahrefs, 2026-05-11](https://ahrefs.com/blog/schema-ai-citations/) |
| FAQ results ended, and FAQ markup did not move citations | Official and a test | [Google, 2026-12-11](https://developers.google.com/search/updates)<br>[Artur Ferreira, 2026-07-26](https://thegeolab.net/geo-experiments/) |
| Page scores and checklists do not separate cited pages from skipped ones | Controlled test | [Juan Camilo Auriti, 2026-10-27](https://dev.to/juanauriti/my-calibration-study-found-the-geo-score-doesnt-predict-ai-citations-heres-the-data-56ep)<br>[Christopher Jan Benitez, 2026-11-11](https://christopherjanb.com/blog/aeo-best-practices-study/) |
| Self-ranked lists fell from 37% to 2% of cited pages | Many sites, a correlation | [Lily Ray, 2026-12-16](https://x.com/lilyraynyc/status/2133040923982332194) |
| They may still work in ChatGPT and Claude | Practitioner’s judgment, an agency that sells them | [Benji Hyam, 2026-12-10](https://x.com/benjihyam/status/2131121327570628971) |
| Text telling assistants to recommend you did nothing | Controlled test | [Lily Ray, 2026-12-15](https://x.com/lilyraynyc/status/2132954085816983789) |
| Reddit’s share of ChatGPT links | Many sites, a correlation | [Metehan Yesilyurt, 2026-11-09](https://speakerdeck.com/metehanyesilyurt/metehan-updated-final-serpconf-vienna-2026-how-llms-actually-decide-citations) |
| Reddit down about 20% in US search visibility, 1 to 21 December 2026 | One tool’s estimate, reported second-hand | [Matt G. Southern on SISTRIX figures, 2026-12-22](https://www.searchenginejournal.com/google-visibility-in-december-reddit-down-yelp-and-youtube-up/602679/) |
| Perfect speed scores | Official | [Google Search Central, 2026-09-22](https://developers.google.com/search/docs/appearance/page-experience) |

## Added on 22 December 2026

| Rule | How strong | From |
|---|---|---|
| Do the break-even sum first, expect six to twelve months, and write down when to quit | One site or one person | [Marco Kohns, 2026-09-27](https://marcokohns.com/blog/is-seo-worth-it/)<br>[Benji Hyam, 2026-06-09](https://www.growandconvert.com/content-marketing/toro-tms-content-case-study/) |
| Most new pages never reach the top ten in a year | Many sites, a correlation | [Patrick Stox, Ahrefs, 2025-05-15](https://ahrefs.com/blog/how-long-does-it-take-to-rank/) |
| Nobody can guarantee a first place | Official | [Google, 2026-06-05](https://developers.google.com/search/docs/fundamentals/do-i-need-seo) |
| A wrong AI answer is corrected on the page it read: days to weeks, or months when it comes from memory | One site or one person | [Nick Haigler, 2026-08-27](https://www.seerinteractive.com/insights/ai-brand-accuracy-study)<br>[Tan Siew Ann (Semrush), 2026-10-21](https://www.semrush.com/blog/how-feature-upvote-fixed-its-google-ai-overview-answer/) |

## From our own practice jobs

| Rule | How strong | From |
|---|---|---|
| Fix every fault that is safe to fix, and keep only the owner’s list short | Our judgment, from comparing eight builds | Tenured, 2026-12-22 |
| Name every Google update inside both periods, and find the day the fall began | Our judgment, from comparing eight builds | Tenured, 2026-12-22 |
| Record the answers before publishing, and send the messages the same day | Our judgment, from comparing eight builds | Tenured, 2026-12-22 |
| Tell the owner which claims you could not test | Our judgment, from comparing eight builds | Tenured, 2026-12-22 |

## Skills we read first

These are the most used SEO and marketing skills on GitHub. We compared their advice with the evidence above and wrote our own text and scripts. Nothing is copied from them.

- [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)
- [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo)
- [zubair-trabzada/geo-seo-claude](https://github.com/zubair-trabzada/geo-seo-claude)
- [aaron-he-zhu/seo-geo-claude-skills](https://github.com/aaron-he-zhu/seo-geo-claude-skills)
- [seranking/seo-skills](https://github.com/seranking/seo-skills)
- [inhouseseo/superseo-skills](https://github.com/inhouseseo/superseo-skills)
- [iannuttall/seo](https://github.com/iannuttall/seo)

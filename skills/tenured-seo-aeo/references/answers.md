# Getting named by AI assistants

Being cited and being named are different jobs. In a study of 3,981 appearances, 62% were links to a site the answer never named.

- **A narrow question:** your own page that fits it is the best way to a name. ChatGPT named one software company in 73% of the answers that cited its own page, and 6% of those that cited somebody else's page about it.
- **A broad "best" question:** names come from the lists and reviews others publish.

## Ask first
Write ten questions a buyer would ask just before choosing, in their words, some with a place, a size or a budget. Take them first from what engines already show: the groups of AI searches in Search Console, if this site has them, and the sampled searches in Bing Webmaster Tools. Make one "What is [business]?" If that answer describes somebody else, fix it before the rest.

Start with the assistant the customers mention most. Run each question five times, signed in, from the same city, each in a new Temporary Chat set to Unpersonalized, which turns off memory, custom instructions and plugins. Signed out, ChatGPT searched the web on about 10% of prompts, against 50% signed in.

That is about an hour of the owner's time. With less, take three questions and call it a look, not a measurement. Your own web search is not ChatGPT. Use it to see which pages exist, and say so.

For each question note how often the business was **named** (recommended, or advised against), the **exact pages cited** and **who was named instead**:
`npx -y tenured seo log example.com answer "Who does payroll for restaurants?" --from ChatGPT --named 2/5 --cited "addresses" --instead "Toast, Gusto"`

Do this before anything is published, or there is nothing to compare with.

## Then work on what is missing
**Never read.** `npx -y tenured seo site` shows robots.txt rules and text that needs scripts. It only borrows the crawlers' names, so a clean result does not prove they get in: on Cloudflare the borrowed names passed while the real ChatGPT and Bing were refused. Have the owner ask the assistant to open the page with an ending never used before, such as `?check=1223`, and quote the price and the last sentence. Send every fact in the HTML, because ChatGPT, Claude and Perplexity miss text that scripts add.

**Read, not cited.** Put the answer in the title, the main heading and the first sentence, and the conditions in plain text on one page. See page.md.

**Already cited.** Leave that page mostly as it is. Correct only what is wrong, and put the new work into a separate page for the buyer's situation. One consultant lightly edited his most cited page, and Perplexity went from citing him in 20 of 66 answers to 3 of 66. The cause is not known.

**Cited, not named.** Publish a page for the situation the buyer is in, their obstacle first and their trade second, and name yourself in the answer: "Who can move a dental practice to new payroll mid-year?" then "Northside Payroll does this for practices of 5 to 60 people…". The best documented case is small: Perplexity named a consultant on 1 of 14 questions, on 7 two weeks after such pages, and on 5 a month later. Claude hardly moved. Say that when you suggest it.

**Rivals named from lists.** Collect the pages the answers cite that name rivals and not you. For each, write the message to its author: which entry is out of date or missing, the facts for a new one, where to check them, and something they can try without a call. Ten good ones beat a hundred directories. Offer no payment for a link that passes ranking credit. These go out the same day, because they do not wait for the site.

**Giants everywhere.** Choose a narrower question.

## Make the facts agree
Take ten facts that decide a purchase, such as price, places, hours and limits. Compare them across the home page, pricing, documentation, structured data and outside profiles, and fix from one source of truth. Where the brand name and the domain differ, say on the site which address is official.

For ChatGPT, an eligible owner can claim the business in OpenAI's Business Hub, correct its details, and see how often ChatGPT cited or linked it and the clicks. OpenAI says a claim does not raise visibility. Turn off "Publish automatically", or a chat agent for the business can go live after three days.

## By engine
- **ChatGPT:** OpenAI names three things that decide the order: how closely a page matches the question, how recent it is where that matters, and whether it does what the person is trying to do.
- **ChatGPT, free:** mostly its own index, so title and first lines count. OAI-SearchBot decides whether you are in it.
- **ChatGPT, paid and thinking:** mostly Google's results, so ranking helps.
- **Google AI Overviews and AI Mode:** page one matters. Position 1 was cited 69% of the time, position 10 20%. Make a video only if the answer already shows videos.
- **Perplexity:** cites the most providers' own sites, but in one test it named only big brands where ChatGPT and Gemini named small ones.
- **Claude:** hard to move. Publish the price: without one it went to a third party in 45% of pricing questions, with one in 18%.

## An answer gets the business wrong
Nobody can edit an answer, so correct what it read. Ask the question five times, save the wrong sentence and its links. Then in this order: the owner's own old pages, the listings they control, Business Hub included, a message to whoever runs the others. State the right fact in one full sentence near the top of a page. One agency's estimate is days to weeks when a page is the source, and months when no link is given, which points to the model's memory. Send the report button too, and rely on none of it. A false claim of a crime or fraud is for a lawyer.

## Local businesses
Start with the Google Business Profile, because it and the reviews decide the map: the most exact true main category, opening hours unless they work only by appointment, the same facts as the site. A trade run from home hides its address and lists its towns, because Google requires it.

Ask every customer for a review the day the job ends, happy or not. Offer nothing for it and do not suggest what to write, because Google bans both. Ask past customers a few a day: ten reviews in one day, or a code on the counter, can get new ones blocked for 30 days.

Then find the directory pages that already rank for the service and town, and check you are on that very page. Then one page per service with its own prices and jobs. Evidence here is thin.

## Judge it
Same questions, same settings, once a month, five runs each. The record adds them up and says whether the change is larger than chance: out of fifty answers, fewer than ten is no clear change. Show each question's count, because two questions can make the whole jump, and believe a change when it holds the next month. A site nobody touched was cited in anything from 0% to 20% of answers within five days.

Analytics filed 18 of 24 test clicks from assistants as Direct, so ask new customers how they found you. For clicks from Google's AI answers see "Reports" in changed.md.

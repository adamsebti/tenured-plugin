# Traffic fell

Do not edit a page until you know which of these it is.

## 1. Is it real?
Check the dates against Google's own changes in [changed.md](changed.md). Wait three days for the newest numbers to settle. Look at your own country only. Set Search Console clicks beside visits from Google in analytics, page by page. Search Console down and analytics steady points to Google's reporting. The reverse means the site's tracking broke. Compare with the same weeks last year if the trade has seasons.

## 2. Is something broken?
Run `npx -y tenured seo site https://example.com`. A noindex, a robots rule, a canonical to the home page, server errors or a lost redirect explains a cliff better than any update. The tool cannot see a penalty or a hacked site, so have the owner open Manual actions and Security issues in Search Console. Ask what was released that week. Fix this first, whatever else is true. If somebody hid a page on purpose, leave it hidden and ask.

Find the day the fall began in the daily figures. List what happened in the week before it: a release, a Google update, a holiday. Two causes can overlap, so give each page its own.

## 3. What kind of loss?
In Search Console set Compare, export, and run `npx -y tenured seo queries export.zip --brand "name"`. It sorts the losses.

- **Ranks lower.** Open the pages now above it. Write down what each has that this one lacks. No reason found means the gap is probably links or trust, and a rewrite will not close it.
- **Same place, fewer searches.** Demand fell. Leave the page.
- **Same place, fewer clicks.** Something above it takes the click: an AI answer, a map, an advert. In a randomized test with 1,065 people in the United States in early 2026, an AI Overview cut clicks on ordinary results by 39.8% where it appeared. That is a desktop average, so it can explain a fall but not size yours. Look at the results page. If you cannot, tell the owner what to search and what each answer means: an advert or an AI answer on top, leave the page; nothing new there, try another title.
- **Only your name fell.** Demand for the brand, or Google's change to what counts as branded.
- **Gone, or not reported.** An export turns missing values into 0. Check the page in URL Inspection. Indexed: look the search up in Search Console itself. Not indexed: back to step 2.
- **Long searches written like instructions** come from tools, not people. Leave them out and say so.

## 4. Was there an update?
See changed.md for dates, and name every update that falls inside the two periods, not only the last. Compare a full week that starts a week after the end with a week before the start. A drop on the same day does not prove the update did it. A spam update calls for an honest look at Google's spam policies: mass pages, rented sections, paid links.

## 5. Decide page by page
Split the loss by kind of page first. In the November 2026 update general blog posts lost while pages that sell gained. Then ask of each page: did these searches bring customers?

- **Keep** pages that do their job, even at lower traffic.
- **Rebuild** pages buyers need that others now answer better. Change the substance. A new date alone does nothing.
- **Merge** pages that share the same searches into the one that is already indexed, and redirect.
- **Remove** pages off your subject. First look in Bing Webmaster Tools, AI Performance: if AI answers cite the page and it suits the business, keep it. With links or visits from people who matter: keep, or redirect to something on the same topic. With none of these: 410.

A consultant who follows more than 50 small sites hit across the whole domain saw none recover until a later core update. So start now, and tell the owner it can take months.

Stop after two rounds that change nothing. Give the page three to four weeks each time.

## 6. Hand over
One line on the cause with its evidence, or "not known" and what would settle it. The pages in four groups. What you repaired. Log each change, then give the date to look again.

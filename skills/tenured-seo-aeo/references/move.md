# Moving to a new domain or new addresses

Say this first: plan for months of lower search traffic, even if the move is done well. In one agency's study of 1,052 moves the middle one took 304 days to regain its traffic, and about four in ten took more than a year. Avoid the busiest season, and January 2027, when a core update is due. If the reason is only taste, staying is cheaper. A new domain does not shed a quality problem: one site surged after its move and crashed in the next core update. Change the address only. Design, text and structure wait until it has settled.

## Before
1. **List every old address.** Join the old sitemap, a crawl (`npx -y tenured seo site https://old.example --pages 500` writes every page to `pages.csv` and prints where), Search Console pages, analytics landing pages and the pages other sites link to. A test of the redirects you wrote cannot find the page you forgot.
2. **Map each to the page that replaces it.** What has no replacement ends in 404 or 410. Never send the rest to the home page, because Google treats that as missing.
3. **Find old names in the code**: canonicals, sitemap, language links, structured data, emails, feeds, sign-in return addresses, robots.txt.
4. Keep the old domain for years, not months.

## The day
- One 301 from each old address straight to its new one. No tracking tags on it. No chain through http or www.
- A small or medium site moves all at once.
- New sitemap with new addresses only. Links inside the site point at the new addresses.
- The owner opens Search Console: verify the new domain and every old form (root, www, subdomains) under one Google account, then file Change of Address on each old form.
- Keep the old domain's certificate working, or visitors see a warning before the redirect.
- Update profiles, directories and the best outside links by hand.

## Check
`npx -y tenured seo site https://new.example --moved old-urls.txt` opens every old address in the file and names those that fail, chain, land on the home page or use a temporary redirect. Then run it on the new site as usual. Repeat both every week for two months. Each time, take the old addresses that answered 404 from the host's log and add them to the file, because the list cannot show what it lacks.

Log the move with `npx -y tenured seo log example.com did "*" "Moved from old.example" --live today`. Watch old and new together: total clicks, and new pages one by one in URL Inspection. Keep the redirects for at least a year. ChatGPT was still citing an old address nearly three weeks after it was redirected.

# Google Search Console for vishalk.com

**Why:** Search Console is how you see **what Google indexed** and **which queries** showed the site. Google Analytics does not answer that.

**You need:** A Google account. Ability to add a **TXT** record on the `vishalk.com` zone in Cloudflare (Domain property).

Official sources:

- [Add a website property](https://support.google.com/webmasters/answer/34592)
- [Verify site ownership](https://support.google.com/webmasters/answer/9008080)
- [Sitemaps report](https://support.google.com/webmasters/answer/7451001)
- [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [URL Inspection tool](https://support.google.com/webmasters/answer/9012289)
- [Page indexing report](https://support.google.com/webmasters/answer/7440203)
- [Site names](https://developers.google.com/search/docs/appearance/site-names) (generic names, `alternateName`, www vs apex)

Open: [https://search.google.com/search-console](https://search.google.com/search-console)

## Step 1 — Add a Domain property `vishalk.com`

**Do:** Property selector → **+ Add property**. Choose **Domain** and enter `vishalk.com` (no `https://`, no `www`).

**Why Domain, not URL-prefix:** A Domain property includes http/https and www/non-www in one place ([property types](https://support.google.com/webmasters/answer/34592)). You still want the Cloudflare 301 so Google’s canonical is the apex; Domain just means you do not miss www leftovers.

**Done when:** Search Console shows the verification screen and asks for a **DNS** record. Domain properties **only** verify via DNS ([verification methods](https://support.google.com/webmasters/answer/9008080)).

## Step 2 — Verify with a DNS TXT record (Cloudflare)

**Do:** Follow Search Console’s TXT instructions ([DNS record section](https://support.google.com/webmasters/answer/9008080)):

1. In the verification popup, choose **TXT**.
2. Copy the value (looks like `google-site-verification=…`).
3. Cloudflare → **DNS** → **Records** → **Add record** ([create DNS records](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/)):
   - Type: **TXT**
   - Name: `@` (zone apex)
   - **Content:** the **exact** Search Console string (`google-site-verification=…`). Google Help calls this Value; Cloudflare’s field is Content.
   - Do not look for a proxy toggle on TXT.
4. Wait until the record is public. Check with [Google Admin Toolbox Dig](https://toolbox.googleapps.com/apps/dig/) → `vishalk.com` → **TXT** ([Google’s own check](https://support.google.com/webmasters/answer/9008080)). If Search Console lists the wrong registrar, choose **Any DNS provider**.
5. Back in Search Console, click **Verify**.

If verification fails immediately, wait (Google says it can take **up to two or three days** for a new DNS record) and try again. **Leave the TXT record in place** after success or you will lose ownership.

**Done when:** The property opens and is verified. Keep the TXT record forever.

## Step 3 — Submit `https://vishalk.com/sitemap.xml`

The file is already on the site and listed in `robots.txt`. Google can discover it that way, but the **Sitemaps report only lists sitemaps you submit** in Search Console or via the API ([Sitemaps report](https://support.google.com/webmasters/answer/7451001)). Submit so you can see **Success** vs **Couldn’t fetch**.

**Do:**

1. Confirm the sitemap is fetchable: `curl.exe -sS -o NUL -w "%{http_code} %{content_type}\n" https://vishalk.com/sitemap.xml` → **200** and `application/xml`.
2. Search Console → **Sitemaps**.
3. Paste `https://vishalk.com/sitemap.xml` (or `sitemap.xml` if the box already has the origin) → **Submit** ([steps](https://support.google.com/webmasters/answer/7451001)).

Submitting is a **hint**, not a guarantee Google will crawl every URL ([Search Central](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).

**Done when:** The Sitemaps report row is **Success** (may take a while). If it is **Couldn’t fetch**, open the row and fix what it names.

## Step 4 — Inspect the homepage

Enter `https://vishalk.com/` in [URL Inspection](https://support.google.com/webmasters/answer/9012289). Run **Test live URL**. Check that Google can crawl the page, that indexing is allowed and that the declared canonical URL is the homepage. After publishing a significant change, request indexing once.

The sitemap contains one URL by design. Old pages such as `/work`, `/about` and `/contact` redirect to sections of the homepage. A redirect notice in the Pages report is expected for these URLs.

## Step 5 — Verify identity and previews

- Use the [Rich Results Test](https://search.google.com/test/rich-results) to check the profile page and its main person. Use the [Schema Markup Validator](https://validator.schema.org/) for the broader graph.
- Confirm Googlebot can retrieve the homepage, Googlebot-Image can retrieve `/vishal.svg`, and the icon works at small sizes. Google [recrawls favicons](https://developers.google.com/search/docs/appearance/favicon-in-search) on its own schedule.
- Inspect the homepage in [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) after a card update. LinkedIn caches previews separately from the browser.
- Use **Performance → Search results → Queries** to track searches for the domain and name. The [Analytics guide](./google-analytics-4.md) covers visits and outbound links.

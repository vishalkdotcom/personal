# Google Analytics 4 on vishalk.com

The portfolio has one homepage. Visits to Experience and App finder move within that page. Expect most landing-page traffic to appear under `/`.

## Check the production tag

The production measurement ID comes from `VITE_GOOGLE_ANALYTICS_ID` in `wrangler.toml`. An empty value disables the tag. In GA4, check that the web stream uses the same measurement ID. Visit the production homepage with tracking allowed and verify the page view in [Realtime](https://support.google.com/analytics/answer/9271392).

## What visitors do

- Use **Reports → Acquisition → Traffic acquisition** and **Session source / medium** to compare referrals.
- With [enhanced measurement](https://support.google.com/analytics/answer/9216061) enabled, inspect the `click` event and its `link_url` for outbound project links. Cross-domain configuration can affect which domains count as outbound.
- Check `file_download` for resume PDF clicks. That event records a click and cannot confirm a completed download.
- Use [Google Search Console](./google-search-console.md) to see the queries that led to the site. Analytics records visits where the tag ran.

# vishalk.com

A one-page Astro portfolio. Illustrated project boxes link to the apps, experience sits on the homepage, and a radio lets visitors explore eight picks from awesomeapps.org. Email and Resume are direct links.

## Local development

Use Node 24 and Bun 1.3.14.

```sh
bun install --frozen-lockfile
bun dev
```

Run `bun check`, `bun lint`, `bun run format:check` and `bun run test`. Tests build the site and use Playwright. Install Chromium with `bunx playwright install chromium` if needed. Use `bun run preview` for the static output. Cloudflare Functions run separately from Astro preview.

## Editing the site

- Edit the shelf and experience in `src/projects.ts`. Match each project ID to an illustration in `src/pages/index.astro`. Visitors can follow the links without JavaScript.
- Edit the radio presets in `src/apps.ts`. The display, controls and text fallback are in `src/components/Radio.astro`.
- Keep the same public scope in HTML, Markdown, the text index and the PDF. Private notes, client screenshots and internal research details stay out of the build.
- Typography, colours and sizing live in `src/styles/base.css`. Component styles are split by feature.
- Edit `resume/index.html` and run `node scripts/resume.mjs` to regenerate `public/vishal-cv.pdf`. This requires Playwright Chromium. The generator checks the page count. Inspect the PDF after edits.
- Edit public identity, links and search copy in `src/profile.ts`. The homepage adds its canonical URL, social tags and linked Schema.org entities in `src/components/ProfileHead.astro`. The 404 page stays out of search results.
- Edit `public/vishal.svg` and run `node scripts/icons.mjs` to regenerate the multi-size ICO, PNG and Apple icons.
- After changing the cover art, name or typography, run `bun run build` and `node scripts/social-card.mjs` to regenerate `public/vishal-kumar.png`. Check the centered square crop as well as the full 1200 × 630 image. Rebuild after generating assets.
- The Pages middleware redirects old document URLs to homepage sections, the PDF or the Markdown index. The production output contains no previous project pages.

## Deploy

Cloudflare Pages (Git builds):

- Build command: `bun install --frozen-lockfile && bun run build`
- Output directory: `dist`
- Config: `wrangler.toml` (`pages_build_output_dir = "dist"`)
- Build env in committed `wrangler.toml` `[vars]`: `SKIP_DEPENDENCY_INSTALL`, `BUN_VERSION`, `VITE_*` (dashboard-only vars do not feed the pre-build install when this file exists)
- Agent gateway: `functions/_middleware.ts` + `public/_routes.json` (`/*`, assets excluded)
- Contact uses a direct email link. The retired contact endpoint returns HTTP 410 without processing submissions.
- `public/robots.txt` declares crawler preferences. `bun scripts/verify-agent-readiness.mjs https://vishalk.com` checks the deployed site. Changes to zone protections are managed separately from deploying the portfolio.

The Astro build writes HTML, Markdown, a sitemap and a text index in `dist`. The Pages middleware redirects retired URLs and serves Markdown on request.

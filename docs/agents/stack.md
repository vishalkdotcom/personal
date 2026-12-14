# Portfolio stack

Astro 7, strict TypeScript, native CSS layers and small browser scripts. Run with Node 24 and Bun. See the root README for local commands.

The single homepage uses links to the products and the resume. The same public project and experience data feeds Markdown and llms.txt. The sitemap contains only the homepage.

## Deploy

- Cloudflare Pages static output: `dist/` (`wrangler.toml` `pages_build_output_dir`).
- Git build command: `bun install --frozen-lockfile && bun run build`. Non-secret build env (`SKIP_DEPENDENCY_INSTALL`, `BUN_VERSION`, `VITE_*`) lives in committed `wrangler.toml` `[vars]` — dashboard-only vars are not applied to the pre-build install when this file is present.

- The Pages middleware redirects retired URLs and handles Markdown negotiation. Assets use `public/_routes.json`.
- Contact is a direct email link. This build has no email delivery service or runtime mail secrets.
- Keep public build settings in wrangler.toml. A blank analytics ID disables analytics. Set VITE_HIRE_SIGNAL to false to hide footer availability.
- Vitest covers request handling and Playwright checks the built site, including direct project links and radio alternatives with JavaScript disabled.

# AGENTS.md

Personal portfolio for [vishalk.com](https://vishalk.com): a single Astro homepage with direct links to projects and a downloadable resume.

Use Bun (not npm or yarn).

Non-standard commands:

- `bun check` — Astro and TypeScript (`astro check`); type SoT, not the linter
- `bun run test` — Vitest, Astro build and Playwright (`bun test` is Bun's runner, not this script)
- `bun lint` / `bun format` — oxlint + Prettier
- Lefthook pre-commit — staged Prettier + oxlint only (`bun install` / `prepare` installs hooks; not full check/test)

Domain terms live in `CONTEXT.md`. For how to use domain docs and ADRs, see `docs/agents/domain.md`.

Issue tracking is Obsidian vault `pro` (Project → Spec → Ticket), not GitHub Issues or `.scratch/`. See `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, and the project skill `pro-vault`.

For Astro / build / deploy constraints, see `docs/agents/stack.md`.
For the SvelteKit perf cutover baseline, see `docs/agents/perf-baseline.md`.

`/ship` runs the Ship Review Gate (fix-in-loop before commit); details in `.agents/skills/ship/`.

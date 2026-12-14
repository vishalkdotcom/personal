# Shared shell chrome

Harness rule for agents: **one home per shared App Shell surface — extend it, do not fork a parallel copy.**

This is process law for `/ship` and reviews. It is not product copy and does not change visitor-facing behavior by itself.

## Rule

When you add or change chrome that several Modes or Work Cases share (rail sections, shell CTAs, nav, layout chrome, theme entry, hire/availability surfaces), edit the **existing** locus. Do not introduce a second near-duplicate implementation or divergent copy string “just for this Mode.”

Page-specific content stays on its page. The shared control or section itself stays singular.

## Current loci

Update this list when a locus moves or consolidates.

| Surface | Where it lives today |
| --- | --- |
| Header, navigation, availability, footer and metadata | `src/components/Site.astro` |
| Contact address | `src/contact/content.ts` |
| Project and experience summaries | `src/projects.ts` |
| Radio presets | `src/apps.ts` |
| Global styles and responsive chrome | `src/styles/base.css` and `src/styles/layout.css` |

## Reviewers

Enforce this under the Ship Review Gate (severity and fix-in-loop live there).

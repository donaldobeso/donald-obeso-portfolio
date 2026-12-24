# Donald Obeso Portfolio Roadmap

High-level guide to **what** we are building. Detailed step-by-step **how** tasks live in `docs/plans/` (generated from [001-initial-spec.md](specs/001-initial-spec.md)).

## Current Roadmap (v1 — Spec 001)
1. **Design Blueprint & Tokens** — Google Stitch screens for Concept 1 (Kinetic Blueprint) → `DESIGN.md` → OKLCH palette and Fontshare typography setup.
2. **Foundation & Content Portability Layer** — Astro 7 + Tailwind CSS v4 + Vercel adapter scaffold, provider-neutral `src/lib/content/` boundary, Sanity schemas with optional profile slots, and `scripts/export-content.mjs`.
3. **Core Portfolio Experience** — Hybrid home layout (`/`), hero and proof-first bio, curated tech stack with animated SVG pipeline, optional contact links, `⌘K` quick-jump bar, and Tier 1 Motion islands.
4. **Two-Tier Project Showcases & GitHub Auto-Sync** — Flagship guided walkthroughs (`KleenTech` 5-role tour using the 10 curated repo screenshots + `ignition-kit` CLI profile explorer), `/projects` categorized archive, and concise compact views for standard `portfolio`-tagged repos.
5. **In-Site Studio, Security & Automation** — Embedded `/studio` with Visual Editing, `POST /api/revalidate`, CSP/HSTS headers, GitHub Actions CI + daily sync cron, and full 4-stage verification.
6. **Production Launch & Free Custom Domains** — Vercel Hobby production deploy, GitHub Student Developer Pack `.me` (Year 1, auto-renew off), and manual `donaldobeso.is-a.dev` backup PR.

## Next (v2 — Post-Launch Additions)
- Experience, Education & Certificates section (with verifiable credential links).
- Services / Freelance availability & development process section.
- Automated Lighthouse and `axe` CI performance/accessibility budgets.

## Later (v3+ — Optional & Companion Projects)
- Optional database migration showcase swapping `src/lib/content/` from Sanity to Neon Serverless Postgres + custom GitHub OAuth `/admin`.
- Companion repository: Website Uptime Monitor + Automated Build & Test Pipeline monitoring the live portfolio URL.

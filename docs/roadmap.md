# Donald Obeso Portfolio Roadmap

High-level guide to **what** we are building. Detailed step-by-step **how** tasks live in [docs/plans/001-portfolio-v1.md](plans/001-portfolio-v1.md) (aligned with [001-initial-spec.md](specs/001-initial-spec.md)).

## Current Roadmap (v1 — Spec 001)
1. **Foundation, Sanity Schemas & Seed Data** — Astro 7 + Tailwind CSS v4 + Vercel adapter scaffold, provider-neutral `src/lib/content/` boundary (`@sanity/client` isolated in `sanity.ts`), Sanity schemas (`siteProfile` with optional nullable slots, `stackGroup` for Skills, `project`), 4 seeded projects, and edge `Cache-Control` middleware.
2. **Kinetic Blueprint Home & Navigation** — Smoked charcoal-indigo 2-column hero (`CEBU, PH · UTC+8`, `ignition-kit` spotlight card) transitioning to warm stone-alabaster showcase, `DO` SVG favicon, Skills & Tech Stack section with animated SVG pipeline, magnifying-glass **`Search`** quick-jump dialog, optional contact footer, and lazy-loaded `motion` islands.
3. **Two-Tier Project Showcases** — Flagship guided walkthroughs (`KleenTech` 5-role tour using 10 vendored WebP screenshots + `ignition-kit` interactive CLI profile explorer), categorized `/projects` archive, `Prev / Next` project links, and concise compact views for standard projects (`StudySync`, `pet-adoption-system-vb-net`, and future additions).
4. **Security Headers, CI, Verification & Launch** — Split public vs. `/studio` CSP headers in `vercel.json`, SHA-pinned CI workflow, desktop + mobile Playwright and `axe` verification, Sanity dataset seeding (`415z4r4v`), Vercel Hobby deploy (2 public env vars), free Year 1 `.me` (auto-renew off), and manual `donaldobeso.is-a.dev` PR.

## Next (v2 — Post-Launch Additions)
- Experience, Education & Certificates sections (added in Sanity `/studio` once entries are ready).
- Services / Freelance availability & development process section.
- Automated Lighthouse and `axe` CI budgets.

## Later (v3+ — Optional & Companion Projects)
- Optional database migration showcase swapping `src/lib/content/` from Sanity to Neon Serverless Postgres + custom GitHub OAuth `/admin`.
- Companion repository: Website Uptime Monitor + Automated Build & Test Pipeline monitoring the live portfolio URL.

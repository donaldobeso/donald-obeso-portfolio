# Donald Obeso Portfolio v1 — Implementation Plan

**Goal:** Build and ship a fast, accessible, easy-to-navigate personal portfolio for Donald Obeso (Cebu, Philippines) with in-site editing at `/studio` as the single source of truth for profile, skills, and growing projects, tactile walkthroughs for flagship work, and a `$0` operating budget.

**Architecture:** Astro 7 (`output: 'server'`) on Vercel Hobby using standard edge `Cache-Control` headers (`s-maxage=300, stale-while-revalidate=86400`), Tailwind CSS v4 (Concept 1: Kinetic Blueprint dual-surface tokens), `motion@15.0.3` hydrated strictly on interactive islands, and embedded Sanity Studio at `/studio`. All `@sanity/client` imports and GROQ queries stay isolated inside `src/lib/content/sanity.ts` behind plain TypeScript types—zero GitHub auto-sync, zero custom revalidation APIs, zero preview-auth cookies, and zero webhooks.

**Tech Stack:** `astro@7.5.3`, `@astrojs/vercel@12.0.3`, `@astrojs/react@7.1.11`, `typescript@5.9.3`, `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5`, `react@19.3.1`, `react-dom@19.3.1`, `react-is@19.3.1`, `@sanity/astro@4.1.3`, `@sanity/client@8.18.0`, `sanity@7.1.0`, `styled-components@6.7.0`, `motion@15.0.3`, `lucide-react@1.96.0`, `vitest@5.1.2`, `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1`, `eslint@10.17.0`, `eslint-plugin-astro@3.2.3`, `typescript-eslint@8.77.0`, `prettier@3.10.3`, `prettier-plugin-astro@1.1.2`, `@astrojs/check@0.9.12`, `@types/react@19.3.4`, `@types/react-dom@19.3.0`, `@types/node@22.20.8`.

**Reference Documents:** [001-initial-spec.md](../specs/001-initial-spec.md), [001-astro-sanity-isr.md](../adr/001-astro-sanity-isr.md), [portfolio-guardrails.md](../../.agents/rules/portfolio-guardrails.md), [roadmap.md](../roadmap.md), [AGENTS.md](../../AGENTS.md). *(Task 1.1 updates those docs to match the simplified Sanity-only architecture approved in chat.)*

## What Changed From the Previous Draft

| Removed (Overkill for a Solo Showcase) | Kept / Upgraded |
| :--- | :--- |
| GitHub auto-sync, `portfolio` topic tag, CMS+GitHub merge rules, mock GitHub server, `GITHUB_USERNAME` / `GITHUB_READ_TOKEN` | **Sanity Studio (`/studio`)** manages profile, **Skills**, and all projects (4 initial + unlimited future entries in ~30 seconds each, no code edits) |
| Custom ISR bypass & cron (`POST /api/revalidate`, `VERCEL_ISR_BYPASS_TOKEN`, `REVALIDATE_SECRET`, `sync-projects.yml`, Sanity webhooks) | Standard CDN header: `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=86400` (published edits go live in <= 5 min, **0 secrets**) |
| Draft preview cookie auth (`/api/preview/*`, `@sanity/preview-url-secret`, `SANITY_VIEWER_TOKEN`, HMAC cookies, `presentationTool`, `auth.ts`) | Edit in `/studio`, click **Publish**, refresh. **2 public env vars** total on Vercel |
| `scripts/export-content.mjs` wrapper + unit test | Use Sanity's built-in `npx sanity dataset export production backups/backup.tar.gz` directly |
| Duplicate boilerplate test files (`api-routes`, `github-sync`, `export-content`, `bundle-isolation`, Lighthouse CI gate) | Focused `tests/unit/portfolio.test.ts` + 1 Playwright desktop/mobile E2E & `axe` suite |
| Cryptic `⌘K` nav label | Clear magnifying-glass **`Search`** button in top nav (still quietly supports `/` and `Ctrl+K` / `⌘K` shortcuts) |

## Global Constraints

- **Runtime & version floors:** Node `>= 22.23.4`, `astro >= 7.5.3`, `@astrojs/vercel >= 12.0.3`, `@astrojs/react >= 7.1.11`, `@tailwindcss/vite >= 4.3.5`, `@sanity/astro >= 4.1.3`, `motion >= 15.0.3`. Pin `typescript: "5.9.3"` (`typescript-eslint@8.77.0` requires `< 6.1.0` and `@astrojs/check@0.9.12` requires `^5.0.0 || ^6.0.0`; do not install TypeScript 7).
- **Vendor portability:** Import `@sanity/client` and run GROQ queries ONLY inside `src/lib/content/sanity.ts` (enforced by ESLint `no-restricted-imports`). UI components and Astro pages consume plain TypeScript types from `src/lib/content/types.ts`.
- **Single source of truth & room to grow:** Sanity stores `siteProfile` (singleton), `stackGroup` (**Skills & Tech Stack**, editable/expandable), and `project` (initial 4 seeded: `ignition-kit`, `KleenTech`, `StudySync`, `pet-adoption-system-vb-net`, plus future additions without schema or code changes). Experience and certificate schemas are intentionally deferred until Donald has entries to add.
- **Optional profile slots:** Keep `email`, `linkedinUrl`, `avatarUrl`, and `resumeUrl` nullable. Omit buttons, icons, and wrappers completely when `null` or empty. Zero hardcoded placeholder contact details or stats.
- **Two-tier project UX:** Render interactive walkthroughs (`detailTier: 'walkthrough'`) for flagship projects (`KleenTech` 5-role inspector across 10 locally vendored WebP screenshots under `public/images/projects/kleentech/`, and `ignition-kit` interactive file-tree & CLI profile explorer using real `profiles.json` data). Render clean zero-JS metadata views (`detailTier: 'compact'`) for concise repos (`StudySync`, `pet-adoption-system-vb-net`, and future compact projects) with zero empty screenshot carousels.
- **Visual direction (Concept 1 — Kinetic Blueprint):** Smoked charcoal-indigo hero (`#11131a` range) with crisp blueprint hairline grid, Cebu coordinates (`CEBU, PH · UTC+8`), and a 2-column layout (headline/bio left + real `ignition-kit` spotlight card right), transitioning cleanly into a warm stone-alabaster showcase (`#f4f2ec` range) with hairline dividers; minimal `DO` blueprint SVG favicon (`public/favicon.svg`); Fontshare fonts (`Clash Display`, `Satoshi`, `JetBrains Mono` — load only used weights); OKLCH neutral and amber-gold / cyan-teal accent scales; no pure `#000` on `#fff`; WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI); `4pt` spacing grid.
- **Motion budget (Tier 1):** Use Astro `<ClientRouter />` from `astro:transitions` (not deprecated `<ViewTransitions />`), `motion@15.0.3`, `BorderBeam`, `ArchitecturePipeline`, `QuickSearch`, and interactive walkthrough transitions hydrated via `client:visible` / `client:idle`. Transitions `<= 300ms` on GPU-composited `transform`/`opacity` only. Reset cleanly under `prefers-reduced-motion: reduce`. No WebGL/3D, no Lenis/GSAP, and no scroll-unmounting blanks that break `Ctrl+F`.
- **Bundle isolation & SEO:** Keep Sanity Studio strictly on `/studio` (`@sanity/astro@4.1.3` injects `prerender = false` for browser-history SPA routing) with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`. Public routes ship zero Sanity Studio JS. Do NOT install optional `@sanity/visual-editing-standalone`.
- **Security controls:** Pass all external/CMS URLs through `sanitizeUrl()` (`https:`, `mailto:`, single-leading-slash relative `/` only; rejects `javascript:`, `data:`, `vbscript:`, `http:`, `//`). Never use `dangerouslySetInnerHTML` on untrusted text. Keep client-side `astro:after-swap` scroll-reset logic in a Vite-bundled `<script>` (never `is:inline`). Define complete split public vs. `/studio` Content-Security-Policy (CSP), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` in `vercel.json`.
- **CI, git & pacing hygiene:** Pin GitHub Actions in `.github/workflows/` to verified 40-char commit SHAs (`actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` v7.0.1, `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` v7.2.0, `gitleaks/gitleaks-action@e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` v3.0.0) with minimum `permissions:`. Author commits as `Donald <208366675+donaldobeso@users.noreply.github.com>`. Keep `.github/workflows/secret-scan.yml` active. Enforce the Strict Single-Phase Gate: execute at most ONE phase per turn, verify, report removed/replaced vs. added changes, and wait for user approval before advancing.

---

## Scope Guard & Build-vs-Adopt Gate

- **Scope Guard:** Macro architecture, hosting, and visual direction are settled. Simplifying to Sanity-only + edge `Cache-Control` stays within the established single-app Astro + Sanity boundary.
- **Build vs. Adopt Decisions:**

| Capability | Decision | Justification |
| :--- | :--- | :--- |
| URL allowlist (`sanitizeUrl`) | Native (`< 20` lines) | Native `URL` parser; zero extra dependency |
| Project sorting & optional slot filtering | Native (`< 30` lines) | Simple pure array helpers |
| KleenTech PNG → WebP optimizer | Native script using Astro's `sharp` | Reuses existing dependency; shrinks 2.57 MB landing PNG |
| Portfolio framework, Studio & caching | Adopt `astro@7.5.3`, `@astrojs/vercel@12.0.3`, `@sanity/astro@4.1.3` | Spec baseline; patches 2026 advisories; uses standard CDN headers |
| Motion & icons | Adopt `motion@15.0.3`, `lucide-react@1.96.0` (named imports) | Smooth UI interactions hydrated lazily; no heavy 3D/GSAP |
| Testing & accessibility checks | Adopt `vitest@5.1.2`, `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1` | Patches Vitest advisories `<= 4.1.10`; deterministic unit + E2E + axe coverage |

---

## User Review Required

Approving this updated plan authorizes:
1. **Four streamlined phases (one phase per turn)** — each ends with automated checks and pauses for your approval before moving forward.
2. **Updating repo docs in Task 1.1** (`001-initial-spec.md`, `001-astro-sanity-isr.md`, `portfolio-guardrails.md`, `.env.example`, `AGENTS.md`) to match the simplified Sanity-only architecture (dropping GitHub auto-sync, custom ISR/preview APIs, webhooks, and `portfolio` topic tagging).
3. **Keeping live cloud steps in Phase 4** — seeding Sanity project `415z4r4v` (`production`) with your profile, 4 skill groups, and 4 projects, importing into Vercel Hobby with just 2 public env vars, and attaching free non-`.app` custom domains (`.me` Student Pack with auto-renew off + manual `donaldobeso.is-a.dev` PR per ToS Sec. 6).

*No files inside `donald-obeso-portfolio` have been edited yet.*

---

## File Structure Map

Target modularity guide: `~150–200` lines per executable file, grouped by responsibility.

| Path | Responsibility | Phase |
| :--- | :--- | :--- |
| `docs/plans/001-portfolio-v1.md`, `docs/specs/001-initial-spec.md`, `docs/adr/001-astro-sanity-isr.md`, `docs/roadmap.md`, `.agents/rules/portfolio-guardrails.md`, `.env.example`, `AGENTS.md`, `.gitignore` | Persist approved plan and align docs to simplified Sanity-only architecture | 1 |
| `package.json`, `tsconfig.json`, `astro.config.mjs`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `src/env.d.ts` | Toolchain, strict TS, Astro 7 + Vercel + Sanity config, lint/format/test config | 1 |
| `sanity.config.ts`, `sanity.cli.ts`, `src/sanity/schemas/{siteProfile,stackGroup,project,index}.ts` | Embedded Sanity Studio config (`structureTool`), CLI target config (`415z4r4v` / `production`), and 3 schemas | 1 |
| `scripts/seed-data/{siteProfile,stackGroups,projects}.json` | Deterministic seed baseline (nullable slots `null`, 4 skill groups, all 4 projects) | 1 |
| `src/lib/security/sanitize.ts` | `sanitizeUrl()` allowlist | 1 |
| `src/lib/content/{types,sanity,index}.ts` | Plain types, sole `@sanity/client` importer, public loader + deterministic sort + seed fallback | 1 |
| `src/middleware.ts` | Public `Cache-Control` edge cache, `/studio` `no-store` + `X-Robots-Tag`, baseline security headers | 1 |
| `tests/unit/portfolio.test.ts` | Focused unit suite: `sanitizeUrl`, sorting, seed integrity, env fail-fast, optional profile slots | 1–2 |
| `public/favicon.svg`, `src/styles/global.css`, `src/layouts/BaseLayout.astro` | `DO` blueprint SVG mark, Tailwind v4 OKLCH dual-surface tokens, Fontshare + `<ClientRouter />` shell | 2 |
| `src/lib/ui/profile-slots.ts`, `src/components/ui/{SectionHeader,Badge,ProjectCard,SiteNav,SiteFooter}.astro` | Shared UI primitives, clear `Search` trigger button, strict nullable-slot omission | 2 |
| `src/components/islands/{BorderBeam,ArchitecturePipeline,QuickSearch}.tsx` | Hydrated Tier 1 `motion` islands (`client:visible` / `client:idle`) | 2 |
| `src/pages/index.astro` | Short, scannable `/` with 2-column hero, featured work, more projects, skills, contact footer | 2 |
| `scripts/optimize-kleentech-screenshots.mjs`, `public/images/projects/kleentech/*.webp` | Converts 10 KleenTech repo PNGs to optimized WebP with recorded dimensions | 3 |
| `src/pages/projects/index.astro`, `src/pages/projects/[slug].astro`, `src/pages/404.astro` | Categorized archive, two-tier project detail route, custom 404 | 3 |
| `src/components/islands/{ScreenshotWalkthrough,CliProfileExplorer}.tsx` | KleenTech 5-role inspector & `ignition-kit` interactive file-tree/CLI explorer | 3 |
| `src/components/projects/{StackRationale,SafeBlockRenderer}.astro` | Numbered stack rationale cards and XSS-safe block renderer | 3 |
| `vercel.json`, `.github/workflows/ci.yml` | Complete split public vs. `/studio` CSP headers + SHA-pinned CI workflow | 4 |
| `tests/e2e/portfolio.spec.ts` | Desktop + mobile Playwright, `axe`, walkthrough nav, `Search`, `404`, and HTML isolation audit | 4 |
| `scripts/seed-sanity.mjs` | Idempotent Sanity seeding script invoked locally via `npx sanity exec --with-user-token` | 4 |

---

## Proposed Changes

### Phase 1: Align Docs, Scaffold Astro 7 + Sanity Content Layer & Seed Data

#### Task 1.1: Persist Plan, Align Repo Docs & Lock Git Identity
**Files:**
- Create: `docs/plans/001-portfolio-v1.md`
- Modify: `docs/specs/001-initial-spec.md`, `docs/adr/001-astro-sanity-isr.md`, `docs/roadmap.md`, `.agents/rules/portfolio-guardrails.md`, `.env.example`, `AGENTS.md`
- Modify: `.gitignore`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: Approved `implementation_plan.md` artifact.
- Produces: Docs aligned to the simplified Sanity-only architecture (`Cache-Control` edge caching, Skills section, magnifying-glass `Search` quick-jump, 2-column hero, `DO` favicon, `/studio` `prerender = false`) and repo-local git identity.

- [ ] **Step 1: Set repo-local git identity**
  Run: `git config --local user.name "Donald" && git config --local user.email "208366675+donaldobeso@users.noreply.github.com" && git config --local --list | grep "^user\."` (`Expected: user.name=Donald` and `user.email=208366675+donaldobeso@users.noreply.github.com`).
- [ ] **Step 2: Write plan file and update docs + `.env.example` + `.gitignore`**
  - Save this approved plan to `docs/plans/001-portfolio-v1.md`.
  - Update `docs/specs/001-initial-spec.md` (`Status: Approved`), `docs/adr/001-astro-sanity-isr.md` (add revision note for dropping GitHub auto-sync, webhooks, `/api/revalidate`, and `/api/preview/*` in favor of CDN `Cache-Control` headers), `docs/roadmap.md` (remove references to `scripts/export-content.mjs`, `⌘K`, GitHub auto-sync, `portfolio` topic, Visual Editing, `/api/revalidate`, and daily cron; add Skills & `Search`), `.agents/rules/portfolio-guardrails.md`, and `AGENTS.md` §8 verification commands to match this plan.
  - Trim `.env.example` to `PUBLIC_SANITY_PROJECT_ID=`, `PUBLIC_SANITY_DATASET=production`, and optional `PUBLIC_SANITY_API_VERSION=2026-12-01` (zero unused secret placeholders).
  - Append `.astro/`, `.vercel/`, `backups/`, `playwright-report/`, and `test-results/` to `.gitignore`.
- [ ] **Step 3: Commit Task 1.1**
  ```bash
  git add docs/plans/001-portfolio-v1.md docs/specs/001-initial-spec.md docs/adr/001-astro-sanity-isr.md docs/roadmap.md .agents/rules/portfolio-guardrails.md .env.example AGENTS.md .gitignore && git commit -m "docs: approve streamlined 4-phase plan and align architecture docs"
  ```

#### Task 1.2: Scaffold Astro 7, Tailwind CSS v4, Sanity, Lint, Format & Test Configs
**Files:**
- Create: `package.json`, `tsconfig.json`, `astro.config.mjs`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `src/env.d.ts`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: Exact pinned versions from `Tech Stack`.
- Produces: Runnable `npm run dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, and `test:e2e` scripts.

- [ ] **Step 1: Author `package.json`**
  - `"engines": { "node": ">=22.23.4" }`, `"type": "module"`.
  - Scripts: `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `typecheck` (`astro check && tsc --noEmit`), `lint` (`eslint . && prettier --check .`), `format` (`prettier --write .`), `test` (`vitest run`), `test:e2e` (`playwright test`).
  - `dependencies`: `astro: "7.5.3"`, `@astrojs/vercel: "12.0.3"`, `@astrojs/react: "7.1.11"`, `@tailwindcss/vite: "4.3.5"`, `tailwindcss: "4.3.5"`, `react: "19.3.1"`, `react-dom: "19.3.1"`, `react-is: "19.3.1"`, `@sanity/astro: "4.1.3"`, `@sanity/client: "8.18.0"`, `sanity: "7.1.0"`, `styled-components: "6.7.0"`, `motion: "15.0.3"`, `lucide-react: "1.96.0"`.
  - `devDependencies`: `typescript: "5.9.3"`, `@astrojs/check: "0.9.12"`, `@types/node: "22.20.8"`, `@types/react: "19.3.4"`, `@types/react-dom: "19.3.0"`, `vitest: "5.1.2"`, `@playwright/test: "1.66.1"`, `@axe-core/playwright: "4.14.1"`, `eslint: "10.17.0"`, `eslint-plugin-astro: "3.2.3"`, `typescript-eslint: "8.77.0"`, `prettier: "3.10.3"`, `prettier-plugin-astro: "1.1.2"`.
- [ ] **Step 2: Author toolchain configs**
  - `tsconfig.json`: extends `astro/tsconfigs/strict`, `jsx: "react-jsx"`, `jsxImportSource: "react"`, `skipLibCheck: true`, path alias `@/*` -> `./src/*`, excludes `dist`, `.vercel`, `.astro`, `backups`.
  - `src/env.d.ts`: references `astro/client` and `@sanity/astro/module`.
  - `astro.config.mjs`: `output: 'server'`, `adapter: vercel()`, `image: { service: sanityImageService() }` (exported from `@sanity/astro`), `vite: { plugins: [tailwindcss()] }`, `integrations: [react(), sanity({ projectId, dataset, apiVersion, useCdn: true, studioBasePath: '/studio' })]`. Fail fast if `PUBLIC_SANITY_PROJECT_ID` is missing and `SANITY_USE_SEED_FALLBACK !== 'true'` (use `'placeholder'` strictly under `SANITY_USE_SEED_FALLBACK === 'true'`).
  - `eslint.config.mjs`: ESLint 10 flat config (`typescript-eslint` + `eslint-plugin-astro` recommended), ignoring build/cache dirs, with `no-restricted-imports` disallowing `@sanity/client` outside `src/lib/content/**`.
  - `.prettierrc` (`semi: true`, `singleQuote: true`, `trailingComma: 'all'`, `prettier-plugin-astro`) + `.prettierignore` (`dist/`, `.astro/`, `.vercel/`, `backups/`, `package-lock.json`, `docs/design/`).
  - `vitest.config.ts` (Node env, `include: ['tests/unit/**/*.test.ts']`, `@` alias -> `./src`).
  - `playwright.config.ts` (`testDir: './tests/e2e'`, `webServer: SANITY_USE_SEED_FALLBACK=true npm run dev -- --port 4321`, `baseURL: 'http://127.0.0.1:4321'`, `desktop` `1440×900` and `mobile` `375×812`).
- [ ] **Step 3: Install packages and run static check**
  Run: `npm install && SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` (`Expected: PASS, exit 0`).
- [ ] **Step 4: Commit Task 1.2**
  ```bash
  git add package.json package-lock.json tsconfig.json astro.config.mjs eslint.config.mjs .prettierrc .prettierignore vitest.config.ts playwright.config.ts src/env.d.ts && git commit -m "chore: scaffold Astro 7, Tailwind v4, Sanity, lint, and test tooling"
  ```

#### Task 1.3: Sanity Schemas, Seed Data, Content Layer & Middleware (TDD)
**Files:**
- Create: `src/sanity/schemas/{siteProfile,stackGroup,project,index}.ts`, `sanity.config.ts`, `sanity.cli.ts`
- Create: `scripts/seed-data/{siteProfile,stackGroups,projects}.json`
- Create: `src/lib/security/sanitize.ts`
- Create: `src/lib/content/{types,sanity,index}.ts`
- Create: `src/middleware.ts`
- Test: `tests/unit/portfolio.test.ts`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `donaldobeso/ignition-kit/profiles.json` metadata and Donald's 4 real public projects (`ignition-kit`, `Kleentech-Auto-Detailing-Multi-Branch-Operations`, `StudySync`, `pet-adoption-system-vb.net`).
- Produces:
  - `sanitizeUrl(raw: string | null | undefined): string | null` (allows `https:`, `mailto:`, single-leading-slash relative `/` only; rejects `javascript:`, `data:`, `vbscript:`, `http:`, protocol-relative `//`).
  - `src/lib/content/types.ts`:
    - `SafeTextBlock = { type: 'paragraph'; text: string } | { type: 'heading'; level: 2 | 3; text: string } | { type: 'list'; items: string[] } | { type: 'code'; language: string; code: string }`
    - `StackGroup = { order: number; label: string; rationale: string; tools: string[] }`
    - `WalkthroughStep = { index: number; label: string; title: string; caption: string; highlights: string[]; images: Array<{ url: string; alt: string; width: number; height: number }>; snippet: { label: string; command: string; previewLines: string[] } | null }`
    - `SiteProfile = { name: string; role: string; location: string; availability: string; headline: string; bio: string; githubUrl: string; email: string | null; linkedinUrl: string | null; avatarUrl: string | null; resumeUrl: string | null }`
    - `ProjectItem = { slug: string; title: string; summary: string; category: 'live' | 'private-system' | 'open-source'; detailTier: 'walkthrough' | 'compact'; sourceVisibility: 'public' | 'showcase-only'; featured: boolean; repoUrl: string | null; liveUrl: string | null; language: string | null; updatedAt: string | null; tags: string[]; stackGroups: Array<Omit<StackGroup, 'order'>>; walkthroughSteps: WalkthroughStep[]; caseStudyBlocks: SafeTextBlock[] }`
    - `PortfolioData = { profile: SiteProfile; stackGroups: StackGroup[]; projects: ProjectItem[]; dataSource: 'sanity' | 'seed' }`
  - `src/sanity/schemas/`:
    - `siteProfile`: singleton `_id: 'siteProfile'`; optional `email`, `linkedinUrl`, `avatar` (Sanity `image` with `hotspot: true`), and `resumeFile` (Sanity `file` accepting `application/pdf`). GROQ projects `"avatarUrl": avatar.asset->url` and `"resumeUrl": resumeFile.asset->url`.
    - `stackGroup`: required `order` (number), `label`, `rationale`, `tools` (`string[]`).
    - `project`: `slug` (`{ _type: 'slug', current }`), `title`, `summary`, `category`, `detailTier`, `sourceVisibility`, `featured`, optional `repoUrl`, `liveUrl`, `language`, `updatedAt`, `tags[]`, inline `stackGroups[]` (`{ label, rationale, tools }`), `walkthroughSteps[]`, `caseStudyBlocks[]`.
  - `src/lib/content/sanity.ts` (SOLE importer of `@sanity/client`): `getSanityConfig(env?)` (defaults `apiVersion` to `'2026-12-01'`; throws naming missing `PUBLIC_SANITY_PROJECT_ID` without printing values unless `SANITY_USE_SEED_FALLBACK === 'true'`), `fetchSanityPortfolio(config)` (`useCdn: true`, `perspective: 'published'`, orders `stackGroup` by `order asc`, sanitizes all URLs, strips leading `mailto:` on `email`, validates via `sanitizeUrl('mailto:' + bare)`, and stores bare email or `null`).
  - `src/lib/content/index.ts`: `isSeedFallbackEnabled(env?)`, `sortProjects(projects: ProjectItem[]): ProjectItem[]` (`featured` desc -> `updatedAt` desc null-last -> `title` asc), `getPortfolioData(): Promise<PortfolioData>` (uses `scripts/seed-data/*.json` when `SANITY_USE_SEED_FALLBACK === 'true'` or when Sanity returns an empty `siteProfile` before Phase 4 seeding), `getProjectBySlug(slug: string): Promise<{ project: ProjectItem | null; profile: SiteProfile; stackGroups: StackGroup[]; allProjects: ProjectItem[] }>`.
  - `sanity.config.ts`: `basePath: '/studio'`, `structureTool()` pinning `siteProfile` singleton. Resolves `projectId = import.meta.env?.PUBLIC_SANITY_PROJECT_ID || (typeof process !== 'undefined' ? process.env.PUBLIC_SANITY_PROJECT_ID : undefined) || 'placeholder'` and `dataset = ... || 'production'` without throwing in the browser (because Vite strips non-`PUBLIC_` vars like `SANITY_USE_SEED_FALLBACK` from browser bundles; fail-fast validation stays in server/build config `astro.config.mjs` and `src/lib/content/sanity.ts`).
  - `sanity.cli.ts`: `defineCliConfig({ api: { projectId: process.env.PUBLIC_SANITY_PROJECT_ID || '415z4r4v', dataset: process.env.PUBLIC_SANITY_DATASET || 'production' } })` so `npx sanity exec` and `npx sanity dataset export` target the right project without interactive prompts.
  - `src/middleware.ts`: on `/studio` & `/studio/*`, sets `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`; on public routes ONLY when `response.status < 400` and path does not start with `/_astro/`, sets `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=86400` (so `404` and transient `5xx` responses are never cached); sets baseline `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` on all responses.

- [ ] **Step 1: Write failing unit tests in `tests/unit/portfolio.test.ts`**
  - `sanitizeUrl`: accepts `https://github.com/donaldobeso`, `mailto:hi@example.com`, `/projects/ignition-kit`; returns `null` for `null`, `''`, `'javascript:alert(1)'`, `'data:text/html,<svg>'`, `'vbscript:msgbox(1)'`, `'http://insecure.example'`, `'//evil.example'`.
  - `sortProjects`: puts `featured: true` first, then `updatedAt` descending (nulls last), then `title` ascending.
  - `getSanityConfig({})`: throws naming `PUBLIC_SANITY_PROJECT_ID` without echoing values; returns default `apiVersion: '2026-12-01'` when `PUBLIC_SANITY_PROJECT_ID` is set.
  - Seed data validation: `siteProfile.json` has all 4 optional slots strictly `null`; `stackGroups.json` has 4 skill groups with ascending `order` (`1..4`); `projects.json` contains all 4 projects (`ignition-kit`, `kleentech`, `studysync`, `pet-adoption-system-vb-net`) with unique valid slugs matching `/^[a-z0-9-]+$/`.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run tests/unit/portfolio.test.ts` (`Expected: FAIL with module not found`).
- [ ] **Step 3: Author schemas, `sanity.config.ts`, `sanity.cli.ts`, seed JSON, `sanitize.ts`, `src/lib/content/*`, and `src/middleware.ts`**
  - Seed `stackGroups.json` with 4 ordered **Skills & Tech Stack** groups (`order: 1..4`): `Languages` (`TypeScript`, `JavaScript`, `C#`, `VB.NET`, `SQL`, `HTML/CSS`), `Frontend & UI` (`Astro`, `React`, `Tailwind CSS`, `Motion`), `Backend & Data` (`Node.js`, `Sanity CMS`, `REST APIs`, `Windows Forms`), `Tooling & Security` (`Git & GitHub Actions`, `Playwright`, `Vitest`, `Gitleaks`, `OWASP Basics`).
  - Seed `projects.json` with:
    - `ignition-kit` (`open-source`, `walkthrough`, `public`, `featured: true`, 6 `walkthroughSteps` copied from real `profiles.json`, Problem → Architecture → Verification narrative, numbered `stackGroups`).
    - `kleentech` (`private-system`, `walkthrough`, `showcase-only`, `featured: true`, `liveUrl: 'https://kleentechcapstone.vercel.app/'`, 5 role steps referencing `/images/projects/kleentech/*.webp` — exact dimensions updated in Phase 3, numbered `stackGroups`).
    - `studysync` (`open-source`, `compact`, `public`, `featured: false`, concise human C# description — never `"null"`, `repoUrl: 'https://github.com/donaldobeso/StudySync'`).
    - `pet-adoption-system-vb-net` (`open-source`, `compact`, `public`, `featured: false`, `repoUrl: 'https://github.com/donaldobeso/pet-adoption-system-vb.net'`).
- [ ] **Step 4: Run Phase 1 Verification Gate**
  ```bash
  SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint && npm test && npm audit --audit-level=high && rg -n "@sanity/client" src/
  ```
  (`Expected: PASS; rg matches ONLY src/lib/content/sanity.ts`).
- [ ] **Step 5: Commit Task 1.3**
  ```bash
  git add sanity.config.ts sanity.cli.ts src/sanity/ scripts/seed-data/ src/lib/security/ src/lib/content/ src/middleware.ts tests/unit/portfolio.test.ts && git commit -m "feat: add Sanity schemas, seed data, content loader, and edge cache middleware"
  ```

---

### Phase 2: Kinetic Blueprint Design System & Home Page (`/`)

#### Task 2.1: Design Tokens, `DO` Favicon & `BaseLayout.astro`
**Files:**
- Create: `public/favicon.svg`
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: Fontshare CDN (`api.fontshare.com`, `cdn.fontshare.com`), Astro `<ClientRouter />`, `SiteNav`, `SiteFooter`, `QuickSearch`.
- Produces: Dual-surface Kinetic Blueprint theme (smoked charcoal-indigo hero + warm stone-alabaster showcase), OKLCH neutral and WCAG AA amber-gold / cyan-teal accents, `4pt` spacing grid, z-index layer tokens, `.blueprint-grid`, and accessible shell.

- [ ] **Step 1: Create `public/favicon.svg`**
  - Minimal geometric `DO` monogram on `#11131a` square with fine blueprint corner ticks and amber-gold accent dot (`< 600` bytes).
- [ ] **Step 2: Create `src/styles/global.css`**
  - Tailwind v4 `@import "tailwindcss";` + `@theme` defining smoked charcoal-indigo dark tokens (`#11131a` range, no pure `#000`), warm stone-alabaster light tokens (`#f4f2ec` range, no pure `#fff`), WCAG AA amber-gold & cyan-teal accents (`>= 4.5:1` text, `>= 3:1` UI), `Clash Display` / `Satoshi` / `JetBrains Mono` families, layer tokens (`--z-base`, `--z-sticky`, `--z-overlay`, `--z-modal`), `.blueprint-grid` subtle hairline utility, `:focus-visible` high-contrast ring, and `@media (prefers-reduced-motion: reduce)` reset.
- [ ] **Step 3: Create `src/layouts/BaseLayout.astro`**
  - Loads exact used Fontshare weights only (`Clash Display 500,600,700`, `Satoshi 400,500,700`, `JetBrains Mono 400,500`).
  - Renders `<ClientRouter />`, skip-to-content link, `SiteNav`, `<main id="main-content">`, `SiteFooter`, and `QuickSearch` (`client:idle`).
  - Registers `astro:after-swap` scroll-to-top reset inside a Vite-bundled `<script>` (never `is:inline`).
- [ ] **Step 4: Commit Task 2.1**
  ```bash
  git add public/favicon.svg src/styles/global.css src/layouts/BaseLayout.astro && git commit -m "feat: add Kinetic Blueprint tokens, DO favicon, and BaseLayout"
  ```

#### Task 2.2: Shared Primitives, Clear `Search` Nav & Nullable Profile Slots (TDD)
**Files:**
- Create: `src/lib/ui/profile-slots.ts`
- Create: `src/components/ui/{SectionHeader,Badge,ProjectCard,SiteNav,SiteFooter}.astro`
- Modify: `tests/unit/portfolio.test.ts` (add optional slot assertions)

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `SiteProfile`, `ProjectItem` (`types.ts`); `sanitizeUrl` (`sanitize.ts`).
- Produces:
  - `ActiveContactLink = { kind: 'github' | 'email' | 'linkedin' | 'resume'; label: string; href: string; external: boolean }`
  - `getActiveContactLinks(profile: SiteProfile): ActiveContactLink[]` (always includes sanitized `githubUrl`; strips any leading `mailto:` on `profile.email` before prefixing `mailto:`, and adds `email`, `linkedinUrl`, and `resumeUrl` strictly when non-empty and passing `sanitizeUrl()`).
  - `getSafeAvatarUrl(profile: SiteProfile): string | null`.
  - Accessible Astro UI primitives with zero Studio imports.

- [ ] **Step 1: Add failing `getActiveContactLinks` / `getSafeAvatarUrl` tests in `tests/unit/portfolio.test.ts`**
  - All 4 optional slots `null` -> returns ONLY `github` link and `null` avatar.
  - Empty strings / whitespace / `javascript:alert(1)` -> omitted cleanly.
  - Populated valid bare email (`hi@example.com`), LinkedIn, PDF resume, and avatar -> returns all 4 links with single `mailto:hi@example.com` prefix and sanitized avatar URL.
- [ ] **Step 2: Run test to verify failure**
  Run: `npx vitest run tests/unit/portfolio.test.ts` (`Expected: FAIL`).
- [ ] **Step 3: Implement `profile-slots.ts` and the 5 Astro UI components**
  - `SiteNav.astro`: clean single-row nav (`Work`, `Projects`, `Skills`, `Contact`) + clear magnifying-glass **`Search`** button (`data-open-search`, `aria-label="Search projects and skills"`) — zero cryptic `⌘K` pill. Collapses cleanly at `375px` with zero horizontal overflow.
  - `ProjectCard.astro`: standard `<a href="/projects/${project.slug}">` card with concise summary, badges (`"Public Showcase · Core Source Private"` when `sourceVisibility === 'showcase-only'`), primary language/tags, and optional `BorderBeam` slot.
  - `SiteFooter.astro`: renders `getActiveContactLinks(profile)` only — zero blank wrappers, placeholder emails, or empty icons.
- [ ] **Step 4: Run tests and lint**
  Run: `npx vitest run tests/unit/portfolio.test.ts && npm run lint` (`Expected: PASS`).
- [ ] **Step 5: Commit Task 2.2**
  ```bash
  git add src/lib/ui/ src/components/ui/ tests/unit/portfolio.test.ts && git commit -m "feat: add shared UI primitives, Search nav trigger, and nullable slot helper"
  ```

#### Task 2.3: Tier 1 `motion@15.0.3` Islands (`BorderBeam`, `ArchitecturePipeline`, `QuickSearch`)
**Files:**
- Create: `src/components/islands/BorderBeam.tsx`
- Create: `src/components/islands/ArchitecturePipeline.tsx`
- Create: `src/components/islands/QuickSearch.tsx`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `motion/react` and named `lucide-react` icons (`Search`, `ArrowUpRight`, `X`, `FolderGit2`, `Layers`, `Compass`).
- Produces:
  - `BorderBeam`: lightweight animated accent ring on the `ignition-kit` spotlight card (`<= 60` lines; paused under `prefers-reduced-motion: reduce`).
  - `ArchitecturePipeline`: interactive/animated SVG flow (`UI -> API -> Storage -> CI/CD`) respecting `prefers-reduced-motion: reduce`.
  - `QuickSearch`: clean search dialog opened by clicking the nav **`Search`** button (or quietly via `/` or `Ctrl+K` / `⌘K` shortcuts when not typing in an input). Filters sections (`Work`, `Projects`, `Skills`, `Contact`), skill groups, and all projects from Sanity; supports `↑`/`↓`/`Enter`/`Esc`, backdrop close, `role="dialog"`, `aria-modal="true"`, and focus return on close.

- [ ] **Step 1: Implement all 3 React islands (`< 160` lines each)**
  - Keep all page content rendered visibly at `opacity: 1` (never hide sections behind scroll-opacity traps that break `Ctrl+F`).
  - Use named `lucide-react` imports only.
- [ ] **Step 2: Typecheck and lint**
  Run: `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` (`Expected: PASS`).
- [ ] **Step 3: Commit Task 2.3**
  ```bash
  git add src/components/islands/BorderBeam.tsx src/components/islands/ArchitecturePipeline.tsx src/components/islands/QuickSearch.tsx && git commit -m "feat: add BorderBeam, ArchitecturePipeline, and QuickSearch islands"
  ```

#### Task 2.4: Short, Scannable Home Page (`/`)
**Files:**
- Create: `src/pages/index.astro`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `getPortfolioData()`, `BaseLayout`, `SectionHeader`, `ProjectCard`, `BorderBeam`, `ArchitecturePipeline`.
- Produces: Easy-to-scan `/` route that welcomes recruiters/clients/developers and scales smoothly as more projects and skills are added in `/studio`.

- [ ] **Step 1: Build `src/pages/index.astro` (`export const prerender = false`)**
  - **Band 1 — Smoked Charcoal-Indigo 2-Column Hero (`.blueprint-grid`):** `CEBU, PH · UTC+8` coordinate marker + availability line; left column holds `Clash Display` headline, short bio, and clear CTAs (`View Projects`, `GitHub`); right column renders the real `ignition-kit` spotlight card (`BorderBeam` `client:visible`, real profile count, MIT label, link to `/projects/ignition-kit`). Collapses cleanly to 1 column at `375px`.
  - **Band 2 — Warm Stone-Alabaster Showcase (`#f4f2ec`):**
    - `#work` **Featured Case Studies:** `ignition-kit` + `KleenTech` (`detailTier === 'walkthrough'`).
    - `#projects` **More Projects:** concise cards for remaining non-featured projects (`StudySync`, `pet-adoption-system-vb-net`, plus future additions) + `"All Projects →"` link to `/projects`.
    - `#skills` **Skills & Tech Stack:** ordered Sanity `stackGroup` cards (`Languages`, `Frontend & UI`, `Backend & Data`, `Tooling & Security` — expandable anytime in `/studio`) paired with `ArchitecturePipeline` (`client:visible`).
    - `#contact` **Contact & Footer:** links strictly via `getActiveContactLinks(profile)` (blank slots omitted).
- [ ] **Step 2: Run Phase 2 Verification Gate**
  ```bash
  SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint && npm test && SANITY_USE_SEED_FALLBACK=true npm run build
  ```
  (`Expected: PASS, exit 0`).
- [ ] **Step 3: Commit Task 2.4**
  ```bash
  git add src/pages/index.astro && git commit -m "feat: implement Kinetic Blueprint home page with 2-column hero and skills"
  ```

---

### Phase 3: Two-Tier Project Showcases (`/projects`, `/projects/[slug]`) & Vendored KleenTech WebP Assets

#### Task 3.1: Vendor & Optimize 10 KleenTech Screenshots
**Files:**
- Create: `scripts/optimize-kleentech-screenshots.mjs`
- Create: `public/images/projects/kleentech/*.webp` (10 files covering all 5 roles)
- Modify: `scripts/seed-data/projects.json` (write exact WebP `width` and `height`)

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: Public PNGs in `donaldobeso/Kleentech-Auto-Detailing-Multi-Branch-Operations/docs/screenshots/` and Astro's installed `sharp`.
- Produces: 10 optimized local WebP screenshots under `public/images/projects/kleentech/` (`screenshot_customer-landing-page.webp` reduced from 2.57 MB PNG to `<= 250 KB`) with exact recorded dimensions for zero Cumulative Layout Shift (CLS).

- [ ] **Step 1: Write and run `scripts/optimize-kleentech-screenshots.mjs`**
  - Converts all 10 PNGs to WebP (`quality: 82`, `withoutEnlargement: true`, max width `1440px`), logs byte size + `width × height`, and updates `scripts/seed-data/projects.json`.
- [ ] **Step 2: Verify outputs and commit Task 3.1**
  Run: `ls -lh public/images/projects/kleentech/` (`Expected: 10 .webp files, landing page <= 250 KB`).
  ```bash
  git add scripts/optimize-kleentech-screenshots.mjs public/images/projects/kleentech/ scripts/seed-data/projects.json && git commit -m "feat: vendor optimized KleenTech WebP walkthrough screenshots"
  ```

#### Task 3.2: Categorized Archive (`/projects`) & Custom `404`
**Files:**
- Create: `src/pages/projects/index.astro`
- Create: `src/pages/404.astro`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `getPortfolioData()`, `BaseLayout`, `SectionHeader`, `ProjectCard`.
- Produces: `/projects` grouped cleanly into **Live Deployments**, **Private Systems** (`KleenTech` stays here even with `liveUrl`), and **Open Source** (omitting any category heading with `0` projects), plus custom `404.astro`.

- [ ] **Step 1: Implement `src/pages/projects/index.astro` (`export const prerender = false`) and `src/pages/404.astro`**
- [ ] **Step 2: Typecheck and lint**
  Run: `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` (`Expected: PASS`).
- [ ] **Step 3: Commit Task 3.2**
  ```bash
  git add src/pages/projects/index.astro src/pages/404.astro && git commit -m "feat: add categorized /projects archive and 404 page"
  ```

#### Task 3.3: Tactile Tier A Walkthrough Islands & Safe Content Components
**Files:**
- Create: `src/components/islands/ScreenshotWalkthrough.tsx`
- Create: `src/components/islands/CliProfileExplorer.tsx`
- Create: `src/components/projects/StackRationale.astro`
- Create: `src/components/projects/SafeBlockRenderer.astro`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `WalkthroughStep[]`, `Array<Omit<StackGroup, 'order'>>`, `SafeTextBlock[]` (`types.ts`), `motion/react`.
- Produces:
  - `ScreenshotWalkthrough`: KleenTech 5-role blueprint inspector with clickable role stepper (`01 Customer Portal` … `05 Super Admin`), smooth `motion` image crossfade (`<= 250ms`, disabled under reduced motion), explicit `width`/`height` frame, thumbnail strip for all 10 WebP screenshots, `←`/`→` step keyboard controls, `Esc` returning to `/projects`, `"Public Showcase · Core Source Private"` badge, and live demo link (`https://kleentechcapstone.vercel.app/`).
  - `CliProfileExplorer`: `ignition-kit` interactive file-tree & CLI profile explorer toggling the 6 real profiles (`core`, `frontend`, `security`, `recon`, `backend`, `ops`), displaying generated folder tree lines, highlights, and copyable `node init-project.js` command with confirmation state.
  - `StackRationale.astro`: numbered stack rationale cards (`01`, `02`, …).
  - `SafeBlockRenderer.astro`: renders `paragraph`, `heading`, `list`, and `code` blocks natively with zero `dangerouslySetInnerHTML`.

- [ ] **Step 1: Implement all 4 components (`< 180` lines each)**
  - Keep controls keyboard-accessible (`aria-pressed` / `aria-selected`, `:focus-visible`, live region announcing active step). Ignore arrow keys when focus is inside an input or open `QuickSearch` dialog.
- [ ] **Step 2: Typecheck and lint**
  Run: `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` (`Expected: PASS`).
- [ ] **Step 3: Commit Task 3.3**
  ```bash
  git add src/components/islands/ScreenshotWalkthrough.tsx src/components/islands/CliProfileExplorer.tsx src/components/projects/ && git commit -m "feat: add interactive Tier A walkthrough islands and safe content renderer"
  ```

#### Task 3.4: Dynamic Project Detail Route (`/projects/[slug]`)
**Files:**
- Create: `src/pages/projects/[slug].astro`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: `getProjectBySlug(slug)`, `sanitizeUrl`, Tier A walkthrough components, `BaseLayout`.
- Produces: Two-tier `/projects/[slug]` route returning HTTP `404` on invalid/unknown slugs.

- [ ] **Step 1: Implement `src/pages/projects/[slug].astro` (`export const prerender = false`)**
  - Validate slug (`/^[a-z0-9-]+$/`); set `Astro.response.status = 404` and return `Astro.rewrite('/404')` when invalid or missing (reusing `src/pages/404.astro` without duplicating markup).
  - Include a clean `"← All Projects"` breadcrumb and `Prev / Next` project links at the bottom for quick browsing as the project list grows.
  - Tier A (`detailTier === 'walkthrough'`): render `ScreenshotWalkthrough` when images exist (`KleenTech`) or `CliProfileExplorer` when snippets exist (`ignition-kit`), followed by `SafeBlockRenderer` and `StackRationale`.
  - Tier B (`detailTier === 'compact'`): clean zero-JS metadata view (title, summary, language, tags, updated date, sanitized repo/live links — zero empty screenshot carousels).
- [ ] **Step 2: Run Phase 3 Verification Gate**
  ```bash
  SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint && npm test && SANITY_USE_SEED_FALLBACK=true npm run build
  ```
  (`Expected: PASS, exit 0`).
- [ ] **Step 3: Commit Task 3.4**
  ```bash
  git add src/pages/projects/\[slug\].astro && git commit -m "feat: add two-tier /projects/[slug] detail route with prev/next navigation"
  ```

---

### Phase 4: Security Headers (`vercel.json`), CI, E2E Verification & Production Launch

#### Task 4.1: Split Security Headers (`vercel.json`) & SHA-Pinned CI
**Files:**
- Create: `vercel.json`
- Create: `.github/workflows/ci.yml`

**Execution Mode:** `Inline (Primary Agent)`

**Interfaces:**
- Consumes: Verified 40-char commit SHAs (`actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1`, `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`).
- Produces: Complete split public vs. `/studio` HTTP headers and automated push/PR CI checks.

- [ ] **Step 1: Author `vercel.json`**
  - Rule 1 (`"source": "/(.*)"`):
    - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://api.fontshare.com; font-src 'self' https://cdn.fontshare.com; img-src 'self' https://cdn.sanity.io data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'`
    - `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
    - `X-Content-Type-Options`: `nosniff`
    - `Referrer-Policy`: `strict-origin-when-cross-origin`
    - `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`
  - Rule 2 (`"source": "/studio"` and `"source": "/studio/(.*)"` placed AFTER `/(.*)` because Vercel replaces the entire header string):
    - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://api.fontshare.com; font-src 'self' https://cdn.fontshare.com; img-src 'self' https://cdn.sanity.io https://*.sanity.io data: blob:; connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io wss://*.api.sanity.io https://cdn.sanity.io; object-src 'none'; base-uri 'self'; frame-ancestors 'self'`
    - `X-Robots-Tag`: `noindex, nofollow`
- [ ] **Step 2: Author `.github/workflows/ci.yml`**
  - Triggers: `push` and `pull_request` on `main`. `permissions: contents: read`.
  - Runs: `npm ci`, `SANITY_USE_SEED_FALLBACK=true npm run typecheck`, `npm run lint`, `npm test`, `SANITY_USE_SEED_FALLBACK=true npm run build`, `npm audit --audit-level=high`.
- [ ] **Step 3: Validate JSON/YAML syntax and commit Task 4.1**
  ```bash
  node -e "JSON.parse(require('fs').readFileSync('vercel.json','utf8')); console.log('vercel.json OK')" && ruby -ryaml -e "Dir['.github/workflows/*.yml'].each { |f| YAML.safe_load_file(f) }; puts 'Workflows YAML OK'"
  git add vercel.json .github/workflows/ci.yml && git commit -m "ci: add split CSP headers and SHA-pinned CI workflow"
  ```

#### Task 4.2: Desktop + Mobile Playwright, `axe`, Inline-Script Audit & Unslop Pass
**Files:**
- Create: `tests/e2e/portfolio.spec.ts`

**Execution Mode:** `Hybrid` (Inline author + optional read-only diff check)

**Interfaces:**
- Consumes: Complete built app and `@axe-core/playwright`.
- Produces: End-to-end verification across desktop (`1440×900`) and mobile (`375×812`).

- [ ] **Step 1: Author `tests/e2e/portfolio.spec.ts`**
  - Note: run `npx playwright install chromium` (or use `channel: 'chrome'` fallback when system Chrome is present) before `npm run test:e2e`.
  - At both `1440×900` and `375×812`:
    - Zero horizontal overflow (`scrollWidth <= innerWidth`), zero console/page errors, zero failed local requests (`status >= 400`).
    - `:focus-visible` outline visible after pressing `Tab`.
    - Clicking the nav **`Search`** button opens `QuickSearch`, filters `'kleen'`, presses `Enter`, and navigates to `/projects/kleentech`.
    - Key copy (`Donald Obeso`, `ignition-kit`, `KleenTech`, `Skills`) is visible in the DOM on initial load (`Ctrl+F` friendly).
    - `reducedMotion: 'reduce'` renders cleanly without errors.
    - `/projects`: `KleenTech` appears in `Private Systems` only; `Open Source` shows `ignition-kit`, `StudySync`, `pet-adoption-system-vb-net`; zero empty headings.
    - `/projects/kleentech`: `"Public Showcase · Core Source Private"` badge, all 5 roles toggle via `ArrowRight`/`ArrowLeft`, all 10 WebP images return `200` with `naturalWidth > 0`, `Escape` returns to `/projects`.
    - `/projects/ignition-kit`: toggling `core` → `security` updates displayed folder tree and `init-project.js` command.
    - `/projects/studysync`: compact detail view with zero empty gallery elements and no `"null"` text.
    - `/projects/does-not-exist`: returns HTTP `404` without `Cache-Control: public`.
    - `/studio`: returns `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`.
    - Public HTML (`/`, `/projects`, `/projects/kleentech`) and `/studio` HTML: zero Sanity Studio JS chunk references on public routes, and check for unhashed inline `<script>` tags on both public routes and `/studio` (if Astro 7 `<ClientRouter />` or island hydration emits inline scripts, compute and add their exact `'sha256-...'` hashes to the matching `vercel.json` `script-src` rule — never add `'unsafe-inline'`).
    - Zero placeholder `mailto:`/`linkedin.com` links when optional slots are `null`.
    - `@axe-core/playwright` on `/`, `/projects`, `/projects/kleentech`, `/projects/ignition-kit`: `0` critical or serious violations.
- [ ] **Step 2: Run full verification pipeline**
  ```bash
  SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint && npm test && SANITY_USE_SEED_FALLBACK=true npm run build && npm audit --audit-level=high && npm run test:e2e && rg -n "@sanity/client" src/
  ```
  (`Expected: PASS; rg matches ONLY src/lib/content/sanity.ts`).
- [ ] **Step 3: Execute `verify-and-unslop` subtraction pass**
  - Inspect `git diff`, cut unused imports/CSS/exports, confirm zero `TODO`/`FIXME`/placeholders, confirm files stay cohesive (`~150–200` lines), re-run affected tests if edited.
- [ ] **Step 4: Commit Task 4.2**
  ```bash
  git add tests/e2e/portfolio.spec.ts vercel.json && git commit -m "test: add Playwright E2E, axe, and public HTML isolation checks"
  ```

#### Task 4.3: Idempotent Sanity Seed Script & Guided Launch
**Files:**
- Create: `scripts/seed-sanity.mjs`
- Delete (optional, once Donald confirms): `HANDOVER.md`

**Execution Mode:** `Inline (Primary Agent) + User Manual Actions`

- [ ] **Step 1: Write idempotent `scripts/seed-sanity.mjs`**
  - Uses `getCliClient({ projectId: process.env.PUBLIC_SANITY_PROJECT_ID || '415z4r4v', dataset: process.env.PUBLIC_SANITY_DATASET || 'production', apiVersion: '2026-12-01' })` from `sanity/cli` via `npx sanity exec scripts/seed-sanity.mjs --with-user-token` (zero write tokens stored in `.env` or chat).
  - Transforms domain JSON from `scripts/seed-data/` into valid Sanity documents before `client.createOrReplace(...)` using deterministic `_id`s (`siteProfile`, `stackGroup-1..4`, `project-ignition-kit`, `project-kleentech`, `project-studysync`, `project-pet-adoption-system-vb-net`), omitting ALL optional fields whose value is `null` (recursively across `siteProfile`, `project`, and `walkthroughSteps[]` so Studio never shows type warnings on `url`, `email`, or `snippet` fields):
    - `siteProfile`: omits `avatarUrl`, `resumeUrl`, `email`, and `linkedinUrl` when `null`.
    - `stackGroup`: adds `_type: 'stackGroup'`, `_id: 'stackGroup-' + group.order`, and keeps `order` (`1..4`).
    - `project`: maps `slug: string` → `slug: { _type: 'slug', current: slug }`, strips `null` optional fields (`repoUrl`, `liveUrl`, `language`, `updatedAt`, `snippet`), and assigns deterministic `_key` fields (`"${prefix}-${index}"`) to every object inside `stackGroups[]`, `walkthroughSteps[]`, `images[]`, and `caseStudyBlocks[]`.
- [ ] **Step 2: Commit `scripts/seed-sanity.mjs`**
  ```bash
  git add scripts/seed-sanity.mjs && git commit -m "chore: add idempotent Sanity dataset seeding script"
  ```
- [ ] **Step 3: Guided manual launch checklist (Donald)**
  1. Seed Sanity project `415z4r4v` (`production`): `npx sanity login && npx sanity exec scripts/seed-sanity.mjs --with-user-token`.
  2. Import `donaldobeso/donald-obeso-portfolio` in Vercel Hobby (preset: Astro, Node 22) with just **2 public env vars**: `PUBLIC_SANITY_PROJECT_ID=415z4r4v` and `PUBLIC_SANITY_DATASET=production` (do NOT set `SANITY_USE_SEED_FALLBACK`).
  3. Add `http://localhost:4321`, your Vercel URL, and your custom domain to Sanity Manage → API → CORS origins (with credentials enabled).
  4. Verify live headers (`curl -sI https://<domain>/` and `curl -sI https://<domain>/studio`).
  5. Attach free Year 1 `.me` (GitHub Student Developer Pack via Namecheap, turn auto-renew OFF) and open manual PR to `is-a-dev/register` for `donaldobeso.is-a.dev` (per ToS Sec. 6; disable Vercel `www` redirect).
  6. Test editing a line in `https://<domain>/studio` on desktop & phone, publish, and confirm it updates within 5 minutes.
  7. Back up anytime using Sanity's built-in CLI: `npx sanity dataset export production backups/backup.tar.gz` (reads `sanity.cli.ts`). Remove `HANDOVER.md` once no longer needed.

---

## Verification Plan

| Stage | Command | Pass Criteria |
| :--- | :--- | :--- |
| **Stage 1 — Static Analysis** | `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` | `astro check`, `tsc --noEmit`, ESLint (incl. `@sanity/client` restriction), Prettier all exit `0` |
| **Stage 2 — Automated Tests** | `npm test` | `tests/unit/portfolio.test.ts` passes (`sanitizeUrl`, project sorting, seed integrity, env fail-fast, nullable profile slots) |
| **Stage 3 — Build & Security** | `SANITY_USE_SEED_FALLBACK=true npm run build && npm audit --audit-level=high` + Gitleaks | Build exits `0`; `astro >= 7.5.3` & `@astrojs/vercel >= 12.0.3`; zero high/critical advisories; Gitleaks passes |
| **Stage 4 — Live Behavioral Proof** | `npm run test:e2e` | Desktop (`1440×900`) & mobile (`375×812`) green: zero overflow/errors, `:focus-visible`, `Search` navigation, `Ctrl+F` DOM copy, `prefers-reduced-motion`, walkthrough keyboard nav, `404`, `/studio` `X-Robots-Tag`, zero public Studio JS or unhashed inline scripts, zero critical/serious `axe` violations |
| **Stage 5 — Live Header Check (Phase 4)** | `curl -sI https://<domain>/` & `/studio` | Split public vs. `/studio` CSP, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow`, `Cache-Control` edge cache |

# Spec 001: Donald Obeso Portfolio v1

**Date:** `2026-12-24`  
**Updated:** `2026-12-25`  
**Status:** `Approved`

## Goals
- Ship a fast, responsive, accessible personal portfolio for Donald Obeso (BSIT student and software developer, Cebu, Philippines) targeting recruiters, clients, and fellow developers.
- Use **Sanity Studio at `/studio`** as the single source of truth where only Donald can edit profile details, **Skills & Tech Stack**, and all projects (4 initial seeded entries + unlimited future additions with zero code edits), while public visitors remain read-only.
- Provide a **two-tier project experience**: interactive walkthroughs for flagship projects (`KleenTech` and `ignition-kit`) and clean, concise detail views for standard projects (`StudySync`, `pet-adoption-system-vb-net`, and future entries) with zero empty padding.
- Make navigation fast and obvious with direct section links (`Work`, `Projects`, `Skills`, `Contact`) plus a clear magnifying-glass **`Search`** button (`QuickSearch`).
- Preserve **vendor portability**: isolate all `@sanity/client` imports and GROQ queries inside `src/lib/content/sanity.ts` mapped to plain TypeScript types; back up anytime with Sanity's built-in `npx sanity dataset export production backups/backup.tar.gz`.
- Keep optional profile fields (`email`, `linkedinUrl`, `avatarUrl`, `resumeUrl`) as **nullable CMS slots** that hide cleanly on the public site when blank.
- Maintain a `$0` operating cost across Vercel Hobby, Sanity Free, and free non-`.app` custom domains (GitHub Student Developer Pack `.me` for Year 1 + `donaldobeso.is-a.dev` permanent backup).

## Non-Goals
- GitHub auto-sync, repository topic filtering (`portfolio` label), CMS+GitHub merge engines, webhooks, cron sync jobs, or custom `/api/revalidate` / `/api/preview/*` endpoints (simplified on `2026-12-25` in favor of Sanity `/studio` + standard CDN `Cache-Control` headers).
- Full blog/newsletter engine or RSS feed.
- Contact form backend, mail server, or CAPTCHA (optional `mailto:` and profile links only).
- Visitor counters, analytics/ad scripts, or multi-language translation.
- Experience/Education/Certificates sections and Services/Freelance pricing (deferred to [roadmap.md](../roadmap.md) v2 until entries exist).
- Interactive OS boot gates, audio/sound effects, custom cursors, or 3D/WebGL scenes.
- Custom SQL database and custom OAuth admin UI in v1.

## Anti-Goals
- Copying layout, copy, or visual identity from reference portfolios (`joshuaceazarlopez.com`, `josstuazon.me`).
- Heavy or laggy animations, scroll-jacking, or hidden-until-scroll blank sections that break `Ctrl+F` or mobile performance.
- Exposing private `KleenTech` source code, local file paths, credentials, or unauthenticated write endpoints.
- Hardcoding fake placeholder contact details (email, LinkedIn, phone, stats) when optional CMS slots are empty.
- Forcing empty screenshot carousels or padded filler text onto concise projects.
- Pure `#000` on `#fff` contrast, WCAG AA failures, or horizontal overflow at `375px`.
- Coupling UI components directly to `@sanity/client` or GROQ queries outside `src/lib/content/sanity.ts`.

## Architecture & Boundaries

### Stack & Pinned Baselines
- **Framework:** `astro@7.5.3` (`output: 'server'`) + TypeScript (`strict: true`, pinned `typescript@5.9.3`) + `@astrojs/react@7.1.11` (React 19 islands)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite@4.3.5`) with OKLCH color tokens, `4pt` spacing grid, and Fontshare fonts (`Clash Display`, `Satoshi`, `JetBrains Mono`; load only used weights)
- **CMS & Editing:** `@sanity/astro@4.1.3` + `sanity@7.1.0` embedding Sanity Studio at `/studio` (public dataset for published read-only content; Sanity Google/GitHub login for edits; zero custom auth or preview secrets)
- **Motion & Icons (Tier 1):** Astro `<ClientRouter />` + `motion@15.0.3` + `lucide-react@1.96.0` (named imports only)
- **Hosting & Caching:** Vercel Hobby via `@astrojs/vercel@12.0.3` with standard edge `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=86400` on public `2xx`/`3xx` routes (published `/studio` edits appear within 5 minutes; only 2 public env vars required on Vercel: `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`)
- **Domain Strategy:** Year 1 `.me` (GitHub Student Developer Pack via Namecheap, auto-renew disabled) + permanent `$0` backup `donaldobeso.is-a.dev` (manual PR to `is-a-dev/register` per ToS Sec. 6; disable Vercel `www` redirect)

### Visual Direction — Concept 1: Kinetic Blueprint
- **Hybrid dual surface:** Smoked charcoal-indigo 2-column hero (`#11131a` range, crisp blueprint hairline grid, `CEBU, PH · UTC+8` coordinate marker, headline/bio left + real `ignition-kit` spotlight card right) transitioning cleanly into a warm stone-alabaster showcase (`#f4f2ec` range) with hairline dividers; minimal `DO` blueprint SVG favicon (`public/favicon.svg`); restrained amber-gold and cyan-teal accents tuned to WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI) on a `4pt` spacing grid.
- **Signature hydrated islands (`client:visible` / `client:idle`):**
  1. Magnifying-glass **`Search`** quick-jump dialog (`QuickSearch.tsx`, quietly supporting `/` and `Ctrl+K` / `⌘K` shortcuts).
  2. `BorderBeam` accent on the flagship `ignition-kit` spotlight card.
  3. Animated SVG architecture pipeline (`UI -> API -> Storage -> CI/CD`).
  4. Compact micro-interactions (`<= 300ms`, GPU-composited `transform`/`opacity` only, full `prefers-reduced-motion: reduce` reset).
- **Zero-JS core:** Navigation, hero copy, case-study prose, archive lists, skills groups, `<a href="/projects/[slug]">` links, and footer render as static HTML/CSS.

### Two-Tier Project Showcase Experience
- **Tier A — Flagship Guided Walkthrough (`detailTier: 'walkthrough'`):**
  - **KleenTech (`/projects/kleentech`):** 5-role blueprint inspector backed by 10 curated PNGs from `donaldobeso/Kleentech-Auto-Detailing-Multi-Branch-Operations/docs/screenshots/`, **vendored and optimized to WebP under `public/images/projects/kleentech/`** (served from `'self'`, zero runtime dependency on GitHub raw URLs):
    1. `01 Customer Portal` — `screenshot_customer-landing-page.webp`, `screenshot_customer_booking-form.webp`, `screenshot_customer-appointment.webp`, `screenshot_customer_membership.webp`
    2. `02 Receptionist & POS` — `screenshot_receptionist_darkmode.webp`, `screenshot_receptionist_lightmode.webp`
    3. `03 Technician Floor & Mobile` — `screenshot_technician.webp`, `screenshot_technician-mobile.webp`
    4. `04 Branch Manager` — `screenshot_branch-manager.webp`
    5. `05 Super Admin` — `screenshot_super-admin.webp`
    Includes clickable role stepper, thumbnail strip, keyboard navigation (`←` / `→` step changes, `Esc` back to `/projects`), numbered Curated Stack Rationale cards, live preview link (`https://kleentechcapstone.vercel.app/`), and public showcase link labeled `"Public Showcase · Core Source Private"`.
  - **`ignition-kit` (`/projects/ignition-kit`):** Interactive file-tree & CLI profile explorer toggling the 6 real profiles (`core`, `frontend`, `security`, `recon`, `backend`, `ops`) to preview generated folder layout and `node init-project.js` command, followed by Problem → Architecture → 4-Stage Verification narrative, numbered Curated Stack Rationale cards, and MIT GitHub repo link.
- **Tier B — Compact Detail (`detailTier: 'compact'`):**
  - For concise projects (`StudySync`, `pet-adoption-system-vb-net`, and future compact entries).
  - Rendered as zero-JS HTML displaying title, concise summary, primary language, tags, updated date, and sanitized repo/live links. Zero empty screenshot carousels or padded filler sections.

### Routes & Rendering Mode
- `/` (`prerender = false`, edge `Cache-Control` on `< 400`) — 2-column hero, Featured Case Studies (`ignition-kit`, `KleenTech`), More Projects (`StudySync`, `pet-adoption-system-vb-net`, plus future additions), **Skills & Tech Stack** (from ordered `stackGroup` docs), and Contact Footer (optional slots only).
- `/projects` (`prerender = false`, edge `Cache-Control` on `< 400`) — Archive grouped into **Live Deployments**, **Private Systems** (`KleenTech` stays here even with a live preview URL), and **Open Source**. Categories with `0` items omit their heading.
- `/projects/[slug]` (`prerender = false`, edge `Cache-Control` on `< 400`) — Tier A walkthrough or Tier B compact detail page with `← All Projects` breadcrumb and `Prev / Next` links; resets scroll position to `0` on navigation. Invalid/unknown slugs return HTTP `404` via `Astro.rewrite('/404')`.
- `/studio` (`@sanity/astro`-injected `prerender = false` SPA route; `X-Robots-Tag: noindex, nofollow`, `Cache-Control: private, no-store`) — Embedded Sanity Studio; zero Studio JS ships on public routes.

### CMS Schemas (Sanity)
1. **`siteProfile` (singleton `_id: 'siteProfile'`):** Required `name`, `role`, `location`, `availability`, `headline`, `bio`, `githubUrl`. Optional: `email`, `linkedinUrl`, `avatar` (Sanity `image` with `hotspot: true`), `resumeFile` (Sanity `file` accepting `application/pdf`).
2. **`stackGroup` (ordered Skills & Tech Stack documents):** Required `order` (number), `label`, `rationale`, `tools` (`string[]`).
3. **`project` (documents):** Required `slug` (`{ _type: 'slug', current }`), `title`, `summary`, `category` (`live` | `private-system` | `open-source`), `detailTier` (`walkthrough` | `compact`), `sourceVisibility` (`public` | `showcase-only`), `featured` (boolean). Optional: `repoUrl`, `liveUrl`, `language`, `updatedAt`, `tags[]`, inline `stackGroups[]`, `walkthroughSteps[]`, `caseStudyBlocks[]`.
4. **Initial seed reference (`scripts/seed-data/`):** Committed JSON baseline for `siteProfile` (optional slots `null`), 4 ordered `stackGroup` docs (`Languages`, `Frontend & UI`, `Backend & Data`, `Tooling & Security`), and all 4 initial projects (`ignition-kit`, `kleentech`, `studysync`, `pet-adoption-system-vb-net`).

### Module Boundaries & Data Contracts (`src/lib/`)
UI components and Astro pages import only domain types and loader functions — never `@sanity/client` or raw GROQ queries.

```ts
export type SafeTextBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; code: string };

export interface StackGroup {
  order: number;
  label: string;
  rationale: string;
  tools: string[];
}

export interface WalkthroughStep {
  index: number;
  label: string;
  title: string;
  caption: string;
  highlights: string[];
  images: Array<{ url: string; alt: string; width: number; height: number }>;
  snippet: { label: string; command: string; previewLines: string[] } | null;
}

export interface SiteProfile {
  name: string;
  role: string;
  location: string;
  availability: string;
  headline: string;
  bio: string;
  githubUrl: string;
  email: string | null;       // optional slot; hidden when null/empty
  linkedinUrl: string | null; // optional slot; hidden when null/empty
  avatarUrl: string | null;   // optional slot; hidden when null/empty
  resumeUrl: string | null;   // optional slot; hidden when null/empty
}

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  category: 'live' | 'private-system' | 'open-source';
  detailTier: 'walkthrough' | 'compact';
  sourceVisibility: 'public' | 'showcase-only';
  featured: boolean;
  repoUrl: string | null;
  liveUrl: string | null;
  language: string | null;
  updatedAt: string | null;
  tags: string[];
  stackGroups: Array<Omit<StackGroup, 'order'>>;
  walkthroughSteps: WalkthroughStep[];
  caseStudyBlocks: SafeTextBlock[];
}
```

- **Sort order (`src/lib/content/index.ts`):** `featured` descending, then `updatedAt` descending (nulls last), then `title` ascending.
- `src/lib/content/types.ts` — Provider-neutral domain types above.
- `src/lib/content/sanity.ts` — Sole module importing `@sanity/client` (enforced via ESLint `no-restricted-imports`), querying `perspective: 'published'` with `useCdn: true`, ordering `stackGroup` by `order asc`, and sanitizing URLs/emails.
- `src/lib/security/sanitize.ts` — `sanitizeUrl()` allowlist (`https:`, `mailto:`, single-leading-slash relative `/` only; rejects `javascript:`, `data:`, `vbscript:`, `http:`, `//`) and `sanitizeBareEmail()`.

### Security Controls
- **Split HTTP Headers (`vercel.json`):**
  - **Public routes (`/(.*)`):** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://api.fontshare.com; font-src 'self' https://cdn.fontshare.com; img-src 'self' https://cdn.sanity.io data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
  - **Studio route (`/studio` & `/studio/(.*)`):** Full replacement CSP adding `https://*.api.sanity.io https://*.apicdn.sanity.io wss://*.api.sanity.io https://cdn.sanity.io` in `connect-src`, `https://cdn.sanity.io https://*.sanity.io data: blob:` in `img-src`, and `frame-ancestors 'self'`, plus `X-Robots-Tag: noindex, nofollow`.
- **Middleware (`src/middleware.ts`):** Sets `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store` on `/studio*`; sets `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=86400` on public `< 400` responses excluding `/_astro/*`; sets baseline `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **Secrets & Supply Chain:** Zero secret env vars required in production. Pin `astro@7.5.3`, `@astrojs/vercel@12.0.3`, `typescript@5.9.3`, and pin all GitHub Actions in `.github/workflows/` to verified 40-char commit SHAs with minimum `permissions:`. Gitleaks runs on every push and PR.

## Error Handling & Edge Cases
- **Sanity missing env vars:** Fail fast at build/server startup (`astro.config.mjs` and `src/lib/content/sanity.ts`) naming missing keys without printing values (unless `SANITY_USE_SEED_FALLBACK === 'true'`). Browser-bundled `sanity.config.ts` falls back cleanly without throwing.
- **Empty Sanity dataset (before Phase 4 seed):** Falls back deterministically to `scripts/seed-data/*.json` (`dataSource: 'seed'`).
- **Blank optional profile slots (`email`, `linkedinUrl`, `avatarUrl`, `resumeUrl`):** UI omits buttons, links, and image wrappers cleanly.
- **Unsafe URLs or invalid slugs:** `sanitizeUrl()` returns `null` and suppresses links; unknown or invalid `/projects/[slug]` returns HTTP `404` via `Astro.rewrite('/404')` without public caching.
- **Reduced motion & `Ctrl+F`:** All transitions, `BorderBeam`, and `ArchitecturePipeline` disable cleanly under `prefers-reduced-motion: reduce`; page copy stays visible at `opacity: 1`.
- **KleenTech private core source:** Renders live demo (`https://kleentechcapstone.vercel.app/`) and public showcase link labeled `"Public Showcase · Core Source Private"`.

## Acceptance Criteria
1. **Static & unit checks:** `npm run typecheck`, `npm run lint`, and `npm test` exit `0`; `tests/unit/portfolio.test.ts` covers `sanitizeUrl()`, `sortProjects()`, `getSanityConfig()`, seed integrity, and nullable profile slot omission.
2. **Build & security:** `npm run build` exits `0` with `astro@7.5.3` and `@astrojs/vercel@12.0.3`; `npm audit --audit-level=high` reports no high/critical runtime issues; Gitleaks passes.
3. **Two-tier project UX:** `/projects/kleentech` navigates across all 5 roles / 10 vendored WebP screenshots with keyboard controls (`←`, `→`, `Esc`) and `"Public Showcase · Core Source Private"` badge; `/projects/ignition-kit` switches interactive CLI profile previews; Tier B compact repos render brief metadata with zero empty galleries.
4. **Optional profile slots:** When `email`, `linkedinUrl`, `avatarUrl`, or `resumeUrl` is `null`/empty, zero placeholder text, empty icons, or broken `<a>`/`<img>` tags render.
5. **In-site editing & portability:** `/studio` loads Sanity Studio with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`; public routes ship zero Sanity Studio JS or unhashed inline `<script>` tags; `@sanity/client` appears solely inside `src/lib/content/sanity.ts`.
6. **Desktop & mobile UI proof:** Playwright checks at `1440×900` and `375×812` confirm zero horizontal overflow, zero console/network errors, visible `:focus-visible` rings, working **`Search`** quick-jump dialog, `Ctrl+F`-visible DOM content, `prefers-reduced-motion` compliance, `404` without public caching, and zero critical/serious `axe` violations.
7. **Live security headers:** Deployed Vercel URL returns split public vs. `/studio` `Content-Security-Policy` headers, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cache-Control`.

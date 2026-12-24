# Spec 001: Donald Obeso Portfolio v1

**Date:** `2026-12-24`  
**Status:** `Draft`

## Goals
- Ship a fast, responsive, accessible personal portfolio for Donald Obeso (BSIT student and software developer, Cebu, Philippines) targeting recruiters, clients, and fellow developers.
- Enable **single-admin in-site editing** at `/studio` (embedded Sanity Studio + Visual Editing) where only Donald can edit content while public visitors stay strictly read-only.
- **Auto-sync public GitHub projects** opt-in via the `portfolio` repository topic tag, merged with handwritten case-study walkthroughs for flagship projects (`ignition-kit` and `KleenTech`).
- Provide a **two-tier project showcase experience** so flagship projects deliver a guided walkthrough (structurally inspired by curated walkthrough portfolios without copying their OS chrome), while standard auto-synced repos stay clean and concise without empty padding.
- Preserve **vendor portability**: isolate all `@sanity/client` imports and GROQ queries inside `src/lib/content/` mapped to plain TypeScript types, paired with `npm run export:content` (`scripts/export-content.mjs` wrapping `sanity dataset export`) as the exit hatch.
- Keep optional profile fields (`email`, `linkedinUrl`, `avatarUrl`, `resumeUrl`) as **nullable CMS slots** that hide cleanly on the public site when blank.
- Maintain a `$0` operating cost across Vercel Hobby, Sanity Free, and free non-`.app` custom domains (GitHub Student Developer Pack `.me` for Year 1 + `donaldobeso.is-a.dev` permanent backup).

## Non-Goals
- Full blog/newsletter engine or RSS feed.
- Contact form backend, mail server, or CAPTCHA (optional `mailto:` and profile links only).
- Visitor counters, analytics/ad scripts, or multi-language translation.
- Experience/Education/Certificates section and Services/Freelance pricing section (deferred to [roadmap.md](../roadmap.md) v2).
- Interactive OS boot gates, audio/sound effects, custom cursors, or 3D/WebGL scenes.
- Custom SQL database and custom OAuth admin UI in v1 (deferred; optional future migration path).

## Anti-Goals
- Copying layout, copy, or visual identity from reference portfolios (`joshuaceazarlopez.com`, `josstuazon.me`).
- Heavy or laggy animations, scroll-jacking, or hidden-until-scroll blank sections that break `Ctrl+F` or mobile performance.
- Exposing unfinished or scratch GitHub repos (sync must remain strictly opt-in via the `portfolio` topic).
- Exposing private `KleenTech` source code, local file paths, credentials, unpublished Sanity drafts, or unauthenticated write endpoints.
- Hardcoding fake placeholder contact details (email, LinkedIn, phone, stats) when optional CMS slots are empty.
- Forcing empty screenshot carousels or padded filler text onto simple repos that only have a short description.
- Pure `#000` on `#fff` contrast, WCAG AA failures, or horizontal overflow at `375px`.
- Coupling UI components directly to Sanity SDK types or GROQ queries outside `src/lib/content/`.

## Architecture & Boundaries

### Stack & Pinned Baselines
- **Framework:** `astro >= 7.5.3` (`output: 'server'`) + TypeScript (`strict: true`) + `@astrojs/react >= 7.1.11` (React 19 islands)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite >= 4.3.5`) with OKLCH color tokens, `4pt` spacing grid, and Fontshare fonts (`Clash Display`, `Satoshi`, `JetBrains Mono`; load only used weights)
- **CMS & Editing:** `@sanity/astro >= 4.1.3` + `@sanity/preview-url-secret` embedding Sanity Studio + Visual Editing at `/studio` (public dataset for published read-only content; Sanity Google/GitHub login for edits; `0` published npm advisories as of `2026-12-24`)
- **Motion & Icons (Tier 1):** Astro View Transitions + `motion >= 15.0.3` + 3–4 cherry-picked copy-paste primitives from `ibelick/motion-primitives` (MIT) and `magicuidesign/magicui` (MIT) + `lucide-react` (ISC, individual imports only)
- **Hosting & Refresh:** Vercel Hobby via `@astrojs/vercel >= 12.0.3` (patches 2026 ISR path-override advisories) with ISR (`expiration: 86400`, `bypassToken: VERCEL_ISR_BYPASS_TOKEN`). Both Sanity publish webhooks and the daily/manual GitHub Actions cron call `POST /api/revalidate` to purge cached public routes via `x-prerender-revalidate`.
- **Domain Strategy:** Year 1 `.me` (GitHub Student Developer Pack via Namecheap, auto-renew disabled) + permanent `$0` backup `donaldobeso.is-a.dev` (manual PR to `is-a-dev/register` per ToS Sec. 6; disable Vercel `www` redirect)

### Visual Direction — Concept 1: Kinetic Blueprint
- **Hybrid dual surface:** Smoked charcoal-indigo hero (`#11131a` range, subtle architectural dot-grid + radial spotlight) transitioning cleanly into a warm stone-alabaster showcase (`#f4f2ec` range) with hairline dividers; restrained amber-gold and cyan accents tuned to WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI) on a `4pt` spacing grid.
- **Signature hydrated islands (`client:visible` / `client:idle`):**
  1. `⌘K` quick-jump command palette (`Work`, `Projects`, `Stack`, `Contact`, project slugs).
  2. `BorderBeam` accent on the flagship `ignition-kit` card.
  3. Animated SVG architecture pipeline (`UI -> API -> Storage -> CI/CD`).
  4. Compact micro-interactions (`<= 300ms`, GPU-composited `transform`/`opacity` only, full `prefers-reduced-motion: reduce` reset).
- **Zero-JS core:** Navigation, hero copy, case-study prose, archive lists, stack groups, `<a href="/projects/[slug]">` links, and footer render as static HTML/CSS.

### Two-Tier Project Showcase Experience
- **Tier A — Flagship Guided Walkthrough (`detailTier: 'walkthrough'`):**
  - **KleenTech (`/projects/kleentech`):** 5-role guided screenshot walkthrough backed by the 10 curated PNGs from `donaldobeso/Kleentech-Auto-Detailing-Multi-Branch-Operations/docs/screenshots/`, **vendored and optimized locally under `public/images/projects/kleentech/`** (served from `'self'`, zero runtime dependency on GitHub raw URLs):
    1. `01 Customer Portal` — `screenshot_customer-landing-page.png`, `screenshot_customer_booking-form.png`, `screenshot_customer-appointment.png`, `screenshot_customer_membership.png`
    2. `02 Receptionist & POS` — `screenshot_receptionist_darkmode.png`, `screenshot_receptionist_lightmode.png`
    3. `03 Technician Floor & Mobile` — `screenshot_technician.png`, `screenshot_technician-mobile.png`
    4. `04 Branch Manager` — `screenshot_branch-manager.png`
    5. `05 Super Admin` — `screenshot_super-admin.png`
    Includes thumbnail selector strip, keyboard navigation (`←` / `→` step changes, `Esc` back to `/projects`), numbered Curated Stack Rationale cards, live preview link (`https://kleentechcapstone.vercel.app/`), and public showcase repo link labeled `"Public Showcase · Core Source Private"`.
  - **`ignition-kit` (`/projects/ignition-kit`):** Interactive CLI Profile Walkthrough allowing visitors to toggle between profiles (`core`, `frontend`, `security`, `recon`, `backend`, `ops`) to preview the generated folder layout and `init-project.js` command, followed by the Problem → Architecture → 4-Stage Verification narrative, numbered Curated Stack Rationale cards, and direct MIT GitHub repo link.
- **Tier B — Compact Brief Detail (`detailTier: 'compact'`):**
  - For standard `portfolio`-tagged repos without handwritten walkthrough content (such as `StudySync`, `pet-adoption-system-vb.net`, and future shipped repos).
  - Rendered via standard `<a href="/projects/[slug]">` navigation (zero-JS core) displaying title, description (graceful fallback when GitHub description is `null`, as with `StudySync`), primary language, topics, star count, last pushed date, and GitHub link (plus live demo link only if `homepage` passes `sanitizeUrl()`). Zero empty screenshot carousels or padded filler sections.

### Routes & Rendering Mode
- `/` (`prerender = false`, ISR cached) — Hero and bio, Featured Case Studies (`ignition-kit`, `KleenTech`), Auto-Synced Projects preview, Curated Tech Stack (from `stackGroup` docs), Contact section (optional slots only).
- `/projects` (`prerender = false`, ISR cached) — Archive grouped into **Live Deployments**, **Private Systems** (architecture walkthrough only, e.g., `KleenTech`, even when it has a live preview URL), and **Open Source** (auto-synced GitHub repos). Categories with `0` items omit their heading; if `Open Source` has `0` repos, render an empty state linking to `https://github.com/donaldobeso`.
- `/projects/[slug]` (`prerender = false`, ISR cached) — Tier A guided walkthrough or Tier B compact detail page; resets scroll position to `0` on navigation. Returns `404` for unknown slugs.
- `/studio` (`prerender = true` static shell mounting isolated Studio React island; `X-Robots-Tag: noindex, nofollow`) — Embedded Sanity Studio + Visual Editing; zero Studio JS ships on public routes.
- `POST /api/revalidate` (`prerender = false`) — Validates `Authorization: Bearer <REVALIDATE_SECRET>` with length-guarded `crypto.timingSafeEqual`. Accepts optional `{ slugs?: string[] }` (each matching `/^[a-z0-9-]+$/`), then sends `HEAD` requests with `x-prerender-revalidate: <VERCEL_ISR_BYPASS_TOKEN>` strictly to `PUBLIC_SITE_URL` for `/`, `/projects`, and validated `/projects/<slug>` paths (no request-header host trust, preventing SSRF).
- `GET /api/preview/enable` & `POST /api/preview/disable` (`prerender = false`) — Enables/disables Sanity draft preview only after server-side validation via `@sanity/preview-url-secret` (`validatePreviewUrl`), setting/clearing an `HttpOnly; Secure; SameSite=Lax` cookie (`__sanity_preview`).

### CMS Schemas (Sanity)
1. **`siteProfile` (singleton `_id: 'siteProfile'`):** Required `name`, `role`, `location`, `availability`, `headline`, `bio`, `githubUrl`. Nullable optional slots: `email`, `linkedinUrl`, `avatar` (image asset), `resumeFile` (PDF asset).
2. **`stackGroup` (ordered documents):** Required `order` (number), `label`, `rationale`, `tools` (`string[]`). Backs `getStackGroups()` on `/`.
3. **`project` (documents):** Required `slug`, `title`, `summary`, `category` (`live` | `private-system` | `open-source`), `detailTier` (`walkthrough` | `compact`), `sourceVisibility` (`public` | `showcase-only`), `featured` (boolean). Optional: `githubRepo` (`owner/repo` string used as merge key), `liveUrl`, `stackGroups[]`, `walkthroughSteps[]`, `caseStudyBlocks[]`.
4. **Initial seed reference (`scripts/seed-data/`):** Committed JSON baseline for `siteProfile` (optional slots `null`), 3 `stackGroup` docs, `ignition-kit`, and `KleenTech` so a fresh Sanity dataset or future DB migration can be seeded deterministically.

### Module Boundaries & Data Contracts (`src/lib/`)
UI components and Astro pages import only domain types and loader functions — never `@sanity/client` or raw GROQ queries.

```ts
export type SafeTextBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; code: string };

export interface StackGroup {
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
  githubRepo: string | null;  // normalized "owner/repo" merge key
  repoUrl: string | null;
  liveUrl: string | null;
  language: string | null;
  stars: number | null;
  pushedAt: string | null;
  topics: string[];
  stackGroups: StackGroup[];
  walkthroughSteps: WalkthroughStep[];
  caseStudyBlocks: SafeTextBlock[];
  source: 'cms' | 'github' | 'merged';
}
```

- **CMS + GitHub Merge Rules (`src/lib/content/index.ts`):**
  - Match key: case-insensitive `githubRepo` (`owner/repo`). When a CMS doc and a `portfolio`-tagged GitHub repo share the same `githubRepo`, merge them into **one** record (`source: 'merged'`) so projects like `KleenTech` never appear twice.
  - Precedence on merged records: CMS owns editorial fields (`slug`, `title`, `summary`, `category`, `detailTier`, `sourceVisibility`, `featured`, non-null `liveUrl`, `stackGroups`, `walkthroughSteps`, `caseStudyBlocks`); GitHub owns live repo metrics (`language`, `stars`, `pushedAt`, `topics`, and `repoUrl` after `sanitizeUrl()`).
  - Unmatched CMS docs emit `source: 'cms'`. Unmatched `portfolio`-tagged GitHub repos emit `source: 'github'` with `category: 'open-source'`, `detailTier: 'compact'`, `sourceVisibility: 'public'`.
  - Sort order: `featured` descending, then `pushedAt` descending (tie-breaker: `title` ascending).
- `src/lib/content/types.ts` — Provider-neutral domain types above.
- `src/lib/content/sanity-adapter.ts` — Sole module importing `@sanity/client` and running GROQ queries (`perspective: 'published'` by default; `'previewDrafts'` using server-only `SANITY_VIEWER_TOKEN` ONLY when the verified `__sanity_preview` cookie is present).
- `src/lib/github/sync.ts` — Pure fetch/filter/map module querying GitHub REST API for public non-archived, non-fork repos owned by `GITHUB_USERNAME` tagged with `portfolio`.
- `src/lib/security/sanitize.ts` — URL allowlist validator (`https:`, `mailto:`, relative `/` paths only; rejects `javascript:`, `data:`, `vbscript:`) and safe rendering helpers (zero `dangerouslySetInnerHTML` on untrusted text).
- `src/lib/security/auth.ts` — Length-guarded `crypto.timingSafeEqual` bearer comparison and slug validation helpers.
- `scripts/export-content.mjs` — Wired in `package.json` as `"export:content": "node scripts/export-content.mjs"`, wrapping `sanity dataset export` into gitignored `./backups/`.

### Security Controls
- **Split HTTP Headers (`vercel.json`):**
  - **Public routes (`/(.*)` excluding `/studio`):** `Content-Security-Policy` (`default-src 'self'`; `script-src 'self'` with hashes if Astro emits inline View Transition scripts; `style-src 'self' 'unsafe-inline' https://api.fontshare.com`; `font-src 'self' https://cdn.fontshare.com`; `img-src 'self' https://cdn.sanity.io data:`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
  - **Studio route (`/studio` & `/studio/(.*)`):** Adds `X-Robots-Tag: noindex, nofollow`, `connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io wss://*.api.sanity.io https://cdn.sanity.io`, `img-src 'self' https://cdn.sanity.io https://*.sanity.io data: blob:`, and `frame-ancestors 'self'`.
- **Revalidation & Draft Preview Auth:** `POST /api/revalidate` checks buffer lengths before `crypto.timingSafeEqual` so mismatched header lengths return `401` cleanly without throwing. `SANITY_VIEWER_TOKEN` stays strictly server-only and is never used unless `__sanity_preview` passes verification.
- **Secrets:** Live values stay exclusively in Vercel Environment Variables, GitHub Actions Secrets (`REVALIDATE_SECRET`, `PUBLIC_SITE_URL`), and local gitignored `.env` (`.env.example` holds placeholder names only). Gitleaks runs on every push and PR.
- **Supply chain:** Pin `astro >= 7.5.3` and `@astrojs/vercel >= 12.0.3`; pin all GitHub Actions in `.github/workflows/` to verified 40-char commit SHAs with minimum `permissions: contents: read`.

### Alternatives Considered
- **Keystatic (`/keystatic`):** Rejected for v1 because open issue `Thinkmill/keystatic#1669` (Nov 2026, unmerged PRs `#1676`–`#1678`) leaves path-prefix, link `href`, and OAuth `state` gaps requiring manual patches.
- **Neon Postgres + custom `/admin`:** Viable `$0` auto-waking SQL alternative (`neondatabase/serverless`), deferred to avoid custom auth/editor maintenance in v1; remains the primary migration target if Sanity terms ever degrade.
- **Supabase custom `/admin`:** Deferred because Free plan hard-pauses after 7 days of low activity and requires manual dashboard resume.
- **Next.js / Vite:** User selected Astro for lowest public JS payload and static-first islands.

## Error Handling & Edge Cases
- **GitHub API unreachable or rate-limited (`403`/`429`/`5xx`):** Sync logs a warning and returns cached ISR output or CMS-only projects with a non-blocking status notice instead of failing the page.
- **Zero repos tagged `portfolio`:** `/projects` Open Source section renders a purposeful empty state linking to `https://github.com/donaldobeso`; empty `Live Deployments` or `Private Systems` headings are omitted.
- **Missing GitHub repo description (`null`, e.g., `StudySync`):** Displays a concise fallback line derived from repository language and latest update date rather than `"null"` or blank space.
- **Sanity missing env vars or API outage:** Fails fast at build time naming missing env keys (never printing values); runtime ISR retains the last valid cached HTML.
- **Blank optional profile slots (`email`, `linkedinUrl`, `avatarUrl`, `resumeUrl`):** UI omits the button, link, or image wrapper entirely while keeping grid spacing balanced.
- **Unsafe URLs or invalid revalidate slugs:** `sanitizeUrl()` returns `null` and suppresses links; `/api/revalidate` rejects slugs failing `/^[a-z0-9-]+$/` with HTTP `400`.
- **Invalid `POST /api/revalidate` auth:** Returns HTTP `401` JSON without throwing on length mismatch or leaking secret details.
- **Invalid preview secret:** `GET /api/preview/enable` returns HTTP `401` and sets no cookie.
- **Scroll reset between project views:** Navigating between `/projects/[slug]` routes always resets scroll position to `0`.
- **Reduced motion:** All transitions, `BorderBeam`, and `AnimatedBeam` effects disable or freeze cleanly when `prefers-reduced-motion: reduce` is active.
- **KleenTech private core source:** Renders live demo (`https://kleentechcapstone.vercel.app/`) and public showcase link labeled `"Public Showcase · Core Source Private"` with no broken source claim.

## Acceptance Criteria
1. **Static & unit/route checks:** `npm run typecheck`, `npm run lint`, and `npm test` exit `0`; unit tests cover GitHub `portfolio` topic filtering, `null` description fallback, CMS+GitHub merging (including duplicate suppression via `githubRepo` and field precedence), optional-slot omission, `sanitizeUrl()`, length-guarded constant-time comparison, and `POST /api/revalidate` returning `401` on invalid/mismatched auth, `400` on invalid slugs, and `200` with mocked `x-prerender-revalidate` calls on valid auth.
2. **Build & security:** `npm run build` exits `0` with `astro >= 7.5.3` and `@astrojs/vercel >= 12.0.3`; `npm audit --audit-level=high` reports no high/critical runtime issues; Gitleaks workflow passes.
3. **Two-tier project UX:** `/projects/kleentech` navigates cleanly across all 5 roles / 10 vendored screenshots with keyboard controls (`←`, `→`, `Esc`) and `"Public Showcase · Core Source Private"` badge; `/projects/ignition-kit` switches interactive CLI profile previews; Tier B compact repos navigate via standard `<a>` links and render brief metadata with zero empty screenshot carousels.
4. **Optional profile slots:** When `email`, `linkedinUrl`, `avatarUrl`, or `resumeUrl` is `null`/empty in test fixtures, zero placeholder text, empty icons, or broken `<a>`/`<img>` tags render.
5. **In-site editing, preview auth & portability:** `/studio` loads Sanity Studio with `X-Robots-Tag: noindex, nofollow`; unauthenticated requests to `/`, `/projects`, and `/api/preview/enable` never leak unpublished drafts; public routes ship zero Sanity Studio JS; `@sanity/client` appears solely inside `src/lib/content/`; `npm run export:content` is defined in `package.json` and runs `scripts/export-content.mjs`.
6. **Desktop & mobile UI proof:** Playwright checks at `1440×900` and `375×812` confirm zero horizontal overflow, zero console/network errors, visible `:focus-visible` focus rings, working `⌘K` navigation, `Ctrl+F`-visible DOM content (no blank scroll voids), `prefers-reduced-motion` compliance, Lighthouse scores (`Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 95`, `Performance >= 90 mobile / >= 95 desktop`), and zero critical/serious `axe` violations.
7. **Live security headers:** Deployed Vercel URL returns split public vs `/studio` `Content-Security-Policy` headers, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

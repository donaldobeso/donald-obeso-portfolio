# Handover — donald-obeso-portfolio

Written `2026-12-25` so a fresh chat (with newly enabled Stitch and Vercel plugins/MCPs) can continue cleanly without repeating planning.

## 1. Repository State
- **Repo:** `https://github.com/donaldobeso/donald-obeso-portfolio` (branch `main`, base commit `f37471d` before this handover commit).
- **Author identity:** `Donald <208366675+donaldobeso@users.noreply.github.com>`.
- **Already initialized & reviewed (`PASS`):**
  - `AGENTS.md` (§8 verification pipeline + learned user preferences)
  - `.agents/rules/portfolio-guardrails.md` (portability, optional slots, design tokens, motion cap, security rules)
  - `.agents/skills/` (12 `ignition-kit` skills: `core, frontend, security, recon`)
  - `.github/workflows/secret-scan.yml` (Gitleaks, SHA-pinned)
  - `.env.example` (empty placeholder keys only)
  - `docs/specs/001-initial-spec.md` (**Spec `PASS`**, awaiting build planning)
  - `docs/adr/001-astro-sanity-isr.md` (Accepted architecture record)
  - `docs/roadmap.md` (high-level `v1` / `v2` / `v3+` what-to-build guide)
  - `docs/design/` (chosen visual mockup `concept-kinetic-blueprint.jpg` plus 2 alternate Pass 2 concepts; see `docs/design/README.md`)
  - `README.md`
- **No app code or npm packages exist yet.** Design Gate is respected until planning & Stitch screens are ready.

## 2. Locked Decisions (Do Not Re-Ask)
- **Audience & Goal:** Recruiters, clients, and developers. Public site is read-only; only Donald edits content directly on the site at `/studio`.
- **Stack (`$0`):** `astro >= 7.5.3` (`output: 'server'`), TypeScript (`strict: true`), `@astrojs/react >= 7.1.11`, Tailwind CSS v4 (`@tailwindcss/vite >= 4.3.5`), Vercel Hobby (`@astrojs/vercel >= 12.0.3` with ISR `expiration: 86400` + `bypassToken`).
- **CMS & Portability:** Embedded **Sanity Studio + Visual Editing** at `/studio` (`@sanity/astro >= 4.1.3`, `@sanity/preview-url-secret`). All `@sanity/client` imports and GROQ queries stay isolated inside `src/lib/content/` mapped to plain TypeScript interfaces, with `npm run export:content` (`scripts/export-content.mjs`) as the exit hatch.
- **Public Sanity Project ID (already created by Donald):** `415z4r4v` (dataset: `production`). This is a **public read-only project ID**, not a secret. Do not ask Donald to run Sanity's `mkdir` starter snippet. Note: the dashboard shows a 30-day Growth trial banner; it auto-downgrades to the permanent `$0` Free plan with no charge unless a card is added.
- **Auto-Sync & Revalidation:** Opt-in GitHub sync filtered by topic `portfolio` (non-archived, non-fork). Merge key: normalized `githubRepo` (`owner/repo`). Both Sanity publish webhooks and a daily/manual GitHub Actions cron call `POST /api/revalidate` (length-guarded `crypto.timingSafeEqual` against `REVALIDATE_SECRET`), sending `HEAD` with `x-prerender-revalidate` strictly to `PUBLIC_SITE_URL`.
- **Optional Profile Slots (nullable):** `email`, `linkedinUrl`, `avatarUrl`, `resumeUrl` default to blank/`null` and hide cleanly when empty (zero fake placeholders).
- **Visual Direction — Concept 1 (Kinetic Blueprint):** Hybrid smoked charcoal-indigo hero (`#11131a` range, subtle dot-grid + radial spotlight) transitioning to warm stone-alabaster showcase (`#f4f2ec` range), Fontshare `Clash Display` + `Satoshi` + `JetBrains Mono`, OKLCH scale, `4pt` spacing grid, WCAG AA contrast, no pure `#000` on `#fff`.
- **Motion (Tier 1):** Astro View Transitions + `motion >= 15.0.3` + 3–4 cherry-picked primitives from `ibelick/motion-primitives` (MIT) and `magicuidesign/magicui` (MIT) + `lucide-react` (ISC, individual imports only). Hydrated islands (`⌘K` bar, `BorderBeam`, SVG architecture pipeline, micro-interactions `<= 300ms`, full `prefers-reduced-motion: reduce` reset). Zero WebGL/3D, Lenis, or GSAP.
- **Two-Tier Project Showcase:**
  - **Tier A (`walkthrough`):**
    - `KleenTech` (`/projects/kleentech`): 5-role guided tour using the **10 curated PNGs** from `donaldobeso/Kleentech-Auto-Detailing-Multi-Branch-Operations/docs/screenshots/` vendored locally under `public/images/projects/kleentech/` (`'self'`), thumbnail strip, `←` / `→` / `Esc` keyboard nav, live preview `https://kleentechcapstone.vercel.app/`, labeled `"Public Showcase · Core Source Private"`.
    - `ignition-kit` (`/projects/ignition-kit`): interactive CLI profile explorer (`core`, `frontend`, `security`, `recon`, `backend`, `ops`), Problem → Architecture → 4-Stage Verification narrative, MIT GitHub link.
  - **Tier B (`compact`):** Standard `<a href="/projects/[slug]">` pages for simpler `portfolio`-tagged repos (e.g., `StudySync` with `null` description fallback, `pet-adoption-system-vb.net`). Zero empty carousels or filler padding.
- **Deferred to `v2+` (`docs/roadmap.md`):** Experience/Education/Certificates, Services/Freelance pricing, blog/RSS, contact form backend, visitor counters, Neon Postgres migration option, companion uptime monitor + CI repo.
- **Free Domains (launch stage, no `.app`):** Year 1 `.me` via GitHub Student Developer Pack on Namecheap (disable auto-renew) + permanent `$0` backup `donaldobeso.is-a.dev` (manual PR to `is-a-dev/register` per ToS Sec. 6; disable Vercel `www` redirect).

## 3. Setup & Tools Status
- **Connected / Added by Donald:** GitHub (`donaldobeso`), Google Stitch plugin, Vercel plugin. *(Confirm in the new chat whether Stitch and Vercel tools actually loaded; remind Donald to delete any duplicate custom MCP entries only if a plugin card already bundles them.)*
- **Sanity MCP (`https://mcp.sanity.io`):** Optional, not required to build the site.
- **Local runtime:** Donald installed the latest Node.js (`astro@7.5.3` requires `node >= 22.23.4`, `npm >= 9.6.5`; `sanity` requires `node >= 22.21`). No Python, Docker, local SQL DB, or global Sanity/Vercel CLI is needed.
- **Launch-stage manual items (later, not now):** Vercel repo import + env vars (never paste secrets in chat), GitHub Actions secrets (`REVALIDATE_SECRET`, `PUBLIC_SITE_URL`), Sanity publish webhook, Student Pack `.me` domain, manual `is-a.dev` PR, and filling/clearing optional fields in `/studio`.

## 4. Exact First Steps for the Next Agent
1. Read `AGENTS.md`, `.agents/rules/portfolio-guardrails.md`, `docs/specs/001-initial-spec.md`, `docs/adr/001-astro-sanity-isr.md`, `docs/roadmap.md`, and `.agents/skills/writing-plans/SKILL.md` (plus its linked references) before proposing changes.
2. Check whether **Google Stitch MCP** tools are available in this session:
   - **If available:** Use Stitch MCP directly to create the `donald-obeso-portfolio` project and generate **Home (`/`)** and **Flagship Walkthrough (`/projects/kleentech` & `/projects/ignition-kit`)** screens following Concept 1 (`Kinetic Blueprint`) in `docs/specs/001-initial-spec.md`. Extract `DESIGN.md` and show Donald the generated screens for approval.
   - **If NOT available:** State that bluntly (never fake it) and ask Donald to either connect Stitch on a local Antigravity surface or proceed directly to building Concept 1 in Astro + Tailwind CSS v4 with live browser previews.
3. Ask Donald (in one single call) to confirm which public repos get the `portfolio` GitHub topic (`ignition-kit`, `Kleentech-Auto-Detailing-Multi-Branch-Operations`, `StudySync`, `pet-adoption-system-vb.net`).
4. Author `docs/plans/001-portfolio-v1.md` via `writing-plans`, then execute **one phase per turn** with full Stage 1–4 verification before asking to advance.

## 5. User Working Preferences
- Plain English in chat; briefly expand unfamiliar acronyms and explain why trade-offs matter.
- Keep responses short, direct, and single-path (avoid overwhelming Donald with branching option menus).
- Never use filler buzzwords or jargon like `"Day 0"` (say `"initial setup"`).
- Batch any multiple-choice questions into one `ask_question` call.
- Never paste or request secrets in chat; keep commits on `208366675+donaldobeso@users.noreply.github.com`.
- Remove or supersede this `HANDOVER.md` once `docs/plans/001-portfolio-v1.md` is underway (or keep it out of `README.md`).

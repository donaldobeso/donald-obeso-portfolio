# Donald Obeso Portfolio

Personal portfolio for Donald Obeso (Cebu, Philippines) built with **Astro 7**, **React 19 islands**, **TypeScript**, **Tailwind CSS v4**, and embedded **Sanity Studio** at `/studio`, hosted on **Vercel** at https://donaldobeso.vercel.app.

- Compact projects table featuring live demos and guided walkthroughs (KleenTech guest walkthrough video + 5-role screenshot inspector, `ignition-kit` CLI profile explorer), plus concise cards for academic builds (`StudySync`, `Pet Adoption System`).
- Dual-theme Emerald Atelier design (Dark default + Light toggle) with zero-FOUC theme initialization (`/theme-init.js`).
- Editable content via `/studio` (`siteProfile`, `stackGroup`, `project`) with immediate reload freshness (`Cache-Control: public, max-age=0, must-revalidate`, `CDN-Cache-Control: no-store`, and `useCdn: false`). All `@sanity/client` imports stay isolated in `src/lib/content/sanity.ts`.

## Local Setup

Requires Node.js `>= 22.23.4`.

```bash
cp .env.example .env
# Set PUBLIC_SANITY_PROJECT_ID and PUBLIC_SANITY_DATASET (or pass SANITY_USE_SEED_FALLBACK=true)
npm install
SANITY_USE_SEED_FALLBACK=true npm run dev
```

## Sanity Seeding & Backups

Seed the Sanity dataset idempotently using your authenticated CLI session (no write tokens in `.env`):

```bash
npx sanity login
npx sanity exec scripts/seed-sanity.mjs --with-user-token
```

Export a dataset backup anytime:

```bash
npx sanity dataset export production backups/backup.tar.gz
```

## Verification Commands

- **Stage 1 — Static Analysis:** `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint`
- **Stage 2 — Automated Tests:** `npm test`
- **Stage 3 — Build & Security:** `SANITY_USE_SEED_FALLBACK=true npm run build && npm audit --audit-level=critical` + Gitleaks (`.github/workflows/secret-scan.yml`) + CI (`.github/workflows/ci.yml`)
- **Stage 4 — Live Browser & Accessibility Proof:** `npm run test:e2e` (Playwright desktop `1440×900` + mobile `375×812`, dual-theme `axe`, `/studio` headers, public HTML Studio isolation)

## Repository Layout

```text
.
├── AGENTS.md                  # AI agent operational contract and learned memory
├── vercel.json                # Split public vs. /studio CSP & security headers
├── sanity.config.ts           # Embedded Sanity Studio config (/studio)
├── sanity.cli.ts              # Sanity CLI target config (415z4r4v / production)
├── public/
│   ├── theme-init.js          # Early theme bootstrap (prevents FOUC)
│   ├── site-shell.js          # Theme toggle, cursor spotlight, ClientRouter sync
│   ├── images/projects/       # Vendored optimized WebP screenshots
│   └── videos/                # KleenTech guest walkthrough MP4 & WebM
├── scripts/
│   ├── seed-sanity.mjs        # Idempotent Sanity seeding script
│   └── seed-data/             # Deterministic JSON seed baseline
├── src/
│   ├── lib/content/sanity.ts  # Sole @sanity/client importer & GROQ loader
│   ├── sanity/schemas/        # siteProfile, stackGroup, project schemas
│   ├── components/            # Astro UI primitives & React islands
│   └── pages/                 # /, /projects, /projects/[slug], /404
├── tests/
│   ├── unit/portfolio.test.ts
│   └── e2e/portfolio.spec.ts
└── .github/workflows/
    ├── ci.yml                 # SHA-pinned typecheck, lint, test, build & checks
    └── secret-scan.yml        # Automated Gitleaks secret scanning
```

# ADR 001: Use Astro + Sanity Studio (`/studio`) + Vercel ISR for Portfolio v1

**Status:** `Accepted`  
**Date:** `2026-12-24`

## Context
Donald's portfolio needs fast mobile load times, automatic project updates from GitHub without manual card edits, and single-admin editing directly on his domain at `$0` recurring cost — while preserving a clean exit path if the CMS vendor changes pricing or reliability.

## Decision
Build the site with **Astro (`>= 7.5.3`, `output: 'server'`)**, **TypeScript**, **Tailwind CSS v4**, and **Vercel Hobby (`@astrojs/vercel >= 12.0.3`)**, using **embedded Sanity Studio with Visual Editing at `/studio`** (`@sanity/astro >= 4.1.3`) as the managed content database and asset CDN. Isolate all `@sanity/client` imports and GROQ queries inside `src/lib/content/` mapped to plain domain types, paired with `scripts/export-content.mjs` (`npm run export:content`) for portable backups. Serve public pages via Vercel ISR (`expiration: 86400`, `bypassToken`), refreshed by one unified `POST /api/revalidate` endpoint invoked by both Sanity publish webhooks and a daily/manual GitHub Actions cron.

## Alternatives Considered
- **Keystatic (`/keystatic`):** Free Git-backed CMS, but open issue `Thinkmill/keystatic#1669` (Nov 2026, unmerged PRs `#1676`–`#1678`) leaves path-prefix, link `href`, and OAuth `state` gaps requiring manual patches.
- **Neon Postgres + custom `/admin`:** Free, auto-waking SQL database (`neondatabase/serverless`) with no 7-day pause, but requires building and auditing custom GitHub OAuth, sessions, uploads, and editor UI for v1. Kept as the primary migration target if Sanity ever degrades.
- **Supabase + custom `/admin`:** Familiar stack, but Free plan hard-pauses after 7 days of low activity and requires manual dashboard resume.
- **Next.js (App Router):** Strong Vercel integration, but heavier baseline JS than Astro's zero-JS static-first output for a content-centric portfolio.

## Consequences
- **Positive:** Zero custom auth or database maintenance; permanent `$0` free tier with no inactivity pause (10k docs, 100 GB asset CDN); fast mobile HTML/CSS pages with selective React islands; clean one-folder swap boundary if migrating later.
- **Negative / Risks:** Content lives in Sanity's cloud rather than git until exported; `/studio` pulls React 19 + Studio JS strictly on the `/studio` route (isolated from public pages); Astro SSR adapter requires keeping `@astrojs/vercel` patched (`>= 12.0.3`).

# Donald Obeso Portfolio

Bootstrapped with `ignition-kit` on 2026-12-24 (active profiles: `core, frontend, security, recon`).

## Overview

Personal developer portfolio for Donald Obeso (BSIT student and software developer, Cebu, Philippines) built with **Astro**, **TypeScript**, **Tailwind CSS v4**, and **Vercel Hobby**. Public projects auto-sync from GitHub (opt-in via the `portfolio` topic tag). Flagship projects (`ignition-kit` and `KleenTech`) feature guided walkthroughs, while standard repos render concise metadata views. Donald edits copy, case studies, and optional profile fields directly on the site at `/studio` (embedded **Sanity Studio + Visual Editing**, isolated behind `src/lib/content/` for portability).

See [docs/specs/001-initial-spec.md](docs/specs/001-initial-spec.md), [docs/adr/001-astro-sanity-isr.md](docs/adr/001-astro-sanity-isr.md), and [docs/roadmap.md](docs/roadmap.md).

## Quickstart

*(App scaffolding begins after Spec 001 review and implementation planning.)*

```bash
cp .env.example .env
# Fill in Sanity and GitHub values locally; never commit .env
npm install
npm run dev
```

## Verification Commands

- **Stage 1 — Static Analysis:** `npm run typecheck && npm run lint`
- **Stage 2 — Automated Tests:** `npm test`
- **Stage 3 — Build & Security:** `npm run build && npm audit --audit-level=high` + Gitleaks (`.github/workflows/secret-scan.yml`)
- **Stage 4 — Live Behavioral Proof:** Playwright desktop (`1440×900`) & mobile (`375×812`) smoke checks + Lighthouse / `axe` audit
- **Project-Specific Checks:** Public bundle excludes Sanity Studio JS; zero `@sanity/client` imports outside `src/lib/content/`; `noindex` header on `/studio`; security headers (`CSP`, `HSTS`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) verified on live URL

## Repository Structure

```text
.
├── AGENTS.md                  # AI agent operational contract and learned memory
├── README.md                  # Human-facing overview and quickstart (this file)
├── .editorconfig              # Shared formatting defaults
├── .env.example               # Environment variable template (never commit .env)
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       └── secret-scan.yml    # Automated secret scanning via Gitleaks
├── .agents/
│   ├── rules/                 # Add project-local rules here as needed
│   └── skills/                # Profile-scoped reusable skills
└── docs/
    ├── specs/                 # Design specs (from brainstorming-ideas)
    ├── plans/                 # Implementation plans (from writing-plans)
    ├── adr/                   # Architecture Decision Records
    └── roadmap.md             # Optional milestone tracker
```

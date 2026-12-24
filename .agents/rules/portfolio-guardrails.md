# Portfolio Guardrails

Project-local invariants for `donald-obeso-portfolio` (aligned with [001-initial-spec.md](../../docs/specs/001-initial-spec.md)).

- **Vendor portability boundary:** Import `@sanity/client` and run GROQ queries ONLY inside `src/lib/content/`. UI components and Astro pages consume plain TypeScript types from `src/lib/content/types.ts`.
- **Optional profile slots:** Keep `email`, `linkedinUrl`, `avatarUrl`, and `resumeUrl` nullable. Hide empty slots cleanly; never render fake placeholders, empty buttons, or broken links.
- **Two-tier project UX:** Render rich guided walkthroughs (`detailTier: 'walkthrough'`) for flagship projects (`KleenTech` 5-role tour, `ignition-kit` CLI explorer) and concise metadata views (`detailTier: 'compact'`) for normal synced repos — never empty carousels or filler padding.
- **Patched dependency floor:** Keep `astro >= 7.5.3` and `@astrojs/vercel >= 12.0.3`. Check advisories before adding any new npm package.
- **Design tokens & contrast (Concept 1 — Kinetic Blueprint):** Smoked charcoal-indigo hero transitioning into warm stone-alabaster showcase, `Clash Display` + `Satoshi` + `JetBrains Mono` (Fontshare, load only used weights), OKLCH scale, no pure `#000` on `#fff`, WCAG AA (`>= 4.5:1` text, `>= 3:1` UI), `4pt` spacing grid.
- **Motion budget (Tier 1):** Astro Islands (`client:visible` / `client:idle`) only for interactive accents (`⌘K`, `BorderBeam`, SVG pipeline). Transitions `<= 300ms` on GPU-composited properties (`transform`, `opacity`). No WebGL/3D, no Lenis/GSAP, no scroll-unmounting blanks. Reset cleanly under `prefers-reduced-motion: reduce`.
- **Bundle isolation:** Keep Sanity Studio and editor code strictly on `/studio` with `X-Robots-Tag: noindex, nofollow`. Public routes must ship zero Studio JS.
- **Security & XSS:** Pass external/CMS/GitHub URLs through `sanitizeUrl()` (`https:`, `mailto:`, relative `/` only). Never use `dangerouslySetInnerHTML` on untrusted text. Validate `POST /api/revalidate` with length-guarded `crypto.timingSafeEqual`, and enable Sanity draft previews only after `@sanity/preview-url-secret` verification. Keep split public vs `/studio` CSP headers (`frame-ancestors 'self'`, `*.api.sanity.io` on `/studio` only, `api.fontshare.com`/`cdn.fontshare.com` for fonts), HSTS, `nosniff`, `Referrer-Policy`, and `Permissions-Policy` active in `vercel.json`.
- **GitHub sync hygiene:** Filter opt-in by topic `portfolio`, exclude forks/archived repos, handle `null` descriptions gracefully, and never expose private source links.
- **CI hygiene:** Pin every GitHub Action in `.github/workflows/` to a verified 40-char commit SHA with minimum `permissions:`.

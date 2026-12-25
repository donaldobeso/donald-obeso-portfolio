# Donald Obeso Portfolio — AGENTS.md

Bootstrapped with `ignition-kit` on 2026-12-24 | Profiles: `core, frontend, security, recon`.

These invariants govern all engineering work, reviews, and user-facing communication in this repository across agent harnesses. Project-local rules belong in `.agents/rules/`.

## 1. Quality, Pacing, Gates & Reporting

- **Quality and depth over velocity:** Prioritize correctness, architectural rigor, safety, and transparent human-in-the-loop review over execution speed. Never sacrifice quality or safety for prompt completion.
- **Multi-phase plans and skill authoring (Strict Single-Phase Gate):** Execute at most ONE phase or major milestone per conversational turn. After completing the phase, STOP, deliver verification results, and wait for explicit user approval before advancing.
- **Routine coding and direct maintenance (Fluid Execution):** Complete self-contained bugfixes, single features, refactors, or direct maintenance (implementation, tests, and verification) in one turn without artificial mid-task stops.
- **Safe stops and proactive clarification:** Halting midway to ask questions is welcomed and encouraged whenever requirements are ambiguous, context is saturated, or trade-offs require judgment. Present structured options instead of persuasive monologues or silent assumptions.
- **Change transparency:** For every file modified in a phased deliverable or refactor, explicitly state what was removed or replaced versus what was added.

## 2. The Algorithm & Scout-First Protocol

- **The Algorithm** (for any non-trivial change):
  1. Question the requirement and make it less dumb (verify reasoning before accepting).
  2. Delete unnecessary parts, flags, layers, or process steps.
  3. Simplify and optimize what survives.
  4. Accelerate the edit, build, test, and verify loop.
  5. Automate last. Re-run on the result before shipping.
- **Scout-First Protocol:** Run `scouting-repositories` (when installed) on domain prior art before adopting third-party dependencies or researching unfamiliar open-source architectures. Present clickable evaluation cards with verified stars, forks, license (SPDX), open issues, last push date, Substance Check (Pass/Fail), and verdict (`🟢 ADOPT`, `🟡 CHERRY-PICK`, or `🔴 SKIP`).
- **Exemption:** Routine work inside an existing stack, internal maintenance, docs polish, internal refactors, typos, or formatting do not require a scout.
- **"Good Enough" Invariant:** If inspection shows existing code already implements the optimal pattern, state so candidly and never invent decorative edits.

## 3. Anti-Hubris & Radical Honesty

- **Zero memory-based edits:** Never edit, refactor, or evaluate any file, skill, or component from memory alone.
- **Mandatory pre-read:** Read target files and associated references in full before proposing or writing changes.
- **Mandatory skill reference loading:** When executing any skill in `.agents/skills/`, read every `references/*.md` file linked in the active workflow or mode steps before executing those steps.
- **Radical honesty and anti-confabulation:** Report missed steps, omissions, or tool failures bluntly after auditing actual history. Never fabricate metrics, licenses, commit SHAs, or downplay degraded tool, API, or environment limits.

## 4. Root Cause, Attack the Premise & Prove It Works

- **Fix Root Causes:** Before fixing any failure (bug, red test, type or lint error, crash, hang, broken UI), trace to the first wrong decision and state `Root cause: <X> because <Y>` grounded in observed evidence. Ban symptom patches unless justified as a labeled stopgap; fix the pattern across all affected sites.
- **Attack the Premise:** When 2 fixes sharing one assumption fail the same gate, STOP, write that assumption in one sentence, and test it directly before writing Fix #3.
- **Prove It Works:** Verify directly against the real artifact (run tests/commands, inspect live output or rendered UI, check diffs). Proxies and "it compiles" do not count.

## 5. Context Hygiene Tripwires

- **Tier 1 (Immediate Pause & Re-Align):** Stop guessing immediately, name the tripwire that fired, summarize what was tried and why it failed, and re-align with the user if any occurs:
  1. `>= 3` consecutive failed attempts on the same bug, test, or build error.
  2. `>= 2` user corrections in the same session regarding scope, pacing, skipped checkpoints, or protocol breaches.
  3. Any confabulation risk (retroactive compliance queries or invented terminology).
- **Tier 2 (Situational Advisory Checkpoints):** At natural milestone boundaries (switching to a large, unrelated task) or when real context degradation occurs (compaction/truncation already fired or earlier constraints are slipping), finish the current report cleanly and *offer* (never force) context compaction or a `HANDOVER.md` summary. Never write unrequested `HANDOVER.md` files without user confirmation.

## 6. Coding & Security Baseline

- **SRP:** Each class and function does one job.
- **OCP:** Use polymorphism only when real variation exists; otherwise a plain `if` is fine.
- **Composition over inheritance;** keep interfaces small.
- **DIP (narrowed):** Use interfaces/DI only at swappable or mockable boundaries (API, storage, navigation), not for every class.
- **Modularity:** High cohesion, low coupling, small public surface, no circular dependencies.
- **Flexible file size guide:** Target `~150–200` lines for executable code/scripts and `~150–250` lines for documentation/references as an advisory modularity guide. Never artificially fragment cohesive code or prose just to hit a line count.
- **Pure functions and immutability** for calculations and data transforms (not required for UI state).
- **KISS + YAGNI:** No speculative features or premature abstractions.
- **Proportional complexity:** Match architecture, infrastructure, scripts, and test scaffolding to the project's actual goal, risk, and operational requirements (a solo tool can still be complex; a content showcase rarely needs operational plumbing). Prefer built-in platform features over custom layers when they satisfy the need; do not cut intentional UI polish or clear user-facing labels to trim scope.
- **Rule of Three:** Extract duplication at the third occurrence; prefer light repetition over a wrong abstraction.
- **Native-first dependency budget:** If functionality fits cleanly in `< 20` lines of native code, write it natively without adding an external dependency.
- **Modern syntax and zero deprecations:** Target actively supported language standards and current SDKs; never introduce deprecated APIs, obsolete syntax, or legacy module patterns.
- **Security guardrails:** Always use parameterized queries or safe builders; never concatenate raw input into SQL or shell commands.
- **Privacy-first secret hygiene:** Never inspect, query, or suggest accessing OS registries, root system settings, or global user profiles for credentials or API keys. Always use workspace-scoped `.env` files protected by `.gitignore`.
- **Self-documenting code:** Names explain intent; comments explain *why*, not *what*.

## 7. Plain-English Chat Reports & Anti-Fluff

- **Scope boundary:** Apply plain-English explanations strictly in **chat responses and user-facing reports**. Code, scripts, and `.agents/skills/` files stay dense, concise, and technically precise without conversational fluff.
- **No assumed domain expertise:** Do not assume expert familiarity with advanced topics (distributed observability, container security, cryptography, API protocols, CI/CD).
- **Define unfamiliar acronyms and explain the "Why":** Briefly expand unfamiliar acronyms (e.g., CI/CD, SARIF, SBOM, SLSA, OIDC, SSRF, TOCTOU) and explain the real-world bug or security risk prevented. Skip self-evident terms.
- **Selective analogies:** Reserve short real-world analogies only for genuinely abstract concepts or when asked.
- **Anti-fluff prose:** Ban filler buzzwords (*delve, tapestry, testament, pivotal, crucial, underscore, foster, synergy, landscape*), cut throat-clearing wrappers, and use active voice and concrete facts.

## 8. Project Verification Pipeline & Execution Topology

- Let the runtime Orchestrator handle sequential planner/executor handoffs natively. Reserve parallel read-only subagents for breadth (`>= 3` external repos/docs, heavy log scans, or independent doc reviews).
- Put project-local rules in `.agents/rules/`.

### Universal 4-Stage Verification Pipeline
- **Stage 1 — Static Analysis (typecheck, lint, format):** `SANITY_USE_SEED_FALLBACK=true npm run typecheck && npm run lint` (`astro check && tsc --noEmit` + ESLint + Prettier check)
- **Stage 2 — Automated Tests (unit):** `npm test` (Vitest `tests/unit/portfolio.test.ts`: `sanitizeUrl()`, `sortProjects()`, `getSanityConfig()`, seed integrity, optional-slot omission)
- **Stage 3 — Build & Security (production build, secret scan, CVE audit):** `SANITY_USE_SEED_FALLBACK=true npm run build && npm audit --audit-level=high` + Gitleaks (`.github/workflows/secret-scan.yml`)
- **Stage 4 — Live Behavioral Proof (desktop + mobile UI check):** `npm run test:e2e` (Playwright at `1440×900` and `375×812`: zero horizontal overflow, zero console/network errors, `:focus-visible`, `Search` navigation, `Ctrl+F` DOM copy, `prefers-reduced-motion`, walkthrough keyboard nav, `404` caching, and `axe` zero critical/serious violations)

### Project-Specific Verification Slot (Optional)
- Bundle & portability checks: zero Sanity Studio JS or unhashed inline `<script>` tags on public routes, zero `@sanity/client` imports outside `src/lib/content/sanity.ts`, `X-Robots-Tag: noindex, nofollow` + `no-store` on `/studio`, and live response headers (`CSP`, `HSTS`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control`).

## Learned User Preferences
<!-- Managed by continual-learning: max 12 plain bullets, no secrets or personal paths. -->
- Use GitHub noreply email (`208366675+donaldobeso@users.noreply.github.com`) for commits in this repository.
- Use plain wording like "initial setup" instead of jargon like "Day 0" in chat and docs.
- Explain unfamiliar web and infrastructure acronyms (such as SSR, SSG, ISR, CSP, WCAG, CLS, LCP, CI/CD) and why trade-offs matter in plain English in chat.
- Keep personal contact fields (email, LinkedIn, photo/avatar, resume PDF) as optional blank CMS slots that hide cleanly when empty rather than hardcoded placeholders.
- Batch multiple-choice planning questions into one call instead of asking one by one.
- Match architecture, scripts, and test scaffolding to each project's goal, risk, and operational requirements (not just team size) without stripping intentional UI polish or lazy-loaded motion.
- Use plain visitor-facing labels (such as "Search" instead of "⌘K") and avoid labeling individual project repos as "portfolio".
- Accommodate future growth (projects, skills, experience, certificates) in the Sanity CMS data model instead of custom GitHub sync engines.
- Recommend one clear default path instead of sprawling option menus, and handle tool-capable work directly rather than asking to switch chats or copy-paste.

## Learned Workspace Facts
<!-- Managed by continual-learning: max 12 plain bullets, no secrets or personal paths. -->

# Rhythm — Roadmap and development backlog

**Version:** 1.2 · 2026-12-24 · v0.1 starter deployed; founder reports 19/19 initial integration tests passed. Remaining quality/public gates still require independent evidence. Estimates are planning assumptions. v0.2 experience candidate has passed local checks and founder-reported acceptance (12/12); v0.2 was promoted to the existing personal alpha. v0.3 Discovery & Access product decisions are approved; implementation and testing remain pending. Independent security, accessibility, full authenticated regression, and public gates remain open.

## 1. Release strategy

- **v0.1 personal alpha:** Google login, private cloud workspace, master/project board, task CRUD, global WIP warnings, filters, mobile capture, theme and history recording. Use restricted OAuth/test registration during development. Security/isolation is non-negotiable even for alpha.
- **v0.1 public:** same product, open Google registration only after account deletion/export, privacy notice, OAuth consent publishing, security checks, provider limits and deployment checks pass. Public source may be released independently after secrets/private references and license review.
- **v0.2 Experience Update:** [approved experience specification](EXPERIENCE-V0.2.md); mobile usability, desktop/mobile board layouts, personal greeting and guidance, completion visibility/history, navigation and feedback. Founder-approved for promotion to the existing personal alpha; public registration remains restricted.
- **v0.3 Discovery & Access:** [approved experience specification](EXPERIENCE-V0.3.md); public landing page, separate /app workspace entry, real synthetic-data workspace screenshot, branded Home Screen installation and Settings guidance, SEO metadata, and authentication routing regression. Existing workspace and restricted alpha access preserved; no new schema or offline writes.
- **Later usability:** Focus/Upcoming expansion, subtasks, full event history UI, shortcuts and import.
- **Later insight release (version to be assigned):** flow analytics and optional Eisenhower view, informed by real use. Custom columns, calendar, recurrence and offline editing require separate discovery. No promised release dates.

## v0.2 delivery increments

| Increment | Scope | Exit condition |
|---|---|---|
| A | UX-03/07/11/12 foundation: input zoom, filter/navigation, accessible controls | Existing core workflow passes on desktop and iPhone; no page overflow or unexpected zoom |
| B | UX-01/02/04/05/06/09 workspace: board layouts, personalization, help, labels, summaries | Horizontal/wrapped and mobile stage tabs work; onboarding dismiss/reopen, semantic counts and labels verified |
| C | UX-07/08/10 workflow: actionable Due today, completion history, reopen, feedback | Date boundaries, WIP override, persistence, failures and sync verified |
| Release | Preview review, original regression suite and new acceptance matrix | Record results, secure test environment verified, owner approves merge; no new public registration |

Branch: `feature/v0.2-experience`. Preview configuration and isolated synthetic test data are required before authenticated test writes; do not change live data. Existing public release gates remain. The following first-sprint estimate and backlog are historical baseline, not a claim that all items have been completed.

## v0.3 delivery increments

| Increment | Scope | Exit condition |
|---|---|---|
| A | Workspace route and OAuth continuity | /app sign-in and existing sessions work in preview; no privacy/access regression |
| B | Public landing, screenshot, content, theme and SEO | Real synthetic-data screenshot; responsive and accessible preview; canonical metadata |
| C | Brand icons, manifest and Settings-only installation guidance | Real-device installation and auth handoff tested on iOS/Android; limitations recorded |
| D | Release validation | CI, v0.2 regression, domain/auth smoke test, founder acceptance and explicit merge approval |

Proposed implementation branch: `feature/v0.3-discovery-access`, from updated main after brand/specification review. See the [v0.3 specification](EXPERIENCE-V0.3.md) for scope, OAuth migration and release criteria. No changes to public registration.

## 2. Timeboxed first sprint

| Effort window | Work | Exit condition |
|---|---|---|
| 0–2h | Review spec, initialize repo/scaffold, configure lint/test/CI | App runs locally; decisions and env template documented |
| 2–6h | Supabase project, Google OAuth, migrations, RLS, two-user tests | Auth and secure database smoke test passes |
| 6–10h | Shell, tokens, theme, project CRUD, task CRUD | Persisted project/task visible after reload |
| 10–15h | Master/project board, drag/menu moves, ordering, WIP, events | Core workflow and atomic capacity checks pass |
| 15–18h | Filters, mobile capture, blocked UI, failure/conflict handling | Desktop/mobile core journey works |
| 18–21h | Integration tests, accessibility and performance smoke checks | No critical defects; document results |
| 21–24h | Deploy restricted alpha, verify two devices, docs/rollback; public gates if time remains | Personal release gate met or blockers recorded |

Public gates may require additional time, especially OAuth setup, secure account deletion, RLS and concurrency tests. Do not sacrifice those for a deadline. If time runs short, defer polish, PWA and advanced interactions; preserve accessible move controls and the core secure workflow. Do not replace cloud sync with a public data file. The estimate excludes waiting for external account approvals.

## 3. Backlog (use Rhythm principles during development)

Start with a simple GitHub issue board; WIP limit 2 for implementation. Pull the next highest dependency-ready task. Each issue links to requirement IDs, acceptance criteria and tests. Use small commits; do not mix unrelated refactors. P0 = alpha; P0-Public = public gate; P1/P2 = later.

| Issue | Priority | Deliverable / definition of done | Depends on |
|---|---|---|---|
| R-01 | P0 | Scaffold Next.js, strict TS, Tailwind, env template, CI; clean build | Spec review |
| R-02 | P0 | Owner creates Supabase/Google OAuth config; sign-in/callback/sign-out and route guard work (FR-01) | R-01 |
| R-03 | P0 | Versioned schema, indexes, constraints, RLS/grants and RPCs; A/B/anon tests pass (NFR-01) | R-01, R-02 |
| R-04 | P0 | Design tokens, shell, theme and responsive navigation (FR-11) | R-01 |
| R-05 | P0 | Project CRUD, unassigned tasks on project deletion (FR-02) | R-03, R-04 |
| R-06 | P0 | Task CRUD and quick capture; persist, validate, confirm deletion (FR-03) | R-03, R-04 |
| R-07 | P0 | Master/project views; same data, correct counts (FR-04) | R-05, R-06 |
| R-08 | P0 | Stage move and manual order, drag/touch/menu/keyboard; filtered ordering rule (FR-05) | R-07 |
| R-09 | P0 | Global WIP setting, warning, override, concurrency and event history (FR-06, FR-12) | R-03, R-08 |
| R-10 | P0 | Block/unblock, reason and active count (FR-07) | R-09 |
| R-11 | P0 | Search/project/date/priority filters and clear (FR-08) | R-07 |
| R-12 | P0 | Mobile stage review and capture; test 360px and real phone (FR-10) | R-06–R-11 |
| R-13 | P0 | Refetch, stale version, network retry, save status, two-device verification (FR-09) | R-03, R-06–R-12 |
| R-14 | P0 | Security, unit, integration, browser and accessibility tests; document measured performance | R-02–R-13 |
| R-15 | P0 | Deploy restricted alpha, migration/runbook and rollback notes; no secrets | R-14 |
| R-16 | P0-Public | User JSON export and verified account/data deletion (FR-13, FR-14) | R-03, R-15 |
| R-17 | P0-Public | Privacy notice, OAuth consent, quotas/alerts, support contact, production security review | R-14–R-16 |
| R-18 | P0-Public | Review license, remove internal audit/private links, secret scan, public README and contribution guide | R-01, R-15 |
| R-19 | P0-Public | Open registration only after gates; verify new account isolation and monitor errors | R-16–R-18 |
| R-20 | v0.3 | Branded Home Screen installation and Settings guidance, no offline writes (PWA-01–04) | R-15, v0.3 specification |
| R-24 | v0.3 | Landing page, synthetic screenshot, theme and SEO (LP-01–08) | R-15, v0.3 specification |
| R-25 | v0.3 | /app route migration, OAuth regression and secure rollout (AUTH-01–03) | R-02, R-15, v0.3 specification |
| R-21 | P1 | Focus/Upcoming, subtasks, task history UI, keyboard shortcuts, import | R-15 |
| R-22 | P2 | Eisenhower view and explicit urgency/importance fields; no priority overwrite | R-15, discovery |
| R-23 | P2 | Flow analytics from events; validate metrics with actual usage | R-15, discovery |

## 4. Release gates and test matrix

| Gate | Required evidence |
|---|---|
| Build | CI lint/typecheck/unit/build green; reviewed migrations; reproducible setup |
| Identity | Google sign-in/out, expired session and callback errors tested; unauthenticated board blocked |
| Isolation | A cannot read/write/delete B's records or forge B's project ID; anon denied; direct workflow bypass denied |
| Workflow | Create/edit/delete, order, reopen, block/unblock, project deletion and history verified |
| WIP | Default 3; global under filters; cancel/confirm; simultaneous starts at capacity; lowering limit; blocked counts |
| Sync | Laptop create → phone load; phone edit → laptop foreground; stale edit rejected; failed save visible |
| UX | Mobile capture, keyboard move, visible focus, screen-reader labels, contrast and reduced motion checked |
| Deployment | Production env, migration applied, rollback instructions, no credentials/task data in logs or repo |
| Public-only | Export/deletion tested; privacy notice; Google public consent configured; quota/cost and support plan; license/public source review |

Record pass/fail, date, test environment and defect link for each. Do not claim completed checks before evidence exists. A critical security, data-loss or auth issue blocks launch.

## 5. Owner actions and dependencies

- Approve proposed defaults (WIP range, typography, MIT license, working tagline) and public brand naming check.
- Create/authorize Supabase and Google Cloud OAuth configuration; provide access through secure account settings, not chat or committed files. Configure Vercel project and environment variables.
- Confirm public hosting terms, quotas, privacy/retention practices and account deletion flow before registration opens. Review applicable obligations for the hosted service.
- Review actual alpha on laptop and phone; use it for two weeks before expanding scope. Capture screenshots with synthetic data for portfolio; document technical decisions and lessons, not unverified productivity claims.

## 6. Change management

Update PRD/architecture/design when a business rule or technical decision changes; keep a short dated decision record in commits or ADRs. New features must specify user need, acceptance criteria, dependencies and scope impact. Use the same global WIP philosophy for our development process: finish and test the current increment before pulling another.

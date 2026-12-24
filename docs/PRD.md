# Rhythm — Product Requirements Document

**Version:** 1.1 · **Date:** 2026-12-24 · **Status:** v0.1 baseline with approved v0.2 experience amendment; implementation pending.  
**Product:** Rhythm · **Working tagline:** Find your flow.  
**Delivery target:** first usable release within a 24-hour effort budget (not a guarantee).

## v0.2 experience amendment

See [EXPERIENCE-V0.2.md](EXPERIENCE-V0.2.md) for confirmed UX-D01–D06 and testable UX-01–UX-12 requirements. These augment FR-04/05/08/10/11/12 and NFR-03/06. Completion visibility is a non-destructive view rule (last 7 local calendar days by default); a Completed history view exposes older completed records. Reopening retains existing workflow events and follows WIP validation. The dedicated Due today view shows unfinished tasks only; generic due-date filter rules remain as defined below. No project is the display label for null project IDs. The original data model, global WIP business rule, privacy boundaries and public release gates are unchanged. Presentation preferences start per-device/account; existing synced preferences remain synced.

## 1. Vision and problem

Rhythm is an open-source personal Kanban application for turning commitments into completed outcomes without overwhelming the person doing the work. A single person may manage several projects but has only one pool of working capacity. Conventional task lists and independent project boards can obscure that constraint. Rhythm makes it visible.

**Mission:** make managing work simpler, more intentional and more sustainable.

**Principles:** completion over activity; focus over multitasking; clarity over complexity; sustainable progress over busyness; continuous improvement over rigid process. Rhythm is not a project management suite or an automated priority engine.

## 2. Users and jobs to be done

- Primary: the creator, working primarily on a laptop across academic, entrepreneurial, professional and personal commitments, and capturing/reviewing work on a phone away from the desk.
- Secondary: students, entrepreneurs, independent professionals and anyone who wants a private personal workflow. Anyone with a supported Google account may register at public launch. No shared workspaces or team roles in v0.1.
- Jobs: capture a thought in seconds; decide which commitments are ready; see all work and available capacity; focus on a single project or date range; finish work and retain its history; resume on another device without re-entering data.
- Portfolio/learning goals: demonstrate typed frontend engineering, responsive UX, relational data modeling, authentication, RLS, automated testing and open-source documentation. The database is an intentional learning opportunity, not an incidental dependency.

## 3. Confirmed decisions and working defaults

| Decision | Status |
|---|---|
| Name Rhythm; independent navy/gold identity | Confirmed; naming clearance not done |
| Public hosted registration, private per-user workspace, Google sign-in | Confirmed |
| Desktop-first with useful mobile capture and review | Confirmed |
| Cloud persistence/sync from launch | Confirmed |
| Master board plus individual project views; combined filters | Confirmed |
| Configurable WIP with warnings and explicit overrides | Confirmed |
| High/medium/low priority; Eisenhower later | Confirmed |
| Minimalist and interactive; system theme by default | Confirmed |
| Four fixed columns, default WIP 3, range 1–10, recommended 1–3 | Confirmed |
| Next.js + Supabase, Vercel; Manrope + Inter | Proposed technical/design baseline |
| MIT license | Approved for Rhythm |

## 4. Workflow and business rules

| Stage | Meaning | Entry/exit rule |
|---|---|---|
| Backlog | Captured, not yet committed | New tasks default here. Move to Ready when actionable. |
| Ready | Prioritized and actionable | Pull into In Progress when capacity permits. |
| In Progress | Started and unfinished | Global WIP counts every task in this stage, including blocked tasks. |
| Done | Completed outcome | Record completion timestamp; reopening clears current completion and retains history. |

**BR-01 — One source of truth.** A task belongs to at most one project (or is unassigned). Master and project boards are views over the same records, not copies. Project filters never alter WIP calculations.

**BR-02 — Global capacity.** WIP is the number of all the user's non-deleted In Progress tasks. Default 3; recommend 1–3; setting accepts integers 1–10. This is a product hypothesis, not a scientifically established optimal limit. Three allows one primary task and up to two secondary commitments; it is an adjustable product hypothesis, not a universal optimal limit. The upper bound is a UX guardrail, not an absolute cap on overrides. A user can lower the limit below existing WIP; no tasks are moved automatically.

**BR-03 — Soft enforcement.** Entering In Progress from another stage when count is at or above the configured limit requires a confirmation. Cancel preserves the original state. Confirm records an override and moves the task. Reordering within In Progress does not warn. Moving out is always allowed. Over-capacity status remains visible across all project/date filters. Concurrent device actions must recheck capacity at commit time (see ARCHITECTURE.md).

**BR-04 — Blocked work.** A task may be flagged blocked with an optional reason while In Progress; it remains in that stage and counts towards WIP. Leaving In Progress clears the active blocked flag; history is retained. A blocked task can be deliberately returned to Ready or Backlog.

**BR-05 — Priority.** High, Medium, Low; default Medium. Manual ordering within a column is authoritative; priority is a visible signal, not an automatic schedule. Users can filter by priority. No automatic Eisenhower mapping. Due dates are optional and do not change priority or status automatically.

**BR-06 — Movement.** All stages can be selected explicitly (including reopening or marking an unstarted task done); the UI encourages the normal pull sequence. Any transition into In Progress applies BR-03. Each stage change is recorded. A move to Done sets completed_at; a move out clears it. Reordering is not a status transition.

**BR-07 — Dates.** Due dates are date-only values interpreted in the viewer's local calendar. Date filter applies to due date, not creation date. All dates (default) includes undated work; Today, This week (Monday–Sunday), Next week, Overdue (unfinished, before today), No due date and custom inclusive range. Completed tasks are included in due-date ranges except Overdue. Filters combine with AND. Dates do not hide the global WIP indicator. A completion-period filter can follow later.

**BR-08 — Deletion.** Task deletion requires confirmation and is permanent for MVP, including associated events. Project deletion requires confirmation; its tasks become unassigned, not deleted. Account deletion removes the user's workspace and account. No implicit data loss from filtering, archiving or project deletion.

## 5. Functional requirements and acceptance criteria

P0 = essential to the personal usable MVP; P0-Public = mandatory before opening public registration; P1 = follow-up; P2 = future. Public access is the product goal, not permission to bypass release gates.

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-01 | P0 | Google OAuth, sessions and sign-out | First login creates default preferences; repeat login returns same workspace. Sign-out clears private client state. Unauthenticated users cannot access board data. |
| FR-02 | P0 | Project management | Create, rename, recolor, optionally describe and delete a project; deletion preserves tasks as unassigned. |
| FR-03 | P0 | Task CRUD | Title only required (1–200 trimmed characters); optional project, description, due date; priority defaults Medium; new task starts in Backlog. Edit and delete with confirmation; changes persist. |
| FR-04 | P0 | Master and project views | Master shows all tasks by stage, including unassigned; sidebar project selection scopes the same records; changes appear in both views. |
| FR-05 | P0 | Move and order tasks | Pointer drag/drop, touch interaction and keyboard/menu alternatives support movement. Unfiltered board supports within-column reorder; filtered views support stage moves, with reorder disabled to avoid ambiguous hidden ordering. Failed saves restore/refetch state and report error. |
| FR-06 | P0 | Capacity settings | Default 3, configurable 1–10; global count visible in all views; warning at capacity; explicit override; blocked tasks counted; concurrent transitions rechecked. |
| FR-07 | P0 | Blocked indicator | Set/clear blocked status and optional reason; distinguish with icon and text, not color alone. |
| FR-08 | P0 | Search and filters | Search title/description case-insensitively; combine project, due-date and priority filters; clear filters easily; show matching counts and unfiltered capacity. |
| FR-09 | P0 | Cloud sync | Same account sees same data on two devices after load, refresh or foreground refetch. Confirm saved only after server acknowledgement. Network failure is visible; stale writes cannot silently overwrite newer edits. |
| FR-10 | P0 | Mobile capture/review | At 360px viewport, add a title-only task without horizontal page scroll, view active work and change stage without dragging. Target capture in 10 seconds for a familiar user. |
| FR-11 | P0 | Appearance | System default; Light and Dark overrides; persisted per user, with device cache to reduce flash; respect reduced motion. |
| FR-12 | P0 | Workflow event history | Record creation, stage transitions, block/unblock and overrides atomically with task changes. Preserve events on reopen; no history UI required yet. |
| FR-13 | P0-Public | Data export | Authenticated user can download versioned JSON of their projects, tasks, settings and events only. Import deferred. |
| FR-14 | P0-Public | Account and data deletion | Reauthenticated user confirms permanent account deletion; server removes only that account and its data. Privacy notice explains retention and deletion. |
| FR-15 | P1 | Focus and upcoming views | Dedicated navigation to active work and upcoming due dates; reuse filters and global WIP. |
| FR-16 | P1 | PWA installability | Manifest/icons and supported install flow; offline writes explicitly out of scope until reliable sync exists. |
| FR-17 | P1 | Task history UI, subtasks, keyboard shortcuts, import | Each enhancement receives its own acceptance criteria before implementation. |
| FR-18 | P2 | Eisenhower view | Optional urgency and importance fields, independent of existing priority; no migration that changes existing user choices. |
| FR-19 | P2 | Flow analytics | Throughput, cycle time, aging WIP and overrides derived from events; define reopened-task handling before reporting. |

## 6. Non-functional requirements

| ID | Requirement | Acceptance target |
|---|---|---|
| NFR-01 | Security | RLS enabled on all application tables; authenticated ownership enforced on reads and writes; test two users, unauthenticated access and forged IDs. No privileged key in client bundles or repo. |
| NFR-02 | Privacy | No task contents in analytics/logs; no public data; minimal OAuth scopes; privacy notice and account deletion before public launch. |
| NFR-03 | Accessibility | Target WCAG 2.2 AA; keyboard-operable board, visible focus, meaningful labels, live announcements, reduced motion and non-color cues. Automated and manual checks required; no compliance claim until assessed. |
| NFR-04 | Performance | Target LCP ≤2.5s at p75 eventually; pre-release lab target ≤2.5s median of three mobile-throttled production runs on a seeded 100-task workspace. Document device/network and actual results; not yet measured. |
| NFR-05 | Reliability | Persist only acknowledged changes; no silent lost updates; clear error/retry states; verify cross-device reload and recovery from failed writes. |
| NFR-06 | Responsiveness | Test 360, 390, 768, 1024 and 1440 CSS px; desktop board may scroll horizontally within its container, never the entire page. |
| NFR-07 | Maintainability | Strict TypeScript, modular domain logic, versioned migrations, lint/typecheck/test/build CI. |
| NFR-08 | Cost | Target no recurring cost at personal scale; verify current provider quotas/terms before public launch, set usage alerts where available and avoid promising unlimited free hosting. |
| NFR-09 | Portability | Versioned JSON export before public launch; reproducible setup from repository; no personal data in sample fixtures. |

## 7. Success measures

For the first 14 days of actual personal use, review: whether Rhythm is used for planning and capture; whether mobile capture is useful; median cycle time, weekly throughput, age of active tasks, frequency of overrides and any data-loss incidents. A personal baseline is required before claiming improvement. The product should not reward raw task count or encourage unhealthy overwork. No tracking service is required to measure personal workflow; derive metrics locally from the user's own records when analytics ships.

## 8. Explicitly out of scope for v0.1

Team collaboration, roles, chat, AI, calendar integrations, native apps, custom columns, recurring tasks, attachments, advanced analytics, offline editing, live multi-device push, and the Eisenhower Matrix. Avoid new dependencies unless required by an acceptance criterion.

See [ARCHITECTURE.md](ARCHITECTURE.md), [STACK.md](STACK.md), [DESIGN.md](DESIGN.md) and [ROADMAP.md](ROADMAP.md).

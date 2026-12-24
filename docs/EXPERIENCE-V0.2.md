# Rhythm v0.2 — Experience specification

**Decision date:** 2026-12-24  
**Status:** Founder-approved personal alpha experience update; promotion to the existing production deployment authorized. Public-launch gates remain open.  
**Release:** v0.2 Experience Update.  
**Baseline:** v0.1 personal alpha; founder reports 19/19 initial integration checks passed, including mobile. This is a user-reported baseline, not a new independent security or accessibility audit.

## 1. Product intent

Rhythm is an independent, private personal Kanban workspace for people managing several commitments with finite capacity: students, entrepreneurs, independent professionals, creatives and people wearing multiple hats. Build for the founder first, with an understandable experience for a first-time Kanban user. Desktop is the primary planning environment; phone is a first-class capture and review environment.

Keep the navy/gold identity, light/dark/system themes, four workflow stages, master/project shared records, high/medium/low priority and configurable global WIP (default/recommended 3, range 1–10, explicit override). No new visual identity, fifth stage, productivity score, competition, or decorative dashboard widgets.

Voice: quietly confident, calm, human, practical and intentional. Clarity before cleverness; guide rather than lecture; no artificial urgency, guilt, vague marketing copy or redundant labels. Explain workflow terminology when useful. Keep brand storytelling on entry/marketing surfaces; the workspace helps users decide and act.

## 2. Confirmed decisions

| ID | Decision | Rationale |
|---|---|---|
| UX-D01 | Horizontal desktop board by default | Preserves the continuous Kanban flow and drag movement; offer a wrapped preference. |
| UX-D02 | Mobile stage tabs | Avoids long vertical scrolling; one stage at a time with explicit move controls. |
| UX-D03 | Done shows the last 7 days by default | Prevents accumulation without deleting records; history is always available. |
| UX-D04 | Rename Unassigned to No project | Plain-language description, not a separate project or workflow stage. |
| UX-D05 | Personal greeting and contextual status | Warmth with useful current information, not generic motivational copy. |
| UX-D06 | Dismissible welcome guide and contextual tooltips | Learn by doing; guidance is available without forcing a tutorial. |

The remaining implementation defaults below are proposed engineering choices subject to review in preview.

## 3. Interaction and responsive requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| UX-01 | Desktop board | At >=1024 CSS px, horizontal mode shows Backlog, Ready, In Progress, Done in one non-wrapping row, with usable card minimum width (~210–240px). Board-only horizontal scroll when needed, never page overflow. Wrapped preference explicitly uses two columns and two rows at desktop/tablet widths (>=768 CSS px), regardless of available space; the mobile one-stage view remains unchanged. Collapsible sidebar improves available width. Drag/drop and explicit move controls remain. |
| UX-02 | Mobile/tablet board | Below 768px, show one stage with four visible stage tabs and filtered counts. First entry selects In Progress if it has matching tasks, otherwise Ready if it has tasks, otherwise Backlog. Keep deliberate tab selection when moving tasks; announce destination and updated counts. Tablet 768–1023px uses a compact/collapsed sidebar and scrollable horizontal board. No horizontal page overflow at 360/390px. |
| UX-03 | Mobile capture | Primary New task action is labeled and accessible, with compact form/sheet. Title only is required. Inputs/selects/textareas use at least 16px on phones; do not disable pinch zoom. Verify iPhone Safari focus, keyboard occlusion, closing form and viewport return. Preserve drafts on save failure; avoid automatic focus that unexpectedly opens the keyboard. |
| UX-04 | Personal header | Use first name from available authenticated display metadata, safely rendered, with Welcome back fallback; never expose email as the greeting. Heading reflects current view. On first visit use Welcome; subsequent visits Welcome back (time-based greeting is not required). The Master board subtitle reports global active tasks and available capacity, including at-limit and over-limit cases; other views retain scope-specific copy. On mobile, navigation sits at the top left and labeled actions at the top right, with the greeting and title below. Preserve existing desktop hierarchy and palette. |
| UX-05 | Guidance | Dismissible first-use guide for the four stages and WIP limit; available again from Help. No forced task creation or sample data. Contextual information buttons for stages, WIP, No project, Due today, priority, blocked work, completed history and sync. Touch, keyboard focus/click and mouse support; Escape closes popover and restores focus. |
| UX-06 | No project | Rename all user-facing Unassigned labels to No project; preserve null project IDs and existing internal filter key. New projectless tasks and tasks from a deleted project appear here and on Master board. No project is not an actual project. |
| UX-07 | Due today | Dedicated shortcut/view for unfinished tasks with due date equal to viewer's local calendar today, across projects. Mark active navigation and title Due today. Master board selection restores all-project, all-date, all-priority and empty-search default; project navigation clears dedicated shortcut and date filter (explicit filter controls remain combinable). Show Clear filters and distinguish filtered counts. Keep generic Today due-date filter behavior distinct: completed tasks may appear in a due-date range if otherwise visible. |
| UX-08 | Completed visibility | Default Done shows completions in last seven local calendar days (today + six preceding days), based on completed_at, not due date. Alternatives Today, Last 30 days, All completed. Applies in master and project board. Older tasks remain in DB and export; no archive mutation/deletion. Global WIP and open counts unaffected. Completed history lists all completed tasks, with project/search/period filters and clear empty states, newest first. Reopening removes task from current completion history, clears completion timestamp and retains workflow events; default reopen destination Ready with explicit option to choose another stage (In Progress invokes WIP rule). No silent auto-reopen. |
| UX-09 | Workspace summary | Open tasks and active work remain global and clearly labeled; active cards show available slots, at-limit or over-limit. Column counts are visible/filter-specific, global WIP indicator is always independent. Completed summary counts currently completed tasks in the current local calendar week (Monday–Sunday) and links to matching history. Use neutral copy and no redundant metric; avoid implying real-time sync. |
| UX-10 | Action feedback | Indicate pending, acknowledged save/move, error and retry. Show task moved with destination; optional Undo only if safe to perform with normal permission/WIP rules and verified server state. Highlight drag target; no success before server acknowledgment. Keep errors visible and preserve draft on failure. Last synced reflects last successful cloud fetch/write reconciliation, not local UI changes. |
| UX-11 | Icon system | Use consistent Lucide icons, sizes (generally 16–20px) and alignment. Distinguish edit, settings, move and download; main actions retain text on mobile. Hide nonfunctional drag handles on touch. Icon-only controls have accessible names and contextual labels. Mobile touch targets aim >=44x44 CSS px. Export moves to Preferences or account menu without loss of access. |
| UX-12 | Accessibility | Target WCAG 2.2 AA, not a conformance claim. Keyboard-accessible tab/move controls, visible focus, dialog focus trap/restore and Escape, status announcements, contrast in both themes, color-independent semantics, reduced-motion preference, 200% zoom/reflow. |

## 4. Copy inventory

| Context | Proposed copy |
|---|---|
| Returning greeting | Welcome back, {first name}. (Fallback: Welcome back.) |
| Master board status | 1 slot available / 2 active tasks / At your limit / 1 over your limit (derive accurate singular/plural, don't duplicate the summary unnecessarily). |
| Backlog help | Tasks you've captured but haven't committed to starting. |
| Ready help | Tasks you've decided are ready to work on. |
| In Progress help | Work you've started but haven't finished. Blocked tasks count towards your limit. |
| Done help | Tasks you've completed. Reopen a task if it needs more work. |
| No project help | Tasks that don't belong to any project. |
| Due today empty | No unfinished tasks due today. |
| WIP prompt | You're at your limit: 3 of 3 active tasks. Finish or pause a task before starting another. |
| WIP actions | Not now / Start anyway |
| Save/move | Task saved. / Moved to Ready. (Use actual destination.) |
| Failure | Couldn't save your changes. Try again. |
| History | View completed tasks / Reopen task |
| Sync | Last synced: [local time] / Couldn't sync. Retry. |
| No matching tasks | No tasks match these filters. / Clear filters |

Use explicit verbs and concise labels; final copy may be adjusted in usability review. Never make an unverified success claim or reveal technical secrets/errors to users.

## 5. State and data design

- Existing Supabase tasks, projects, preferences and task_events remain authoritative. No migration required for the first pass: completion visibility is derived from existing timestamp and view state; projectless tasks continue using null.
- Store new presentation preferences (desktop layout, Done visibility, per-account onboarding dismissal) locally on each device under account-scoped keys initially. Default safely at first paint; demo uses its own keys. Keep existing cloud WIP and theme preferences intact. Cross-device preference synchronization is a possible later schema change, not an implicit promise.
- Derive views, counts and navigation state from one shared task collection; avoid duplicating records or mutating workflow on filtering.
- Compare completion and due dates using the viewer's local calendar. Test day boundaries, month/year rollover, and reopened tasks.
- Do not introduce privileged Supabase keys or personal tasks into client bundles, fixtures, logs, screenshots or repository.

## 6. Delivery plan

1. **Increment A — Foundation/usability:** mobile input zoom, labels, control sizing, navigation/filter reset, accessibility focus and distinct icons. Regression-test v0.1.
2. **Increment B — Workspace experience:** desktop horizontal/wrapped, sidebar collapse, mobile stage tabs, greeting/status, onboarding, contextual help.
3. **Increment C — Completion and workflow polish:** completion-period preference and history, explicit reopen, Due today view, acknowledged feedback, drag targets and sync status.
4. **Release validation:** rerun the initial integration checklist plus the matrix below; review preview with synthetic data; record defects and retest, then request merge approval.

Development branch: feature/v0.2-experience. Standard workflow: branch from main, make scoped commits, verify CI and Vercel Preview, review on laptop and phone, open/review the pull request, obtain owner approval, merge to main and verify the resulting production deployment. A branch can be previewed before a PR; confirm actual deployment readiness, URL, and auth redirect behavior. Do not promote unreviewed builds. Main remains the working alpha; no merge, production deployment, public OAuth change or data migration until approved. Vercel may automatically build previews. Verify preview env scopes separately; Production and Preview scopes for the two public browser variables were configured and verified; the founder confirmed authentication on the initial Preview build. The updated build requires a fresh authenticated regression. For UI-only increments using the existing schema and policies, use the existing Supabase project with a dedicated test account and synthetic data only, subject to verified RLS and an authenticated preview smoke test. A separate test database or branch is required before experimenting with migrations, RLS, triggers, destructive operations or security-sensitive changes. Preview should receive only the public Supabase URL and publishable key required by the browser client; do not duplicate privileged production secrets. Do not use the founder's live task data for destructive or experimental tests. OAuth/redirect configuration must match the actual preview origin. Keep public launch gates from the PRD.

## 7. Regression and release matrix

| Test group | Evidence required |
|---|---|
| Desktop | 1024, 1280, 1440px; single row in horizontal, wrap preference, collapse, drag target/keyboard move; no overflow outside board. |
| Mobile | iPhone Safari, 360/390px, stage tabs, add/edit with keyboard, no automatic input zoom, no clipped controls, tap focus/help, move and sign out. |
| Onboarding | First visit, dismiss, reload, Help reopen, account isolation on shared device, no sample records created. |
| Dates and history | Today/7/30/all boundaries, project/all views consistent, completed summary week boundary, reopen clears current completion while retaining events, filtering never deletes. |
| Filters | Due today excludes completed/other due dates, reset Master board, switch project, No project after deletion, combinations and empty results. |
| Capacity | Global WIP under all scopes, default 3 and overrides, blocked work counted, reopen into active obeys limit. |
| Feedback | Simulated slow/failed network, no premature success, draft preserved, retry and sync timestamp, reduced motion. |
| Security and continuity | Existing authentication and RLS tests, two-account isolation, cross-device task persistence, no production dataset used for preview test, no secrets committed. |
| Quality | Lint/typecheck/test/build; accessibility checks and real-device review; no claim of complete coverage until results recorded. |

## 8. Out of scope

PWA installability, subtasks, keyboard shortcut catalog, data import, full workflow event history UI, real-time subscriptions, full analytics, Eisenhower view and custom domain purchase remain separate work. Public rollout still needs independent security, privacy, account-management and accessibility gates. Public deployment and registration remain out of scope; the founder approved promotion to the existing restricted personal alpha (section 11).

## 9. Implementation and validation record — 2026-12-24

- Implemented the horizontal/wrapped board, mobile stage tabs and expandable mobile filter controls, compact labeled actions, account-scoped local display preferences, greeting, dismissible guide and help buttons.
- Implemented Due today as unfinished due-today work, No project naming, local-calendar completion windows, weekly completed summary, completion history, explicit reopening, acknowledged action feedback, sync timestamp, drag target and native dialog focus handling.
- Kept the existing database schema, OAuth setup, RLS, cloud WIP/theme preferences and task event trigger unchanged. Presentation preferences are per-browser/per-account, not cross-device. Stage movement uses the existing stage select, drag/drop and explicit reopen; no Undo or new ordering behavior.
- Local quality: 14/14 Node tests (including six experience tests); TypeScript passed; ESLint passed with one pre-existing PostCSS configuration warning; Next.js optimized build passed using locally resolved dependencies (Next.js 16.5.3 / Node 24).
- Local Chromium smoke checks with synthetic demo data: welcome dismissal/reload, task capture and movement, Due today excludes completed tasks, history and reopen, old completion hidden but retained, WIP cancellation/override, sidebar collapse, help Escape, dialog Escape, mobile 16px input, expandable filters, wrapped preference/reload, and no page errors in the primary smoke test. At widths 1440, 1280, 1024, 768, 390 and 360 CSS px, no document-level horizontal overflow; one-row horizontal board on desktop/tablet and one stage on phone. Dark-mode visual spot check completed.
- Not yet verified against the updated authenticated Preview: cloud write/read recovery, actual iPhone Safari virtual keyboard/zoom, drag/drop and touch interaction, actual two-account RLS and concurrency checks, comprehensive accessibility and full v0.1 regression. No public release or merge before owner review.

Owner preview checklist: use the designated synthetic test account; confirm the correct deployment, run the original 19 checks again, then verify the matrix in section 7. Record exceptions and retest before merging.

## 10. Founder preview feedback and corrective pass

Founder reported 11/12 v0.2 experience acceptance checks passed, with Wrapped layout the only unresolved item. The previous CSS intentionally retained four columns above 1200px, so on wide screens selecting Wrapped did not visibly change the board even if the preference was saved. Refined UX-01 to a distinct 2 × 2 grid at every desktop/tablet width; mobile stage tabs remain fixed. Local-only preference saves no longer issue an unnecessary cloud preference write, and local storage failure now produces a warning. The account/browser scope is unchanged (no cross-device layout sync).

The Master board subtitle now reports global active work and capacity, including zero, singular/plural, at-limit and over-limit copy. The phone header places the existing labeled actions at top right and adds a small title gap. The welcome guide retains its wording and behavior, with subtle theme-aware stage dividers that adapt to the two-column mobile layout.

Local verification: 15/15 Node tests, TypeScript, lint (one existing PostCSS warning), optimized build. Chromium synthetic demo tests confirmed horizontal and wrapped modes at 1920/1440/1280/1024/768px, same-browser saved preference after reload, switching back, one-stage view at 360/390px regardless of desktop preference, mobile action placement and no page overflow, project-view mobile controls, and light/dark visual checks. No browser page errors. Authenticated laptop/iPhone retest and production merge approval remain pending. No database, OAuth, RLS or production changes.

## 11. Owner acceptance and production promotion

The founder confirmed the outstanding Wrapped/persistence and targeted visual refinements on actual devices, with no further notes, and authorized merging the experience update to the existing production deployment. The wordmark punctuation is moved closer by reducing its flex gap from 10px to 3px; the icon, typography, color and spacing between icon and wordmark are unchanged. The earlier 11/12 experience acceptance record is now 12/12 by founder report. The full authenticated regression suite, independent security/accessibility checks and public registration gates have not been separately certified. Promotion is to the existing restricted personal alpha only; no OAuth audience, database, environment variable, or domain changes are authorized by this release.

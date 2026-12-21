# Rhythm — Technical Architecture

**Version:** 1.0 · **Status:** Proposed implementation baseline; no code or infrastructure deployed.

## 1. Architecture and boundaries

A single Next.js App Router application serves desktop and mobile browsers. React client components handle board interactions; authenticated server components load initial data and route guards. Supabase supplies managed PostgreSQL, Google OAuth, and access control. Use the signed-in user's Supabase session for normal operations; no separate custom API server. Vercel is the proposed host. PostgreSQL is the authoritative data store, not browser storage or GitHub.

```mermaid
flowchart TD
  D[Desktop browser] --> A[Next.js application]
  M[Mobile browser] --> A
  A --> B[Supabase Auth / Google OAuth]
  A --> C[Supabase Data API / user-scoped RPC]
  C --> R[PostgreSQL: RLS, constraints, transactions]
  R --> P[Projects / tasks / preferences / events]
```

## 2. Suggested source structure

```text
src/
  app/
    (public)/              # landing and sign-in
    auth/callback/         # OAuth code exchange
    (workspace)/           # authenticated layout
      board/
      projects/[id]/
      settings/
  components/              # shared UI primitives
  features/
    board/                 # columns, task cards, drag interactions
    tasks/                 # task forms, operations
    projects/
    preferences/
  domain/                  # pure workflow rules, filters, types
  lib/supabase/            # browser/server clients, session handling
  lib/data/                # typed queries and mutation wrappers
supabase/migrations/       # SQL schema, grants, RLS, functions
supabase/tests/            # database and isolation tests
tests/                    # unit and browser tests
```

Keep presentation, domain decisions and persistence separate. Reuse a single board component for master and project routes. Query-string filters allow navigation without duplicating state. React local state handles transient interactions; server data is canonical. Introduce a state/query library only if repeated complexity warrants it.

## 3. Authentication and session lifecycle

1. User selects Continue with Google. Supabase Auth initiates OAuth with minimal identity scopes.
2. Google returns to the configured Supabase OAuth callback; Supabase returns the authorization code to Rhythm's allowlisted callback. Use PKCE and the supported SSR cookie/session integration (`@supabase/ssr`).
3. Exchange code for session; validate the identity server-side using supported verified claims/user methods, not an unverified cookie payload. Refresh sessions using the framework-supported middleware/proxy pattern.
4. Create default preferences idempotently for the user (DB trigger or authenticated initialization). Load their workspace using user-scoped queries.
5. Sign-out invalidates the session as supported and clears all in-memory workspace state. Never serve personalized pages from a shared cache.

Owner setup: create Supabase project, configure Google OAuth client and consent screen, set exact callback/redirect URLs for local and production, store Google client secret in Supabase, configure Vercel env vars, verify Google public publishing requirements. Avoid wildcard production redirects and arbitrary return URLs. Preview deployments may use a separate test project/allowlist. Google sign-in is the only MVP method; account identity is the Supabase UUID, not email text.

## 4. Relational schema (conceptual contract)

Use UUID keys, `timestamptz` for events, `date` for due dates. All application records carry owner identity. SQL migrations must implement these constraints; this is not executable SQL.

| Table | Columns and constraints |
|---|---|
| `auth.users` | Supabase-managed `id` UUID PK; identity/email managed by Auth. Do not duplicate email unnecessarily. |
| `preferences` | `user_id` PK/FK auth.users ON DELETE CASCADE; `wip_limit` smallint default 3 CHECK 1–10; `theme` enum system/light/dark default system; `updated_at`. |
| `projects` | `id` UUID PK; `user_id` FK auth.users CASCADE; `name` trimmed 1–80; `description` nullable; `color` validated preset token; `created_at`, `updated_at`, `version` positive integer; UNIQUE(user_id,id). |
| `tasks` | `id` UUID PK; `user_id` FK auth.users CASCADE; `project_id` nullable; `title` trimmed 1–200; `description` nullable; `status` enum backlog/ready/in_progress/done; `priority` enum low/medium/high default medium; `due_date` nullable date; `is_blocked` bool default false; `blocked_reason` nullable; `position` bigint; `created_at`, `updated_at`, `completed_at` nullable; `version` positive integer; UNIQUE(user_id,id). |
| `task_events` | `id` UUID PK; `user_id`; `task_id`; `event_type` enum created/status_changed/blocked/unblocked/wip_override; `from_status`, `to_status` nullable; `metadata` bounded JSONB (e.g. WIP count/limit, no task content); `created_at`; composite FK (user_id,task_id) → tasks ON DELETE CASCADE. |

Composite FK `(user_id, project_id)` → projects `(user_id,id)` prevents linking to another owner's project. Delete projects via a transaction that first sets their tasks' project_id to NULL and increments versions, then deletes the project. Use NO ACTION DEFERRABLE INITIALLY DEFERRED for the composite project FK so account-level cascades can remove both tasks and projects within the same transaction without ordering failures; ordinary project deletion still must unassign tasks first. Verify cascade behavior in integration tests. Tasks must satisfy `is_blocked => status=in_progress` and `completed_at IS NOT NULL` iff status=done. Apply server-generated timestamps and validate bounded descriptions/reasons (proposed 10,000/500 characters). Index `(user_id,status,position,id)`, `(user_id,project_id)`, `(user_id,due_date)`, and `(user_id,task_id,created_at)` for common reads. Verify actual query plans before tuning.

```mermaid
erDiagram
  AUTH_USERS ||--o| PREFERENCES : owns
  AUTH_USERS ||--o{ PROJECTS : owns
  AUTH_USERS ||--o{ TASKS : owns
  PROJECTS o|--o{ TASKS : categorizes
  TASKS ||--o{ TASK_EVENTS : records
```

## 5. RLS and mutation security

Enable RLS on every public application table. No anonymous access. For authenticated reads use `auth.uid() = user_id`. For any permitted direct write enforce both ownership of existing rows (`USING`) and new rows (`WITH CHECK`), including inserts. Prefer narrowly scoped transactional RPCs for mutations that change workflow or ordering; revoke direct write grants on protected tables to prevent bypass of event creation and concurrency rules. Do not assume RLS alone enforces all business rules.

If using SECURITY DEFINER functions to implement these RPCs, explicitly validate `auth.uid()` and owner-scoped IDs in every query, use fixed/empty search_path and schema-qualified references, revoke default PUBLIC/anon execute and grant only required authenticated functions. Review function owner privileges; use invoker functions where practical. Events are append-only through the mutation path; user can read own events but cannot forge them directly. Test with real anon/authenticated roles, not the database owner. No privileged/service-role key in browser, logs or repository.

Account deletion is the exception: an isolated server-only operation may use a privileged Auth client after verifying a fresh session/reauthentication and deriving the target UUID from that session, never from a caller-supplied ID. Test deletion and cascades. Public registration remains closed or restricted to a test allowlist until public release gates pass.

## 6. Mutation contracts and concurrency

- `create_task`: validate title, owner and project; default Backlog, Medium; append to column; create event in same transaction.
- `update_task`: accept permitted metadata only plus expected version; reject stale versions and cross-owner project references. Block/unblock via workflow mutation. Return updated row/version.
- `move_task(task_id, destination, expected_version, override_confirmed, expected_capacity_snapshot, before_id/after_id)`: verify ownership and version; serialize mutations affecting a user's board/capacity by locking their preferences row (create it idempotently first). Recompute WIP and configured limit under lock. If entering In Progress at capacity, return a warning with current count/limit and no changes; an explicit confirmation must match the latest capacity snapshot or prompt again. Write task state, position, completion/blocked fields and event(s) atomically. Reorder within stage without override. All other capacity-changing paths, including deletion and WIP preference updates, use the same lock discipline.
- `delete_task`: verify version/owner; lock, delete task and cascade its events. `delete_project`: verify owner/version; lock, unassign tasks and delete project in one transaction.
- `update_preferences`: validate WIP range/theme; serialize WIP changes; do not move existing tasks.

Return structured outcomes: success, validation error, capacity confirmation required, stale version/conflict, unauthenticated or generic not-found (do not leak other users' IDs). Client shows an optimistic move if safe, rolls back/refetches on failure, and only marks Saved after acknowledgement. Disable duplicate submissions; use client-generated UUIDs for creation so retry after a lost response can be reconciled without creating duplicates.

**Ordering:** global per-user, per-stage position. Use sparse integers (e.g. steps of 1024) and stable ID tie-break; when gaps run out, renumber that stage transactionally under the same lock. Unfiltered board allows reordering by neighbor IDs; validate neighbors and handle stale ordering with refetch. Filtered views append to destination and disable within-stage reorder. No project-specific duplicate ranks in v0.1.

## 7. Sync and failure handling

Fetch on initial load, explicit refresh, successful mutation and foreground/visibility return (debounce to avoid duplicate fetches). No Realtime subscription required initially. Use no-store/private caching for personalized server responses. Detect network errors, retain unsaved form text in memory and allow retry; do not imply offline persistence. Show Saving / Saved / Couldn't save; refresh/reconcile when a conflict occurs. Version checks prevent silent lost edits. An open device may show stale data until refetch; disclose this limitation. Future Realtime can invalidate/refetch without changing the domain model.

## 8. Deployment, testing and operational safety

- Separate local/test data from production; apply migrations through reviewed, versioned SQL. Generate TS types from schema. `.env.example` contains names only; use gitignore for actual values. Browser uses project URL and publishable key; RLS protects data. Server-only deletion key is isolated if needed.
- CI: lint, typecheck, unit tests, production build; database integration and browser smoke tests with isolated test credentials. Never log OAuth tokens, task titles/descriptions or exported content.
- Test A/B account isolation across every table and mutation, forged ownership/project IDs, direct API attempts to bypass workflow RPC, stale edits, simultaneous starts at limit, blocked count, project deletion, date boundaries, account deletion and cross-device refresh.
- Export: versioned JSON from user-scoped reads, including preferences, projects, tasks and events; no auth tokens. Account deletion and export are public launch gates. Backups/recovery procedures and provider retention must be documented; do not assume free tier provides point-in-time recovery.
- Review provider quotas, billing limits, OAuth consent publishing, terms/privacy notice, error monitoring without task data and rollback plan before opening registration. Rollback application independently of forward-compatible DB migrations; do not drop production data to roll back.

See [PRD.md](PRD.md) for business rules and [ROADMAP.md](ROADMAP.md) for release gates.

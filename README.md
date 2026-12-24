# rhythm.

**Work in rhythm.** A personal workspace for finding a sustainable rhythm across your commitments. Rhythm uses Kanban to make work visible and help you finish what you start. See the [brand identity and philosophy](docs/BRAND.md).

> **Engineering status: personal alpha (v0.2 Experience Update).** This repository is not yet a production-ready public service. Includes a browser-storage demo and authenticated cloud workspace when Supabase is configured. See [current limitations](#current-limitations).

## Features

- Desktop-first horizontal or wrapped Kanban board, mobile stage tabs and project sidebar.
- Create/edit/delete tasks and projects; search, due-date, priority and project filters.
- Drag between columns on desktop; accessible stage selector/buttons on mobile.
- **Global WIP default 3**, configurable 1–10; warning and explicit override above the limit.
- Theme follows device preference, with manual Light and Dark overrides.
- Personal greeting, global capacity summary, dismissible welcome guide and contextual help.
- Dedicated Due today and Completed history views; configurable completed-task visibility, with reopening.
- Per-account, per-browser display preferences; cloud task and WIP/theme synchronization when configured.
- JSON backup export.
- Demo mode stored **in the current browser only** until cloud configuration exists.
- Optional Google authentication, Supabase database and per-user row-level security after setup.

## Quick start

Requires Node.js 20.9+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). **Without Supabase configuration, Rhythm runs in local demo mode.** All demo tasks are stored in the browser, not your repo, and aren't synchronized across devices.

## Connect Supabase

See the beginner-friendly [step-by-step Supabase setup guide](docs/SUPABASE-SETUP.md).

1. Sign in at [supabase.com](https://supabase.com), create an organization and a new project called `rhythm`.
2. Open **SQL Editor** and run [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) against your own project. It creates `projects`, `tasks`, `preferences`, and `task_events` with RLS.
3. In **Connect** or **Project Settings → API Keys**, copy your **Project URL** and **publishable** key into a local `.env.local` file:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

4. Set up Google OAuth following [the official Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). Configure Google Auth Platform Client ID/Secret in **Supabase Authentication → Providers → Google**. Use Supabase's specified auth callback as Google's authorized redirect URI, then set the Supabase site/redirect URLs for local `http://localhost:3000` and later your Vercel domain.
5. Restart `npm run dev`; Google sign-in and cloud persistence replace demo mode. **The local demo database is not automatically migrated.** Use JSON export for safekeeping.

**Never commit** `.env.local`, Google client secrets, Supabase secret keys or service-role keys. The publishable key can appear in client code only when RLS is correctly enforced. Verify policies before public launch.

## Project organization

- `src/app/` — Next.js interface and responsive design.
- `src/lib/kanban.ts` — Pure workflow rules, WIP limits and task filters.
- `src/lib/cloud.ts` — Supabase adapter.
- `src/lib/local.ts` — Browser demo adapter.
- `supabase/migrations/` — Relational schema, RLS and task-history triggers.
- `docs/` — Product requirements, architecture, stack, design system and roadmap.
- `tests/` — Initial static contract checks; full integration/E2E tests are still pending.

## Current limitations

- Cross-device cloud synchronization occurs on reload/refocus and after saves; no real-time subscription yet.
- Local demo mode isn't a substitute for the configured production authentication/database.
- Cloud updates currently use straightforward upserts. **Optimistic concurrency/version checks are not yet implemented**; simultaneously editing the same task on two devices can cause last-write-wins. The database independently enforces WIP limits, but conflicting edits still require testing.
- Board drag/drop uses native desktop HTML drag-and-drop; mobile uses explicit stage controls. Sort/reorder within a column is not implemented yet.
- Task history is recorded in the database but not yet shown in the UI.
- Public launch still requires dedicated security, accessibility, test coverage, data import/account deletion, OAuth consent and privacy compliance work.

## Philosophy

Completion over activity. Focus over multitasking. Clarity over complexity. Sustainable progress over busyness.

## License

MIT — see [LICENSE](LICENSE). Public deployment still requires an independent security and privacy release audit.

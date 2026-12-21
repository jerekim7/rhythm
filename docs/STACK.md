# Rhythm — Technology decisions

**Version:** 1.0 · Proposed baseline. Select compatible stable releases at scaffold time and commit the lockfile; no package versions or provider quotas have been live-verified for this new project.

| Technology | Role | Why this choice / trade-off |
|---|---|---|
| Next.js App Router | Application framework | Supports protected routes, SSR session handling and isolated server operations. More framework complexity than Vite; justified by existing familiarity and auth needs. |
| React + TypeScript | UI and domain | Typed task models, reusable components and transferable skills. Strict typing is not a substitute for runtime validation. |
| Tailwind CSS 4 | Styling | Existing familiarity; central semantic tokens and responsive layout. Avoid repeated raw hex values in components. |
| Supabase PostgreSQL | Cloud database | Relational constraints, migrations, transactions, cross-device persistence. Adds provider dependency and requires RLS/security learning. |
| Supabase Auth + @supabase/ssr | Google OAuth/session | Managed identity and supported Next.js session integration; owner must configure OAuth credentials and redirects. |
| shadcn/ui | UI primitives | Select only necessary dialog, select, menu and form components; customizable source. Accessibility still needs verification. |
| dnd-kit | Board interactions | Sortable pointer/touch/keyboard interaction; menu alternative remains mandatory. Verify compatible package/API generation before implementation. |
| Lucide React | Icons | Familiar consistent iconography; pair meaningful icons with labels. |
| React state/context | UI state | Avoid global-store dependency until proven necessary. Database is source of truth. |
| Vitest + Playwright | Unit and browser tests | Validate domain logic and user journeys; SQL/RLS tests also required. |
| GitHub + Actions | Version control/CI | Reviewable changes, reproducible tests, public portfolio. Never commit credentials or real task data. |
| Vercel | Hosting | Familiar deployment workflow and Next.js integration. Verify current plan eligibility, limits and costs before public launch. |

## Alternatives considered

- **Vite + React:** viable and lighter for a client-only board; Next.js chosen for familiarity and server-side session/deletion operations. Not a requirement imposed by Supabase.
- **LocalStorage/IndexedDB:** excellent for local-first privacy and offline use but cannot meet cross-device sync without additional infrastructure. Browser storage may cache theme, never serve as authoritative task storage.
- **GitHub JSON file + PIN:** requires secure write infrastructure and exposes data if committed publicly; no safe shortcut to identity or concurrency. Rejected.
- **Firebase or custom backend:** viable alternatives; PostgreSQL better matches the learning objective and relational projects/tasks/events model. Custom server adds work without MVP benefit.
- **Zustand, TanStack Query, Realtime, PWA service worker:** defer until concrete complexity/requirements justify them. No offline write queue in MVP.

## Repository audit and transfer decisions

The design borrows general principles from the founder’s previous web projects, without copying private code, assets, or technical details.

**Open-source principle:** Rhythm is independently implemented and does not contain private project assets or credentials.

## Learning checkpoints

1. Explain relational schema, primary/foreign keys, indexes and constraints.
2. Configure Google OAuth and understand session vs. authorization.
3. Write and test RLS with two users and an anonymous session.
4. Implement atomic status transitions and understand concurrency/version checks.
5. Deploy migrations and app, verify data sync across laptop/phone, document rollback.

## Reference documentation (implementation lookup)

- https://nextjs.org/docs
- https://supabase.com/docs
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://tailwindcss.com/docs
- https://ui.shadcn.com/docs
- https://dndkit.com/
- https://playwright.dev/docs/intro
- https://vercel.com/docs

These are documentation entry points, not a claim that current pricing or API versions have been checked.

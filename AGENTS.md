# Rhythm engineering guidance

- Build only in the Rhythm project. Never change or copy code/assets from unrelated repositories.
- Keep the product fast, calm, accessible and desktop-first while respecting mobile workflows.
- Treat Supabase RLS as a hard security boundary. No user data in committed fixtures.
- Do not commit OAuth credentials, secrets, .env.local, or personal user content.
- Global WIP limit defaults to 3 and is configurable between 1–10. Override requires explicit UI acknowledgement and is checked by the database.
- The master board is the single source of truth. Filtering cannot hide global WIP.
- Protect any public rollout behind completed security review, tests and account-management flows.
- Keep documentation and migration scripts in sync with implemented behavior. Mark future or incomplete features accurately.

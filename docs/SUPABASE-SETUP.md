# Supabase setup — your first database (Rhythm)

This walkthrough is intended for a first-time Supabase user. You can complete steps 1–2 independently of frontend development. Never share passwords, OAuth client secrets or Supabase secret/service-role keys.

## Step 1 — Create your account and project

1. Open https://supabase.com/dashboard and sign up or sign in with Google or GitHub.
2. Create an organization if requested. Name it however you prefer (e.g. your personal development workspace).
3. Create a **new project** called `rhythm`, choose an available region reasonably close to your users, and generate a strong database password saved in your password manager.
4. Choose the entry-level plan appropriate for the prototype. Check current plan limits before enabling public registration.

You now have a PostgreSQL database hosted by Supabase. Your organization contains the project, and the project contains the database and authentication system.

## Step 2 — Explore the dashboard

- **Database → Tables:** where you can browse rows and relationships.
- **SQL Editor:** where you run versioned SQL migrations to create or modify tables.
- **Authentication → Providers:** where Google sign-in will be enabled.
- **Authentication → URL Configuration:** where you set allowed application return addresses.
- **Project Settings / Connect:** where the project URL and publishable key are shown.

Before running the migration, examine `supabase/migrations/001_initial.sql`. It creates four tables: `projects`, `tasks`, `preferences`, and `task_events`, and enables Row Level Security to isolate user data.

## Step 3 — Create database tables

1. Within your **Rhythm** Supabase project, open **SQL Editor**.
2. Paste the full contents of `supabase/migrations/001_initial.sql`.
3. Check that the editor is targeting your Rhythm project, then select **Run**.
4. Browse the four newly created tables; no personal task data should exist yet.
5. Confirm RLS is enabled for every workspace table in the dashboard.

The SQL file also creates a default preference row when a user registers and records workflow-history events whenever tasks change stages.

## Step 4 — Connect the application

1. In the project's **Connect** dialog or **Project Settings → API Keys**, copy the Project URL and publishable key.
2. In the local Rhythm folder, copy `.env.example` to `.env.local`.
3. Fill in the two `NEXT_PUBLIC_` variables. The **publishable** key is intended for frontend apps; a secret key/service_role key must never go here.
4. Restart the Next.js dev server.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLISHABLE_KEY
```

## Step 5 — Configure Google OAuth

This requires an additional **Google Cloud** project; your existing Google Account is sufficient for access. Visit https://console.cloud.google.com/ and select or create a project specifically for Rhythm.

1. Open **Google Auth Platform**, complete the branding/consent setup, and set your app's audience to External when preparing for public registrations. During development, keep the OAuth app in a testing state and add your own account as a test user when required.
2. Create an OAuth **Web application** client in Google Auth Platform → Clients (exact console wording may vary).
3. In **Authorized redirect URIs**, add Supabase's callback URL, displayed in your Supabase Google Provider configuration. It normally has this form:

   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

   This is Google's redirect to **Supabase**, not directly to `localhost`.
4. Copy the OAuth **Client ID** and **Client Secret** to **Supabase → Authentication → Providers → Google**. Enable and save the provider. Keep the secret in the provider configuration, not your repository.
5. In **Supabase → Authentication → URL Configuration**, set your development Site URL to `http://localhost:3000`, and allow that exact local URL as a redirect URL. Later add your actual Vercel production URL and change Site URL accordingly.
6. Return to your local app and click **Continue with Google**. Verify the newly authenticated user appears under Supabase Authentication → Users.

Google public OAuth may require publishing the consent screen and satisfying Google's branding requirements. This is separate from GitHub repository visibility.

## Step 6 — Test the integration before deployment

- Sign in, add a project and task, refresh and verify they remain.
- Open the same account in another browser/device, sign in and verify the changes appear.
- With three tasks In Progress, try starting a fourth; cancel once and then intentionally override.
- Confirm the override appears in `task_events`.
- With two different test accounts, verify neither can read or modify the other's tasks. Test database-level policy behavior, not only UI visibility.
- Verify no credentials or personal task data entered git history.

## Step 7 — Prepare for public deployment

Deploy to Vercel with the same Project URL/publishable key environment variables. Configure OAuth return URLs with the real deployed domain. Before public registration, finish data export/import, account deletion, privacy documents, security review, and load/abuse testing.

## References

- https://supabase.com/docs/guides/auth/quickstarts/nextjs
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/getting-started/api-keys

## v0.3 preview route migration (before testing)

Rhythm v0.3 uses /app for workspace entry and OAuth return. The Google authorized redirect remains the existing Supabase /auth/v1/callback. In Supabase Authentication → URL Configuration, add the exact authenticated preview origin plus /app (or verify a tightly scoped existing preview pattern covers it). Keep prior root redirect URLs and the canonical Site URL unchanged. Before an approved production promotion, add https://workinrhythm.online/app and the existing Vercel fallback plus /app if retaining it. Verify the actual preview host and allowed URLs; never add a broad *.vercel.app pattern. Test sign-in, cancel, sign-out, refresh, and same-origin return with the synthetic test account only. See [EXPERIENCE-V0.3.md](EXPERIENCE-V0.3.md) for rollback and acceptance requirements.

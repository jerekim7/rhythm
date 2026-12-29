# Rhythm v0.3 — Discovery & Access specification

**Version:** 1.0  
**Decision date:** 2026-12-24  
**Status:** Founder-approved product decisions. Increment A accepted on preview (founder-reported); Increment B accepted on preview (founder-reported); Increment C accepted on iPhone by founder; final borderless icon retest and Android validation pending. Increment D release validation started. Production promotion remains pending.  
**Release:** v0.3 Discovery & Access (personal alpha)  
**Scope:** Public introduction, workspace access, branded Home Screen installation, and the necessary routing/authentication/metadata changes.

## 1. Context and objective

Rhythm is a personal workspace for finding a sustainable rhythm across one's commitments. The v0.2 workspace is already deployed; the founder reports the full experience retest passed after refinements. Independent security, accessibility and comprehensive regression release gates remain open. The owner purchased workinrhythm.online and reported completing the domain/auth configuration process; the founder subsequently confirmed the custom-domain and authentication tests passed on laptop and phone (2026-12-24; owner-reported, not an independent audit). Do not infer public registration approval from domain ownership.

Build on the approved brand identity ([BRAND.md](BRAND.md), merged via [PR #2](https://github.com/jerekim7/rhythm/pull/2)), [DESIGN.md](DESIGN.md), [EXPERIENCE-V0.2.md](EXPERIENCE-V0.2.md), and the [PRD](PRD.md). This specification supplements the baseline and is authoritative for v0.3 discovery and access; it does not replace the v0.2 workflow requirements. PR #2 and the v0.3 specification PR #3 were merged before implementation.

**Goal:** Help a first-time visitor understand what Rhythm is, whether it is relevant, why it exists, how the board works, and how to access it. Help a returning user reach their workspace through a browser or phone Home Screen with minimal friction.

**Design rule:** The landing page should be as intentional as the product it introduces. Every section, visual, control and word must support understanding, action or necessary disclosure.

## 2. Confirmed decisions

| ID | Decision | Rationale |
| --- | --- | --- |
| DA-D01 | Hero: “Work in rhythm.” | Reinforces the brand philosophy and domain choice. |
| DA-D02 | Actual workspace screenshot with synthetic data | Shows the authentic product without exposing personal tasks. |
| DA-D03 | Default to system theme; optional manual Light/Dark/System control | Same visual language and user agency as v0.2. |
| DA-D04 | Primary CTA: “Open workspace” | Describes the destination; does not imply open registration. |
| DA-D05 | Installation guidance in Settings only | Discoverable on demand; no intrusive prompt or first-use suggestion. |
| DA-D06 | One public landing page; separate workspace entry at /app | Discovery and daily work have distinct purposes. Preserve the existing sign-in card. |
| DA-D07 | Branded, app-like installation on supported iOS/Android browsers | Quick access; no separate native app or offline-write commitment. |

DA-D01–D05 were explicitly confirmed by the founder. DA-D06–D07 carry forward the discussed direction. Remaining implementation details below are engineering defaults for preview review, not a blanket approval of new features.

## 3. Routes, journeys and access policy

| Route | Purpose | Expected behavior |
| --- | --- | --- |
| / | Public landing page | Opens directly, without requiring a session, automatically launching OAuth, or downloading private workspace data. A signed-in visitor may use the same CTA; no forced redirect just because a session exists. |
| /app | Existing sign-in card or authenticated workspace | Unauthenticated cloud visitor sees the existing Google sign-in card; authenticated visitor sees their own board. Preserve theme, layout, onboarding and existing tasks; show an explicit loading state while checking session. |
| /privacy | Future public privacy notice | Required before public registration; not an empty or fabricated page. |
| /terms | Future terms, if needed | Subject to applicable requirements and founder review; not in this delivery unless separately approved. |

First-time visitor: / → understands the product → Open workspace → existing sign-in card → Google/Supabase → /app → existing board. Returning browser user: / or bookmarked /app → workspace, without unnecessary login if valid session exists. Returning installed user: icon → /app in supported install mode → existing session or normal sign-in.

Sign-out clears the authenticated workspace and stays at the sign-in card on /app. A missing or expired session must not flash another user's data. Preserve local demo mode for unconfigured developer instances, clearly labeled as demo, never as a fallback for misconfigured production/preview. Verify browser refresh and direct navigation. Existing bookmarks to / now reach the landing page by design; CTA restores workspace access.

The public site may be discoverable while hosted alpha access remains restricted. No signup/“free” claim, registration toggle, new users/testers, account policy changes or public-release declaration. Public source and public marketing information do not imply public task access. Supabase RLS and existing authentication remain the access boundary.

## 4. Landing page: structure and content

Use one concise page, with anchored sections only when useful. The page must work without a JavaScript-dependent board or authentication fetch. Retain the navy/gold identity, existing arrow and lowercase wordmark with accepted period spacing, Manrope headings and Inter body. Reuse semantic design tokens, responsive spacing, focus states, motion and contrast rules. Maintain system theme by default; a small accessible manual theme control is permitted. No elaborate navigation, device photography, stock imagery, decorative dashboards or unnecessary animations.

| Order | Section | Requirements and acceptance criteria |
| --- | --- | --- |
| 1 | Header | Brand links to /. One primary “Open workspace” link to /app; compact theme selector. No hamburger unless actual navigation requires it; no dead links. |
| 2 | Hero | H1 “Work in rhythm.” Positioning line: “A personal workspace for finding a sustainable rhythm across your commitments.” Brief product category/context if not otherwise apparent (“A personal Kanban board for managing tasks across your projects.”). Primary CTA clearly visible without requiring a long scroll. |
| 3 | Product visual | Two authentic founder-approved captures of the testing workspace, below hero. Manual Overview/Board selection, responsive sizing, descriptive alt text, reserved image dimensions and framework image optimization. Subtle mouse-only tilt; static on touch/reduced motion. Both captures are light-mode desktop views, not theme variants. No fabricated device frame or live workspace demo. |
| 4 | Workflow / value | Concisely explain Capture (Backlog), Prepare (Ready), Focus (In Progress), Complete (Done). Show global capacity, all-project overview and phone-to-laptop access in ordinary language. A brief synthetic example may aid understanding, but avoid redundant marketing cards. |
| 5 | Footer | Existing wordmark, brand tagline and founder-approved LinkedIn profile icon; no GitHub or open-source marketing link. Include privacy/terms links only when genuine published documents exist. No false social links or dummy content. |

Copy tone: calm, direct, practical, human. Use no fabricated testimonials, productivity guarantees, comparative claims, vanity metrics, corporate buzzwords, guilt, countdowns, fake pricing, or repetitive taglines. Keep descriptions concise. Draft support copy in the table is editable in preview; hero and CTA decisions are locked unless the founder requests a change.

### Screenshot production and review

Capture an actual rendered workspace in local demo mode or a dedicated test account with synthetic tasks such as “Review project plan,” “Draft notes,” “Update documentation.” Example visual state: two In Progress tasks, one available slot, a mix of all four stages, no fake success messages. Do not sign in as the founder, query production personal tasks, use real names/email/avatar, real project names, account identifiers, URLs containing tokens, or personal browser chrome. Use a generic test greeting if necessary; inspect the image at full size and its metadata before committing. If authentic capture cannot be obtained, pause and report the blocker rather than substituting a fabricated screenshot. Store only sanitized image(s) in public assets. Alt text describes what the screenshot conveys; copy conveys essential workflow meaning independently of the image. Record capture version and synthetic-data source.

## 5. Functional requirements

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| LP-01 | Public landing | / renders unauthenticated with no personal data or OAuth auto-launch; all navigation and CTA links work, including browser back/forward. |
| LP-02 | Brand and positioning | Approved hero, positioning, wordmark, typography, color roles and concise copy; no unapproved redesign or brand claims. |
| LP-03 | Product screenshot | Real rendered app, synthetic and reviewed for privacy; responsive, optimized and accessible. |
| LP-04 | Workspace CTA | “Open workspace” routes to /app without new tab or unnecessary interstitial; same wording wherever used. |
| LP-05 | Preserve workspace | Existing v0.2 sign-in card and board features preserved except approved routing/install guidance; no layout/data regression. |
| LP-06 | Theme | System follows OS, manual Light/Dark/System persists across same-origin landing/app transitions; do not override existing account-scoped preferences or expose account metadata on landing. No theme flash target; verify hydration. |
| LP-07 | SEO | Canonical production root, accurate title/description, favicon, Open Graph image/metadata if appropriate; public indexable routes only in sitemap; private app and previews noindex. |
| LP-08 | Responsive and accessible | 360/390/768/1024/1440px and 200% zoom; semantic header/main/footer, one H1, accessible CTA and theme, visible focus, keyboard use, reduced motion, no horizontal overflow, tested contrast in both themes. Target WCAG 2.2 AA, not a certification. |
| PWA-01 | Brand icons | Existing arrow faithfully reproduced without redesign; SVG master, browser favicon, 180x180 PNG Apple icon; 192x192 and 512x512 regular PNG icons and separate maskable icon(s) with safe margins. Correct MIME types and no clipping/blurring at actual icon size. |
| PWA-02 | Manifest | Valid linked manifest; name/short_name Rhythm, start_url /app, stable ID, scope covering / and /app, display standalone, navy theme color, ivory background color; icon declarations match actual file sizes/types/purposes. Serve through HTTPS in preview/production. |
| PWA-03 | Install verification | Add to Home Screen in iPhone Safari and install/create shortcut in Android Chrome (actual menu labels may differ). Icon and label appear, launch opens workspace where manifest honored; check standalone, correct origin, session handling and relaunch. Platforms that only make a shortcut are supported as shortcuts; no universal install guarantee. |
| PWA-04 | Installation help | Settings-only “Add Rhythm to your Home Screen” guidance, plain steps for iPhone and Android; accessible, dismissible, no automatic prompt, OS sniffing dependency, or notification request. If an install action is provided, expose only when browser supports it and do not claim install until observed. |
| AUTH-01 | OAuth routing | Google authorization returns to initiating approved origin's /app route; session restored before workspace load; sign-out/expired/rejected/cancelled flow leads to safe sign-in with useful feedback. Preview does not fall back silently to production. |
| AUTH-02 | Access boundary | Anonymous /app never fetches or reveals other users' tasks; existing RLS unchanged; two-account synthetic isolation regression. Preview/prod use configured Supabase URL and publishable key only. |
| AUTH-03 | Safe cutover | Retain existing root redirect allowlist and Vercel fallback while transitioning; handle already-started root OAuth returns safely on same origin if supported by current SDK, without token logging, third-party transmission or insecure open redirect. Verify before retiring old URLs. |

## 6. Architecture and deployment approach

Use existing Next.js App Router, TypeScript/React, styles and Supabase client. No new database/schema, service-role keys, authentication provider, dependency or native project required. Prefer keeping the landing page server-rendered with lightweight client-side theme control; move/reuse the existing client workspace at /app rather than rewrite workflow logic. Keep route metadata separate. Use Next.js manifest/app-icon conventions, static public image assets or existing framework support, and no service worker in this first increment unless separately reviewed and demonstrated necessary. Home Screen shortcut support and installable standalone experiences depend on browser/OS; do not claim full cross-platform PWA support until tested. No workbox or authenticated caching. Existing sync remains online and reload/refocus based; no offline write support promised.

SEO: use https://workinrhythm.online/ as canonical for the publicly indexable landing route, not preview host or www. /app and any auth transition routes should have noindex via metadata/header, not rely on robots.txt to conceal data. Exclude private/auth routes and preview URLs from sitemap. Avoid blanket production noindex or global robots disallow that prevents crawler seeing noindex on a publicly reachable page. Ensure preview noindex or existing deployment protection; separate public sitemap metadata from index suppression. Verify actual HTTPS status, 308 www redirect, direct root response, canonical, robots and sitemap. No guarantee of indexing; Google Search Console submission after production verification is a separate owner action. No analytics/tracking by default.

### OAuth migration checklist (owner configuration before testing new route)

- Current code requests redirectTo: window.location.origin. Update to a fixed /app path on the initiating origin; never accept arbitrary redirect targets from query/user input. Verify installed Supabase client flow and session handling; no unnecessary switch to PKCE/SSR or callback architecture.
- Before authenticated preview testing, add exact allowed preview /app URL to Supabase (or verify tightly scoped existing Rhythm preview pattern covers it). Before production promotion, add https://workinrhythm.online/app and, if retaining the legacy fallback, https://rhythm-sandy.vercel.app/app. Verify actual trailing slash behavior and use exact needed forms. Keep old root and existing preview entries during migration; no broad *.vercel.app authorization.
- Retain current Supabase Site URL until new route tested; it remains the canonical site root unless fallback handling requires a separately reviewed change. Confirm fallback cannot silently strand an OAuth flow at landing or send preview users to production. Handle SDK's expected legacy root callback on same origin during transition; only forward recognized callback state/parameters, do not echo or log secrets, avoid third-party resources on callback. Clear sensitive fragments/parameters after SDK handling.
- Keep Google Web Client origins (custom domain and existing fallback) and the existing Supabase /auth/v1/callback URI. No new Google callback, client credential, secret copying or public publishing. Only extend an exact origin for a test if demonstrably required; do not replace Supabase callback with /app.
- Verify valid and expired sessions, cancel/error, logout, browser back, refresh, same-origin fallback, installed app OAuth handoff/session return on real phones; browsers/installed apps may isolate storage, so sign-in again may be necessary. Do not use an embedded OAuth webview or bypass provider security.
- Rollback: preserve old allowlist during release, keep v0.2 deployment available, revert to previous production deployment if app routing/auth blocks access; verify original root sign-in and existing tasks. No destructive data operations.

## 7. Out of scope and release gates

- Offline caching of private tasks, service worker caching, background sync, push notifications, standalone native apps, app store distribution.
- Interactive marketing demo, extra marketing pages, animated product walkthrough, paid plans, testimonials, analytics, redesign of board, new productivity features, schema changes.
- Branded Supabase auth endpoint/vanity domain, public OAuth publishing, inviting registrations, account deletion workflows not already implemented, legal/mark clearance. Public launch still requires previously documented security/privacy/accessibility, data export/import/deletion and provider reviews. Landing is public information only; restricted OAuth audience remains unchanged.
- No changes to other repositories or infrastructure unrelated to Rhythm. No credentials, personal tasks or private user identifiers in public repo/assets/test logs.

## 8. Preview delivery plan

After specification and outstanding brand PR review, branch from updated main (proposed: feature/v0.3-discovery-access). WIP limit 2 for engineering tasks. Keep increments small and independently reviewable.

| Increment | Scope | Exit condition |
| --- | --- | --- |
| A — Route and auth foundation | /app workspace reuse, root intro stub, auth destination and safe legacy return, route metadata | Local/demo tests pass; exact preview redirect configured; authenticated sign-in/out and refresh pass on preview. |
| B — Landing and visual | LP-01–LP-08; shared theme, actual synthetic screenshot, content and responsive design | Desktop/mobile preview review, screenshot privacy check, CTA and theme pass. |
| C — App identity and access | PWA-01–PWA-04; icon assets, manifest, settings help, no private cache | Manifest/icon checks and actual Home Screen tests; standalone OAuth verified or limitations documented and addressed before release. |
| D — Release validation | Security regression, existing v0.2 workflow, SEO, domain and deployment | CI green; founder preview acceptance; owner explicitly approves merge; production smoke and rollback plan recorded. |

Use dedicated test account/synthetic data with existing preview configuration only for non-destructive UI/auth checks under verified isolation; separate database/branch before any experimental schema/RLS/security-sensitive changes. No testing with founder's actual task data, no sharing test credentials in chat. No new production settings or merge until appropriate approval. Preview is not proof of production behavior.

## 9. Acceptance and regression checklist

Record environment, browser/device, date, pass/fail/not tested, evidence or defect. Founder-reported results must be labeled as such; distinguish automated checks, browser emulation and real-device tests.

| Test | Expected result |
| --- | --- |
| A01 Anonymous landing | Root loads, clear hero and CTA, no authentication or task data leakage. |
| A02 Screenshot | Real, sanitized, responsive, visually faithful to current board; no private account details or metadata. |
| A03 Header/footer | Brand/CTA/theme/section navigation and founder LinkedIn link usable; no dead privacy/terms links. |
| A04 Desktop/mobile | No overflow at target widths; text remains readable, CTA easy to tap, zoom preserved. |
| A05 Theme | Light/dark/system and manual persistence across routes; no inconsistency or account leakage. |
| A06 Anonymous /app | Existing sign-in card; no board flash; Google cancellation/error handled. |
| A07 Authenticated /app | Successful Google sign-in, correct same-origin /app return, reload/sign-out/relogin and legacy callback safety. |
| A08 Preview and fallback | Preview stays on preview origin; existing root/legacy Vercel fallback verified; custom domain 308/HTTPS as intended. |
| A09 Isolation | Two synthetic test accounts cannot view or mutate each other's tasks; unauthenticated app cannot access task data. |
| A10 Existing workflow | Rerun v0.2 matrix: task CRUD, filters, four stages, drag/move, WIP overridable warnings, completion history/reopen, layout preferences, date filters, onboarding, mobile no focus zoom, sync. |
| A11 Manifest/assets | Valid file, dimensions, purpose, identity/start path, icon contrast, no 404; no private data or service worker cache introduced. |
| A12 iPhone Safari | Add to Home Screen; correct name and actual icon, open as web app where offered, launch/relaunch /app, sign-in/return and task capture. |
| A13 Android Chrome | Install/add shortcut as offered; name/icon/mask, launch/relaunch, sign-in/return and capture. |
| A14 Settings help | On-demand guidance only; no unsolicited install banner; screen-reader and keyboard support. |
| A15 SEO | Canonical production root, appropriate metadata, sitemap public URLs only, noindex app and previews; HTTPS/www redirect direct and no loop. |
| A16 Quality | Lint, typecheck, unit tests, build; explicit test of routing, manifest, metadata and isolation where feasible. Keyboard and screen-reader checks, reduced motion, contrast, network errors; record any independent audit gaps. |

A failed authentication, data isolation, data loss or core workspace regression blocks merge. Unsupported browser install mode must not be misrepresented as a pass. If Android hardware unavailable, report Android real-device test pending and obtain a test before claiming platform support; owner may separately scope release with that limitation. Public launch remains blocked by baseline gates.

## 10. References

- Next.js app manifest and PWA guidance: https://nextjs.org/docs/app/guides/progressive-web-apps
- Next.js app icons: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons
- Apple Home Screen web app guidance: https://support.apple.com/guide/iphone/iphea86e5236/ios
- Android Chrome web apps: https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid
- Supabase allowed redirect URLs: https://supabase.com/docs/guides/auth/redirect-urls
- Supabase Google OAuth: https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- Google Search noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
- Google Search redirects: https://developers.google.com/search/docs/crawling-indexing/301-redirects

## 11. Increment A engineering record (2026-12-24)

- / is a minimal interim public entry with approved hero and CTA; full landing, shared theme control and screenshot are Increment B. /app reuses the v0.2 workspace and sign-in card; route metadata separates public/private indexing, non-production builds default to noindex, hosted Vercel builds fail closed when Supabase configuration is absent. No schema or auth provider changes.
- Existing implicit SDK flow retained. The root legacy callback bridge forwards only known complete implicit fragment fields to fixed same-origin /app; incomplete, query-token, unsupported-code, or error callback becomes generic failure, not a token-bearing request. /app lets SDK consume the callback before cleaning the address and reports generic sign-in errors; no raw provider errors. Referrer-Policy no-referrer. User must verify real OAuth return and session continuity in Preview before proceeding. Production allowlist changes not performed.
- Local test suite 20/20; typecheck, build pass; lint 0 errors with existing PostCSS anonymous-export warning. These checks do not establish authenticated preview success. The custom-domain migration pass was reported against v0.2 before v0.3 routing changes.


## 12. Increment A — founder preview acceptance (2026-12-24)

Environment: Vercel Preview, deployment for commit `b58c3a13c5a871c380686288287aff1e95f939a0`; dedicated testing account, laptop and mobile. Founder-reported functional results (not an independent security audit):

| Check | Result |
| --- | --- |
| Public landing opens | PASS |
| Open workspace navigates to /app | PASS |
| Existing sign-in card appears | PASS |
| Google sign-in succeeds with testing account | PASS |
| Auth returns to /app on same preview origin | PASS |
| Existing test projects and tasks appear | PASS |
| Refresh preserves session | PASS |
| Sign out returns to sign-in card | PASS |
| Mobile authentication and workspace access | PASS |

Increment A accepted (9/9). No database, OAuth-provider or production settings changes were needed for these reported preview checks. A new exact preview deployment must still be checked when testing further increments; the existing scoped preview redirect pattern was sufficient for this result. Two-account isolation, OAuth failure/cancellation and standalone Home Screen remain separate release checks.

## 13. Increment B — landing structure (2026-12-24)

- Replaces the interim card with a concise public page: branded header, approved hero and CTA, workflow stages, capacity/project/cross-device explanation, and independent open-source footer. Existing workspace and OAuth route preserved.
- System appearance default, explicit light/dark/system public preference stored only in same-origin browser storage, applied before paint and shared with unauthenticated workspace entry. Existing authenticated account appearance remains authoritative; no account metadata used on the public page. Real-device hydration and theme transitions still require testing.
- Production-only canonical root sitemap, route-level index controls preserved. Preview intentionally noindex; robots permits crawl to see those directives. No fabricated image metadata.
- Actual workspace screenshot is **pending founder capture and privacy review**; the product-visual component renders nothing until supplied. No image placeholder, mockup, personal data or invented screenshot. Once received, inspect visual content and metadata, optimize, add descriptive alt text and dimensions, then verify on desktop/mobile.
- Local checks: 23/23 tests, typecheck and build pass; lint 0 errors, one pre-existing PostCSS anonymous-export warning. Full responsive, keyboard, contrast, zoom, cross-route theme and snapshot acceptance on preview remain pending. No new dependencies, database schema changes or production merge.


## 14. Increment B — founder visual refinement (2026-12-24)

Founder reviewed the desktop landing and requested more visual balance and responsiveness to interaction, while retaining logo placement, base palette and workflow text. The preview refinement:
- Rebalances hero/subtext sizing and establishes centered workflow hierarchy with a subtle palette-derived wash, surface-toned CTA with border/shadow, responsive hover/press/focus feedback and no copying of other project code/assets.
- Replaces the dropdown with one accessible icon control cycling System → Light → Dark → System. Visible icon, tooltip and accessible name communicate the current and next mode; existing persistence and system default are retained.
- Removes filled icon containers; stage label pills and core explanations remain. Each stage is a select button with pressed state, focus treatment and a concise explanatory example of the same task moving through real Kanban stages. It is not a simulated workspace or connected to private data. Mobile uses two columns; reduced-motion mode suppresses movement.
- Proposed screenshot board (subject to founder review): Portfolio website (blue), Learning & development (gold), Personal admin (sage). Eight synthetic tasks: Backlog — Explore portfolio design ideas, Find a new course to take; Ready — Draft About page copy, Plan next week's commitments; In Progress — Build portfolio homepage, Complete course module 2; Done — Outline website structure, Organize monthly budget. Two active of three capacity, six open, two recently completed. No fictional success claims or actual personal task data.
- Greeting is currently derived from Google identity metadata (given_name, full_name, name; first token, rejects email-like names); return greeting uses locally stored account/device visit state. Proposal only: optional editable display name in Preferences with reset to provider default, no change to login identity. Not implemented or added to this release scope without separate approval. No real names or email/address/token identifiers in a public screenshot without explicit consent; crop personal greeting if needed and review assets before publishing.

Local quality checks: 24/24 tests, typecheck, lint zero errors (one existing PostCSS warning), production build pass. Vercel preview and founder visual/accessibility review pending. Screenshot remains pending authentic capture, validation and integration. No workspace, database, OAuth or production changes.


## 15. Increment B — scroll rhythm, navigation and content (2026-12-28)

Founder approved the revised hero/CTA and requested a more dynamic, spacious landing, referencing STC Hub's scroll reveals and sticky navigation. The live public STC Hub was reviewed for inspiration only; no source, assets or organizational branding were copied.
- Header and footer wordmark positions preserved. Sticky translucent header, section links and compact responsive mobile navigation; anchor offsets avoid sticky-header overlap. No redundant back-to-top control or global custom cursor. System/light/dark behavior unchanged.
- Native IntersectionObserver progressively reveals off-screen sections once; content defaults visible without JS and when reduced motion is requested. Focused controls remain visible. Workflow selection feedback now has stage-specific accents and a short example transition.
- Features are now a separate section, with additional vertical rhythm, three brand-consistent cards and restrained hover feedback. Six native details/summary FAQ items cover audience, restricted testing access, unannounced pricing, device sync/connection, WIP flexibility and private workspace intent. No public registration, pricing, or offline promise.
- Founder provided two actual light-mode views (workspace overview and board). A standalone screenshot selector and cursor-responsive perspective component is prepared, with descriptive labels, no autoplay and static touch/reduced-motion fallback. Screenshots contain identifying and project/task information; explicit approval to publish or sanitized replacement is pending. No personal screenshots stored in Git; the preview section and link remain absent until approved assets are present. The two views are not light/dark variants.
- Remove the public landing GitHub link and open-source marketing description; use the brand tagline in the footer. Founder is reconsidering open-source status. Repository visibility, existing MIT licence, history, README and production are not changed by this preview. LinkedIn link awaits the exact founder-supplied URL.
- Local checks: 26/26 automated tests, typecheck, lint zero errors (existing PostCSS warning), build pass. Actual mobile/keyboard, reduced-motion and screenshot interaction acceptance pending; no authenticated workspace or database changes.


## 16. Increment B — approved product screenshots and founder profile (2026-12-28)

- Founder explicitly approved publishing both supplied captures unchanged, including the visible first-name greeting and sample project/task details from the dedicated testing account. These specific screenshots are approved public marketing assets, not reusable personal-data fixtures. No access to the founder's live workspace, no account identifiers, email addresses, tokens, or browser chrome. PNG chunk inspection found only image/color/resolution chunks; originals preserved byte-for-byte.
- `public/workspace/overview.png` (1918×825) shows master-board stats, global capacity, navigation and filters; `public/workspace/board.png` (1918×828) shows the four stages, six sample cards and their project, priority and date information. Both were captured in light mode. Manual Overview/Board selection, responsive Next Image rendering, subtle desktop pointer tilt and reduced-motion/touch fallback. No autoplay, fabricated imagery, or live access to task data.
- Footer now links to the exact founder-supplied LinkedIn profile, with an accessible icon and new-tab disclosure. GitHub/open-source marketing links remain removed. No change to repository visibility or existing license, workspace, auth, Supabase, or production.
- Automated checks and founder visual acceptance are distinct. Preview review remains required for keyboard/mobile navigation, image legibility, tilt, reduced motion, sticky header, scroll reveal, FAQs and theme behavior before Increment C.

Local validation: 28/28 automated tests, typecheck and production build passed; lint reported zero errors and the existing PostCSS warning. Actual preview acceptance is pending.


## 17. Increment B.1 — landing typography and mark polish

- Founder reported all nine Increment B acceptance items passed on laptop and iPhone. This is founder-reported acceptance, not an independent comprehensive accessibility or security audit.
- Founder then approved a narrow B.1 preview revision: Manrope navigation links (medium/semibold), a fixed inline vector rendition of the existing curved forward arrow centred within the existing rounded-square lockup, and slightly more compact mobile hero text, line heights, spacing and balanced wrapping. Header/footer positioning, centre alignment, headline, copy, CTA, colour tokens, screenshot selector/tilt, sticky navigation, FAQ, and section order remain unchanged. The arrow is redrawn for consistent browser rendering; review its fidelity in preview before reusing the mark in workspace or Home Screen assets.
- Retest the visual hierarchy on phone, consistent icon alignment in both themes and on desktop, desktop/menu link typography, and the nine accepted B behaviours. No new dependencies, authentication changes, personal data, or production promotion.
- Owner-approved sequencing: B.1 preview and explicit acceptance → C (installation/identity) → D (release validation, then promotion upon approval). B.2 editorial art direction is deferred until after this landing release. The owner prefers real, photographer-created imagery rather than generated lifestyle photos; document provenance and permission before incorporating any photo. See BRAND.md for photography direction. No imagery changes in B.1.

Local validation: 30/30 tests passed; typecheck and production build passed; lint zero errors and the existing PostCSS warning. Owner real-device B.1 acceptance pending.


## 18. Increment B.1 — focused hero and control follow-up

- Founder reported B.1 acceptance at 4/5: mark alignment, navigation typography, light/dark consistency and prior B interactions passed; mobile hero hierarchy remains open. Desktop hero copy and layout are accepted.
- Retain centred hero across widths. At 560px and below, use shorter visible equivalents for the two supporting lines (the desktop positioning and description stay unchanged). Avoid hard line breaks and overflow; aim for two lines per paragraph at normal phone widths, allowing reflow for narrow screens or enlarged text. Verify actual iPhone wrapping and balance before acceptance.
- Animate only the word rhythm. through theme-aware gold, slate-blue and sage accents, once over 4.8 seconds, settling on gold. No arbitrary hue rotation, layout changes, flashing or continuous animation; reduced-motion users see static gold.
- Retain monitor, sun and moon icons, cycle order and existing theme persistence. Layer the icons for a short scale/rotation/crossfade transition (morph-like, not SVG path interpolation). Theme and mobile-menu controls are transparent, including persistent touch focus, with 44px targets and visible keyboard focus. Dropdown content keeps its surface. Inter remains the control/body family, Manrope the display/navigation family.
- Local tests 32/32, typecheck and build passed; lint zero errors, existing PostCSS warning. Real-device review pending; no new dependency, workspace/auth/database change, photo assets or production merge. Increment C remains gated by B.1 acceptance.


## 19. Increment B.1 — founder acceptance and final landing polish (2026-12-29)

- Founder reports all five final B.1 tests PASS (mobile hero typography, hero colour animation, theme icon transition, transparent theme/menu controls, previously accepted interactions). Accepted on the previous preview; this new refinement requires a short visual recheck, not a repeat of the entire B suite.
- Founder requested a longer hero colour cycle. Increase from 4.8s to 9s, one cycle per page load, no moving text, continuous loop or flash; settles on gold, honours reduced motion.
- Section headings and individual workflow stage list items, feature cards and FAQ details now observe their own viewport entry. Example panel and workflow hint also reveal independently. Desktop cards use 80ms steps (max 240ms), FAQ rows stagger up to 160ms; below-the-fold items reveal on entry, not merely on entering the parent section. No changes to semantic FAQ details/summary, list or interactive state. Focus reveals immediately; CSS animation uses individual translate so card hover transform remains intact. Reduced-motion/no-JS paths remain visible.
- Footer: centred © 2026 Rhythm (first publication year as requested), mark/tagline left, founder LinkedIn right. On small screens copyright sits on its own centred row. No change to repository licence, ownership or visibility.
- Local 34/34 automated tests, typecheck/build passed; lint 0 errors (existing PostCSS warning). No dependency, workspace, auth, DB or production changes. Final visual review on preview before moving to C. B.2 photography remains deferred.


## 20. Increment C — app identity and Home Screen access (2026-12-29)

- Founder reports satisfaction with the final landing page and approves proceeding from B to C. Keep A/B/C together on the existing preview branch; D validates the complete release before promotion to main. The founder's merge authorization is recorded, but the preview-first release gates remain in effect.
- The linked manifest declares Rhythm, stable ID /app, start_url /app, root scope, standalone, navy theme and ivory launch background. Relative paths keep installations on their initiating origin. The master SVG uses the accepted curved forward arrow; regular icons retain its outline, and the separate full-bleed maskable icon keeps the arrow inside the safe region. Browser favicon, 180px Apple icon, 192px and 512px regular PNGs and 512px maskable PNG are delivered.
- Workspace preferences contain a collapsed, keyboard-accessible Home Screen guide for Safari on iPhone and Chrome on Android. No automatic prompts, new dependencies, service workers, offline caching, notifications, or changes to OAuth/RLS/database. A browser shortcut may open in a normal tab; a standalone install may require a fresh sign-in.
- Local validation: 38/38 tests, typecheck, production build, lint zero errors (existing PostCSS warning). Built root and /app HTML both link the manifest, favicon and Apple icon; generated asset dimensions checked. Real iPhone and Android install, launch, sign-in, relaunch and sync remain pending. No production change or public registration.


## 21. Increment C acceptance and icon refinement / D preflight (2026-12-29)

- Founder reports all nine iPhone acceptance checks passed, including Home Screen install, standalone authentication, relaunch, workspace sync and favicon; screenshots confirm the original icon displayed with an inset border. Founder requested the app icon omit the border, since the curved arrow itself is the brand mark. The supplied phone screenshots are review evidence only, not repository assets.
- Installation icons now use one borderless navy/gold master (public/icons/rhythm-maskable.svg); mark scale increased from 14 to 16.5, approximately 18%, preserving the existing path and centre. Regular and maskable 512px entries intentionally use matching artwork; the mark fits in the maskable safe circle (rendered maximum radius 176.74px versus 204.8px). The Apple icon and 192px regular icon are regenerated. Existing browser favicon, SVG tab icon, landing and workspace lockups remain unchanged. Reinstall on iPhone if cached artwork persists; confirm revised icon. Android remains untested on real hardware.
- D local preflight: 39/39 automated tests, typecheck and production build passed; lint zero errors, one existing PostCSS warning. HTTP smoke against locally served build: root, /app, manifest, Apple icon, SVG and ICO favicon, all three manifest PNG files, robots.txt and sitemap.xml returned 200; both HTML routes link manifest and Apple icon, noindex applies to both in local non-production build, root canonical points to the custom domain, no-referrer header present, and sitemap excludes /app. Source review confirms explicit per-owner policies on four tables, anon grants revoked, same-owner project validation and WIP trigger, same-origin OAuth callback and error routing, no production demo fallback and account state clearing. This is a source review, not live database isolation verification or an independent security audit.
- Attempted local Chromium interactive/axe audit could not start because the browser executable is unavailable in the environment. No browser automation or axe pass claimed. Existing founder-reported A/B/C and v0.2 test evidence remains recorded; final preview regression, cross-account isolation on live test accounts, real Android installation (or explicit scoped limitation), keyboard/accessibility review, and production smoke/rollback gates remain open.
- No OAuth settings, database migration, production deployment, new dependencies or public registration changes. Keep preview branch until D release criteria are satisfied. Retain prior production deployment for rollback; after approval merge, verify canonical root, www redirect, /app login and test-account tasks on production, then revert to prior deployment if core access fails. Editorial B.2 remains deferred.


## 22. Final icon palette and restricted personal-alpha promotion (2026-12-29)

- Founder confirmed borderless icon appearance and requests Deep Ink background matching dark landing canvas, existing Muted Gold arrow, then merge to main. Prior icon files both used Midnight Navy (#1C2751); the apparent black iPhone rendering may be OS Home Screen appearance, not a source palette change. New Apple/Android artwork is Deep Ink (#101727) and Muted Gold (#B09B79), same geometry, full-bleed background, safe area preserved. Existing tab favicon and web lockups unchanged. Manifest theme Deep Ink; launch background stays Warm Ivory.
- Local pixel checks for all four PNGs confirm the source RGB background 16/23/39 and actual Muted Gold pixels 176/155/121, with safe bounds. 39/39 automated tests, typecheck, production build pass, lint zero errors and one existing PostCSS warning. No authentication, task logic, data, schema, credentials, or dependencies changed in this refinement.
- Founder explicitly authorizes merge to main after the final colour correction. Scope is current restricted personal alpha, with prior founder-reported A/B/C and v0.2 acceptance and prior live anonymous preview root/screenshot toggle/theme/FAQ/workspace navigation and www redirect checked. Do not interpret merge as passing every D gate: live cross-account/RLS isolation, comprehensive accessibility, real Android installation, final real-device icon appearance and production authenticated /app smoke remain open. Public OAuth audience and other wider-launch gates remain unchanged. Before and after promotion retain previous production deployment for rollback; if login or core access fails, revert. Owner to verify approved production /app redirect and test-account sign-in and task persistence on canonical domain after deployment. No public registration or new auth settings authorized.

### Post-release visual hierarchy and discovery refinement (29 Dec 2026)

Owner-approved feature branch; founder reports all five preview acceptance checks passed and explicitly approves merging to production after the final metadata refinement. Preserve the approved Home Screen icon, primary hero CTA, product images, layout and access restrictions.

- Preview Overview/Board controls are subordinate to Open workspace: inactive transparent; selected neutral surface, subtle semantic border, stronger label; retain 44px targets, keyboard focus, pressed state and theme support. No gold outline or glow for preview tabs.
- Workspace sidebar and sign-in share the landing page's fixed SVG mark, with non-shrinking square and centered 22px vector. Preserve the existing wordmark and sidebar size; verify mobile drawer, desktop and sign-in.
- Search: production landing only, with its canonical URL, existing production-only index/sitemap policy, descriptive title and snippet, author/creator, Open Graph and Twitter sharing using the previously approved synthetic board screenshot, and WebSite/WebApplication/Person JSON-LD. No ratings or pricing claims. Public FAQ attributes the creator and explains the STC project context without claiming STC ownership. No meta-keyword stuffing. The existing robots.txt permits crawler access to the public page, including search crawlers; preview and workspace retain noindex. No change to registration, account data, provider settings or model-training crawler policy.
- Acceptance: check visual hierarchy in both themes and view states, keyboard focus, mobile centered arrow, desktop/logo regression, metadata, canonical/robots/sitemap scope, public attribution accuracy and Google/social/AI discovery eligibility. Indexing is not guaranteed; the owner decides when to submit the production URL to Search Console.

- Final founder refinement: keep the search/social description product-first, without the creator's name; retain accurate author and Person JSON-LD attribution and include STC Hub alongside STC Learn and STC-Chama in the existing context. KIM7 Designs is a planned future portfolio identity, not an established entity to publish or attribute yet. The approved release remains restricted testing; no public registration changes.

### Mobile supporting-copy refinement (29 Dec 2026)

Founder requests a single-line secondary hero description at ordinary mobile viewport widths, with the first positioning statement unchanged. Use the concise mobile-only copy “Your personal Kanban board.”, retaining the existing legible font size and natural reflow for unusually narrow or enlarged-text layouts. Desktop copy, screenshot hover tilt (fine mouse pointer and no reduced-motion preference), FAQ and all other product behavior remain unchanged. Founder clarified the planned portfolio identity is KIM7 Designs; do not publish or attribute it until established. Preview acceptance and separate merge approval pending.

- Subsequent founder preview feedback: split the mobile positioning statement after “across”, so the next line is “your commitments.”. This explicitly supersedes the earlier preference to avoid hard breaks for this one mobile-only phrase. Preserve existing font, centre alignment, natural soft wrapping at narrow/enlarged-text widths, desktop positioning and the single-line secondary description. No screenshot, FAQ, access or SEO changes.

### Post-release editorial art direction (29 December 2026)

- Founder approves Approach B: portrait photography within the existing Features section, not an added section or hero background. Existing copy and capability icons retained. Desktop uses a centered 1080px content grid with a modest internal inset, left-aligned text, and a right-hand portrait. Tablet/mobile stack heading, photograph and descriptions, aligned within the shared landing margins. No added CTA, caption, navbar link or background overlay.
- Source: owner-supplied `pexels-mintworkspace-20213729.webp` (1365×2047; 160,918 bytes), attributed to Mint Workspace in the supplied Pexels filename. Source reference: https://www.pexels.com/photo/20213729/ ; general license: https://www.pexels.com/license/. Pexels permits website/commercial use under its license; the exact photo page could not be retrieved independently during review. Confirm original source and any necessary third-party rights before production promotion; no depicted brand endorsement is implied. This photo remains third-party content, not relicensed as Rhythm source code. No AI images or landscape alternate committed.
- Preserve the original supplied WebP byte-for-byte; use Next Image with responsive sizes and lazy loading, intrinsic dimensions and a bounded frame. Desktop 2:3; mobile 4:5 crop centered. Meaningful alt text. One-time 950ms scroll reveal; optional 3.5% image zoom on fine-pointer hover, no tilt. Product screenshot retains existing pointer-based tilt; on fine-pointer hover, a one-shot 1.8% scale pulse returns to baseline after two seconds. Scale is independent of rotation. Both effects disabled for reduced motion and touch; no autoplay or perpetual animation.
- Acceptance: review alignment with other sections, portrait composition on laptop and phone, mobile reflow, both themes, focus and reduced motion, one-time screenshot hover pulse and preserved tilt/switching, photo lazy loading, and existing navigation/CTA/auth entry. Performance and actual device review remain pending. No changes to database, OAuth, private app, SEO metadata, registration, or production; merge requires separate founder approval.

- Founder reported all seven editorial acceptance checks passed on laptop and phone. Follow-up spacing refinement: retain left-aligned introduction and features for the editorial composition, which gives the copy a shared reading edge alongside the portrait and in the stacked mobile view. At wider desktop widths, increase the intro-to-feature gap and responsive feature row padding; keep compact spacing at narrower two-column widths, with no clipping or fixed text height. On tablet/mobile, add 6px before the feature list and increase row padding from 18px to 24px. The image frame, crop, position rules, animations, and copy are unchanged. Founder to review revised spacing and separately approve production promotion.

- Founder approved desktop spacing and continued left alignment. Phone-only (≤560px) follow-up: shift the feature list roughly 42px below its previous position by increasing margin-top from 6px to 48px and reduce section bottom padding to 28px, preserving the 24px row padding and photograph geometry. Center the 24px feature glyph across both heading and description while retaining the existing text column. Introduce a mobile-only line break after “to” in the How Rhythm works subtitle, retaining full copy and natural wrap at very narrow widths. Keep workflow card sizing unchanged for now; append a period to the footer copyright. Preview review required; no production merge.

- Founder approved the lowered phone feature list and centered glyphs. Final phone-only refinement: balance the portrait with equal 50px grid gaps before and after it, replacing the previous 26px grid gaps plus 48px feature margin (same total 100px, so the list and section bottom remain in place). Keep image dimensions, crop, row padding and icon treatment. Compact workflow buttons using 15/8/14px padding, 7px internal gap, 1.06rem headings and .82rem descriptions, retaining the stage badges, icons, interaction, accessible focus, 44px minimum target and natural text wrapping. Desktop and tablet above 560px remain unchanged. Await final preview acceptance and separate promotion approval.

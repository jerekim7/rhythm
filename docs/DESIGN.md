# Rhythm — Design system and UX specification

**Version:** 1.2 · 2026-12-24 · Visual baseline with approved v0.2 experience and brand identity. v0.2 is deployed as a personal alpha; public launch gates remain open. The owner has selected and purchased the custom domain; activation and legal/name clearance remain pending.

**Experience amendment:** [EXPERIENCE-V0.2.md](EXPERIENCE-V0.2.md) is authoritative for new interaction, navigation, responsive layout, onboarding, completion visibility, personalization and copy decisions. Preserve this document's palette, typography and accessibility principles.

## 1. Identity

**Rhythm. Work in rhythm.** A personal workspace for finding a sustainable rhythm across your commitments. Use the accepted lowercase wordmark and curved arrow mark, with the muted-gold period close to the wordmark. See [BRAND.md](BRAND.md) for the brand philosophy, positioning, personality, domain and stewardship decisions. No STC logo, organizational attribution or private assets in the public product.

**Design principles:** intentional minimalism, calm productivity, progressive disclosure, meaningful interaction, accessible by design. Do not add a metric, animation or widget unless it helps a user decide, act or understand feedback.

## 2. Palette and semantic tokens

Core brand: Midnight Navy `#1C2751`, Muted Gold `#B09B79`, Pure White `#FFFFFF`. Rhythm extensions: Deep Ink `#101727`, Warm Ivory `#F5F3EE`, Sage `#819E91`, Slate Blue `#6688B6`. Use CSS custom properties mapped to Tailwind semantic utilities; components refer to roles, not raw colors. Dark/light themes share the same semantic roles.

| Token | Light | Dark | Usage |
|---|---|---|---|
| canvas | #F5F3EE | #101727 | Page background |
| surface | #FFFFFF | #182135 | Cards/dialogs |
| surface-muted | #EAE8E2 | #25304A | Column background, secondary areas |
| text | #1C2751 | #F5F3EE | Primary text |
| text-muted | #566078 | #AAB4C6 | Metadata, descriptions |
| accent | #796343 | #B09B79 | Accent text/icon on surface |
| primary-bg | #1C2751 | #B09B79 | Primary actions |
| primary-fg | #FFFFFF | #1C2751 | Primary action label |
| success | #3F6958 | #819E91 | Completion, saved |
| warning | #875715 | #F3C77A | At capacity, blocked |
| danger | #9B342B | #F0A49A | Over capacity, error, delete |
| focus-ring | #456AA0 | #B7CCEF | Visible keyboard focus |
| border-subtle | #DAD6CE | #344065 | Decorative separation |
| border-control | #858A98 | #75839D | Input/control boundaries |

Project colors use a small preset palette (gold, sage, slate blue, lavender, rose, neutral); use a dot plus text name, not a colored text label alone. Priority High/Medium/Low uses explicit words and icons; no conflation of high priority with error. Status labels accompany color. Backlog neutral, Ready gold, In Progress slate blue, Done sage. Slate blue/gold/sage brand shades are decorative on light surfaces unless contrast-tested.

**Calculated contrast examples (WCAG relative luminance):** navy on ivory 12.99:1; muted text on ivory 5.67:1; light accent text on ivory 5.15:1; navy on gold 5.36:1; ivory on dark surface 14.48:1; dark muted text on dark surface 7.69:1; gold on dark surface 5.97:1. These sample pairs meet 4.5:1 normal text contrast; this does not certify the whole interface. Test actual component states, controls, focus rings and color combinations; target 4.5:1 normal text, 3:1 large text and applicable non-text controls. Do not use raw muted gold as small text on white.

## 3. Typography, spacing and motion

- Manrope for headings/wordmark (600–700); Inter for body, controls and metadata (400–600). Use tabular numerals for WIP/counts. Self-host through framework font tooling; fallback to system sans. Two families only.
- Scale: page title 28–32px desktop / 24px mobile; section 18–20px; card title 14–16px; body 14–16px; metadata 12–13px. Use rem and support zoom/reflow.
- 4px base spacing: 4/8/12/16/24/32/48; 8–12px control/card radius, 16px panels; subtle elevation only for overlays or dragged cards. Prefer borders and whitespace over heavy shadows.
- 120–200ms color/opacity/position transitions; use soft easing. Drag preview communicates position, drop target highlights and confirmation restores focus. No looping animation, celebratory confetti or layout motion that slows work. Respect prefers-reduced-motion and disable nonessential transitions.
- System theme default; explicit System/Light/Dark choice in Settings. Cache non-sensitive choice per device for initial paint, reconcile signed-in preference after load, respond to OS changes in System mode. No theme flash target; verify SSR/hydration behavior.

## 4. Information architecture and responsive layout

```text
Desktop
┌────────────────────────────────────────────────────────────┐
│ rhythm.   Master board         Global WIP 3/3    + Task    │
├───────────────┬────────────────────────────────────────────┤
│ Workspace     │ Search   Project   Due date   Priority     │
│ Master board  ├──────────┬──────────┬──────────┬───────────┤
│ Projects      │ Backlog  │ Ready    │ Active   │ Done      │
│  Project A    │ [task]   │ [task]   │ [task]   │ [task]    │
│  Project B    │ [task]   │ [task]   │ [task]   │           │
│  + Project    │          │          │          │           │
│ Settings      │          │          │          │           │
└───────────────┴──────────┴──────────┴──────────┴───────────┘
```

Desktop ≥1024px: persistent/collapsible sidebar (~224px), header with global capacity and primary capture action, filter bar, four columns (min ~240px each; horizontal scrolling within board if necessary). Each column header has label/count, In Progress also shows global limit. Task detail opens a side sheet or dialog, preserving board context. Project route shares same layout and board component with a project scope.

Tablet 768–1023px: collapsed sidebar, scrollable board region. Mobile <768px: compact header, global WIP, stage tabs or stacked list (one stage visible by default; initial active stage if active tasks exist, otherwise Ready/Backlog), project/filter sheet, sticky quick-capture action. No requirement to squeeze four columns into a phone. Full-screen task form/sheet; explicit move menu always available. Safe-area padding, keyboard-aware layout and touch targets ideally ≥44×44 CSS px. Dedicated Focus and Upcoming pages are P1; mobile review in P0 uses stage tabs and filters.

## 5. Components and interactions

| Component | Behavior |
|---|---|
| App shell | Master board, project navigation, settings, account menu, mobile navigation. |
| Global capacity | Text `2 / 3 active`, state available/at limit/over; never filtered. Link to settings. |
| Filter bar | Search, project, due-date, priority; clear all; distinguish global vs. visible counts. |
| Column | Stage name, count, empty state, drop zone. Keep active blocked work visible. |
| Task card | Title, project dot/name, priority, due date if present, blocked icon/text; click/tap opens details. |
| Quick capture | Title autofocus, optional project/priority/due date hidden behind More details; default Backlog. Enter/save; preserve draft on failed request. |
| Task editor | Title, description, project, priority, date, stage, block/reason; save/cancel; confirm delete. |
| Move interaction | Drag handle and menu/keyboard alternative; announce stage changes, preserve focus, warn before exceeding WIP. |
| WIP warning | Show current count/limit and task name; primary Keep current focus, secondary Start anyway; explicit override, no shame language. |
| Project management | Create/rename/color/description; confirm delete and explain tasks become projectless (shown under No project). |
| Settings | WIP stepper 1–10, rationale for 3 and recommended 1–3; System/Light/Dark; export/account deletion before public launch. |
| Feedback | Loading skeleton, empty state, save status, inline validation, retry, conflict/refetch, auth error and offline notice. No success toast before acknowledgement. |

## 6. Key user journeys

**First sign-in:** landing → Continue with Google → private empty workspace → concise explanation of four stages and default WIP → create first project or task. No mandatory onboarding wizard. Sample data only if explicitly opted in; never mix demo with real data silently.

**Capture outside:** open phone → quick capture → title → Save to Backlog → server confirms. Optional project if known. Return to laptop → load/refetch → task visible. If network fails, retain input and offer retry; no offline sync promise.

**Plan and execute:** master board → review backlog → move actionable task to Ready → start within capacity → complete. Project view and date filters help narrow context, never hide global WIP.

**At capacity:** try to start fourth task → warning → cancel or explicit override → show over-capacity state if confirmed. Blocked work counts. No automatic task moves or guilt-inducing language.

## 7. Accessibility and QA checklist

- Keyboard-only sign-in, capture, filter, move, edit and delete; focus restored after dialog/drag; escape closes safely.
- Screen-reader names for icon buttons, stage labels, status announcements and errors; don't rely on color or drag alone.
- Test light/dark/system, reduced motion, 200% zoom, 360/390/768/1024/1440px, long titles, empty board, 100 tasks, no results, slow network, failed save and WIP overflow.
- Test real mobile touch and virtual keyboard. Verify contrast for actual UI and control states; automated scans plus manual checks. No WCAG conformance claim until verified.

## 8. Design references

Navy/gold foundations, Inter, responsive viewport, soft transitions and theme persistence inform this design. Rhythm uses its own typography hierarchy, canvas colors, capacity-focused layout and semantic tokens. See [STACK.md](STACK.md) for the internal audit. All screen layouts are conceptual and subject to usability testing.

# Rhythm — Engineering collaboration guide

Read PRD.md, ARCHITECTURE.md, DESIGN.md, STACK.md and ROADMAP.md before changing code. These are the proposed v1.0 baseline; if a decision changes, document it and update affected acceptance criteria.

- Prioritize a small, secure, working increment. Limit active development tasks to two; do not introduce unapproved scope or dependencies.
- Explain significant decisions and trade-offs to the owner, particularly database migrations, auth, RLS, transactions and deployment. Keep the project understandable for its creator.
- Use strict TypeScript, explicit runtime validation, modular domain logic and semantic design tokens. Do not hardcode theme colors across components. Support keyboard/touch alternatives and reduced motion.
- PostgreSQL is canonical. Never bypass RLS or expose privileged credentials. All owner-scoped mutations must validate identity and relationships. Preserve atomic WIP/history rules and stale-write detection.
- Use synthetic fixtures only. Never copy private source/assets, personal tasks, credentials, tokens or logs into the public repo. Review internal audit links before publication.
- Run relevant tests and report actual results, failures and limitations. Do not mark work complete because code was generated. Security, data-loss and authentication failures block release.
- Keep migrations versioned and review destructive changes before execution. No production schema/data mutation or public registration changes without owner approval.
- Prefer small reviewable commits and update docs alongside behavior changes. Avoid unrelated refactors. Do not claim deployment, test success or accessibility conformance without evidence.

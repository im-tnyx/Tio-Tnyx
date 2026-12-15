# TNYX

**Local-first workouts. Your device, your data.**

TNYX is a planned React Native and Expo workout app for Android and iOS. Core workouts will work offline, primary workout data will stay on the device, and users will control encrypted Google Drive and iCloud backups. Supabase is reserved exclusively for authentication.

> [!IMPORTANT]
> **Current delivery: Phase 1, Stage 1 — documentation only.** Product direction is approved; the app is not implemented. No installation, mobile preview, backup or production-readiness claim is made yet.

## Explore

| Document | Purpose |
| --- | --- |
| [Product requirements](docs/product/workout-app.md) | Approved direction, proposed MVP and user journeys |
| [Mobile architecture](docs/architecture/mobile-foundation.md) | Module boundaries, stack evaluation and decision records |
| [Data ownership and backup](docs/architecture/data-ownership-and-backup.md) | Local profiles, authentication, encryption and recovery proposals |
| [Cloud mobile preview](docs/development/mobile-preview.md) | Future Codespaces and Expo Go workflow, validation limits |
| [Current task](.ai/current.md) | Authorized work, exact baseline and next action |

## Delivery status

| Milestone | Status |
| --- | --- |
| [PR #1 foundation](https://github.com/im-tnyx/Tnyx/pull/1) | Merged; Owner finalized the same-tree signed root |
| Root, main CI, push and hosted catch-up audits | Verified; [Phase 0 evidence](.ai/tasks/active/phase-0-foundation.md) |
| Phase 1 docs and genuine App positive acceptance | Authorized in proposed Draft PR #2; exact-head outcomes belong in its receipt |
| Negative live enforcement tests | Not authorized; unresolved recovery constraints |
| Mobile implementation and physical-device preview | Require separate Stage 2 approval and applicable security acceptance |

## Working in this repository

Start with [AGENTS.md](AGENTS.md), the [task router](.ai/current.md), [engineering guidance](.ai/core/engineering.md) and the [security contract](docs/security/COMMIT-ATTRIBUTION-GUARD.md). Keep approved requirements, proposed decisions and actual validation evidence distinct. AI-assisted development is allowed with truthful provenance and genuine human attribution; automatic AI commit-credit trailers are prohibited.

Documentation uses GitHub-native headings, tables, callouts and meaningful Mermaid diagrams. No external presentation assets, documentation framework or duplicated specification is required. Published checks, independent review, Owner approval and operational acceptance remain separate gates.

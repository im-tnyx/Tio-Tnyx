# TNYX product requirements

**Purpose:** define the workout product boundary and acceptance model. **Status:** approved direction; detailed MVP behavior is proposed. **Delivery:** Phase 1 Stage 1 is documentation only.

[Repository](../../README.md) · [Architecture](../architecture/mobile-foundation.md) · [Data ownership](../architecture/data-ownership-and-backup.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Approved direction](#approved-direction)
- [Proposed MVP and journeys](#proposed-mvp-and-journeys)
- [Quality requirements](#quality-requirements)
- [Delivery roadmap](#delivery-roadmap)
- [Open product decisions](#open-product-decisions)

## Approved direction

| Requirement | Boundary |
| --- | --- |
| Workout app for Android and iOS | React Native and Expo; no nutrition, AI coaching, social or subscriptions in current scope |
| Local-first, offline workouts | Primary workout data on the user's device; network access must not be necessary for core workouts |
| Supabase exclusively for authentication | No workout records or backups in Supabase Database or Storage |
| User-controlled encrypted backup/restore | Google Drive and iCloud; consent and recovery belong to the user |
| Cloud-only development | Codex and GitHub Codespaces; no developer laptop dependency |
| Initial mobile preview | Expo Go; native features beyond its runtime require a later build strategy |

> [!NOTE]
> “Local-first” describes the primary store. The requested backup feature permits encrypted copies in a user-selected provider; it does not authorize workout synchronization or a server-side workout database. “Similar to WhatsApp” describes the backup experience, not identical APIs, cryptography or cross-platform portability.

## Proposed MVP and journeys

These flows require product approval before implementation. The initial foundation will implement only an honest starter Home Screen, not mock workout functionality.

| Journey | Proposed behavior | Future acceptance example |
| --- | --- | --- |
| First use | Local profile; optional account sign-in | Offline first launch can reach core workout entry without network credentials |
| Record | Select exercise, add sets/reps/load or duration, finish | Valid entries persist; invalid values produce actionable messages |
| Resume | Recover unfinished session after backgrounding/process termination | Last committed entries survive; no duplicate session |
| History | List completed sessions and open details | Saved values and units match the session |
| Backup/restore | Explicit consent, progress, validation and confirmation | Wrong key, corruption or download failure leaves current data intact |
| Profile/account change | Explicit ownership boundary | No profile silently inherits another profile's workouts |

Proposed navigation: **Home → workout session → completion**, **History → session detail**, **Settings → profile/account/backup**. This map does not authorize unused screens. Routine templates and exercise-catalog provenance will be resolved in later slices.

## Quality requirements

The journey below is proposed; interruption recovery relies on committed local data, not network availability.

```mermaid
flowchart TD
    accTitle: Proposed workout journey
    accDescr: Start or resume a local workout, persist progress, then finish and review history. Interrupted sessions remain resumable.
    HOME[Home] --> CHOICE{Unfinished session?}
    CHOICE -->|Yes| RESUME[Resume local session]
    CHOICE -->|No| START[Start workout]
    START --> RECORD[Record and persist sets]
    RESUME --> RECORD
    RECORD -->|Interrupted| SAVED[Keep committed progress]
    SAVED --> RESUME
    RECORD -->|Finish| HISTORY[History and session detail]
```

| Area | Proposed acceptance |
| --- | --- |
| Offline | Recording, resume and history work offline; online auth/backup expose their own unavailable states |
| Reliability | Transactional writes; interruption, storage-full and migration failure preserve valid data |
| Privacy | No workout payload in Auth requests, logs or analytics; no telemetry SDK by default |
| Accessibility | Screen-reader labels, scalable text, contrast and usable touch targets on both platforms |
| Performance | Bound list/query work; measure on agreed representative devices; budgets remain open |
| Portability | Explicit units, timestamps, stable IDs and versioned backups; no implicit cross-provider sync |
| Maintainability | One domain owner per rule, reviewed dependencies and reproducible validation |

Production OS-backup behavior, encryption, consent and deletion belong to [data ownership](../architecture/data-ownership-and-backup.md), not Expo Go acceptance.

## Delivery roadmap

| Stage | Outcome | Gate |
| --- | --- | --- |
| 1 — current | Docs and clean PR-based App positive evidence | Authorized; no app coding/install |
| 2 — proposed | pnpm/Turbo, Router, strict TS, starter Home and preview | Applicable Phase 0 acceptance/disposition and explicit implementation approval |
| Later: workout slice | SQLite-backed recording/resume/history | Separate product/persistence approval |
| Later: identity | Auth, profile isolation and session management | Guest, sign-out and account decisions |
| Later: recovery | Encrypted backups and provider-specific builds | Key lifecycle, migration/corruption/device tests |

No stage automatically authorizes a merge, release, cloud resource or later feature.

## Open product decisions

| ID | Proposal requiring approval |
| --- | --- |
| P-01 | Guest-first; sign-in does not gate local workouts |
| P-02 | Explicit guest-data adoption/export; no automatic account merge |
| P-03 | Exercise types, units, catalog source and routine scope |
| P-04 | Manual/scheduled backup, retention, provider mapping and cross-platform transfer |
| P-05 | Separate sign-out, local deletion, backup deletion and account deletion |
| P-06 | Representative devices and measurable performance/accessibility criteria |

Record accepted decisions in their owning document and task receipt; a checkpoint cannot grant implementation authority.

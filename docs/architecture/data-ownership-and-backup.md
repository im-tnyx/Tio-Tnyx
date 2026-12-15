# Data ownership and backup

**Purpose:** define privacy boundaries and recoverable local data. **Status:** local primary data, Auth-only Supabase and encrypted user-controlled backups are approved requirements; mechanisms below are proposed and deferred.

[Product](../product/workout-app.md) · [Architecture and ADRs](mobile-foundation.md) · [Preview limits](../development/mobile-preview.md)

## Contents

- [Ownership and authentication](#ownership-and-authentication)
- [Proposed local model](#proposed-local-model)
- [Backup and restore](#backup-and-restore)
- [Provider strategy](#provider-strategy)
- [Security and recovery decisions](#security-and-recovery-decisions)

## Ownership and authentication

| Boundary | Proposed behavior |
| --- | --- |
| Workout data | Device SQLite owns sessions/exercises/sets; no workout payload in Supabase requests |
| Local identity | Opaque local profile ID; evaluate a separate DB per profile for isolation |
| Supabase identity | Optional association to verified Auth user ID; mutable email is not an ownership key |
| Guest adoption | Explicit migration/confirmation; never silently merge accounts |
| Offline | Core operations continue without a current network token; online privileges require valid auth |
| Sign-out/switch | Stop account operations and clear appropriate credentials; local profile locking is separate from deletion |
| Deletion | Distinguish account, local workout and provider-backup deletion; explicit intent for each |

> [!WARNING]
> Offline availability is not proof of current server authorization. A device cannot immediately observe remote revocation offline. Local unlock and account-switch policies need Owner approval; cached Auth metadata must not grant server privileges.

Use a reviewed secure session-storage adapter when auth is implemented; assess token size, platform storage errors and lifecycle refresh instead of copying a tutorial wholesale. Never ship a service-role secret. Auth tokens are not backup encryption keys. See [Supabase sessions](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/auth/sessions.mdx).

## Proposed local model

```mermaid
erDiagram
    LOCAL_PROFILE ||--o{ WORKOUT_SESSION : owns
    LOCAL_PROFILE ||--o{ EXERCISE : defines
    WORKOUT_SESSION ||--o{ SESSION_EXERCISE : contains
    EXERCISE ||--o{ SESSION_EXERCISE : identifies
    SESSION_EXERCISE ||--o{ SET_ENTRY : records
    WORKOUT_SESSION {
        string id PK
        string profile_id FK
        string status
        string started_at
        string finished_at
    }
    SESSION_EXERCISE {
        string id PK
        string session_id FK
        string exercise_id FK
        int position
    }
    SET_ENTRY {
        string id PK
        string session_exercise_id FK
        int position
        int reps
        int load_scaled
        int duration_seconds
    }
```

This is conceptual, not a migration. Decide units/scale, nullable exercise-specific fields, timestamp/time-zone policy, exercise-catalog ownership and constraints before schema approval. Preserve historical labels/units when exercise definitions change. SQLite is authoritative; Zustand, if needed later, holds transient presentation state.

Use transactions and stable IDs. Persist progress at agreed meaningful boundaries; handle storage-full and interruption explicitly. Version migrations, validate supported upgrades and retain recoverable pre-migration state. Routines, sync metadata and speculative analytics tables are deferred.

## Backup and restore

```mermaid
sequenceDiagram
    actor User
    participant App
    participant DB as Local database
    participant Crypto as Archive encryption
    participant Cloud as Selected provider
    User->>App: Consent and choose destination
    App->>DB: Create consistent snapshot
    DB-->>App: Snapshot and schema version
    App->>Crypto: Versioned archive and protected key
    Crypto-->>App: Authenticated encrypted archive
    App->>Cloud: Upload encrypted archive
    Cloud-->>App: Completion metadata
    App-->>User: Confirm backup result
    User->>App: Request restore with recovery capability
    App->>Cloud: Download selected archive
    Cloud-->>App: Encrypted bytes
    App->>Crypto: Authenticate and decrypt
    Crypto-->>App: Valid content or failure
    App->>App: Stage database, validate and migrate
    App-->>User: Confirm replacement scope
    App->>DB: Replace only after checks pass
```

Only the success path is shown; errors leave active data intact. Never copy an actively written SQLite file without handling transactions/WAL. Select a supported snapshot/export method during implementation. Keep temporary plaintext in app-private storage only as long as needed, clean it up on recovery, and never upload it.

Proposed archive: format/schema versions, timestamps, bounded manifest, authenticated encrypted payload and cryptographic parameters. Exclude tokens, provider credentials, telemetry and unrelated files. Use maintained authenticated encryption; choose algorithm, KDF and parameter bounds in a later reviewed decision, not custom cryptography.

Restore authenticates and validates format, size, schema and ownership in temporary storage. Reject unsupported future schema, malformed paths, corruption and wrong keys before touching active data. Validate migrations, disk capacity and interruption recovery; replace atomically where supported with a rollback copy. Default proposal: explicit replacement, not silent merge or cross-device synchronization.

## Provider strategy

| Provider | Proposed approach | Limits / unresolved work |
| --- | --- | --- |
| Google Drive | App-specific storage with least-privilege `drive.appdata`; separate authorization | Hidden/app-scoped data can be removed by users; not generic Drive backups. OAuth setup/token lifecycle/consent need later approval |
| Apple iCloud | Evaluate app-private container and reviewed native bridge | Entitlements/container, Apple account and native build required; file picker alone is not managed backup |
| Cross-platform transfer | Shared encrypted archive format | Portability and provider access differ; Android-to-iCloud restore is not promised |

Sources: [Drive app-data](https://developers.google.com/workspace/drive/api/guides/appdata), [Apple container entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.icloud-container-identifiers), [Expo iCloud configuration](https://github.com/expo/expo/blob/main/docs/pages/versions/v58.0.0/sdk/document-picker.mdx).

Backups are user-controlled copies, not a workout backend. Retention, quotas, network failure, reauthorization, partial/concurrent uploads and provider deletion need explicit UX. No guaranteed background schedule or zero provider/build costs. Supabase authentication, Google authorization and Apple identity are distinct.

## Security and recovery decisions

| Decision | Requirement before implementation |
| --- | --- |
| Key recovery | Device-only keys cannot restore after device loss. Choose user-held recovery material or reviewed passphrase key wrapping; define loss, rotation and export |
| SecureStore lifecycle | Small secrets only; account for reinstall, device restore and biometric changes; not the sole backup-key copy |
| Local encryption | Evaluate SQLCipher in a development build; unavailable in Expo Go. A silently ignored encryption pragma is not encryption |
| OS backups | Review Android/iOS exclusions so raw workout data cannot bypass explicit encrypted backup |
| Privacy | No workout payload in logs/analytics, no default telemetry SDK; explain consent/deletion without invented certification |
| Recovery tests | Wrong key, tamper, oversized/truncated archive, future schema, profile mismatch, interrupted restore, low storage, device loss and provider revocation |

See [Expo SQLite limitations](https://github.com/expo/expo/blob/main/docs/pages/versions/unversioned/sdk/sqlite.mdx) and [SecureStore backup behavior](https://github.com/expo/expo/blob/main/docs/pages/versions/unversioned/sdk/securestore.mdx). These mechanisms, native dependencies and resources are not authorized for PR #2 implementation.

<p><sub><strong>TNYX / DATA & RECOVERY / 03</strong></sub></p>

# Data ownership and backup

<kbd>DATA CONTRACTS</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>FUTURE FEATURES DEFERRED</kbd>

**Purpose:** define privacy boundaries and recoverable local data. **Status:** local primary data, Auth-only Supabase and encrypted user-controlled backups are approved requirements; mechanisms below are proposed and deferred.

[Product](../product/workout-app.md) · [Architecture and ADRs](mobile-foundation.md) · [Preview limits](../development/mobile-preview.md)

## Contents

- [Ownership and authentication](#ownership-and-authentication)
- [Proposed local model](#proposed-local-model)
- [Backup and restore](#backup-and-restore)
- [Provider strategy](#provider-strategy)
- [Security and recovery decisions](#security-and-recovery-decisions)
- [Private account services](#private-account-services)
- [Local ownership and lifecycles](#local-ownership-and-lifecycles)
- [Application threat model](#application-threat-model)

---

<a id="ownership-and-authentication"></a>

## 01 / Ownership and authentication

Current implementation persists only non-secret appearance preferences, owned technically by the [Theme README](../../apps/mobile/src/theme/README.md). The workout/account/backup contracts below are future requirements/proposals, not an implemented database. Appearance storage must not be treated as fitness persistence, credential storage or encryption evidence.

| Boundary | Proposed behavior |
| --- | --- |
| Workout data | Device SQLite owns sessions/exercises/sets; no workout payload in Supabase requests |
| Local identity | Opaque local profile ID; evaluate a separate DB per profile for isolation |
| Supabase identity | V3 production direction binds to verified immutable Auth UUID; mutable email is not an ownership key |
| Preview-data adoption | Development-only data stays isolated; production adoption requires explicit approval and a transactional migration, never silent account merge |
| Offline | Core operations continue without a current network token; online privileges require valid auth |
| Sign-out/switch | Stop account operations and clear appropriate credentials; local profile locking is separate from deletion |
| Deletion | Distinguish account, local workout and provider-backup deletion; explicit intent for each |

> [!WARNING]
> Offline availability is not proof of current server authorization. A device cannot immediately observe remote revocation offline. Local unlock and account-switch policies need Owner approval; cached Auth metadata must not grant server privileges.

Use a reviewed secure session-storage adapter when auth is implemented; assess token size, platform storage errors and lifecycle refresh instead of copying a tutorial wholesale. Never ship a service-role secret. Auth tokens are not backup encryption keys. See [Supabase sessions](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/auth/sessions.mdx).

---

<a id="proposed-local-model"></a>

## 02 / Proposed local model

The proposed flow separates online identity from offline data availability. Local selection/unlock policy remains unresolved; no arrow grants cross-profile access. Failed writes preserve the last committed data and show recovery guidance.

See the canonical [offline session lifecycle](#local-ownership-and-lifecycles) below; the ER model here owns relationships.


```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
erDiagram
    accTitle: Proposed local workout entities
    accDescr: A profile owns sessions and exercises. Sessions contain ordered exercises; each session exercise contains ordered sets.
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

---

<a id="backup-and-restore"></a>

## 03 / Backup and restore

**Proposed experience.** Settings shows provider, last successful backup time/size and explicit Back Up / Restore actions. Android defaults to Google Drive and iOS to iCloud after consent. Keep last-success metadata unchanged after failed attempts; show actual transferred bytes when total size is known, otherwise indeterminate progress. Downloads/uploads need cancellation, retry and safe partial-file cleanup. Manual backup comes first; scheduled backup is a later opt-in proposal subject to OS background limits and connectivity/storage conditions, with no guaranteed execution time.

Encryption precedes provider upload; the sequence below is the canonical backup/restore failure path.


```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
sequenceDiagram
    accTitle: Proposed encrypted backup and restore
    accDescr: Encrypt a consistent snapshot before upload. Restore authenticates and validates in temporary storage, failures preserve active data.
    actor User
    participant App
    participant DB as Local database
    participant Crypto as Archive encryption
    participant Cloud as Selected provider
    rect rgb(39, 39, 42)
    Note over App,Crypto: DEVICE · snapshot and encryption
    User->>App: Consent and choose destination
    App->>DB: Create consistent snapshot
    DB-->>App: Snapshot and schema version
    App->>Crypto: Versioned archive and protected key
    Crypto-->>App: Authenticated encrypted archive
    end
    rect rgb(23, 37, 84)
    Note over App,Cloud: CLOUD · encrypted transfer only
    App->>Cloud: Upload encrypted archive
    Cloud-->>App: Completion metadata
    App-->>User: Confirm backup result
    User->>App: Request restore with recovery capability
    App->>Cloud: Download selected archive
    Cloud-->>App: Encrypted bytes
    end
    rect rgb(39, 39, 42)
    Note over App,Crypto: DEVICE · validation and recovery
    App->>Crypto: Authenticate and decrypt
    alt Archive authentication fails
        Crypto-->>App: Reject archive
        App-->>User: Explain failure, retain current data
    else Authentication succeeds
        Crypto-->>App: Authenticated content
        App->>App: Stage database, validate and migrate
        alt Schema, migration or capacity check fails
            App-->>User: Explain failure, retain current data
        else All checks pass
            App-->>User: Request replacement confirmation
            User->>App: Confirm replacement
            App->>DB: Replace with rollback copy retained
        end
    end
    end
```

Fresh-device restore requires accessible provider authorization, a valid compatible archive and its recovery material. Supabase login alone cannot recover the archive key. Validate account ownership before binding restored data; account UUID inside an archive is not proof of current account authorization. Cross-account import requires a separate approved migration policy.

Errors leave active data intact. Never copy an actively written SQLite file without handling transactions/WAL. Select a supported snapshot/export method during implementation. Keep temporary plaintext in app-private storage only as long as needed, clean it up on recovery, and never upload it.

Proposed archive: format/schema versions, timestamps, bounded manifest, authenticated encrypted payload and cryptographic parameters. Exclude tokens, provider credentials, telemetry and unrelated files. Use maintained authenticated encryption; choose algorithm, KDF and parameter bounds in a later reviewed decision, not custom cryptography.

Restore authenticates and validates format, size, schema and ownership in temporary storage. Reject unsupported future schema, malformed paths, corruption and wrong keys before touching active data. Validate migrations, disk capacity and interruption recovery; replace atomically where supported with a rollback copy. Default proposal: explicit replacement, not silent merge or cross-device synchronization.

---

<a id="provider-strategy"></a>

## 04 / Provider strategy

| Provider | Proposed approach | Limits / unresolved work |
| --- | --- | --- |
| Google Drive | App-specific storage with least-privilege `drive.appdata`; separate authorization | Hidden/app-scoped data can be removed by users; not generic Drive backups. OAuth setup/token lifecycle/consent need later approval |
| Apple iCloud | Evaluate app-private container and reviewed native bridge | Entitlements/container, Apple account and native build required; file picker alone is not managed backup |
| Cross-platform transfer | Shared encrypted archive format | Portability and provider access differ; Android-to-iCloud restore is not promised |

Sources: [Drive app-data](https://developers.google.com/workspace/drive/api/guides/appdata), [Apple container entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.icloud-container-identifiers), [Expo iCloud configuration](https://github.com/expo/expo/blob/main/docs/pages/versions/v58.0.0/sdk/document-picker.mdx).

Backups are user-controlled copies, not a workout backend. Retention, quotas, network failure, reauthorization, partial/concurrent uploads and provider deletion need explicit UX. No guaranteed background schedule or zero provider/build costs. Supabase authentication, Google authorization and Apple identity are distinct.

---

<a id="security-and-recovery-decisions"></a>

## 05 / Security and recovery decisions

| Decision | Requirement before implementation |
| --- | --- |
| Key recovery | Device-only keys cannot restore after device loss. Choose user-held recovery material or reviewed passphrase key wrapping; define loss, rotation and export |
| SecureStore lifecycle | Small secrets only; account for reinstall, device restore and biometric changes; not the sole backup-key copy |
| Local encryption | Evaluate SQLCipher in a development build; unavailable in Expo Go. A silently ignored encryption pragma is not encryption |
| OS backups | Review Android/iOS exclusions so raw workout data cannot bypass explicit encrypted backup |
| Privacy | No workout payload in logs/analytics, no default telemetry SDK; explain consent/deletion without invented certification |
| Recovery tests | Wrong key, tamper, oversized/truncated archive, future schema, profile mismatch, interrupted restore, low storage, device loss and provider revocation |

See [Expo SQLite limitations](https://github.com/expo/expo/blob/main/docs/pages/versions/unversioned/sdk/sqlite.mdx) and [SecureStore backup behavior](https://github.com/expo/expo/blob/main/docs/pages/versions/unversioned/sdk/securestore.mdx). These mechanisms, native dependencies and resources remain deferred and require their own bounded Owner implementation authorization; this documentation slice creates none.

---

<a id="private-account-services"></a>

## 06 / Private account services

> [!WARNING]
> **Proposed boundary expansion — not accepted infrastructure.** The current approved Supabase boundary is Auth-only. This V3 account schema, private bucket and lifecycle contract require explicit Owner acceptance of ADR-007. No workout or fitness record may be uploaded. Required DOB/sex and optional mobile collection adds personal-data risk; resolve minimization, eligibility, retention and deletion before creating resources.

| Owner | Canonical data |
| :--- | :--- |
| Supabase Auth | Immutable User UUID, email, managed password credentials, verification/session state and managed account/auth timestamps |
| Proposed `public.profiles` | `id` (Auth UUID), `username`, `full_name`, `date_of_birth`, `calculation_sex`, `mobile_number`, `avatar_url`, `created_at`, `updated_at` |
| Proposed `account_entitlements` | `user_id`, server-controlled `plan_tier` default `FREE`; no billing or premium features |
| Proposed `account_client_snapshot` | `user_id`, `platform`, `os_version`, `app_version`, `app_build`; replace latest necessary context, no event history |
| Proposed private avatar bucket | Optional owner-owned image; initials rendered locally by default |
| Proposed lifecycle authority | Server-owned activation/incomplete state; storage representation and minimal enforcement mechanism require review |

`profiles.id` is an immutable foreign/primary key to the Auth user. Username, Full Name, DOB and calculation sex are required **for completed onboarding**; how incomplete rows represent required-but-not-yet-entered values must be decided before DDL. Mobile and Avatar remain nullable. No email, password, OTP or session token is duplicated in profiles. Mobile is optional contact data, not a verified phone factor. Name initials need no image resource.

Keep `avatar_url` as a private object locator contract, not a permanent public URL or persisted expiring signed URL; finalize naming before schema approval. Downloads use authorized private access or bounded signed access. Validate ownership, MIME/content, size and metadata; use upload-new → verify → update reference → cleanup-old with retry and orphan handling. Client deletion must not remove another account's object. No Google photo import without separate consent/design approval. [Storage access policies](https://supabase.com/docs/guides/storage/security/access-control) are operation-specific; a private bucket alone is not a complete upload/replacement/deletion policy.

Required profile fields are an account subset proposal, not permission to upload local fitness measurements. DOB/calculation sex may be read into a local calculation context only under the accepted minimization design; retain one canonical cloud owner if that extension is approved, and avoid conflicting editable copies. This privacy trade-off is an explicit Owner decision.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
erDiagram
    accTitle: Proposed private account relationships
    accDescr: Auth UUID owns optional incomplete profile, entitlement and latest client context. These tables contain no workout records. Avatar is private owner-scoped storage outside the relational model.
    AUTH_USER ||--o| PROFILE : owns
    AUTH_USER ||--o| ACCOUNT_ENTITLEMENTS : receives
    AUTH_USER ||--o| ACCOUNT_CLIENT_SNAPSHOT : reports
    AUTH_USER {
        uuid id PK
        string email
    }
    PROFILE {
        uuid id PK, FK
        string username
        string full_name
        date date_of_birth
        string calculation_sex
        string mobile_number "nullable"
        string avatar_url "nullable private locator"
        timestamp created_at
        timestamp updated_at
    }
    ACCOUNT_ENTITLEMENTS {
        uuid user_id PK, FK
        string plan_tier "server-controlled FREE"
    }
    ACCOUNT_CLIENT_SNAPSHOT {
        uuid user_id PK, FK
        string platform
        string os_version
        string app_version
        string app_build
    }
```

**Access proposal.** Enable owner-scoped RLS and least-privilege grants on every exposed account table; the `public` schema name must not imply public access. Check authenticated identity equals row owner on reads/writes and prevent ownership reassignment. Use protected server permissions for activation and entitlements; neither client-writable metadata nor profile values confer these privileges. Review column grants or narrow operations before implementation. Row policies alone cannot protect a privileged column from its row owner. No service-role or secret API key in the app. [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security) supplies the access model; actual policies remain unimplemented.

Client snapshot is purpose-limited and collected only when necessary in authenticated account flows; no heartbeat, device fingerprint, ad identifier, location or workout telemetry. A single latest row cannot identify multiple devices or manage sessions. Prefer omitting the table if support need is not demonstrated; no new required onboarding input is added.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
stateDiagram-v2
    accTitle: Proposed server-owned account lifecycle
    accDescr: Verification, enrollment and incomplete onboarding precede activation. Local progress cannot set server activation. Interrupted onboarding resumes without automated deletion.
    [*] --> VerificationPending
    VerificationPending --> EnrollmentPending: Intended email challenge verified
    EnrollmentPending --> OnboardingIncomplete: Reviewed password enrollment confirmed
    OnboardingIncomplete --> OnboardingIncomplete: Resume idempotent saves
    OnboardingIncomplete --> ActivationPending: Required account and local readiness confirmed
    ActivationPending --> OnboardingIncomplete: Save or validation failure
    ActivationPending --> Active: Server validates completion contract
    Active --> Active: Normal login or same-account reopen
```

Lifecycle state is not client-settable. Local durable readiness cannot be independently proven by a remote server; define a bounded acknowledgement/version contract and validate again locally before Home. On a fresh device an active cloud account still needs local setup or authenticated restore. Registration retries must reconcile partial rows and avoid duplicate accounts. Recovery does not re-run signup activation; sign-out does not delete the account. No automatic deletion of incomplete accounts is proposed.


---

<a id="local-ownership-and-lifecycles"></a>

## 07 / Local ownership and lifecycles

The accepted direction makes the device authoritative for the following future domains; the existing conceptual session ER model is not a complete migration. Of these, only appearance preferences currently persist. Product owns feature intent, this document owns data/identity/recovery boundaries, architecture owns dependency/ADR decisions, and the preview guide owns validation procedures.

| Local domain | Records and contract |
| :--- | :--- |
| Fitness profile | Units, height/current weight, body measurements/weight history, activity level and fitness goal |
| Training design | Exercise library, programs and routines with stable provenance and versioned definitions |
| Active training | Workout sessions, sets/reps/load/duration, rest timer and resumable active state |
| History and progress | Completed sessions, personal records and derived local progress analytics |
| App state | Preferences, non-secret local onboarding checkpoint, opaque local owner ID and schema version |

Use stable generated IDs before Auth exists; later bind a local owner to one verified Auth UUID through an explicit transaction. Never infer ownership from email or current screen. Bind only after verified authentication and collision/ownership checks; keys, DB paths and cached data must resolve to the same owner. Switching accounts clears memory/cursors and closes the prior database before opening another. Development-preview data is isolated; adopting it requires explicit consent and reviewed migration. Never silently rebind an existing production database.

Evaluate Expo SQLite plus Drizzle versus direct SQL at the persistence slice. Migrations must be versioned and recoverable; keep constraints/transactions in the durable store, not only Zustand/UI. SQLCipher needs a native build and proof that the database is encrypted and opens only with the correct key; test cold reopen, wrong-key failure, migration and WAL/temp/OS-backup behavior. Expo Go cannot certify it. No dependency or encryption mechanism is installed by this document.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed offline session lifecycle
    accDescr: A previously bound same-account profile can reopen offline under a separate unlock policy. Missing identity binding and account switching cannot expose another profile.
    OPEN[Reopen app] --> BOUND{Known account binding and local unlock permitted?}
    BOUND -->|No| ONLINE[Online authentication or explicit setup required]
    BOUND -->|Yes| LOCAL[Open only bound database]
    LOCAL --> NETWORK{Online operation needed?}
    NETWORK -->|No| WORK[Continue offline workout]
    NETWORK -->|Yes| AUTH[Verify or refresh managed session]
    AUTH -->|Failure| RETRY[Keep local state; deny online operation]
    AUTH -->|Success| MATCH{Verified UUID matches local binding?}
    MATCH -->|Yes| SERVICE[Allow scoped online operation]
    MATCH -->|No| LOCK[Close current data; explicit account switch]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class OPEN,LOCAL,WORK,RETRY,LOCK local
    class BOUND,NETWORK,MATCH gate
    class ONLINE,AUTH,SERVICE cloud
```

The local unlock policy must address expired sessions, sign-out, server revocation while offline, app reinstall and shared-device access. Offline availability cannot prove current remote authorization. This gate must be resolved before production; do not turn a development preview into a production bypass.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed durable active workout lifecycle
    accDescr: Committed workout changes survive interruption. Timer state derives from persisted timestamps, and completed workouts enter history only after a successful transaction.
    READY[Select routine or exercises] --> START[Commit new active session]
    START --> ACTIVE[Record sets and persist transactions]
    ACTIVE --> TIMER[Persist rest start and duration]
    TIMER --> ACTIVE
    ACTIVE --> INTERRUPT[Background or process interruption]
    INTERRUPT --> RESUME[Load last committed state and timer timestamps]
    RESUME --> ACTIVE
    ACTIVE --> FINISH{Finish or discard?}
    FINISH -->|Finish| COMMIT[Validate and atomically complete session]
    COMMIT --> HISTORY[History and derived personal records]
    FINISH -->|Discard| CONFIRM[Explicit confirmation and durable state change]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class READY,START,ACTIVE,TIMER,INTERRUPT,RESUME,COMMIT,CONFIRM local
    class FINISH gate
    class HISTORY accent
```

Timers derive from stored timestamps and monotonic timing where applicable, not an assumed always-running background process. Define clock-change behavior and recompute safely after reopen. Completion/derived records must be idempotent; failed commits preserve the resumable session. Never claim a workout was saved from animation alone.


<a id="application-threat-model"></a>

## 08 / Application threat model

**Proposed application contracts, not deployed controls.** The repository attribution/security guard is a separate existing control and is not changed here. Assets are owner-scoped workout history, account sessions, recovery material and encrypted archives. Trust boundaries are device storage/memory, managed Auth, platform credential APIs and consented backup providers. A compromised OS or active unlocked process can expose plaintext; encryption does not eliminate that risk.

| Threat / boundary | Proposed mitigation | Future negative acceptance |
| --- | --- | --- |
| Shared-device or cross-account reads | Explicit owner binding, close prior handles/caches, enforce owner in adapters | Switched UUID, stale requests and mismatched database/key fail closed |
| Offline authorization ambiguity | Separately approved local unlock/revocation policy; deny online privileges on expired session | Offline reopen/sign-out/revocation policy tests; never claim remote revocation is instantly known offline |
| Token/key extraction or logs | Small secrets in approved platform storage; no credentials in SQLite, exports, UI errors or source | Inspect logs/backups, expiry/revocation and reinstall behavior on native devices |
| Database loss / migration / WAL leaks | Reviewed native encryption/key lifecycle, transactional migration and temporary-file cleanup | Wrong key, partial migration, low storage and OS backup/WAL inspection |
| Tampered / oversized restore | Authenticated bounded archive, format/schema checks and staged transactional replacement | Truncation, tamper, unsupported schema, decompression/resource limits and interrupted rollback |
| Key loss / rotation | User-controlled recoverability independent of Auth; explicit loss consequences and rotation design | Lost device/key, revoked provider and key-version recovery; login cannot recreate a lost archive key |
| Malicious provider / interrupted upload | Encrypt before upload, narrow consent, preserve prior success metadata | Partial upload, quota, cancellation and provider token revocation |
| Excessive personal data | Minimize collection; ADR-007 fields/resources remain unapproved pending privacy review | Retention/deletion/export and account-enumeration tests before collection |
| Dependency or release compromise | Pinned lockfile, compatibility/license/advisory review and independent source-bound checks | Review new SDK permissions, provenance and native behavior; lockfile alone is not vulnerability proof |

Owners must approve key recovery/rotation, local unlock, migration/adoption, deletion boundaries and privacy retention before implementation. No encryption algorithm, provider SDK or cloud resource is selected by this threat table. Public documentation must contain redacted evidence and synthetic examples only. Repository secrets remain governed by the existing [security contract](../security/COMMIT-ATTRIBUTION-GUARD.md); application work must not weaken it.

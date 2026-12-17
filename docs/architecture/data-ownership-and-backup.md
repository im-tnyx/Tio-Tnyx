<p><sub><strong>TNYX / DATA & RECOVERY / 03</strong></sub></p>

# Data ownership and backup

<kbd>DATA CONTRACTS</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>FUTURE FEATURES DEFERRED</kbd>

**Purpose:** define privacy boundaries and recoverable local data. **Status:** local primary data, Auth-only Supabase and encrypted user-controlled backups are approved requirements; PRODUCT-04 accepts account-optional production without changing Auth-only infrastructure authority. Mechanisms below are proposed/deferred; only appearance preferences currently persist.

[Product](../product/workout-app.md) · [Architecture and ADRs](mobile-foundation.md) · [Preview limits](../development/mobile-preview.md) · [Documentation design](../design/DOCUMENTATION_DESIGN.md)

## Contents

- [Ownership and authentication](#ownership-and-authentication)
- [Proposed local model](#proposed-local-model)
- [Backup and restore](#backup-and-restore)
- [Provider strategy](#provider-strategy)
- [Security and recovery decisions](#security-and-recovery-decisions)
- [Private account services](#private-account-services)
- [Local ownership and lifecycles](#local-ownership-and-lifecycles)
- [Guest-to-Registered migration](#guest-to-registered-migration)
- [Application threat model](#application-threat-model)

---

<a id="ownership-and-authentication"></a>

## 01 / Ownership and authentication

Current implementation persists only non-secret appearance preferences, owned technically by the [Theme README](../../apps/mobile/src/theme/README.md). The workout/account/backup contracts below are future requirements/proposals, not an implemented database. Appearance storage must not be treated as fitness persistence, credential storage or encryption evidence.

| Boundary | Proposed behavior |
| --- | --- |
| Workout data | Device SQLite owns sessions/exercises/sets; no workout payload in Supabase requests |
| Local identity | Stable opaque local owner ID for Guest or Registered; optional verified Auth binding, never identity inferred from email; DB isolation mechanism remains gated |
| Supabase identity | Registered identity derives from verified immutable Auth UUID; Guest needs no Auth account; binding requires separate consent/transaction |
| Preview-data adoption | Development-only data stays isolated; production adoption requires explicit approval and a transactional migration, never silent account merge |
| Offline | Guest core operations need no Auth/network; permitted bound-owner offline access follows its unlock policy; account services require verified credentials/authorization |
| Sign-out/switch | Stop account operations and clear appropriate credentials; local profile locking is separate from deletion |
| Deletion | Distinguish account, local workout and provider-backup deletion; explicit intent for each |

> [!WARNING]
> Intentional Guest Mode cannot unlock a previously bound registered owner. Offline availability is not proof of current server authorization. A device cannot immediately observe remote revocation offline. Local unlock and account-switch policies need Owner approval; cached Auth metadata must not grant server privileges.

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

Fresh-device restore requires accessible provider authorization, a valid compatible archive and its recovery material. Supabase login alone cannot recover the archive key. Validate registered ownership before binding restored data; an account UUID inside an archive is not proof of current account authorization. Guest archive rules below do not permit removing registered bindings or evading an existing owner lock. Cross-account import requires a separate approved migration policy.

Errors leave active data intact. Never copy an actively written SQLite file without handling transactions/WAL. Select a supported snapshot/export method during implementation. Keep temporary plaintext in app-private storage only as long as needed, clean it up on recovery, and never upload it.

Proposed archive: format/schema versions, source app/platform compatibility, stable local-owner ID, owner kind and optional registered binding metadata, timestamps, bounded manifest, authenticated encrypted payload and cryptographic parameters. Include only eligible local fitness profile, approved preferences and workout records. Exclude authoritative Supabase profile fields, account display caches, passwords, OTPs, session/provider credentials, raw recovery keys, telemetry and unrelated files. Archive access does not confer ownership of managed Auth credentials or cloud profile fields. Use maintained authenticated encryption; choose algorithm, KDF and parameter bounds in a later reviewed decision, not custom cryptography.

Restore authenticates and validates format, size, schema and ownership in temporary storage. Reject unsupported future schema, malformed paths, corruption and wrong keys before touching active data. Validate migrations, disk capacity and interruption recovery; replace atomically where supported with a rollback copy. Default proposal: explicit replacement of the selected permitted local owner, not silent merge or cross-device synchronization. Archive format compatibility is distinct from provider access: reject unsupported schema/native capabilities, keep source/destination versions visible and make no Android-to-iCloud portability promise.

---

### Guest backup/restore policy — proposed mechanisms

Accepted direction includes user-controlled encrypted recovery for Guest as well as Registered local records. Guest backup must not require a Supabase account; Google/Apple provider authorization is separate. Before implementation approve key/passphrase creation, recovery export, encryption/retention and an explicit recoverability check. No automatic cloud backup or provider connection occurs through Skip for now or account creation.

A guest archive carries authenticated guest-owner metadata, not a fabricated Auth UUID. On a fresh device, archive authentication plus provider authorization/recovery capability permits a proposed isolated Guest restore after explicit confirmation; preserve the archive owner ID unless a separately reviewed import remaps IDs. A registered archive still requires the matching verified account/unlock policy; changing mode or stripping metadata cannot authorize it. Existing-account import, owner collisions and cross-account transfer are separately gated; default is no merge. Never overwrite an active database before all checks and explicit confirmation succeed.

Define user-visible retention and deletion per provider; deleting the app/account does not guarantee backup deletion. Interrupted/concurrent uploads retain the last verified success and reconcile before retry; partial files are never offered as successful backups. Keys require loss/rotation/revocation tests independent of Auth and provider tokens. Losing a Guest device without a usable archive and recovery capability may cause unrecoverable loss; no guaranteed recovery or zero-failure promise.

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
> **Proposed boundary expansion — not accepted infrastructure.** The current approved Supabase boundary is Auth-only. This V3 account schema, private bucket and lifecycle contract require explicit Owner acceptance of ADR-007. No workout or fitness record may be uploaded. DOB/calculation sex cloud necessity and any required collection remain unapproved; optional mobile also adds personal-data risk; resolve minimization, eligibility, retention and deletion before creating resources.

| Owner | Canonical data |
| :--- | :--- |
| Supabase Auth | Immutable User UUID, email, managed password credentials, verification/session state and managed account/auth timestamps |
| Proposed `public.profiles` | `id` (Auth UUID), `username`, `full_name`, `date_of_birth`, `calculation_sex`, `mobile_number`, `avatar_url`, `created_at`, `updated_at` |
| Proposed `account_entitlements` | `user_id`, server-controlled `plan_tier` default `FREE`; no billing or premium features |
| Proposed `account_client_snapshot` | `user_id`, `platform`, `os_version`, `app_version`, `app_build`; replace latest necessary context, no event history |
| Proposed private avatar bucket | Optional owner-owned image; initials rendered locally by default |
| Proposed lifecycle authority | Server-owned activation/incomplete state; storage representation and minimal enforcement mechanism require review |

`profiles.id` is a proposed immutable foreign/primary key to the Auth user. PRODUCT-04 previously proposed username/full_name for private profile completion. Mandatory Username completion is superseded by [Owner-selected optional Username Option C](mobile-foundation.md#identity-policy-deferral); it is not required for Signup, Login, Account Ready or Guest use. Full Name and other private-profile proposals remain separately gated, distinct from authentication and local workout access. DOB/calculation sex placement, necessity and requiredness remain privacy/age decisions, not mandatory account activation inputs; optional Health Concerns is never an activation requirement. Nullable/incomplete representation must be decided before DDL. Mobile and Avatar remain optional. No email, password, OTP or session token is duplicated in profiles. Mobile is optional contact data, not a verified phone factor. Name initials need no image resource.

Keep `avatar_url` as a private object locator contract, not a permanent public URL or persisted expiring signed URL; finalize naming before schema approval. Downloads use authorized private access or bounded signed access. Validate ownership, MIME/content, size and metadata; use upload-new → verify → update reference → cleanup-old with retry and orphan handling. Client deletion must not remove another account's object. No Google photo import without separate consent/design approval. [Storage access policies](https://supabase.com/docs/guides/storage/security/access-control) are operation-specific; a private bucket alone is not a complete upload/replacement/deletion policy.

Historically V3 proposed Username, Full Name, DOB and calculation sex as required for completed onboarding. That requirement is superseded for PRODUCT-04 as described above; the table lists candidate fields, not collection authority. Account profile fields are an account subset proposal, not permission to upload local fitness measurements. DOB/calculation sex may be read into a local calculation context only under the accepted minimization design; retain one canonical cloud owner if that extension is approved, and avoid conflicting editable copies. This privacy trade-off is an explicit Owner decision.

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

Registered owners need verified, owner-scoped edit/export/delete controls for their personal profile, with read-only server-managed identity, activation and entitlement fields. Guest has no cloud profile. These operations/resources require explicit ADR-007/infrastructure approval and privacy review; no client receives privileged credentials. Local fitness export and cloud-account export are separate products.

A non-authoritative registered display cache may be proposed only for necessary UI fields after ADR-007 approval, tagged with verified Auth UUID, source version and bounded expiry. It is read-only derived data, never a second editable profile, offline authorization proof or archive payload. Clear it and cancel in-flight responses on sign-out/account switch; reject stale UUID/session epochs. DOB/sex calculation context requires separate minimization approval and must not become a duplicate authoritative local account record. Guest calculations cannot silently invent those fields.

Client snapshot is purpose-limited and collected only when necessary in authenticated account flows; no heartbeat, device fingerprint, ad identifier, location or workout telemetry. A single latest row cannot identify multiple devices or manage sessions. Prefer omitting the table if support need is not demonstrated; no new required onboarding input is added.

**Current PRODUCT-04 lifecycle boundary:** Auth enrollment, proposed account-profile completion and local workout/personalization readiness are independent. Server-owned activation and entitlements govern only approved account capabilities, not Guest/manual recording, and cannot require optional health answers. Local readiness is validated locally; a remote server cannot prove a durable local save. Registration/recovery retries must reconcile their own partial states without re-running fitness setup or duplicating accounts.

### Historical V3 lifecycle proposal — not current Home prerequisites

This original diagram and paragraph are preserved as historical V3 proposal evidence. Their combined account/local readiness gate does not govern PRODUCT-04 Guest access or account activation.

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
| Fitness profile | Units, height/body-weight records and history, activity level and fitness goal; independent of Auth/profile completion |
| Shared workout preferences | Gym Access, Equipment, Experience Level, Focus Areas, Training Days, Workout Duration and Workout Split; validation belongs to [product](../product/workout-app.md#workout-preferences) |
| Optional training context | Approved Special Event context; Health Concerns only after separate privacy/encryption/retention/export/deletion approval |
| Training design | Exercise Library/user-created exercises, Workout Plans, programs and routines with stable provenance/versioned definitions |
| Active training | Workout sessions, sets/reps/load/duration, rest timer and resumable active state |
| History and progress | Completed sessions, personal records and derived local progress analytics |
| App state | Local preferences, non-secret onboarding resume/completion checkpoints, opaque local owner identity, optional verified account binding and schema version |

No plaintext password, OTP, session credential or recovery key belongs in SQLite. Use a separately approved secure credential/key facility; encryption mechanisms remain gated. The proposed account display cache above is derived UI data, not a canonical local copy of Supabase profile fields.

Use stable generated IDs before Auth exists; later bind a local owner to one verified Auth UUID through an explicit transaction. Never infer ownership from email or current screen. Bind only after verified authentication and collision/ownership checks; keys, DB paths and cached data must resolve to the same owner. Switching accounts clears memory/cursors and closes the prior database before opening another. Development-preview data is isolated; adopting it requires explicit consent and reviewed migration. Never silently rebind an existing production database.

Evaluate Expo SQLite plus Drizzle versus direct SQL at the persistence slice. Migrations must be versioned and recoverable; keep constraints/transactions in the durable store, not only Zustand/UI. SQLCipher needs a native build and proof that the database is encrypted and opens only with the correct key; test cold reopen, wrong-key failure, migration and WAL/temp/OS-backup behavior. Expo Go cannot certify it. No dependency or encryption mechanism is installed by this document.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed Guest and Registered offline owner access
    accDescr: Guest uses only its local owner without Supabase Auth. Registered data stays bound and locked by its approved policy. Account services require verified identity; provider backups use separate authorization.
    OPEN[Reopen app] --> OWNER{Known local owner?}
    OWNER -->|No| SETUP[Distinct Guest setup or elected Sign In]
    OWNER -->|Yes| KIND{Guest or Registered?}
    KIND -->|Guest| GUEST[Open only permitted guest data]
    KIND -->|Registered| BOUND{Bound owner unlock permitted?}
    BOUND -->|No| LOCK[Keep registered data locked]
    BOUND -->|Yes| LOCAL[Open only bound data]
    GUEST --> NETWORK{Account service requested?}
    LOCAL --> NETWORK
    NETWORK -->|No| WORK[Continue local workout]
    NETWORK -->|Yes| AUTH[Elect Sign In or verify managed session]
    AUTH -->|Failure| RETRY[Deny account service and retain prior owner]
    AUTH -->|Success| MATCH{Verified UUID matches binding?}
    MATCH -->|Yes| SERVICE[Authorize only scoped account operation]
    MATCH -->|No or unbound| REVIEW[Explicit switch or consented import decision]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class OPEN,GUEST,LOCAL,WORK,RETRY,LOCK,SETUP local
    class OWNER,KIND,BOUND,NETWORK,MATCH,REVIEW gate
    class AUTH,SERVICE cloud
```

The local unlock policy must address expired sessions, sign-out, server revocation while offline, app reinstall and shared-device access. Offline availability cannot prove current remote authorization. This gate must be resolved before production. Intentional Guest access is restricted to its own owner; selecting Guest after sign-out cannot release a previous registered owner’s lock. Provider backup consent is independent of the account-service branch above. No current development guard or storage implementation changes here.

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


<a id="guest-to-registered-migration"></a>

## Guest-to-Registered ownership transition

**Proposed mechanism under accepted PRODUCT-04 direction; not implemented.** Guest → Create Account → Verify Auth Identity → Review Existing Local Data → Explicit Consent → Transactional Local Ownership Binding → Registered Home. Existing-account Sign In has a distinct import/switch decision, not automatic guest adoption.

1. Allocate a stable opaque local owner before signup; existing record IDs stay stable. No anonymous Supabase account is fabricated. Registration changes neither record ownership nor storage merely by creating an Auth session.
2. Resolve the verified immutable Auth UUID and current session/owner generation, not an email, request-body ID or cached display field. Review which guest owner/data will be linked and the exact target account; consent must be explicit and cancellable.
3. Proposed binding adds one account reference to the existing local owner; it is not a bulk reassignment/merge of workout IDs. In one local transaction, verify the owner is still unbound (or already identically bound for idempotent resume), reject another binding/session epoch, record operation identity and completion checkpoint, and commit atomically. DB/key isolation and uniqueness constraints require schema approval.
4. Auth/signup and a local transaction are not distributed-atomic. Cancellation, sign-in/verification failure, denied consent, storage-full or process termination leaves the guest database and durable setup intact. Reconcile the stored binding/operation after restart before retry; never duplicate workouts or silently discard data. An account/session may exist while local binding is incomplete; represent that state honestly and require renewed identity validation before resuming.
5. When the account already has local data or an existing binding, default to keeping owners separate. Offer a reviewed explicit import/switch decision; no automatic merge, overwrite, reset or cloud upload. Cross-account transfer/adoption and rollback rules need a separate approved migration policy. Preserve the source until a verified permitted transfer completes.

| Action | Required ownership effect |
| --- | --- |
| Signup cancelled / Sign In fails | Keep prior Guest owner/data; show retry/cancel. No implicit account deletion or binding |
| Sign Out | Clear appropriate account credentials/display caches, cancel requests and lock bound data under the approved policy; never relabel it Guest |
| Account Switch | Close prior DB handles/cursors and clear owner memory/cache before opening only the verified permitted owner; reject stale callbacks |
| Continue as Guest | Create/select a distinct permitted Guest owner; never bypass a registered lock |
| Delete Local Data | Explicit owner-specific confirmation/export or usable-backup warning; separate from Auth and provider deletion |
| Delete Account | Verified authorized account lifecycle; separately explain local and backup disposition, no assumed cascade |
| Delete Backup | Explicit provider-specific action and retention result; does not sign out or delete local records |

Guest data preservation does not authorize opening a previous owner’s locked database. Linking uploads no workout/fitness payload; only separately approved account form fields may reach proposed private services. Development-preview data has a separate adoption policy and cannot be silently treated as production Guest data.

<a id="application-threat-model"></a>

## 08 / Application threat model

**Proposed application contracts, not deployed controls.** The repository attribution/security guard is a separate existing control and is not changed here. Assets are owner-scoped workout history, account sessions, recovery material and encrypted archives. Trust boundaries are device storage/memory, managed Auth, platform credential APIs and consented backup providers. A compromised OS or active unlocked process can expose plaintext; encryption does not eliminate that risk.

| Threat / boundary | Proposed mitigation | Future negative acceptance |
| --- | --- | --- |
| Shared-device or cross-account reads | Explicit owner binding, close prior handles/caches, enforce owner in adapters | Switched UUID, stale requests and mismatched database/key fail closed |
| Guest signup/adoption race | Explicit consent, verified UUID/session epoch and atomic idempotent local binding | Cancelled/failed signup, wrong/stale UUID, existing-account collision and interrupted commit preserve both owners |
| Guest restore/lock bypass | Authenticated owner-kind metadata, matching registered access and isolated Guest restore | Wrong key, tampered kind/binding, foreign account and local-owner collision cannot open/replace locked data |
| Sensitive optional context | Separate consent/minimization/encryption/retention/export/deletion review; no Auth/analytics/AI sharing | Refusing health answers still permits local recording and does not deny account activation |
| Offline authorization ambiguity | Separately approved local unlock/revocation policy; deny online privileges on expired session | Offline reopen/sign-out/revocation policy tests; never claim remote revocation is instantly known offline |
| Token/key extraction or logs | Small secrets in approved platform storage; no credentials in SQLite, exports, UI errors or source | Inspect logs/backups, expiry/revocation and reinstall behavior on native devices |
| Database loss / migration / WAL leaks | Reviewed native encryption/key lifecycle, transactional migration and temporary-file cleanup | Wrong key, partial migration, low storage and OS backup/WAL inspection |
| Tampered / oversized restore | Authenticated bounded archive, format/schema checks and staged transactional replacement | Truncation, tamper, unsupported schema, decompression/resource limits and interrupted rollback |
| Key loss / rotation | User-controlled recoverability independent of Auth; explicit loss consequences and rotation design | Lost device/key, revoked provider and key-version recovery; login cannot recreate a lost archive key |
| Malicious provider / interrupted upload | Encrypt before upload, narrow consent, preserve prior success metadata | Partial upload, quota, cancellation and provider token revocation |
| Excessive personal data | Minimize collection; ADR-007 fields/resources remain unapproved pending privacy review | Retention/deletion/export and account-enumeration tests before collection |
| Dependency or release compromise | Pinned lockfile, compatibility/license/advisory review and independent source-bound checks | Review new SDK permissions, provenance and native behavior; lockfile alone is not vulnerability proof |

Owners must approve key recovery/rotation, local unlock, migration/adoption, deletion boundaries and privacy retention before implementation. No encryption algorithm, provider SDK or cloud resource is selected by this threat table. Public documentation must contain redacted evidence and synthetic examples only. Repository secrets remain governed by the existing [security contract](../security/COMMIT-ATTRIBUTION-GUARD.md); application work must not weaken it.

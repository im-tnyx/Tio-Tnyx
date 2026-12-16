<p><sub><strong>TNYX / PRODUCT / 01</strong></sub></p>

# TNYX product requirements

<kbd>PRODUCT DIRECTION</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>FUTURE FEATURES DEFERRED</kbd>

**Purpose:** define the workout product boundary and acceptance model. **Status:** approved direction; detailed MVP behavior is proposed. **Delivery:** Stage 3 Core Theme/shared UI/Appearance controls and device-local appearance preferences are implemented and published; workout/account/backup functionality remains deferred. This refinement is documentation only.

[Repository](../../README.md) · [Architecture](../architecture/mobile-foundation.md) · [Data ownership](../architecture/data-ownership-and-backup.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [V3 decision boundary](#v3-decision-boundary)
- [Approved direction](#approved-direction)
- [Proposed MVP and journeys](#proposed-mvp-and-journeys)
- [Quality requirements](#quality-requirements)
- [Delivery roadmap](#delivery-roadmap)
- [Open product decisions](#open-product-decisions)
- [Production onboarding](#production-onboarding)
- [App-first implementation order](#app-first-implementation-order)
- [Product acceptance ownership](#08--product-acceptance-ownership)

<a id="v3-decision-boundary"></a>

> [!IMPORTANT]
> **V3 direction and approval boundary.** The Owner requests account-required production onboarding, TypeScript and authoritative local SQLite. These refine earlier product proposals. Supabase private profiles, entitlements, client context and avatar storage are **proposed boundary expansion**, awaiting separate Owner acceptance. The existing accepted Supabase boundary remains Auth-only until that decision. The Stage 2 shell and Stage 3 Core Theme are implemented; [DOC-03](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) subsequently reconciled documentation. SQLite persistence, production Auth and all private account resources remain deferred.

---

<a id="approved-direction"></a>

## 01 / Approved direction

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

---

<a id="proposed-mvp-and-journeys"></a>

## 02 / Proposed MVP and journeys

These flows require product approval before implementation. The initial foundation will implement only an honest starter Home Screen, not mock workout functionality.

| Journey | Proposed behavior | Future acceptance example |
| --- | --- | --- |
| First use | V3 production direction requires an account and completed onboarding | First registration is online; same-account offline reopen follows the approved local-unlock policy |
| Record | Select exercise, add sets/reps/load or duration, finish | Valid entries persist; invalid values produce actionable messages |
| Resume | Recover unfinished session after backgrounding/process termination | Last committed entries survive; no duplicate session |
| History | List completed sessions and open details | Saved values and units match the session |
| Backup/restore | Explicit consent, progress, validation and confirmation | Wrong key, corruption or download failure leaves current data intact |
| Profile/account change | Explicit ownership boundary | No profile silently inherits another profile's workouts |

Proposed navigation: **Home → workout session → completion**, **History → session detail**, **Settings → profile/account/backup**. This map does not authorize unused screens. Routine templates and exercise-catalog provenance will be resolved in later slices.

---

<a id="quality-requirements"></a>

## 03 / Quality requirements

The journey below is proposed; interruption recovery relies on committed local data, not network availability.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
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

    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class HOME,RESUME,START,RECORD,SAVED local
    class HISTORY accent
    class CHOICE gate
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

---

<a id="delivery-roadmap"></a>

## 04 / Delivery roadmap

| Stage | Outcome | Gate |
| --- | --- | --- |
| 1 — historical | Docs and clean PR-based App positive evidence | Authorized; no app coding/install |
| 2 — implemented development shell | pnpm/Turbo, Router, strict TS and starter Home | Signed publication verified; usable tunnel and Owner device acceptance pending |
| 3 — implemented Core Theme | Monochrome modes, accents/fonts/material fallback and appearance-only preferences | Signed publication verified; F01/F02 and Owner native/visual acceptance remain open |
| Later: workout slice | SQLite-backed recording/resume/history | Separate product/persistence approval |
| Later: identity | Auth, profile isolation and session management | Account lifecycle, offline unlock and secure binding decisions |
| Later: recovery | Encrypted backups and provider-specific builds | Key lifecycle, migration/corruption/device tests |

No stage automatically authorizes a merge, release, cloud resource or later feature.

---

<a id="open-product-decisions"></a>

## 05 / Open product decisions

| ID | Proposal requiring approval |
| --- | --- |
| P-01 | Earlier guest-first proposal replaced by V3 account-required production direction; development-only isolated preview is allowed after implementation approval |
| P-02 | Development-preview data must never silently become production account data; approve adoption/export/discard policy |
| P-03 | Exercise types, units, catalog source and routine scope |
| P-04 | Manual/scheduled backup, retention, provider mapping and cross-platform transfer |
| P-05 | Separate sign-out, local deletion, backup deletion and account deletion |
| P-06 | Representative devices and measurable performance/accessibility criteria |

Record accepted decisions in their owning document and task receipt; a checkpoint cannot grant implementation authority.

---

<a id="production-onboarding"></a>

## 06 / Production onboarding

**Intended experience, not implemented.** The screen order below is canonical. Mobile is the only optional input in this required sequence. Avatar upload is optional later, with no mandatory avatar screen. Full Name has its own screen.

| Screen | Input / completion contract |
| :--- | :--- |
| 01–03 · Splash → Welcome → Email Address | Welcome offers Get Started / Log In; validate email without exposing account existence |
| 04–05 · Six-digit Email OTP → Create Password | Verified signup purpose before password enrollment; provider feasibility remains a security gate |
| 06 · Account Setup | Username required; Mobile optional on this screen |
| 07–09 · Full Name → Date of Birth → Sex | Each required; age eligibility, sex options and inclusive calculation behavior require product/privacy review |
| 10–12 · Units → Height → Current Weight | Metric / Imperial; validate and normalize values without losing display preference |
| 13–14 · Activity Level → Goal | Both required; Goal offers Lose / Maintain / Gain; no nutrition or coaching functionality implied |
| 15–16 · Final Setup → Home | Verified durable completion before success state |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Intended production onboarding screens
    accDescr: All account and fitness inputs are required except Mobile within Account Setup. Full Name has a separate screen. Final Setup leads to Home only after verified saves.
    SPLASH[Splash] --> WELCOME[Welcome: Get Started / Log In]
    WELCOME --> EMAIL[Email Address]
    EMAIL --> OTP[Six-digit Email OTP]
    OTP --> PASSWORD[Create Password]
    PASSWORD --> ACCOUNT[Account Setup: Username + optional Mobile]
    ACCOUNT --> NAME[Full Name]
    NAME --> DOB[Date of Birth]
    DOB --> SEX[Sex]
    SEX --> UNITS[Units: Metric / Imperial]
    UNITS --> HEIGHT[Height]
    HEIGHT --> WEIGHT[Current Weight]
    WEIGHT --> ACTIVITY[Activity Level]
    ACTIVITY --> GOAL[Goal: Lose / Maintain / Gain]
    GOAL --> FINAL[Final Setup]
    FINAL --> HOME[Home]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class SPLASH,WELCOME,EMAIL,PASSWORD,ACCOUNT,NAME,DOB,SEX,UNITS,HEIGHT,WEIGHT,ACTIVITY,GOAL local
    class OTP,FINAL gate
    class HOME accent
```

**Final Setup visual contract.** Center the circular progress indicator and current operation label. Compute progress from completed, verifiable tasks divided by the known required tasks; never animate an invented percentage. For unknown-duration provider work use indeterminate progress. Checkmark and “You're all set!” appear only after local transactional saves, required remote acknowledgements and persisted completion state. A partial failure preserves the resume checkpoint and offers retry. No distributed atomicity is claimed; retries must be idempotent.

**Returning account:** Email → Password → Account verification → Safe local data access → Home. A persisted same-account session may reopen offline under the reviewed unlock policy; first signup/recovery require connectivity. An expired refresh path never grants online privileges or another account's local data.

**Forgot Password:** Email confirmation → Recovery OTP → New Password → Successful reset → Sign In. It uses a separate purpose and route from signup or normal login. Exact provider constraints belong to [security feasibility](../architecture/mobile-foundation.md#authentication-security-feasibility).

Persist non-secret onboarding checkpoints locally and resume after interruption. Never persist the password or OTP. Server-owned lifecycle state confirms account completion; a local screen index cannot activate an account. If approved cloud services are unavailable, retain incomplete state and explain retry rather than silently skipping required saves.


---

<a id="app-first-implementation-order"></a>

## 07 / App-first implementation order

Each slice needs its own bounded implementation approval. Production Auth and cloud integration are not prerequisites for developing an isolated local workout experience. Backend-free development permits no fake authentication, billing, synchronization or misleading production save success. Once implemented, production fitness persistence uses approved real local storage. Architecture owns the [backend-free boundary](../architecture/mobile-foundation.md#backend-free-development); development documentation owns [test-only adapter evidence limits](../development/mobile-preview.md#testing-strategy).

| Order | Slice | Observable exit |
| :--- | :--- | :--- |
| 01 | Expo and Monorepo Foundation | Reproducible install, Router/Home and device preview |
| 02 | App Design System and Navigation | Accessible components and honest empty/error states |
| 03 | Local Database Foundation | Stable IDs, transactions, migrations and ownership contract |
| 04 | Exercise Library | Provenance, search and persisted exercises |
| 05 | Workout Builder | Persisted ordered routines/programs |
| 06 | Active Workout Engine | Durable sets, rest timer and interruption recovery |
| 07 | Workout History and Progress | Accurate history, personal records and local analytics |
| 08 | Authentication | Separately verified signup/login/recovery and session persistence |
| 09 | Account Profile and Onboarding | Approved privacy schema and resumable required inputs |
| 10 | Secure Local Account Binding | Same-account access and explicit preview-data disposition |
| 11 | Encrypted Backup and Restore Engine | Versioned archives, key recovery and corruption-safe restore |
| 12 | Google Drive and iCloud Integration | Provider consent, real-device/native validation |
| 13 | Native Security Validation | SQLCipher verification, storage/OS backup and abuse acceptance |
| 14 | Production Release | Account-required gate and separately approved release acceptance |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: App-first delivery roadmap
    accDescr: Local app slices precede authentication and account binding. Recovery and native security validation precede the production release gate.
    FOUNDATION[01–02 Foundation and design] --> LOCAL[03–05 Database, exercises and builder]
    LOCAL --> WORKOUT[06–07 Active workout, history and progress]
    WORKOUT --> AUTH[08–10 Auth, onboarding and account binding]
    AUTH --> RECOVERY[11–12 Encrypted recovery and providers]
    RECOVERY --> SECURITY[13 Native security validation]
    SECURITY --> RELEASE[14 Production release approval]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class FOUNDATION,LOCAL,WORKOUT local
    class AUTH,RECOVERY cloud
    class SECURITY gate
    class RELEASE accent
```

Define opaque local owner IDs and versioned migration contracts in slice 03. Development-only profiles use synthetic data in an isolated build/storage namespace. Never ship a production skip-login flag; validate release configuration and fail closed. Production onboarding fitness inputs remain required even though earlier development slices can be tested without accounts.


## 08 / Product acceptance ownership

Core Theme direction in ADR-011 is accepted and implemented; its native/visual acceptance remains pending. Further App Shell/navigation work and ADR-010 adoption need separate bounded approval. Persistence follows as a separate slice with ownership/migrations; it is not implicit in this refinement. Screen order is an intended experience, while OTP-first enrollment, required sensitive fields and private account storage remain feasibility/privacy decisions. No proposal overrides Auth-only authority.

| Product state | Required future evidence |
| --- | --- |
| Empty training history | Honest empty state and meaningful next action, no fabricated workouts |
| Invalid or interrupted recording | Validation feedback, last durable state and retry; no duplicate completion |
| Offline reopen | Same-owner access under the separately accepted unlock policy; no privilege inferred from cached screen state |
| Account switch / restore | Correct owner isolation, explicit confirmation and safe rollback |
| Appearance / access | Light/Dark/System, screen reader, large text, reduced motion and small-screen review on Android/iOS |

Detailed test ownership belongs to the [testing strategy](../development/mobile-preview.md#testing-strategy), feature responsibilities to [ADR-010](../architecture/mobile-foundation.md#feature-architecture), and failure/security boundaries to [data ownership](../architecture/data-ownership-and-backup.md#application-threat-model).

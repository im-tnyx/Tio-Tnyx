<p><sub><strong>TNYX / ARCHITECTURE / 02</strong></sub></p>

# Mobile foundation architecture

<kbd>STAGE 1</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>IMPLEMENTATION DEFERRED</kbd>

**Purpose:** evaluate a minimal mobile foundation and record consequential decisions. **Status:** React Native/Expo direction approved; detailed stack and implementation proposed. **Scope:** Stage 1 documentation only.

[Product](../product/workout-app.md) · [Data ownership](data-ownership-and-backup.md) · [Preview](../development/mobile-preview.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Boundaries](#boundaries)
- [Technology evaluation](#technology-evaluation)
- [Version evidence](#version-evidence)
- [Architecture decision records](#architecture-decision-records)
- [Validation strategy](#validation-strategy)
- [V3 account boundary](#v3-account-boundary)
- [Authentication security feasibility](#authentication-security-feasibility)

---

<a id="boundaries"></a>

## 01 / Boundaries

**Accepted baseline boundary.** The V3 private account extension is shown separately in [ADR-007](#v3-account-boundary); this baseline diagram retains Auth-only scope.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed module dependencies and trust boundaries
    accDescr: Workout processing and primary data stay on the device. Only authentication reaches Supabase and encrypted backup archives reach providers.
    subgraph DEVICE[Device boundary]
    UI[Expo Router screens] --> UC[Workout use cases]
    UC --> DOMAIN[Domain rules]
    UC --> REPO[Local repository interfaces]
    REPO --> DB[(Device SQLite)]
    UI --> PROFILE[Profile and account boundary]
    PROFILE --> AUTH[Authentication adapter]
    AUTH --> SECURE[SecureStore adapter]
    UI --> BACKUP[Backup and restore use cases]
    DB --> SNAPSHOT[Consistent snapshot]
    SNAPSHOT --> BACKUP
    BACKUP --> CRYPTO[Authenticated encryption]
    CRYPTO --> PROVIDER[Backup provider adapter]
    end
    subgraph REMOTE[CLOUD · limited purposes]
    SUPABASE[Supabase Auth]
    CLOUD[Google Drive or iCloud]
    end
    AUTH -->|Auth requests only| SUPABASE
    PROVIDER -->|Encrypted archives only| CLOUD

    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class UI,UC,DOMAIN,REPO,DB,PROFILE,AUTH,SECURE,SNAPSHOT,BACKUP,PROVIDER local
    class CRYPTO accent
    class SUPABASE,CLOUD cloud
    style REMOTE fill:#172554,stroke:#93c5fd,color:#fafafa
    style DEVICE fill:#18181b,stroke:#bef264,color:#fafafa
```

This is a future boundary map, not installed infrastructure. Workout use cases must not call Supabase/provider APIs. Providers receive encrypted archives only; snapshot consistency, restore and key recovery belong to [data ownership](data-ownership-and-backup.md).

Proposed Stage 2 layout:

```text
apps/mobile/
  app/                 # Router layout and Home only initially
  src/                 # Components/features only as implemented
  assets/              # Required local app assets
  package.json
  tsconfig.json
docs/                  # Canonical product/architecture/development docs
package.json
pnpm-workspace.yaml
pnpm-lock.yaml
turbo.json
```

Extract `packages/` only for real shared code. Keep routes thin once use cases exist. Avoid unused repositories/stores/adapters; Stage 2 must not scaffold complete auth, persistence or backup to match the diagram.

---

<a id="technology-evaluation"></a>

## 02 / Technology evaluation

| Technology | Proposed disposition | Alternative / reason |
| --- | --- | --- |
| React Native + Expo | Approved product foundation | Bare RN adds native setup without current benefit |
| TypeScript + Expo Router | Stage 2 strict types/minimal routing | Manual navigation viable; Router follows Expo's supported path |
| pnpm Workspaces | Stage 2 one lockfile, pinned manager | npm workspaces viable; pnpm is the requested proposal |
| Turborepo | Stage 2 small local task graph; no remote cache | pnpm-only scripts simpler for one app; keep Turbo minimal |
| Expo SQLite | Deferred to persistence slice | Custom DB bridge unnecessary without measured need |
| Drizzle ORM | Typed schema/migrations proposed; deferred | Direct SQLite SQL is a simpler alternative to evaluate |
| Zustand | Defer until shared transient state needed | React state sufficient for starter Home |
| Supabase Auth | Accepted Auth-only baseline; V3 private account services proposed | No workout database or sync; private account Storage needs separate acceptance |
| SecureStore | Small credentials/key material; deferred | Not a workout store or sole recoverable key copy |
| Google Drive / iCloud | Approved destinations; integration deferred | Provider consent/native capability spike required |
| Expo EAS | Future cloud native-build option; deferred | No resource, build, deployment or paid service authorized now |

Expo's [monorepo guide](https://github.com/expo/expo/blob/main/docs/pages/guides/monorepos.mdx) supports workspace discovery and modern pnpm isolated installs. Use Metro defaults; alter hoisting only for demonstrated failures. Avoid duplicate React/RN versions. [Turborepo](https://turborepo.com/docs/getting-started/add-to-existing-repository) orchestrates tasks, not an app backend.

---

<a id="version-evidence"></a>

## 03 / Version evidence

Read-only planning snapshot, **2026-12-15 UTC**; not a tested lockfile:

| Component | Observed template baseline |
| --- | --- |
| Stable Expo | SDK 58; `expo ~58.1.3` |
| React / React Native | `19.3.0` / `0.88.2` |
| Expo Router | `~58.1.0` |
| TypeScript | `~6.0.3` |
| Codespace tools | Node `24.22.2`, pnpm `12.16.1` |

Sources: [published template 58.0.39](https://registry.npmjs.org/expo-template-default/58.0.39), [Expo 58.1.3 metadata](https://registry.npmjs.org/expo/58.1.3), [official docs versions](https://github.com/expo/expo/blob/main/docs/package.json). Expo's development repo also contains SDK 59 beta/next work; do not mistake it for the stable baseline. Availability is not a package security audit or tested project compatibility.

> [!IMPORTANT]
> At implementation approval, recheck official support and the Owner's Expo Go SDK. Select one compatible set, pin tools, create the lockfile, then run compatibility/bundle checks. Do not independently upgrade React Native or TypeScript to registry `latest`. No dependency is installed by this document.

---

<a id="architecture-decision-records"></a>

## 04 / Architecture decision records

Records remain here until size/ownership justifies a separately approved ADR file.

Records documented on 2026-12-15. ADR-001 derives from the Owner's Stage 1 approval recorded in the [active task](../../.ai/tasks/active/phase-1-mobile-foundation.md); its approval date was not recorded. ADR-002 through ADR-006 are proposals dated 2026-12-15.

| ADR | Status | Decision / alternatives | Consequences and gate |
| --- | --- | --- | --- |
| ADR-001: runtime | **Accepted requirement** | Owner-approved React Native/Expo, local-first Android/iOS, Auth-only Supabase | Does not authorize installation, all libraries or resources |
| ADR-002: workspace | **Proposed** | pnpm + minimal Turbo versus pnpm-only scripts | Reproducibility first; one app, no empty packages/remote cache |
| ADR-003: persistence | **Proposed / deferred** | SQLite; Drizzle versus direct SQL | Real schema, migration and encryption validation required |
| ADR-004: identity | **Superseded proposal / deferred** | Earlier guest-first proposal replaced by V3 production account requirement | Retain independent local owner IDs; decide preview migration, offline unlock and deletion |
| ADR-005: recovery | **Proposed / deferred** | Encrypted versioned archives; keys independent of Auth tokens | Key-loss/rotation design and provider feasibility; login alone cannot restore |
| ADR-006: preview | **Proposed** | Expo Go Home now; development builds for native needs | Tunnel does not prove offline cold-start or production encryption |

---

<a id="validation-strategy"></a>

## 05 / Validation strategy

Stage 1: existing 560 regressions, governance/links/whitespace, eight-path review, exact-range attribution/integrity, genuine App source/head verification and independent read-only review retries.

Stage 2 proposal: frozen install, strict typecheck, lint/format, `expo install --check`, pinned Expo Doctor, Android/iOS JS exports, actual tunnel and meaningful Home checks. Owner device verification is separate. Later slices need interruption, isolation, invalid-data, migration, corruption and key-loss tests.

All `.github/workflows/**` are protected; no new app workflow is authorized. Existing foundation CI does not validate future app code. Report Codespace app checks explicitly until a separately approved hosted app CI path exists. Green docs do not authorize implementation or merge.

---

<a id="v3-account-boundary"></a>

## 06 / V3 account boundary

**Proposed ADR-007 · 2026-12-15 · Awaiting Owner acceptance.** Extend Supabase from Authentication only to narrowly scoped private account metadata and optional avatars. Alternative: retain Auth-only and keep account metadata local. The extension enables cross-install account setup but introduces sensitive personal-data storage, RLS, lifecycle operations and provider cost. No workout/fitness storage or synchronization is permitted. Account-owned mobile/DOB/sex fields need necessity, retention and age/privacy review before acceptance. No schema, bucket, endpoint or resource is created here.

The earlier accepted ADR-001 remains the authority until this expansion is explicitly accepted. The [data boundary](data-ownership-and-backup.md#private-account-services) owns the proposed fields and access rules. This diagram shows the proposed extension only.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed complete system and security boundaries
    accDescr: Device owns all fitness and workout data. Supabase owns authentication and only the proposed private account subset. Personal cloud providers receive encrypted archives.
    subgraph DEVICE[DEVICE · local authority]
      UI[Router and feature screens] --> USE[Workout use cases]
      USE --> SQL[(SQLite / future verified SQLCipher)]
      UI --> SESSION[Session and account-binding adapter]
      SESSION --> KEYS[SecureStore: session and key material]
      SQL --> ARCHIVE[Versioned encrypted archive]
    end
    subgraph ACCOUNT[SUPABASE · proposed account services]
      AUTH[Managed Auth]
      PROFILE[Private profile / lifecycle]
      ENT[Server-owned FREE entitlement]
      CLIENT[Latest necessary client context]
      AVATAR[Private optional avatar]
    end
    subgraph BACKUP[PERSONAL CLOUD · provider authorization]
      DRIVE[Android: Google Drive]
      ICLOUD[iOS: iCloud]
    end
    SESSION -->|Auth only under accepted baseline| AUTH
    SESSION -.->|Only after boundary approval| PROFILE
    SESSION -.-> ENT
    SESSION -.-> CLIENT
    SESSION -.-> AVATAR
    ARCHIVE -->|Encrypted bytes| DRIVE
    ARCHIVE -->|Encrypted bytes| ICLOUD
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class UI,USE,SQL,SESSION,KEYS local
    class ARCHIVE accent
    class AUTH,PROFILE,ENT,CLIENT,AVATAR,DRIVE,ICLOUD cloud
    style DEVICE fill:#18181b,stroke:#bef264,color:#fafafa
    style ACCOUNT fill:#172554,stroke:#93c5fd,color:#fafafa
    style BACKUP fill:#172554,stroke:#93c5fd,color:#fafafa
```

**Proposed ADR-008 · 2026-12-15.** Account-required production, isolated app-first development. No production local-access bypass. Alternative guest-first product is superseded as a proposal; secure same-account offline reopen still requires a separate unlock/revocation policy.

**Proposed ADR-009 · 2026-12-15.** Managed OTP-first enrollment with explicit signup/recovery purpose and server-owned activation. Feasibility is unresolved. Prefer supported provider capabilities before a custom service. If strong purpose/enrollment enforcement requires a small trusted endpoint, obtain a separate boundary/abuse review; do not build custom Auth or account-deletion automation as a default.


---

<a id="authentication-security-feasibility"></a>

## 07 / Authentication security feasibility

Research snapshot **2026-12-15**; official documentation reviewed, no Supabase project configured or live Auth acceptance performed.

| Target | Provider evidence and disposition |
| :--- | :--- |
| Six-digit OTP | Supported email OTP experience; template/configuration and exact verification purpose need validation |
| Ten-minute expiry | Proposed 600-second setting; current documented default is 1 hour. Changing email expiry affects other email-link flows too |
| Sixty-second resend | Matches documented default; client countdown is UX, provider response remains authoritative |
| Five sends/email/hour | Proposed; IP/project/per-user interval limits do not establish this exact rolling quota |
| Five wrong attempts/challenge | Proposed; provider IP verification rate limit is not a challenge-scoped counter |
| Fifteen-minute cooldown | Proposed; enforcement/purpose/keying and account-lockout abuse need review |
| Password 8–64 | Proposed app policy; verify provider configuration and server enforcement, Unicode/byte limits and password-manager behavior; never silently truncate |
| Username 3–16 graphemes | Proposed; define Unicode normalization, casefolded uniqueness, reserved names and confusable handling, with matching server enforcement |
| Session persistence | Secure storage adapter plus lifecycle refresh; same-account offline unlock and server access are distinct |
| Owner-scoped RLS | Proposed account extension only; reject anonymous/cross-owner access, prevent client writes to activation/entitlements |

Sources: [OTP behavior](https://supabase.com/docs/guides/auth/auth-email-passwordless), [rate limits](https://supabase.com/docs/guides/auth/rate-limits), [password controls](https://supabase.com/docs/guides/auth/password-security). Built-in email delivery is limited and not a production delivery plan; custom SMTP configuration/cost needs separate approval. No exact quota above is claimed as deployed.

**Critical enrollment boundary.** OTP verification can establish an authenticated session. A managed authenticated-user password update does not itself prove a signup-only or recovery-only ceremony. Do not treat an app route, mutable user metadata, or an auth event as server-enforced purpose. Review enrollment eligibility, challenge binding, replay, session age and direct API password mutation before accepting OTP-first Create Password. Existing-account email OTP must not silently become an unauthorized password-reset path. Provider-managed password-change policy must be evaluated against all supported sign-in methods.

[verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp), [updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser) and [password recovery](https://supabase.com/docs/guides/auth/passwords) document the primitives; their composition into the requested ceremony remains unverified. Use recovery-specific verification, then a guarded password update; afterward enforce the intended return to Sign In and review session invalidation. Generic email verification is insufficient evidence of recovery-purpose isolation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
sequenceDiagram
    accTitle: Proposed signup ceremony and activation gate
    accDescr: Email OTP creates a provider session, but password enrollment and activation require a reviewed purpose and lifecycle boundary. Durable local and remote completion precede Home.
    actor User
    participant App
    participant Auth as Managed Auth
    participant Gate as Proposed lifecycle boundary
    participant Local as Local database
    User->>App: Email and signup intent
    App->>Auth: Request signup-compatible OTP
    User->>App: Six-digit code
    App->>Auth: Verify intended challenge
    Auth-->>App: Session or rejection
    Note over App,Gate: Purpose enforcement and direct-API mutation remain review gates
    App->>Gate: Confirm enrollment eligibility
    Gate-->>App: Permit or deny enrollment
    App->>Auth: Reviewed managed password enrollment
    App->>Gate: Required private account saves, if approved
    App->>Local: Commit required fitness profile and checkpoint
    Local-->>App: Durable acknowledgement
    App->>Gate: Request idempotent activation
    Gate-->>App: Verified lifecycle state
    App-->>User: Completion checkmark only after all required saves
```

The Gate is a logical required enforcement boundary, **not an approved custom backend**. Select supported provider configuration or propose the smallest missing mechanism at the Auth implementation stage. Failed/expired/replayed OTP, resend races, wrong-purpose token, cross-user session, direct password API requests, missing lifecycle rows and partial activation must all receive negative tests before production acceptance. Rate-limit UI alone never prevents direct API abuse.

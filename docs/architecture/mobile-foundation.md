<p><sub><strong>TNYX / ARCHITECTURE / 02</strong></sub></p>

# Mobile foundation architecture

<kbd>STAGE 3 DEVELOPMENT BASELINE</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>FUTURE CONTRACTS PROPOSED</kbd>

**Purpose:** evaluate a minimal mobile foundation and record consequential decisions. **Status:** Expo/Router/strict TypeScript/pnpm/Turbo and Stage 3 Core Theme/shared UI are implemented and published. ADR-011 core direction is accepted; broader feature/component contracts remain proposed or deferred. **Scope:** PRODUCT-04 is documentation-only on existing PR #2. Account-optional production is accepted Owner direction; Auth/profile enforcement, Guest runtime, SQLite and backup mechanisms are not implemented or authorized here.

[Product](../product/workout-app.md) · [Data ownership](data-ownership-and-backup.md) · [Preview](../development/mobile-preview.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Boundaries](#boundaries)
- [Technology evaluation](#technology-evaluation)
- [Version evidence](#version-evidence)
- [Architecture decision records](#architecture-decision-records)
- [Validation strategy](#validation-strategy)
- [V3 account boundary](#v3-account-boundary)
- [Authentication security feasibility](#authentication-security-feasibility)
- [Feature architecture](#feature-architecture)
- [Application Design System](#application-design-system)

---

<a id="boundaries"></a>

## 01 / Boundaries

PRODUCT-04 accepts intentional production Guest and Registered modes. Guest local work has no Supabase identity/network prerequisite; it cannot access another owner’s records or account-only services. Registered authentication proves an Auth identity, while local ownership binding and resource authorization remain separate. The current development release guard is unchanged and does not implement Guest Mode. [Product](../product/workout-app.md#production-onboarding) owns onboarding/preferences; [data ownership](data-ownership-and-backup.md#guest-to-registered-migration) owns binding, display caches and recovery.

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

Implemented foundation layout (future feature directories are not scaffolded):

```text
apps/mobile/
  src/app/             # Release guard, provider composition and development Home
  src/theme/           # Implemented model, preferences, font loading and ThemeProvider
  src/components/ui/   # AppText, Button, Card and ScreenScaffold
  tests/               # Focused Theme tests with mocked native bridges
  app.json
  eslint.config.js
  package.json
  tsconfig.json
docs/                  # Existing canonical specifications
package.json
pnpm-workspace.yaml
pnpm-lock.yaml
turbo.json
```

Extract `packages/` only for real shared code. Keep routes thin once use cases exist. Avoid unused repositories/stores/adapters; the foundation must not scaffold complete auth, persistence or backup to match the future diagram. Runtime source owns implementation truth; [DESIGN](../design/DESIGN.md) owns visual rules, [Theme README](../../apps/mobile/src/theme/README.md) technical usage, and task/PR receipts revision-specific delivery evidence.

---

<a id="technology-evaluation"></a>

## 02 / Technology evaluation

| Technology | Proposed disposition | Alternative / reason |
| --- | --- | --- |
| React Native + Expo | Approved product foundation | Bare RN adds native setup without current benefit |
| TypeScript + Expo Router | Stage 2 strict types/minimal routing | Manual navigation viable; Router follows Expo's supported path |
| pnpm Workspaces | Stage 2 one lockfile, pinned manager | npm workspaces viable; pnpm is the accepted Stage 2 direction |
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

Historical read-only planning snapshot, **2026-12-15 UTC**; superseded for installed versions by the [exact version table](../development/mobile-preview.md#selected-exact-versions). The signed Stage 2 lockfile uses pnpm10.34.10 and Node24.22.3; the historical tool observations below are not current requirements:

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

Records documented on 2026-12-15. ADR-001 derives from the Owner's Stage 1 approval recorded in the [active task](../../.ai/tasks/active/phase-1-mobile-foundation.md); its approval date was not recorded. ADR-002 through ADR-006 were proposed on 2026-12-15. Their current dispositions below incorporate the subsequent Owner Stage 2 decision; proposal dates are not approval dates.

| ADR | Status | Decision / alternatives | Consequences and gate |
| --- | --- | --- | --- |
| ADR-001: runtime | **Accepted requirement** | Owner-approved React Native/Expo, local-first Android/iOS, Auth-only Supabase | Does not authorize installation, all libraries or resources |
| ADR-002: workspace | **Accepted for minimal Stage 2 / implemented** | pnpm + minimal Turbo versus pnpm-only scripts | Reproducibility first; one app, no empty packages/remote cache |
| ADR-003: persistence | **SQLite direction accepted; mechanisms deferred** | Future authoritative SQLite; Drizzle versus direct SQL remains proposed | Real schema, migration and encryption validation required |
| ADR-004: identity | **Historical proposal chain; current direction in ADR-008** | Earlier guest-first proposal was replaced by V3; PRODUCT-04 now accepts account-optional production | Retain opaque local owner IDs; Guest binding is not preview-data adoption or automatic account import |
| ADR-005: recovery | **Proposed / deferred** | Encrypted versioned archives; keys independent of Auth tokens | Key-loss/rotation design and provider feasibility; login alone cannot restore |
| ADR-006: preview | **Development shell implemented; device acceptance pending** | Expo Go Home now; development builds for native needs | Tunnel does not prove offline cold-start or production encryption |

---

<a id="validation-strategy"></a>

## 05 / Validation strategy

Stage 1: existing 560 regressions, governance/links/whitespace, eight-path review, exact-range attribution/integrity, genuine App source/head verification and independent read-only review retries.

Stage 2 validation contract: frozen install, strict typecheck, lint/format, `expo install --check`, pinned Expo Doctor, Android/iOS JS exports, actual tunnel and meaningful Home checks. Owner device verification is separate. Later slices need interruption, isolation, invalid-data, migration, corruption and key-loss tests.

Published foundation evidence at starting HEAD `27ba4d8`: valid GitHub signature; hosted 560-regression run `49813705899` / job `153477285453` and genuine App `5032971` attribution `153477974828` / integrity `153477980531` SUCCESS; 23 focused Theme groups were local evidence. Stage 3 receipts and any Stage 4 acceptance labels retain their original scope; no separate Stage4 implementation/device acceptance is inferred. PRODUCT-04 does not refresh native or hosted application evidence.

All `.github/workflows/**` are protected; no new app workflow is authorized. Existing foundation CI does not validate future app code. Report Codespace app checks explicitly until a separately approved hosted app CI path exists. Green docs do not authorize implementation or merge.

---

<a id="v3-account-boundary"></a>

## 06 / V3 account boundary

**Proposed ADR-007 · 2026-12-15 · Infrastructure approval still pending under PRODUCT-04.** Extend Supabase from Authentication only to narrowly scoped private account metadata and optional avatars. Alternative: retain Auth-only and defer private account services; a local-only account-profile alternative would need its own explicit ownership decision. The extension enables cross-install account setup but introduces sensitive personal-data storage, RLS, lifecycle operations and provider cost. No workout/fitness storage or synchronization is permitted. Account-owned mobile/DOB/sex fields need necessity, retention and age/privacy review before acceptance. PRODUCT-04’s desired field placement does not accept this expansion. Client-snapshot necessity must be demonstrated or the table omitted; DOB/calculation sex need privacy/age/minimization review. No schema, bucket, RLS policy, endpoint, Auth configuration or resource is created here.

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

**ADR-008 · current accepted Owner direction: PRODUCT-04 account-optional production.** This supersedes V3’s account-required product policy. Welcome offers intentional Guest entry without any Supabase account (including anonymous Auth), and ordinary local workout recording needs neither Auth nor completed personalization. Registered mode uses Supabase Auth; verified Auth UUID does not itself authorize rebinding a guest database, opening another owner or remote privileged operations. Detailed owner isolation, same-account offline unlock, revocation limits and secure Guest access remain implementation/security gates.

**Historical ADR-008 record — superseded policy:** the following original wording records the prior decision, not current PRODUCT-04 authority:

> **ADR-008 · proposed 2026-12-15; direction accepted in Owner Stage 2 decision.** Account-required production, isolated app-first development. Detailed binding/unlock mechanisms remain deferred. No production local-access bypass. Alternative guest-first product is superseded as a proposal; secure same-account offline reopen still requires a separate unlock/revocation policy.

PRODUCT-04 compares three paths: retain mandatory accounts, silently treat preview skip-login as Guest, or implement an explicit Guest ownership mode. Owner selects the third product direction; the first is historical and the second is rejected as an authorization design. Consequences: stable local owners precede Auth, linking/import is explicit and transactional, and Guest backup needs its own recoverability policy. No runtime, infrastructure expansion, release-guard removal or production readiness is approved by this decision. Acceptance requires the [product state tests](../product/workout-app.md#08--product-acceptance-ownership) and [owner/recovery threat cases](data-ownership-and-backup.md#application-threat-model).


**Proposed ADR-009 · 2026-12-15.** Managed OTP-first enrollment with explicit signup/recovery purpose and server-owned activation. Feasibility is unresolved. Under PRODUCT-04 this applies only to elected registered enrollment/recovery, never to Guest local access. Authentication enrollment and server-owned account privileges are distinct from profile completion, workout setup and optional health answers. Prefer supported provider capabilities before a custom service. If strong purpose/enrollment enforcement requires a small trusted endpoint, obtain a separate boundary/abuse review; do not build custom Auth or account-deletion automation as a default.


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

**Critical enrollment boundary.** OTP verification can establish an authenticated session. A managed authenticated-user password update does not itself prove a signup-only or recovery-only ceremony. Do not treat an app route, mutable user metadata, or an auth event as server-enforced purpose. Review enrollment eligibility, challenge binding, replay, session age and direct API password mutation before accepting OTP-first Create Password. Existing-account email OTP must not silently become an unauthorized password-reset path. Failure/cancellation leaves the selected local owner intact; it does not convert a registered owner into an unlocked Guest. Provider-managed password-change policy must be evaluated against all supported sign-in methods.

[verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp), [updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser) and [password recovery](https://supabase.com/docs/guides/auth/passwords) document the primitives; their composition into the requested ceremony remains unverified. Use recovery-specific verification, then a guarded password update; afterward enforce the intended return to Sign In and review session invalidation. Generic email verification is insufficient evidence of recovery-purpose isolation.

The canonical [PRODUCT-04 onboarding](../product/workout-app.md#production-onboarding) owns the proposed 26/25-step registered path, skippable Guest path and shared preferences. [Data ownership](data-ownership-and-backup.md#private-account-services) owns account lifecycle boundaries; its explicitly historical V3 diagram is not a current prerequisite for Guest/Home. The feasibility table above owns provider constraints.


The Gate is a logical required enforcement boundary, **not an approved custom backend**. Select supported provider configuration or propose the smallest missing mechanism at the Auth implementation stage. Failed/expired/replayed OTP, resend races, wrong-purpose token, cross-user session, direct password API requests, missing lifecycle rows and partial activation must all receive negative tests before production acceptance. Rate-limit UI alone never prevents direct API abuse.


<a id="feature-architecture"></a>

## 08 / Feature architecture

**ADR-010 — Proposed, 2026-12-16; Owner acceptance pending.** Organize by implemented feature with explicit inward dependencies. Alternative: a flat screen/service structure is simpler for the current Home but mixes ownership as persistence grows. Adopt boundaries incrementally when a feature needs them; do not create all layers, packages or generic base classes now.

| Boundary | Owns | Must not own |
| --- | --- | --- |
| Thin Expo Router composition | Route params, dependency wiring, navigation destination mapping | Domain decisions, SQL, provider SDK calls |
| Presentational screen | Typed view state and event callbacks; accessible layout | Fetching/storage, account authorization, business calculations |
| Controller hook | UI state, cancellation, mapping use-case results to view state | SQL, crypto, duplicated domain validation |
| Application use case | One operation, repository ports, transaction/cancellation contract | React hooks, route names, native widgets |
| Pure TypeScript domain | Invariants, units, calculations and typed errors | React, clocks/randomness without injection, platform SDKs |
| Repository interface | Owner-scoped domain operations and typed failures | Driver rows, provider response types or UI state |
| Local persistence adapter | Schema mapping, durable constraints and transactions | Navigation, theme or cross-account policy invention |
| Platform adapter | Clock, secure storage, provider and OS capabilities | Deciding domain rules or leaking secrets through diagnostics |
| Shared UI | Semantic tokens, interaction/accessibility primitives | Feature persistence or importing a feature |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed inward feature dependencies
    accDescr: Router wires a controller and presentational screen. Use cases depend on domain rules and ports. Concrete adapters implement ports and are injected at composition.
    ROUTER[Thin Router composition] --> CTRL[Controller hook]
    ROUTER --> SCREEN[Presentational screen]
    CTRL --> USE[Application use case]
    SCREEN --> UI[Shared UI]
    USE --> DOMAIN[Pure TypeScript domain]
    USE --> PORT[Repository interface]
    ADAPTER[Local or platform adapter] -. implements .-> PORT
    ROUTER -. injects .-> ADAPTER
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    class ROUTER,CTRL,SCREEN,UI,USE,DOMAIN,PORT,ADAPTER local
```

Arrows mean imports except labeled implementation/injection edges. Domain imports no outer layer; use cases import ports, not adapters. Shared UI cannot import features; features expose narrow public entry points rather than reaching into sibling internals. Route names stay at composition. Keep feature-only components local until real reuse exists. A repository is introduced for a persistence need, not to wrap every function. pnpm and Turbo remain one app/one lockfile; extract a workspace package only for actual shared ownership.

Use explicit dependency injection at composition, not a global service locator. Validate route input at the boundary. Pass opaque owner IDs through use cases and enforce them again in storage; a controller is not an authorization boundary. Async operations model idle/loading/success/empty/error, cancellation and retry; stale requests must not overwrite a switched account or unmounted screen. Domain failures are typed and mapped to actionable UI, never raw provider errors. Transactions and idempotency belong to the owning use case/adapter contract.

Acceptance before feature adoption: deterministic domain/use-case tests, test-only in-memory repository adapters and repository contract tests only for concrete feature needs, real-adapter integration tests, import-direction review and accessible screen-state checks. These are [future enforcement contracts](../development/mobile-preview.md#testing-strategy), not implemented guards. Current Home consumes the implemented Theme/shared UI; this does not establish ADR-010 adoption or native acceptance.

<a id="backend-free-development"></a>

### Backend-free development boundary

App-first development needs no custom backend. Future local features use approved real local persistence when durability is required; test doubles are test-only and cannot certify SQLite transactions, migrations or recovery. Follow the owning [testing contract](../development/mobile-preview.md#testing-strategy); no speculative interfaces, fake backends, mock APIs or unused adapters.

A future backend may be proposed only for a concrete capability that cannot safely or correctly run on-device, such as protected provider credentials or trusted billing/AI operations. Document the need, data/trust boundary and alternatives, then obtain explicit Owner approval before creating a service. No backend stack or infrastructure is selected here; Supabase remains Auth-only and device workout data remains authoritative. Encrypted user-controlled backups are separate from synchronization, under [data ownership](data-ownership-and-backup.md).

<a id="application-design-system"></a>

## 09 / Application Design System

**ADR-011 — Stage 3 core direction accepted by Owner; numerical geometry and future components remain pending.** Introduce tokens and shared components within the app as real screens arrive. Alternative: per-screen styles remain simplest for a shell but drift across features. A separate design package is deferred until there is a real second consumer. Owner now approves monochrome, optional accents, System/Inter/Nunito fonts and Solid/optional Glass as documented in the [visual contract](../design/DESIGN.md). Numerical geometry remains a development candidate. The [Theme README](../../apps/mobile/src/theme/README.md) owns actual implementation. Earlier broad component proposals below remain deferred outside the four consumed primitives.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Proposed token dependency hierarchy
    accDescr: Primitive values feed foundations, semantic roles, component tokens, reusable UI and feature screens. Theme ownership resolves appearance once at the application root.
    P[Primitive tokens] --> F[Foundation tokens]
    F --> S[Semantic tokens]
    S --> C[Component tokens]
    C --> UI[Shared UI components]
    UI --> SCREEN[Feature screens]
    THEME[Root ThemeProvider] -. resolves appearance .-> S
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class P,F,S,C,UI,SCREEN local
    class THEME gate
```

Arrows mean value derivation/composition, not reverse imports. Primitives are raw palette/units; foundations name type/spacing/sizing/surface scales; semantics describe meaning such as text-primary, surface-raised, action-primary and feedback-error; component tokens bind those roles to states. Features consume shared component variants, not primitive values. Component tokens cannot import screens. Avoid a second parallel theme or feature-specific token copies.

| Contract | Owner and acceptance; implemented scope limited by ADR-011 above |
| --- | --- |
| System / Light / Dark | Root ThemeProvider owns explicit preference and resolves System from OS changes; persist preference separately from resolved appearance; deterministic startup fallback and no theme flash |
| Semantic colors | Paired text/background, borders, focus, disabled and feedback roles in both themes; never encode success/error only by hue; normal text contrast at least4.5:1, large text3:1, meaningful UI boundaries3:1 |
| Typography | Named display/title/body/label/caption roles with weight and line-height; System default with approved optional Inter/Nunito400/600; additional assets require approval; font scaling and locale expansion without clipped fixed-height text |
| Spacing / sizing / geometry | Named density/space/control scales; screen layout may calculate responsive dimensions, but cannot introduce ad hoc palette/type/radius constants; numeric scales and breakpoints need approval |
| Radius / borders / surfaces | Named radius, divider and surface levels; platform-specific elevation maps to the same semantic hierarchy; avoid nested cards without information purpose |
| Iconography | Consistent approved icon family/stroke/optical sizing; labeled controls or accessible names; decorative icons hidden from assistive technology; no color-only action meaning |
| Motion | Named duration/easing and interruption semantics; honor Reduce Motion with immediate or reduced transitions; no essential information or saved-state promise conveyed by animation |
| Accessibility | Roles, labels, state, focus order and screen-reader announcements; minimum44pt iOS/48dp Android interaction targets, keyboard support and text scaling; validate on devices, not source alone |
| Safe areas / keyboard | ScreenScaffold owns inset policy and keyboard avoidance; scrolling content and focused inputs stay reachable; avoid duplicate safe-area padding or keyboard offsets in features |
| ThemeProvider | One app-root owner; expose typed resolved tokens and appearance actions; shared components do not read OS appearance independently or contain business state |

| Shared component | Responsibility and required states |
| --- | --- |
| Button | Action/variant, loading and disabled semantics; prevent unintended repeated submission without hiding failures |
| Card | Semantic surface and optional labeled action; no implicit press target on every card |
| InputField | Visible label, value, help/error association, secure entry where needed and keyboard metadata; domain validation stays outside |
| TopBar / BottomTabBar | Accessible navigation labels, selected state and safe insets; destinations supplied by composition, never a feature SDK call |
| BottomSheet / Dialog | Modal semantics, focus capture/restore, dismissal/back behavior, reachable actions and explicit destructive confirmation |
| Toggle / SelectionRow | Controlled value, selected/disabled state, accessible group and touch target; no preference persistence inside UI |
| ScreenScaffold | Surface, insets, keyboard and scroll policy; explicit status bar/overlay ownership |
| Loading / Empty / Error | Honest operation state, actionable retry and non-sensitive message; no fabricated data or success |

Components receive typed props/events and semantic variants. Keep one implementation per shared interaction pattern, while retaining genuinely feature-specific composition locally. Unit tests cover state/interaction; visual/device review covers themes, text scaling, focus and reduced motion. Future token/import checks should allow reviewed layout calculations and platform adapters rather than banning every numeric literal. Stage 3 implements the consumed token layers, ThemeProvider and four shared primitives described in the Theme README. Broader components and future enforcement remain deferred; hosted mobile quality gates are not implemented. Stage 3.1B-1 was documentation-only; the later signed foundation checkpoint `27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7` includes F01/F02 hardening. Its [Theme contract](../../apps/mobile/src/theme/README.md#confirmed-unresolved-audit-findings) owns behavior and native limits. This is existing evidence, not a new PRODUCT-04 runtime result.

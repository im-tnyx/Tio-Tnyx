<p><sub><strong>TNYX / ARCHITECTURE / 02</strong></sub></p>

# Mobile foundation architecture

<kbd>STAGE 3 DEVELOPMENT BASELINE</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>FUTURE CONTRACTS PROPOSED</kbd>

**Purpose:** evaluate a minimal mobile foundation and record consequential decisions. **Status:** Expo/Router/strict TypeScript/pnpm/Turbo and Stage 3 Core Theme/shared UI are implemented and published. ADR-011 core direction is accepted; broader feature/component contracts remain proposed or deferred. **Scope:** PRODUCT-04 is documentation-only on existing PR #2. Account-optional production is accepted Owner direction; Auth/profile enforcement, Guest runtime, SQLite and backup mechanisms are not implemented or authorized here.

[Product](../product/workout-app.md) · [Data ownership](data-ownership-and-backup.md) · [Preview](../development/mobile-preview.md) · [Documentation design](../design/DOCUMENTATION_DESIGN.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Boundaries](#boundaries)
- [Technology evaluation](#technology-evaluation)
- [Version evidence](#version-evidence)
- [Architecture decision records](#architecture-decision-records)
- [Validation strategy](#validation-strategy)
- [V3 account boundary](#v3-account-boundary)
- [Authentication security feasibility](#authentication-security-feasibility)
- [AUTH-DOC-01 Signup security candidate](#signup-security-candidate)
- [AUTH-DOC-01B review and decisions](#auth-doc-01b-decision-pack)
- [AUTH-DOC-01C current Owner architecture](#auth-doc-01c-owner-architecture)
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

Expo's [monorepo guide](https://docs.expo.dev/guides/monorepos/) supports workspace discovery and modern pnpm isolated installs. Use Metro defaults; alter hoisting only for demonstrated failures. Avoid duplicate React/RN versions. [Turborepo](https://turborepo.com/docs/getting-started/add-to-existing-repository) orchestrates tasks, not an app backend.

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

Sources: [published template 58.0.39](https://registry.npmjs.org/expo-template-default/58.0.39), [Expo 58.1.3 metadata](https://registry.npmjs.org/expo/58.1.3), [SDK documentation](https://docs.expo.dev/versions/latest/). Pre-release SDK guidance must not be mistaken for the recorded stable baseline. Availability is not a package security audit or tested project compatibility.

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
| Username 3–16 graphemes (historical proposal) | Superseded by Owner-selected ASCII Option C in the delivery checkpoint below; implementation and detailed policy delivery remain gated |
| Session persistence | Secure storage adapter plus lifecycle refresh; same-account offline unlock and server access are distinct |
| Owner-scoped RLS | Proposed account extension only; reject anonymous/cross-owner access, prevent client writes to activation/entitlements |

Sources: [OTP behavior](https://supabase.com/docs/guides/auth/auth-email-passwordless), [rate limits](https://supabase.com/docs/guides/auth/rate-limits), [password controls](https://supabase.com/docs/guides/auth/password-security). Built-in email delivery is limited and not a production delivery plan; custom SMTP configuration/cost needs separate approval. No exact quota above is claimed as deployed.

**Critical enrollment boundary.** OTP verification can establish an authenticated session. A managed authenticated-user password update does not itself prove a signup-only or recovery-only ceremony. Do not treat an app route, mutable user metadata, or an auth event as server-enforced purpose. Review enrollment eligibility, challenge binding, replay, session age and direct API password mutation before accepting OTP-first Create Password. Existing-account email OTP must not silently become an unauthorized password-reset path. Failure/cancellation leaves the selected local owner intact; it does not convert a registered owner into an unlocked Guest. Provider-managed password-change policy must be evaluated against all supported sign-in methods.

[verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp), [updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser) and [password recovery](https://supabase.com/docs/guides/auth/passwords) document the primitives; their composition into the requested ceremony remains unverified. Use recovery-specific verification, then a guarded password update; afterward enforce the intended return to Sign In and review session invalidation. Generic email verification is insufficient evidence of recovery-purpose isolation.

The canonical [PRODUCT-04 onboarding](../product/workout-app.md#production-onboarding) owns the proposed 26/25-step registered path, skippable Guest path and shared preferences. [Data ownership](data-ownership-and-backup.md#private-account-services) owns account lifecycle boundaries; its explicitly historical V3 diagram is not a current prerequisite for Guest/Home. The feasibility table above owns provider constraints.


The Gate is a logical required enforcement boundary, **not an approved custom backend**. Select supported provider configuration or propose the smallest missing mechanism at the Auth implementation stage. Failed/expired/replayed OTP, resend races, wrong-purpose token, cross-user session, direct password API requests, missing lifecycle rows and partial activation must all receive negative tests before production acceptance. Rate-limit UI alone never prevents direct API abuse.


<a id="signup-security-candidate"></a>

### AUTH-DOC-01 / Google and Email Signup security candidate

**Document status: PROPOSED — pending Owner review.** Source/document inspection at `04e11e31ff37eba4b2a4cafce41d3b89ab40a6d7`, 2026-12-16 UTC. This subsection owns the candidate Auth protocol, linking, session and abuse contract under existing section07; it creates no parallel security/ADR hierarchy. The earlier dated feasibility table remains historical research, not current hosted configuration. Provider documentation is design evidence, not proof of TNYX deployment. No Supabase project/settings, credentials or live Auth endpoints were inspected or changed.

| State | Authority and limit |
| --- | --- |
| ACCEPTED | ADR-001 Auth-only Supabase; ADR-008 optional Registered/Guest product direction; [product onboarding](../product/workout-app.md#production-onboarding) owns UX; [local ownership](data-ownership-and-backup.md#guest-to-registered-migration) owns consented binding/import |
| PROPOSED | Google and Email+Password enrollment below, explicit provider-link consent, password policy, CAPTCHA selection and abuse budgets; Owner acceptance required before implementation |
| DEFERRED | SDK/native adapter selection, release callbacks/credentials, secure session-storage adapter, concrete quotas, provider configuration and any missing trusted enforcement mechanism |
| UNVERIFIED | Auth provider enablement, email confirmation, automatic/manual linking behavior, CAPTCHA coverage, limits, delivery, JWT/revocation behavior and Android/iOS execution in a real TNYX project |

**Historical enrollment comparison — superseded by the AUTH-DOC-01C Owner selection below.**

**Decision reconciliation.** ADR-009's OTP-first Verify → Create Password ceremony remains a proposed, feasibility-gated alternative. AUTH-DOC-01 evaluates Email+Password → Confirm Email and optional Google instead; it does not silently supersede ADR-009 or rewrite the proposed PRODUCT-04 screen sequence. No conflict with an accepted Auth-only/Guest boundary was found. Owner must choose the enrollment ceremony before updating product flows or implementing routes. No production Auth, Google SDK or CAPTCHA is implemented by the published Welcome preview. Old account-required V3 records remain explicitly historical; this candidate does not reinstate them. ADR-007 private profiles/avatars/entitlements remain unapproved.

#### Common identity, transaction and session contract

All following controls are **proposed implementation/acceptance requirements**, not enabled features. Supabase Auth is the single Registered identity authority; use its verified immutable User UUID, never a typed email, Google display name, callback parameter or locally decoded JWT as ownership proof. A Google identity and an Email identity are login methods, not two app-owned account databases. Google authentication is not Supabase session verification and neither implies fitness-record ownership.

A future auth coordinator must bind each operation to its purpose (signup, login, confirmation, recovery or explicit linking), selected local-owner generation, expected callback and a bounded attempt lifetime. Permit one active exchange per client/session context unless the selected SDK proves separate verifier isolation. Cancelled/replaced attempts reject stale callbacks; completion requires validated provider/session evidence for the same operation. Do not let a delayed login/link result commit after sign-out/account switch. No password, OTP, authorization code, PKCE verifier, CAPTCHA token or URL query/fragment belongs in logs, route history, analytics or appearance preferences.

A success screen requires a valid Supabase session and verified Auth user evidence matching that operation, with the appropriate confirmation status. A returned `user`, email-sent acknowledgement, OAuth browser success URL or `SIGNED_IN` event alone is insufficient. On the client use supported provider verification APIs as appropriate; privileged first-party services must independently validate the Supabase JWT signature, trusted issuer/audience, expiry and identity, then authorize the resource. Never trust request-body user IDs, and never retry authorization denial using service-role credentials. Short-lived JWT verification alone does not guarantee instant revocation; sensitive account/linking operations require a recent, server-validated session under the approved policy.

Select a reviewed platform-secure session adapter with refresh serialization, lifecycle handling and size/error/backup-exclusion tests; do not copy tutorial AsyncStorage token persistence into the appearance store. Client-safe project URL/publishable key and provider client IDs are not secrets; Google client secret, CAPTCHA secret, service-role/admin keys and signing/recovery material must never enter mobile builds or public environment variables. Provider configuration/secrets remain server-owned. Access/refresh tokens are sensitive even on development devices. Rotate refresh tokens through supported SDK behavior, prevent concurrent refresh races, clear appropriate credentials/caches on sign-out and lock local owners separately. Expired/unverifiable online authorization fails closed; cached state does not grant online privileges.

#### Google Signup, Login and collision/linking

**Preferred candidate:** an Expo/React Native-compatible system-browser Supabase OAuth authorization-code flow with S256 PKCE. Browser-session API, redirect scheme/app links and Supabase JS adapter require a bounded native feasibility decision; no new dependency is selected here. Do not use an embedded credential-collection WebView, Flutter-specific code, or web examples as evidence of React Native compatibility. A native Google ID-token route is a separately evaluated alternative requiring suitable native SDK/build and Android/iOS client configuration; Expo Go cannot certify a module it does not contain. Neither route authorizes creating OAuth credentials or an EAS project now.

| Intent | Proposed boundary |
| --- | --- |
| Google Signup | Explain account enrollment and provider use; verified existing identity enters a reviewed existing-account result, not a duplicate account or silent local import |
| Google Login | Authenticate an existing identity; a provider endpoint may also enroll users, so a UI label is not create-only/login-only enforcement. If strict no-new-account Login is chosen, verify a supported trusted enrollment gate before release |
| Link Google to an existing account | Separate account-settings ceremony: explicit consent, recent validated Supabase session plus fresh proof of the Google identity; display the target account without exposing another account's existence |

Use the least provider scopes needed for authentication (review `openid`/`email` and any unavoidable profile scope); no Drive, fitness, contacts or unrelated offline access through login. Provider name/photo is untrusted optional display input, not approval for avatar import/private profile storage. Supabase verifies Google ID-token signature, issuer, allowed audience/client IDs, expiry and nonce where applicable before issuing its own session; a native client must submit evidence through supported Supabase Auth APIs, never mint/trust its own session. Google OAuth access/refresh tokens are distinct from Supabase tokens and must not be retained unless a separately approved purpose requires them.

**Redirect/PKCE/state:** distinguish Google's redirect to Supabase from Supabase's redirect back into the app. Review exact callback allowlists per environment; no wildcard production return paths or arbitrary `next` URLs. Parse scheme/host/path and expected response type; reject foreign, malformed, duplicate/conflicting parameters, missing active attempts and callbacks after cancellation. The system/browser/provider SDK must validate OAuth state; bind the app callback to the pending PKCE verifier and local operation, without overwriting reserved provider state or treating a caller-controlled state string as authorization. Keep the S256 verifier short-lived/protected, exchange a code once and remove attempt material on terminal completion/cancellation. Expired/replayed codes and wrong-device/verifier exchanges fail closed. Do not fall back to accepting token fragments because code exchange failed.

**OIDC nonce:** where the chosen OIDC/native flow supports a nonce, use a fresh unpredictable value and require its checked binding to the ID token; validate the provider's raw/hashed nonce convention. PKCE, state and nonce have distinct jobs. Any SDK path that cannot meet its applicable replay checks, or requires disabling a nonce check, is a separate security/Owner gate, not an automatic configuration recommendation. Google web/native client IDs, Android signing fingerprints and iOS bundle/callback behavior need real build validation; no credentials are created here.

**HIGH feasibility gate — automatic identity linking.** Supabase documents automatic linking of same-email identities. Its manual `linkIdentity` flow does not by itself disable automatic linking during ordinary OAuth. A verified equal email is still not explicit TNYX link consent or permission to merge owners. Before enabling combined Google+Email, prove the selected hosted provider/version/configuration can enforce the proposed no-silent-link policy for fresh, existing-confirmed, existing-unconfirmed and already-linked identities. Do not claim an unsupported "disable automatic linking" switch. If supported controls cannot enforce it, stop the combined-flow implementation and obtain an Owner decision on a reviewed enforcement boundary or revised proposal; do not silently weaken consent or expand beyond Auth-only. A client preflight email lookup is neither private nor an enforcement solution. This is a provider-policy feasibility gap, not a demonstrated deployed TNYX takeover.

For a collision, show a generic continuation such as "Continue with your existing sign-in method, or use recovery"; do not disclose which provider/email exists. Linking requires proof/control of the target existing account and the new provider, recent authentication and server-side collision checks. Reject identity already attached to another UUID; never move identities across UUIDs, merge accounts/workouts by email, or auto-unlink a provider. Account deletion/unlinking and loss of the last recovery method need separate approval. Preserve Guest data and the prior owner on cancelled Google consent, browser dismissal, timeout or denial; a new attempt starts a fresh ceremony. Do not blindly replay a successful-looking callback after an unknown exchange outcome; reconcile the verified session first.

#### Email+Password Signup and confirmation

**Proposed alternative to OTP-first enrollment:** validated address/password → managed signup request → pending confirmation → provider-validated confirmation → verified session or explicit Sign In. Confirmation policy must be enabled and verified server-side before production Email Signup. Provider responses vary with configuration and duplicate-user privacy behavior; never infer ownership/existence from `data.user`, identities length or an apparent successful signup. A signup response without a valid session stays pending; an unexpected unconfirmed session must not unlock registered privileges.

**Canonicalization candidate:** remove only accidental surrounding input whitespace, validate supported address/length syntax and preserve the user's local-part spelling for provider submission. Domain case/IDNA handling must match the chosen provider's documented behavior and be tested. Do not invent full-address casefolding, Unicode transliteration, Gmail dot removal, plus-tag stripping or provider-specific alias collapsing as an ownership/uniqueness rule. Supabase owns canonical identity/uniqueness decisions; test mixed case, aliases, Unicode/unsupported addresses and concurrent duplicates. Unsupported forms receive a generic validation message, not a silently rewritten address. Never use an unverified address as an account/local-owner key.

**Password candidate:** prefer long passphrases, password-manager/autofill/paste support and no silent truncation. Evaluate minimum15 characters for single-factor passwords and support at least64 where provider limits permit; reject unsupported lengths explicitly. This is a new proposal, not acceptance of these numbers or a silent replacement of the earlier proposed8–64 policy. Approve matching server enforcement, Unicode/byte semantics, compromised-password screening availability/cost and recovery requirements before implementation. Avoid arbitrary periodic rotation/composition rules; require change when compromise/recovery policy warrants it. No password is persisted by the app, duplicated in profiles, logged or echoed in diagnostics. Client feedback is supplementary to Auth enforcement.

Pending confirmation grants no signed-in success, account-only operation or local rebinding. Provide a neutral "If eligible, check your email" result for fresh/duplicate requests and a separate Sign In/recovery route; do not query account existence from the client. Confirmation callbacks require an expected environment/purpose and provider-validated one-time evidence. For PKCE, exchange only with the matching pending verifier; inspect the verified user/confirmation status afterward. Do not trust an email/UUID or `verified=true` in a deep link. Expired, replayed, wrong-purpose and wrong-owner links fail closed. Same-device/browser closure, cold app start and cross-device mail clients require tests; when the verifier is unavailable, offer a reviewed confirmation-then-Sign-In recovery path rather than bypassing validation. Confirmation, password recovery and provider linking are separate ceremonies.

Resend uses the supported provider operation, generic UI, server-authoritative cooldown/Retry-After and a fresh CAPTCHA token when required. Do not auto-resend in a loop or reveal whether an address is registered. Update the pending destination address only through a deliberate new validated attempt; do not reuse a code/verifier for another email. Failed signup or interrupted delivery retains the Guest/local owner and non-secret resumable UI context, not the password. On a timeout/unknown mutation outcome, reconcile via supported confirmation/Sign In/recovery before a bounded retry; do not assume signup accepts arbitrary idempotency keys, delete an uncertain account, generate repeated confirmation mail, or falsely claim registration completed. Offline signup cannot establish an account/session; retain local Guest availability without caching a password for later transmission.

#### Anti-spam, throttling and sanitized monitoring

**PROPOSED server-enforced gate, UNVERIFIED configuration.** Supabase Auth documents hCaptcha and Cloudflare Turnstile integration; a successful widget is not server verification. A public site key may be client-safe; its secret stays in the configured trusted Auth/provider service. Pass a freshly obtained token only through the supported Auth operation, and require server rejection for missing/invalid/expired/reused or wrong-context tokens where the provider supports that binding. Validate actual signup/login/recovery/resend endpoint coverage separately; do not assume one CAPTCHA setting protects every Auth endpoint or OAuth. Never retry rejected CAPTCHA with a secret/admin credential. Provider risk controls complement, not replace, linking/session controls.

| Candidate | Known design evidence | Required decision / native gap |
| --- | --- | --- |
| Turnstile | Listed by Supabase Auth; web widget token integration | Native challenge surface, origin/action binding, accessibility, privacy/retention and Android/iOS callbacks need proof; React DOM examples are not native components |
| hCaptcha | Listed by Supabase Auth; web integration | Supported native/bridge strategy, licensing/cost, challenge accessibility, cancellations and spoof-resistant token handoff need review |

Choose one only after a bounded feasibility/privacy review. An existing provider-supported native integration or trusted HTTPS challenge surface may be evaluated; no WebView dependency, hosted page, service or resource is approved here. Do not bundle an untrusted self-hosted challenge page, accept arbitrary bridge messages/origins or fabricate CAPTCHA success for Expo Go. Expired/cancelled challenges keep the attempt retryable and Guest independent; an unavailable anti-abuse service denies the protected operation honestly rather than bypassing it.

| Operation | Enforcement owner and required future evidence |
| --- | --- |
| Signup | Supabase Auth/provider endpoint limits plus approved per-IP and per-identity budgets; direct REST requests cannot evade a UI countdown |
| Password Login | Provider/brute-force controls, bounded retries/backoff and per-IP/identity abuse response; avoid unlimited guesses and attacker-triggered permanent account lockouts |
| Confirmation resend | Provider send interval and approved rolling per-identity/IP/project budget; concurrent requests/new installs cannot reset it |
| Recovery | Generic response, equivalent recipient/IP send budgets and purpose-bound verification; never use login OTP as a generic reset shortcut |
| OAuth / linking | Provider consent/abuse controls plus verified recent session and server-owned linking policy; CAPTCHA on Email endpoints does not prove OAuth protection |

Concrete quotas, windows, cooldown, CAPTCHA coverage and distributed enforcement are Owner/provider decisions. Earlier values (for example five sends/hour or five attempts/challenge) remain proposals, not enabled rolling counters. Account for shared networks/NAT, targeted address flooding, distributed attacks, forwarded-IP trust and project email quotas. Never trust a mobile-supplied forwarded IP. If hosted controls cannot meet required per-identity or other budgets, document the gap and obtain explicit approval for the smallest trusted mechanism under the Auth boundary; a proxy that leaves the underlying endpoint open is not enforcement. No Edge Function or custom backend is created by this contract.

Handle429 with the authoritative retry delay where available, safe bounded UX when absent, no tight retry loop and no password/token retained through background retries. Do not expose raw provider bodies or distinguish unknown/confirmed/locked accounts through wording, response shape or avoidable timing. Separate actionable local validation from generic authentication failures. CAPTCHA/cooldowns must be accessible, resumable and cancellable without creating a fake success state.

Diagnostics allow coarse operation/result category, safe request/trace ID, latency and aggregate counts; exclude raw/hashed email identifiers from unrestricted logs, passwords, OTPs, JWTs/refresh tokens, Google codes/tokens, CAPTCHA answers/tokens, callback URLs and health/workout contents. Any server-side keyed pseudonym/IP counter is sensitive operational data: approve purpose, retention, access and rotation separately; it is not a client analytics identity. Provider Auth audit logs may contain personal data, so evaluate access/retention before use/export. Proposed monitoring owns signup spikes, send-volume/delivery failures, throttle/CAPTCHA rejection rates and linking/recovery anomalies; thresholds, incident owner and review cadence require approval. No monitoring/analytics service is deployed, and documentation is not compliance certification.

#### Compact Auth threat matrix

| Threat / attack scenario | Required proposed control | Enforcement owner | Future verification | Residual risk |
| --- | --- | --- | --- | --- |
| Enumeration via duplicate Signup/Login/recovery | Generic outcomes; no existence lookup; comparable observable behavior | Auth provider + client UX | Known/unknown/unconfirmed addresses, error shapes/timing | Mailbox observation/provider side channels |
| Automated signup / distributed bots | Server-verified CAPTCHA where supported; layered IP/identity/project budgets | Auth/provider; separately approved missing gate | Direct API without/invalid/replayed token, distributed requests | Human solvers, bot evolution and shared-IP false positives |
| Verification-mail flooding | Server cooldown, rolling budgets and no automatic resend loop | Auth/email provider | Concurrent resend/recovery, new installs and exhausted quotas | Targeted mailbox abuse, provider delivery outages |
| Credential stuffing | Breached-password policy, throttling and bounded risk response | Auth provider | Reused credentials, parallel guessing and lockout abuse | Compromised passwords remain a risk; stronger factors deferred |
| Redirect manipulation / login CSRF | Exact callbacks, provider state + PKCE and pending app intent | Google/Supabase SDK + app callback coordinator | Wrong URI/verifier/state, crafted parameters, competing apps | Custom-scheme interception; app/universal-link feasibility |
| Token/code replay | Provider signature/audience/expiry/nonce checks; one-time exchange | Google/Supabase; trusted resource server | Wrong client, stale/reused code/nonce/token | Stolen valid bearer token until expiry/revocation |
| Stale session or late callback | Session/owner generation, recent validation; serialized refresh | Auth SDK/coordinator + server authorization | Sign-out/switch during callback/refresh, revoked/expired token | Offline revocation cannot be instantaneous |
| Unsafe identity linking / takeover | Proof of both identities, consent, recent session; automatic-link gate | Auth provider + approved policy mechanism | Same-email confirmed/unconfirmed and foreign-linked UUIDs | Provider default auto-linking may not meet policy |
| Guest ownership confusion | Explicit separately approved local binding/import; no email-derived ownership | Local owner/use-case contract | Cancelled signup, stale UUID, denied consent, existing-account import | No distributed atomicity between Auth and local storage |
| Device/account switching | Clear credentials/caches, close prior owner; reject old callbacks | App/session coordinator + local adapters | Cross-device login and A→B switch during exchange | Compromised/shared device and unknown local unlock policy |
| Offline/interrupted authentication | No fabricated success; preserve local data, reconcile unknown outcome | App + managed Auth | Lost response, restart, offline callback and failed refresh | Mail/browser/OS lifecycle variation |

[Data ownership threat model](data-ownership-and-backup.md#application-threat-model) remains canonical for database, local unlock and backup threats; this table owns Auth-specific additions only. Guest has no Supabase account, including anonymous Auth; Signup/Sign In stay optional. Login does not unlock/relabel a bound database or merge Guest records. Explicit consented Guest→Registered binding and distinct existing-account import still require the [separate local implementation contract](data-ownership-and-backup.md#guest-to-registered-migration). No workout/fitness payload or backup is uploaded to Supabase by this proposal.

#### Future acceptance matrix — not executed

Every case requires exact app/backend configuration versions, synthetic identities, environment, steps, expected/actual result and PASS/FAIL/BLOCKED/UNVERIFIED evidence. **All hosted/device outcomes below are UNVERIFIED.** Source tests cannot certify actual provider enforcement; hosted tests cannot certify native callbacks/accessibility. Supabase negative tests need separate implementation/test authorization and isolated approved accounts; do not probe a live project now.

| Case | Source / deterministic tests | Hosted Supabase/provider evidence | Android and iOS real-device evidence |
| --- | --- | --- | --- |
| Fresh Google Signup | Intent/attempt state and no local binding | Correct verified UUID/session and creation policy | System browser/native return and cold start |
| Existing Google Login | Existing-account result, no duplicate/import | Same intended Auth UUID, no implicit enrollment if disallowed | Account chooser and return to correct owner |
| Existing Email collision | Generic UX, explicit-link path | Confirmed/unconfirmed same-email auto-link behavior meets policy or blocks release | No silent owner change; consent/re-auth visible |
| Fresh Email Signup | Input validation and pending state | Confirmations required, no privileged unconfirmed session | Password manager and pending/check-email UX |
| Unverified Email | No ownership/registered-success proof | Unconfirmed credentials cannot bypass required confirmation | Restart retains pending context, not password |
| Duplicate Email Signup | Indistinguishable safe response | Duplicate privacy/config behavior; no takeover/new identity side effect | Generic feedback and recovery path |
| Verification callback | Exact purpose/URI/attempt, stale rejection | Valid/expired/replayed/wrong-verifier code and confirmation status | Mail browser, cross-device link, cold-start recovery |
| Resend cooldown | Accessible countdown, no loop, no secret persistence | Server interval/rolling quotas hold under concurrency | Background/reopen cannot evade limit |
| Rate-limit response |429/backoff/Retry-After, cancellation | Direct API/IP/identity limits and trusted forwarding | No frozen UI or infinite auto-retry |
| CAPTCHA rejection | No success on failed/expired bridge/token | Missing/forged/reused/context-mismatched token denied on each supported endpoint | Both platforms, challenge accessibility/cancel/retry |
| Expired token | Fail closed; serialized refresh | Expiry/revocation/refresh replay and sensitive-session rules | App resume, skew and interrupted refresh |
| Cancelled OAuth | Invalidate attempt, preserve prior owner | No accepted stale exchange; reconcile any completed server state | Browser dismissal and app switch/back button |
| Offline Signup | Honest offline state, no queued password | Unknown network outcomes reconcile without duplicate sends/accounts | Airplane mode, reconnect and process termination |
| Account switching | Cancel pending operations and clear owner-scoped state | Only verified target UUID/session authorized | A→B and shared-device isolation; Guest cannot unlock A |
| Guest→Registered | Consent boundary, preserved IDs and recovery | No workout upload; Auth completion is not local migration | Actual approved local transaction tested later, not simulated as delivered |

Before enabling either method, also cover password recovery purpose, manual linking denial, email change/unlink/delete recovery, CAPTCHA provider outage and server-authoritative session checks. Native Google module selection, Expo Go compatibility and release-build acceptance are separate; no Expo Go result establishes production security. No source, hosted or device Auth tests were run by this documentation task.

#### Owner decision register and provider references

| Decision | State / acceptance gate |
| --- | --- |
| A01 / Email ceremony (historical; superseded by C01) | PROPOSED: choose password-first confirmation versus ADR-009 OTP-first; reconcile product UX only after acceptance |
| A02 / Google flow | PROPOSED: system-browser S256 PKCE preferred; native ID-token path/build/nonce trade-offs DEFERRED |
| A03 / Linking policy feasibility | PROPOSED consent policy; HIGH gate on automatic same-email linking, creation intent and proof of both identities; no unsupported configuration assumption |
| A04 / Passwords and sessions | PROPOSED length/breach policy, secure adapter, refresh/recent-auth/revocation and recovery behavior; hosted/native verification required |
| A05 / Abuse and privacy | PROPOSED CAPTCHA provider/mobile surface, endpoint coverage, quotas, deliverability, monitoring ownership/retention; missing trusted enforcement requires separate scope approval |

Official provider documentation inspected on2026-12-16 through the public Supabase documentation source: [Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking), [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow), [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [native deep links](https://supabase.com/docs/guides/auth/native-mobile-deep-linking), [password signup](https://supabase.com/docs/guides/auth/passwords), [password security](https://supabase.com/docs/guides/auth/password-security), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha), [rate limits](https://supabase.com/docs/guides/auth/rate-limits), [sessions](https://supabase.com/docs/guides/auth/sessions). SDK/platform versions and hosted behavior must be revalidated at implementation; these references do not approve resources, guarantees or credentials.


<a id="auth-doc-01b-decision-pack"></a>

### AUTH-DOC-01B / Independent review and Owner decision pack

**Review-pack verdict: READY FOR OWNER APPROVAL. Combined explicit-consent-only Google+Email implementation verdict: BLOCKED — OWNER DECISION REQUIRED.** Neither verdict authorizes publication, implementation or infrastructure changes. This refinement supplements the AUTH-DOC-01 candidate; all new policies below are PROPOSED unless explicitly identified as an already ACCEPTED TNYX boundary. This is a standalone TNYX contract; implementation and hosted acceptance remain separately gated.

Reviewed TNYX baseline: `04e11e31ff37eba4b2a4cafce41d3b89ab40a6d7`. Provider capabilities were assessed on2026-12-16; selected hosted versions and settings remain UNVERIFIED. No hosted Auth project was probed and no Auth runtime tests were performed by this documentation task.

#### TNYX admission and verification requirements

Canonical address handling must remain an explicitly approved provider-aligned policy; no Gmail/Googlemail alias folding, whole-address lowercase or custom ownership index is adopted by this draft. Pending and duplicate Signup feedback must remain enumeration-safe; provider response heuristics are not proof of account ownership or a valid session. An optional client admission call, in-flight resend guard or post-login UUID check is not complete server enforcement.

No disposable-domain blocking, CAPTCHA coverage, creation hook or distributed Signup/resend/recovery budget is claimed enabled. Choose concrete OTP targets only with implementation evidence. In particular, a six-digit UI, expiry countdown or resend delay does not establish atomic single use, per-challenge failed-attempt lockout, rolling recipient budgets or recovery-purpose separation. Future acceptance must exercise simultaneous redemption, wrong attempts followed by a correct code, cross-purpose redemption and direct password APIs; no historical result is presented as a TNYX test.

#### Automatic linking: exact feasibility verdict

**BLOCKED / OWNER DECISION REQUIRED** for the proposed guarantee that Google+Email identities link only after explicit TNYX consent. This concerns provider identity attachment to a UUID; it is distinct from merging two UUIDs and distinct again from consented local Guest ownership transfer. None of these operations is authorized by email equality alone.

In the reviewed Auth implementation, the account-linking decision first matches an existing provider subject/provider. Its lowercased email matching set includes provider emails marked verified **or** admitted under `Mailer.Autoconfirm`; this is more precise than "every equal email links." With no eligible verified emails, it chooses account creation and may remove a duplicate email from the candidate. Otherwise matching identities/users are scoped by linking domain; the default domain includes non-SSO users. SAML has isolated domains. One eligible owner, including the legacy-user case, may produce `LinkAccount`; multiple/inconsistent owners produce `MultipleAccounts`, which is rejected. Subject/provider continuity can select `AccountExists` independently of current email equality.

External identity processing attaches the incoming identity to that existing owner without app-level consent proof. Its unconfirmed-user handling, including RemoveUnconfirmedIdentities, can clear the password for incoming non-email/non-phone identities and remove previous unconfirmed identities. This mitigates pre-account takeover; it is not a TNYX consent ceremony or a reason to reimplement the provider's security logic.

BeforeUserCreatedExternal skips decisions other than `CreateAccount`: it cannot veto the existing-owner `LinkAccount` branch. Both browser OAuth and native ID-token processing reach this account-decision path. No OAuth identity admission/authorization hook is present in the reviewed hook configuration, hook registry or official hook documentation. A similarly named OAuth-server authorization/consent facility for third-party clients would not prove a Google identity-admission veto. Re-evaluate the selected provider version explicitly; no permanent provider-wide impossibility is claimed.

Configuration nuance: `ManualLinkingEnabled` controls manual linking, not a blanket automatic-linking switch. Experimental ProviderLinkingDomains and its deprecated predecessor can separate matching pools; they are not per-attempt consent proof, and hosted exposure/support has not been verified. Do not claim no linking-related configuration exists, enable an experimental value, or infer selected hosted behavior from documented defaults.

An app-side preflight is bypassable through direct Auth API calls, races state changes and can leak account existence. Manual linking consent UI and post-login UUID checks do not undo an already accepted automatic link. Before implementation, Owner must choose: retain the strict consent-only policy and demonstrate a supported, server-enforced solution across both OAuth paths; separately evaluate an approved provider-domain/enforcement design; or explicitly revise the proposed identity-attachment policy after reviewing verified-email trust/recovery consequences. Do not approve automatic linking silently or introduce a second identity authority. Local Guest binding/import consent remains ACCEPTED direction and cannot be relaxed by this choice.

#### Disposable/temporary Email admission proposal

**PROPOSED decision, not an active blacklist.** Recommended first posture: approve the policy and evidence process before activating any domain deny list. A short-lived mailbox can amplify signup/mail abuse, but a domain label is a fallible abuse signal, not proof of malicious identity or a substitute for verification, CAPTCHA and budgets. Guest local use remains independent of any account-admission denial.

| Area | Proposed contract / status |
| --- | --- |
| Detection and scope | PROPOSED: classify evidence-backed disposable/temporary domains separately from unknown domains. Do not infer disposability from free pricing, privacy branding, aliases, MX host, domain age or hidden personal data alone |
| Legitimate providers | PROPOSED: preserve legitimate privacy-focused mail, relay and custom-domain users; privacy services are not automatically temporary mail. Do not adopt Gmail alias folding as a TNYX blocking/ownership rule |
| Normalization | PROPOSED: normalize the domain only under a selected, tested IDNA/Unicode policy, compare canonical lowercase A-labels, validate address syntax and reject malformed input without repairing it into another mailbox. Unicode/confusable/unsupported-domain handling must be explicit; do not block all international domains |
| Matching | PROPOSED: exact domain match by default. Parent/subdomain expansion requires evidence of ownership and explicit scope; no broad suffix/glob that blocks unrelated hosted domains. Any public-suffix dependency/version needs separate implementation approval |
| List provenance | PROPOSED: record publisher/source URL, license, version/content digest, fetched/reviewed dates, evidence/reason and responsible owner. Review poisoned entries and stale/overbroad rules; do not auto-import an untrusted feed or execute supplied content |
| Update lifecycle | PROPOSED: bounded review cadence, immutable version, staged evaluation, false-positive tests, explicit activation and rollback to the last reviewed version. DEFERRED: exact cadence, distribution/storage mechanism and stale-feed availability policy |
| False positives / appeal | PROPOSED: generic account-admission result with accessible appeal/manual review, purpose-limited evidence and bounded retention. Exceptions must be reviewed/server-owned, not client allowlist flags; do not reveal account existence or require unnecessary sensitive documents |
| Server admission | PROPOSED: use a supported Before User Created hook only for covered new-account decisions after separate scope approval. UNVERIFIED: hosted activation and all provider paths. It does not protect existing-user linking, resend, Login or recovery by itself |
| Existing accounts and availability | PROPOSED: a new domain classification does not automatically delete/unlink accounts, revoke sessions or block recovery. DEFERRED: unknown/stale-list service behavior and emergency response must be chosen explicitly; CAPTCHA outage policy is separate |
| Monitoring and privacy | PROPOSED: coarse reason/count and list-version diagnostics, not raw/hashed mailbox identifiers in unrestricted logs. Any server identity/IP counters need approved purpose/access/retention; no full email sent to an external reputation vendor without explicit approval |

Signup, resend and recovery require distinct provider/server enforcement with per-IP, per-identity and project/delivery budgets. UI cooldowns, list checks before the SDK call and a new-device reset are not security controls. The Before User Created hook does not implement send quotas or failed-attempt counters. hCaptcha/Turnstile remain candidates; native rendering/accessibility, server token verification and endpoint coverage must be proven. If hosted controls cannot meet the chosen policy, stop and request a separately bounded enforcement decision; do not deploy a function or proxy that leaves the original endpoint bypassable.

#### Email ceremony decision: A versus B

**Historical recommendation — superseded: Owner now selects Option B (OTP-first) in AUTH-DOC-01C.**

**Recommendation: Option A as the next implementation candidate, subject to Owner acceptance and hosted/native gates.** It follows the managed password-signup/confirmation model with fewer purpose/enrollment steps. It does not automatically solve linking, enumeration, spam or session security. Option B remains a valid product proposal only after stronger purpose, password-enrollment, single-use and abuse guarantees are demonstrated; do not equate a six-digit screen with those guarantees.

| Dimension | A / Email+Password+Confirmation | B / Email→OTP→Password |
| --- | --- | --- |
| Expo complexity | SDK signup/pending state plus deep-link/PKCE confirmation and password UI | Additional challenge/retry/resume state, OTP UI, enrollment completion and password-authority boundary |
| Supabase compatibility | Documented managed model; confirmation/settings/session behavior still UNVERIFIED | OTP primitives exist, but verification can issue a session that can call password APIs; purpose and password-enrollment control are not established by routes |
| Enumeration | Generic duplicate/pending outcomes and provider-config tests required | Send/verify/resend responses and unknown/existing enrollment must also resist enumeration |
| Spam / delivery | Initial confirmation plus bounded resend/recovery; SMTP/quotas still gated | Short codes add resend/guess windows; expiry, rolling budgets and per-challenge counters need trusted enforcement |
| Password safety | Never persist password for background retry; server policy and secure confirmation recovery required | Prove signup-only/recovery-only ceremony and deny unauthorized direct password replacement after generic OTP login |
| Session lifecycle | No authenticated success for a pending/unconfirmed response; verified session and recent-auth policy required | Authenticated OTP session must not silently imply enrollment complete or unrestricted reset authority |
| Linking | Same unresolved provider-level Google+Email gate | Same gate; OTP-first does not prevent automatic provider linking |
| Recovery | Separate provider recovery purpose, callback and re-auth policy | Challenge purpose cannot be inferred from UI; validate cross-purpose redemption and direct password APIs |
| Guest compatibility | Optional; preserve guest owner/data until approved consented local binding | Same requirement; OTP authentication cannot adopt/unlock a Guest/foreign database |
| Native tests | Android/iOS password managers, browser/mail callback, cold/cross-device confirmation, interruption | All relevant A cases plus code entry/autofill, concurrent redemption, attempt lockout, restart/recovery-purpose boundaries |

Concrete OTP/abuse numbers remain PROPOSED/DEFERRED targets in TNYX, with actual provider configuration UNVERIFIED. Choosing A does not accept those quotas, deploy Google, waive CAPTCHA, replace ADR-009 without a recorded decision, or authorize a custom Auth service. A credential-bearing Expo Go preview is not release security acceptance.

#### Review findings, threat coverage and decision gates

| Finding | Severity / disposition | Required action |
| --- | --- | --- |
| L1 / Consent-only linking cannot presently be guaranteed | HIGH; combined Google+Email flow BLOCKED | Owner identity-policy decision plus supported server-path evidence; no UI-only workaround |
| L2 / Creation hook mistaken for complete admission | HIGH design risk; documented here, not a deployed TNYX flaw | Test existing-user linking, browser/native paths and direct API separately; covered creation hook cannot stand in for missing controls |
| O1 / OTP atomicity, attempts and purpose assumptions | HIGH if relied upon before proof; provider enforcement UNVERIFIED | Do not treat unproven targets as provider guarantees; isolated hosted negative acceptance before Option B |
| D1 / Disposable-list false positives/poisoning and PII leakage | MEDIUM proposal risk | Owner policy/provenance/appeal/retention decision before any list activation |
| R1 / Documented capability versus hosted-state drift | MEDIUM evidence limitation | Revalidate selected SDK/Auth version and hosted config; documented capabilities are not fresh runtime proof |

Add these future tests to the existing Auth acceptance matrix: disposable versus legitimate privacy domains, unknown domain and malformed/IDN equivalents; exact/subdomain matching, poisoned/stale feed and rollback, false-positive appeal; direct REST signup bypass of app list checks; new-user hook rejection versus existing-user link not invoking it; same-email verified/unconfirmed and different linking domains; direct native ID-token login; simultaneous OTP redemption, wrong-attempt then valid-code acceptance, cross-purpose recovery and direct password mutation. For each, source-level deterministic tests establish parsing/state contracts, isolated hosted tests establish provider/atomic enforcement, and Android/iOS tests establish native UX/callback behavior. None of these outcomes is PASS in this review.

| Owner decision | Recommendation / alternatives | Current state |
| --- | --- | --- |
| B01 / Enrollment (historical; superseded by C01) | Evaluate A first; keep B deferred until its security gates pass | PROPOSED; Owner acceptance required |
| B02 / Provider attachment consent | Keep strict consent-only proposal blocked pending enforcement proof, or explicitly review a revised identity-link policy | BLOCKED / OWNER DECISION REQUIRED |
| B03 / Linking-domain or other trusted mechanism | Evaluate only supported selected-hosted controls, all direct entry points and recovery consequences | DEFERRED / UNVERIFIED; no config change approved |
| B04 / Disposable Email policy | Evidence-backed, privacy-preserving policy before any blacklist activation | PROPOSED; list/source/threshold/appeal/availability decisions pending |
| B05 / OTP and abuse budgets | Select concrete targets with provider evidence, without importing unverified limits | PROPOSED / DEFERRED; enforcement UNVERIFIED |
| B06 / Implementation and publication | Separate bounded implementation, hosted/native validation and later signed documentation publication decisions | NOT AUTHORIZED by this review |

Accepted Auth-only authority, Guest independence, stable local owners, explicit Guest migration consent and device-authoritative workout data remain unchanged. No disposable list, hook, rate-limit setting, OAuth credential, service, account, database schema or code was created or enabled.


<a id="auth-doc-01c-owner-architecture"></a>

### AUTH-DOC-01C / Owner-selected Direct Auth and OTP-first architecture

**Current decision authority:** the Owner selects Expo/React Native → direct Supabase Auth, no separate custom TNYX Backend at this stage, optional Signup and independent Guest Mode. Selected Email Signup UX is **Email → Verify OTP → Create Password → Account Ready**; existing-user Login is **Email → Password**. These are OWNER-SELECTED architecture/UX decisions, not implementation or production acceptance. This section supersedes the earlier enrollment-choice recommendations/A01/B01 entries; their text remains historical. Password-first is not the selected Signup flow.

| Classification | Meaning in this contract |
| --- | --- |
| OWNER-SELECTED UX / architecture | OTP-first Signup, password Login, Direct Supabase phase and future Backend integration when justified; same Supabase Auth identity and independent Guest Mode |
| PROPOSED CONTROL | Eligibility enforcement, session-storage adapter, concrete quotas, admission/CAPTCHA policy, migration and rollback mechanisms below |
| VERIFIED ENFORCEMENT | Requires evidence for the exact selected provider/configuration/resource and scenario; no TNYX production Auth enforcement is verified by this document |
| UNVERIFIED | Hosted settings, hooks, Auth session/purpose behavior, storage, callback and Android/iOS execution |
| BLOCKED | A strict production guarantee lacks demonstrated trusted enforcement; UX selection is retained while implementation of that capability waits |

Supabase remains the Registered identity authority; future server operations must preserve its canonical UUID. Auth-only authority does not approve profile/entitlement tables, workout cloud storage, migrations or a custom Auth service. The published app still provides development UI rather than operational Signup. There is no new dependency, adapter implementation, route, hosted service or configuration in this task.

#### Conceptual Auth boundary and composition

| Conceptual component | Responsibility | Trust limit |
| --- | --- | --- |
| AuthService | Stable application entry for Signup/Login/verification/enrollment/recovery/logout; explicit results such as pending, rejected, throttled, cancelled and unknown outcome | Orchestrates approved capabilities; does not infer ownership from email or manufacture eligibility/session proof |
| AuthStateMachine | Presentation/workflow transitions, intent/attempt generation, stale response rejection and resumable UX | Client state is untrusted for authorization; an attacker can skip screens or call provider APIs directly |
| SupabaseAuthAdapter | Phase1 translation to supported Supabase APIs and provider evidence/results; isolate SDK-specific errors and session handling | A direct endpoint's security is only as strong as verified provider controls; adapter checks are bypassable |
| Future BackendAuthAdapter | Phase2 translation to a versioned first-party contract for separately approved server operations | Not a second identity authority; changing adapters cannot close an independently callable provider endpoint |
| SessionStorageAdapter | Reviewed native secure token/attempt-material storage, refresh serialization and lifecycle cleanup | No plaintext credentials in appearance preferences/SQLite/logs; native storage/durability, backup and reinstall behavior require separate tests |
| AuthEligibilityPolicy | Define purpose, account-readiness and recent-auth requirements; report pending/blocked capabilities to the client | Authoritative evaluation must occur at each protected provider/resource boundary, using trusted evidence/writers; a client policy object/boolean grants no permission |

These are conceptual responsibilities, not speculative TypeScript interfaces, packages or files. Screens consume stable AuthService outcomes rather than raw SDK responses; the composition root selects only approved operations. Keep business/local-owner logic independent of SDK/navigation. Preserve UX and public semantic results across migration, while allowing reviewed error/recovery improvements; do not promise that future transport changes require zero platform testing.

```mermaid
flowchart LR
    accTitle: Selected direct Auth and future Backend composition
    accDescr: Phase one uses a Supabase adapter. A separately approved phase two can mediate selected operations through a backend while Supabase remains the same identity authority. Neither path grants local fitness ownership.
    subgraph P1[Phase 1 selected direction]
      E1[Expo screens] --> S1[AuthService] --> A1[SupabaseAuthAdapter] --> U1[Supabase Auth]
    end
    subgraph P2[Phase 2 future separately gated]
      E2[Expo screens] --> S2[AuthService] --> A2[BackendAuthAdapter] --> B[Trusted TNYX Backend] --> U2[Same Supabase Auth identity]
    end
    classDef local fill:#27272A,stroke:#A1A1AA,color:#FAFAFA
    classDef cloud fill:#172554,stroke:#93C5FD,color:#DBEAFE
    classDef gate fill:#451A03,stroke:#FBBF24,color:#FEF3C7
    class E1,S1,A1,E2,S2,A2 local
    class U1,U2 cloud
    class B gate
```

Phase2 illustrates mediation of selected security-sensitive operations, not proxying every request or creating a Backend now. The account/session authority remains Supabase in both paths. Fitness repositories and local Guest ownership do not migrate to that Backend implicitly.

#### OTP-first lifecycle: client state versus trusted evidence

The intended happy path is **GUEST / SIGNED_OUT → EMAIL_SUBMITTED → OTP_PENDING → EMAIL_VERIFIED_PASSWORD_PENDING → PASSWORD_ENROLLMENT_PENDING → ACCOUNT_READY**. A pre-existing permitted Guest owner is retained independently throughout. State names describe orchestration, not a database schema or signed authorization claim.

| State | Required evidence / transition rule |
| --- | --- |
| GUEST / SIGNED_OUT | No account assumed. Guest local use needs no Supabase identity; selecting Signup begins a new intent, not a local-owner transfer |
| EMAIL_SUBMITTED | Validate the address under the proposed minimal/provider-aligned policy; submit only an approved Signup request, with server anti-abuse controls. Do not persist a password for later transmission |
| OTP_PENDING | Provider acknowledgement permits check-email UX, not authenticated success. Track bounded attempt/context and authoritative resend response; neither a countdown nor OTP UI proves a server challenge counter |
| EMAIL_VERIFIED_PASSWORD_PENDING | Require verified provider/session evidence for the same live attempt/subject. OTP verification may already create a Supabase session; this is deliberately **not ACCOUNT_READY** |
| PASSWORD_ENROLLMENT_PENDING | Submit initial enrollment only if its purpose/eligibility can be enforced at the actual password-mutation boundary. A client-only assertion that the password was never set is insufficient |
| ACCOUNT_READY | Require acknowledged enrollment plus authoritative eligibility for the requested account capability and a valid matching session. Do not infer readiness from provider list, user metadata, route, cached UI or merely receiving an access token |

Create Password, account-profile completion, workout personalization and Guest import remain separate concerns. Optional health/fitness answers must not activate accounts or block ordinary Guest recording. There is no deployed readiness marker or trusted writer approved here; if no supported authoritative readiness/enrollment proof exists, production Account Ready gating is **BLOCKED / SECURITY FEASIBILITY GATE** rather than implemented as a local flag.

| Failure / lifecycle event | Required proposed handling |
| --- | --- |
| Expired / incorrect OTP | Show a safe failure; no transition to verified. Respect server expiry/counters and avoid responses revealing account existence |
| Resend / repeated wrong attempts | Server-authoritative interval, rolling budgets and per-challenge limits as selected later; no automatic send loop or new-install bypass. New attempts must handle old-code validity according to verified provider behavior |
| Concurrent redemption | Only approved single-use outcomes may establish the intended authority; test parallel verification and authenticated bearer effects. UI request coalescing is not atomic server consumption |
| Existing Email collision | No silent password replacement, linking or local adoption. Return generic Sign In/recovery guidance. Signup intent cannot be secured by client email preflight or an SDK create-user option alone |
| Interruption / app restart | Preserve non-secret context and local data, invalidate obsolete operations, then restore only verified supported enrollment/session evidence. Do not reconstruct readiness from saved screen state |
| Offline / unknown outcome | Signup and password mutation need the provider; keep eligible local Guest work available. Reconcile actual provider state before a bounded retry; do not queue a password or assume idempotency support |
| Password enrollment failure | Remain pending with honest failure; no fake success, automatic account deletion or Guest DB reset. Resume only after current subject/purpose/eligibility are established |
| Cancel / sign-out / account switch | Cancel pending client work and clear appropriate secure material; reject late callbacks/generations. Reconcile/revoke sessions through supported provider behavior without claiming instant bearer invalidation |
| Session revocation / expiry | Deny online protected operations until current authorization is valid. Local unlock follows its separate accepted policy; remote revocation cannot be known immediately offline |
| Recovery-purpose crossing | Recovery, login OTP and initial Signup enrollment must be separately authorized at mutation/resource boundaries. A generic verified email session is not proof of initial-enrollment or reset-purpose consent |

#### Direct Supabase feasibility and resource enforcement

**Current phase constraint:** no separate custom Backend is approved. Direct Supabase APIs may be evaluated only with their actual supported security contract. Email OTP verification can authenticate a user; an authenticated client can have access to password-update APIs. The selected screen order alone cannot restrict that authority to an initial Signup ceremony. Having an email identity, verified email, recent session or successful OTP is not proof that a request is initial password enrollment rather than an existing-account change/recovery operation.

Source review finds an authenticated password-update endpoint and a provider-side distinction between an account with and without a password. In the inspected provider implementation, configured reauthentication can exempt a recent session (within 24 hours); a separate configured current-password requirement applies to existing-password users but exempts provider-classified recovery sessions. Initial-password accounts do not satisfy that existing-password condition. These are source-level conditions, not verified TNYX hosted settings; selected version, flag availability, recovery authentication-method evidence and actual endpoint behavior need isolated verification. The inspected hook registry does not establish a dedicated before-password-update eligibility hook.

Before production, verify whether the selected provider/configuration can distinguish these operations, enforce existing-account protection and deny direct mutation outside the intended purpose. Secure-password-change/re-authentication settings may require a nonce or recent session in defined cases; they are not automatically a Signup-purpose lock or a universal veto on all fresh OTP sessions. Do not recommend disabling provider protections. No per-route client restriction, mutable `user_metadata`, local "has password" value or privately decoded token substitutes for a provider-enforced rule.

| Operation / resource | Phase1 Direct Supabase responsibility | Future Backend responsibility / remaining gate |
| --- | --- | --- |
| OTP send/verify and existing password Login | Adapter uses supported provider APIs; provider owns credential/challenge validation and configured limits. Client owns honest UX, not trusted quotas | May orchestrate approved operations, but must prove coverage of direct provider entry points; no presumed direct-API exclusion |
| Initial password enrollment / existing password change | Provider must enforce the chosen eligibility/purpose at its Auth mutation endpoint. If a generic OTP session can bypass the ceremony, the strict guarantee is BLOCKED | A server policy can protect its own endpoint, but cannot make the provider's public authenticated password-update endpoint disappear; closure needs a supported provider restriction or another separately approved policy |
| Provider-managed Auth session | Supabase owns UUID, session issuance/refresh and provider verification. Client uses a separately reviewed secure adapter | Verify Supabase tokens and current account authorization server-side; preserve identity/session compatibility and avoid unapproved reissuance as a new identity system |
| Future first-party protected API | No such TNYX service is implemented/approved now; hidden UI cannot protect one | Verify signature/issuer/audience/expiry, derive identity from subject, then enforce resource permission and current eligibility/recent-auth evidence |
| Future approved database resource | Only applicable selected Data API resources can use trusted RLS/grants; no schema is created here | RLS may enforce server-owned eligibility for those tables, but cannot govern Supabase Auth password endpoints. No client-writable eligibility marker |
| Linking / account admission | Provider decides identity attachment; creation hooks cover only their documented decisions | Google consent-only policy remains independently blocked; a creation-only hook or optional preflight/proxy is not complete mediation |
| Guest fitness and local owner | Device authority, isolation and consented binding remain separate from Auth; no cloud upload | Backend receives no implicit fitness authority and may not merge/reassign/export local data merely because a session exists |

**Per-boundary rule:** each account-only resource must derive the verified subject and enforce its required eligibility from trusted server-owned evidence, with an identified writer, integrity, freshness and revocation behavior. Examples might be supported provider claims/hooks or later approved server records; none is accepted/deployed by mentioning it. Database RLS governs its own resource; API authorization governs its endpoint; Auth credential mutations need provider-bound enforcement. A UI AuthEligibilityPolicy can explain denial but cannot authorize any of them. If the trusted evidence/writer is absent, deny the affected capability. This is not permission to add a private account table/backend beyond the current boundary.

**BLOCKED / SECURITY FEASIBILITY GATE:** strict initial-password-only enrollment, recovery-purpose isolation or ready-only account privileges cannot be claimed in Phase1 until every relevant direct endpoint is tested and its authoritative enforcement demonstrated. Fresh OTP session access to an existing-account password mutation may turn the intended Signup flow into an unintended reset path; wrong-purpose/stale/stolen evidence can enable takeover. This is a feasibility risk, not a proven deployed TNYX exploit. Do not silently switch to Password-first Signup, accept UI-only enforcement or state that future Backend introduction resolves it automatically. Proposed security policy/enforcement alternatives need an explicit Owner decision before the affected production capability proceeds.

#### Future Backend introduction, compatibility and rollback

The future Backend is introduced only when a concrete need and separate bounded approval justify it. It mediates selected operations while Supabase remains the same canonical identity authority; no account recreation, second user namespace or forced re-registration is assumed.

1. Inventory every operation, provider/direct endpoint, old mobile version and existing session affected by the new boundary. Establish versioned semantic AuthService results, retry/unknown-outcome behavior and backward compatibility before rollout; do not expose raw database rows/provider internals as public contracts.
2. Preserve the existing Supabase subject UUID and any separately approved local binding. Existing users may need ordinary re-authentication for a sensitive operation, but do not force new accounts or silently migrate/rebind Guest data. Provider-method changes and existing OTP/password users need compatibility/recovery tests.
3. Verify Supabase JWT signature with trusted keys, issuer, audience and expiry; derive the caller from `sub`, enforce operation/resource authorization and current eligibility. Define refresh ownership, rotation/concurrency, secure storage and revocation/freshness across client/server. A cached JWT claim or app feature flag cannot prove immediate revocation.
4. Select and test a supported complete-mediation mechanism **before** declaring the server-only policy effective. Old clients, known project URL/publishable key and valid sessions can still reach public Auth APIs. Do not embed privileged credentials, retry denial with service-role access, merely hide SDK calls, or assume CORS/app attestation/a changed adapter blocks direct HTTP requests. A private proxy plus an open original mutation endpoint is not enforcement.
5. Roll out operation-specific compatibility/capability handling with safe unknown-version behavior and separately approved isolated hosted tests. Do not dual-execute credential mutations or silently retry through a weaker direct path after Backend denial/outage. Any server handling passwords/tokens requires secret-minimization/redaction review; no implementation or endpoint exists now.
6. Roll back only to a previously verified policy-compatible path. If neither route can maintain the required invariant, disable the affected account capability and preserve local Guest access/isolation rather than silently restoring an unsafe direct mutation. Reconcile in-flight operations and supported sessions; do not delete users, rewrite identity history or automatically erase account/local data. Migration changes need their own approval and rollback evidence.

#### Google, anti-spam and Guest invariants carried forward

Google browser PKCE/state and native ID-token/nonce options remain proposed, with verified Supabase identity/session requirements and environment-specific callbacks. **Strict explicit-consent-only Google+Email linking remains BLOCKED / OWNER DECISION REQUIRED** under the existing feasibility assessment. App preflight, post-login UUID checks and Before User Created hooks are not proven prevention of existing-user automatic linking. OTP-first selection does not change that finding or authorize automatic attachment, account merging or local transfer.

Disposable-domain detection, trusted list provenance/versioning, IDNA/domain normalization, privacy-provider false-positive protection, appeal, review/rollback, per-IP/account/email/project budgets, CAPTCHA compatibility and privacy-minimizing telemetry remain PROPOSED CONTROL / UNVERIFIED, as detailed above. No external project's policy is adopted. Six-digit OTP, 10-minute expiry, 60-second resend, 5 sends/email/hour, 5 failed attempts/challenge and 15-minute cooldown may be evaluated as provisional targets only; Owner-selected screen order does not approve those numbers or establish their enforcement. Direct calls, concurrent redemption, send flooding, wrong attempts and recovery-purpose crossing must be tested; no historical result is a TNYX PASS.

Guest needs no Supabase account, including anonymous Auth. Signup is optional. Authentication never authorizes workout upload, another owner's local data, automatic Guest transfer or silent migration. Consent and the separately approved [local binding/import contract](data-ownership-and-backup.md#guest-to-registered-migration) are required even after Account Ready. Supabase/Backend identity, local fitness ownership, personalization and private profile completion remain distinct; mandatory-signup or no-Guest policies are not introduced.

#### OTP-first and Backend migration acceptance — future tests only

Every row below is UNVERIFIED unless future evidence explicitly records otherwise. Keep exact app/SDK/Auth/config versions, environment, subject/attempt identifiers in protected evidence, steps, expected/actual results and independent review. Source tests validate parsing/orchestration; isolated hosted tests validate enforcement; real Android/iOS tests validate native behavior. No live probes, credentials or device tests were run by this task.

| Scenario | Enforcement boundary / invariant | Required source / hosted / native evidence |
| --- | --- | --- |
| Valid OTP Signup | Provider verification, initial enrollment eligibility and ready-only resource gates | Source state transitions; hosted actual session/password/resource outcomes; Android/iOS full ceremony |
| Expiry and replay | Provider expiry and atomic consumption; no stale eligibility | Deterministic stale response tests; expired/reused code and bearer probes on isolated hosted Auth; native delayed callback |
| Concurrent redemption | Provider transaction/concurrency behavior | Parallel verification and resulting authenticated session effects, not just response counts; source coalescing alone insufficient |
| Brute-force attempts | Server challenge/IP/identity budgets | Wrong attempts then correct code, multiple clients/IPs and account-lockout abuse; native safe retry UX |
| Resend flooding | Server send/cooldown/rolling budgets | Direct/concurrent resend, changed device and delivery-quota exhaustion; accessible native throttling/cancellation |
| Existing-account collision | Provider identity/password state; no unauthorized initial enrollment | Existing password/OAuth/unconfirmed users; direct OTP signup attempts; no reset, duplicate, takeover or local adoption |
| Unauthorized password mutation | Actual Supabase Auth update boundary, not RLS/client route | Call direct password APIs with fresh generic OTP, stale/login/recovery sessions and bypassed UI; selected policy must deny unauthorized changes |
| Recovery-purpose crossing | Provider mutation/resource purpose enforcement | Valid recovery control plus wrong-type/purpose submissions and direct password updates; no claim that UI route separation is enforcement |
| Google same-email linking | Provider attachment boundary across browser/native flows | Verified/unconfirmed/colliding identities, direct ID-token/API bypass and consent evidence; strict policy remains blocked until proof |
| Session restoration/revocation | Provider refresh plus each resource's current authorization | Restart, refresh races, expiry, revocation and denied online calls; no readiness inferred from cached tokens/routes |
| Guest-to-account migration | Separate local transaction/isolation and consent | Source owner-generation checks; later approved local persistence tests and Android/iOS interrupted binding; no workout cloud upload |
| Android/iOS secure storage | Platform adapter and OS lifecycle | Tokens/verifiers absent from logs/plaintext/OS backups as required; reinstall, locked device, storage failure and cold resume; mocks not enough |
| Backend introduction without identity migration | Same Supabase UUID and compatible semantic/session contract | Old/new client/session versions, existing accounts, no forced re-registration or implicit local rebind; safe rollback cases |
| Direct endpoint bypass | Complete mediation at provider and every protected resource | Calls that omit Backend/app, use old client/publishable key/valid session or spoof eligibility; no weaker fallback after server denial |

| Remaining Owner decision / severity | State and required evidence |
| --- | --- |
| C01 / Signup and Login UX | OWNER-SELECTED: OTP-first Signup and password Login. Do not re-request the selection or substitute Option A |
| C02 / Initial enrollment versus password change — HIGH | BLOCKED / SECURITY FEASIBILITY GATE until selected provider/direct endpoint purpose and eligibility enforcement pass isolated hosted tests |
| C03 / Resource eligibility and trusted writer — HIGH | PROPOSED CONTROL; identify supported authoritative evidence and enforce it at every applicable resource; no client flag or new table implied |
| C04 / Google consent-only attachment — HIGH | BLOCKED / OWNER DECISION REQUIRED, independent of OTP-first choice |
| C05 / Abuse/Email admission/session adapter — MEDIUM | PROPOSED CONTROL / UNVERIFIED; choose actual budgets, list/CAPTCHA/secure storage and privacy lifecycle with compatible provider support |
| C06 / Backend cutover and bypass closure — HIGH | Future architecture direction selected; operation-specific mechanism, deployment, migration/rollback and complete-mediation proof need separate approval |

**Documentation verdict: READY FOR OWNER APPROVAL of this refinement.** Strict production guarantees remain BLOCKED where identified; this is not permission to implement or publish. Current Auth-only/Guest/local ownership authority, all prior security gates and existing historical evidence remain intact.


<a id="identity-policy-deferral"></a>

### Identity-policy delivery deferral / Username decision checkpoint

The detailed identity-input security policy is deferred from the current PR final tree. Its [signed historical snapshot](https://github.com/im-tnyx/Tnyx/blob/e8c01068644b3ae2f3f19cedb7487fd4196aee69/docs/security/identity-input-policy.md) preserves the reviewed record; it is **historical evidence, not an active canonical contract or implemented enforcement**. No full policy is relocated here. Unrelated Display Name, Password, Email/alias and disposable-Email proposals retain their pending status.

**Owner-selected Username Option C remains in force:** optional; never a Signup, Login, Account Ready or Guest prerequisite; Supabase Auth UUID remains canonical identity. A future Account/Profile Settings capability needs separate implementation approval. Selected grammar is 3–16 ASCII characters: first lowercase letter, last lowercase letter/digit, interior lowercase letters/digits/single underscores; no dots, leading/trailing or consecutive underscores. Trim surrounding U+0020 spaces and apply ASCII lowercase; do not silently delete invalid internal characters. Missing Username stays empty; no automatic generation from Email, Google profile or other personal information. This compact decision supersedes earlier mandatory-Username/profile-completion proposals; it is not a replacement security-policy contract.

Auth architecture, local fitness ownership and explicit consent for Guest binding remain unchanged. Initial-password enrollment authorization, OTP recovery-purpose isolation, strict consent-only Google linking, Direct Supabase endpoint-bypass protection, hosted abuse controls and Android/iOS acceptance remain unresolved. Deferral neither implements these controls nor approves production Auth.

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

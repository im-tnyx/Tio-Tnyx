<div align="center">

<p><strong>T N Y X</strong><br><sub>WORKOUTS · OWNERSHIP · MOMENTUM</sub></p>

<h1>Your training.<br>Your device. Your data.</h1>

<p>A local-first workout app for Android and iOS.<br>Built around offline training and user-controlled recovery.</p>

<p>
<kbd>React Native</kbd> &nbsp; <kbd>Expo</kbd> &nbsp; <kbd>Android + iOS</kbd><br>
<kbd>STAGE 3 · DEVELOPMENT</kbd> &nbsp; <kbd>PUBLISHED DEVELOPMENT SHELL</kbd>
</p>

<p>
<a href="docs/product/workout-app.md">Product</a> &nbsp; / &nbsp;
<a href="docs/architecture/mobile-foundation.md">Architecture</a> &nbsp; / &nbsp;
<a href="docs/development/mobile-preview.md">Preview plan</a> &nbsp; / &nbsp;
<a href="https://github.com/im-tnyx/Tnyx/pull/2">PR #2 · Ready for Review</a>
</p>

</div>

---

> [!IMPORTANT]
> **Current delivery — development-only mobile foundation.** Expo Router/Home, Core Theme, shared UI, Appearance controls and the Welcome preview are published. Appearance preferences persist on the device; workouts, production Auth, Guest runtime, SQLite fitness storage and backup are not implemented. [Delivery evidence](#delivery-with-evidence) and [pending device acceptance](docs/development/mobile-preview.md#stage3-device-qa) remain separate.

## 01 / Built around your training

| Train locally | Own your history |
| :--- | :--- |
| **Offline at the core.** Planned workout recording, resume and history use device data. | **Primary data stays on-device.** Supabase remains Auth-only under current approval; narrowly scoped private account services are proposed for review. |
| **Android + iOS.** React Native and Expo are the approved mobile direction. | **Recovery on your terms.** Planned encrypted Google Drive and iCloud backups are user-controlled. |

These are product requirements and proposals, not shipped features. Detailed MVP behavior belongs to the [product specification](docs/product/workout-app.md).

---

<a id="system-overview"></a>

## 02 / The architecture at a glance

**Proposed system boundaries** · local workouts, separate authentication, encrypted recovery.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TB
    accTitle: TNYX proposed device and cloud boundaries
    accDescr: Workout records remain in the device database. Supabase receives authentication requests only. User-selected cloud providers receive encrypted backups.
    subgraph DEVICE[DEVICE · primary workout data]
        APP[Workout app] --> DATA[(Local workout database)]
        APP --> AUTH[Authentication adapter]
        DATA --> ENC[Encrypted backup archive]
    end
    subgraph REMOTE[CLOUD · limited purposes]
        SUPA[Supabase Auth]
        BACKUP[Google Drive / iCloud]
    end
    AUTH -->|Authentication only| SUPA
    ENC -->|User-controlled upload| BACKUP

    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class APP,DATA,AUTH local
    class ENC accent
    class SUPA,BACKUP cloud
    style DEVICE fill:#18181b,stroke:#bef264,color:#fafafa
    style REMOTE fill:#172554,stroke:#93c5fd,color:#fafafa
```

[Explore module boundaries and ADRs →](docs/architecture/mobile-foundation.md) · [Review ownership and recovery →](docs/architecture/data-ownership-and-backup.md)

---

## 03 / Find your route

| Start here | What you will find |
| :--- | :--- |
| **[Product](docs/product/workout-app.md)**<br>Scope & experience | Approved requirements, proposed MVP journeys and open product decisions |
| **[Architecture](docs/architecture/mobile-foundation.md)**<br>Structure & decisions | [Feature boundaries](docs/architecture/mobile-foundation.md#feature-architecture), [Design System contracts](docs/architecture/mobile-foundation.md#application-design-system), technology and ADRs |
| **[Data ownership](docs/architecture/data-ownership-and-backup.md)**<br>Privacy & recovery | Profile isolation, local model, encryption and restore failure handling |
| **[Visual Design Contract](docs/design/DESIGN.md)** | Approved monochrome direction, development geometry and visual acceptance |
| **[Documentation Design](docs/design/DOCUMENTATION_DESIGN.md)** | Writing, navigation, diagram and accessibility standards for repository documents |
| **[Technical Theme Contract](apps/mobile/src/theme/README.md)** | Existing APIs, token ownership, preferences and fallbacks |
| **[ADR-011](docs/architecture/mobile-foundation.md#application-design-system)** | Accepted Core Theme direction versus deferred future capabilities |
| **[Mobile preview](docs/development/mobile-preview.md)**<br>Develop & validate | Codespaces → Expo Go startup, validation and pending device acceptance |
| **[Current task](.ai/current.md)**<br>Authority & continuity | Authorized work, baseline, evidence and next bounded action |

> [!NOTE]
> **Current Owner disposition.** The minimal mobile baseline remains accepted. PRODUCT-04 superseded V3's account-required product policy with account-optional production; Guest runtime is not implemented. Development preview is isolated. Supabase remains Auth-only; ADR-007 private account services and sensitive enrollment/binding/recovery decisions remain proposed or deferred. No cloud resources or workout implementation are included. [Review the decision history](docs/architecture/mobile-foundation.md#v3-account-boundary).

<a id="delivery-with-evidence"></a>

## 04 / Delivery, with evidence

| Milestone | State | Evidence / next gate |
| :--- | :--- | :--- |
| Security foundation | **DELIVERED** | [PR #1](https://github.com/im-tnyx/Tnyx/pull/1), same-tree signed root and [Phase 0 receipt](.ai/tasks/active/phase-0-foundation.md) |
| Main CI, push and catch-up audits | **VERIFIED** | Historical runs linked in the Phase 0 receipt |
| Stage 1 / V3 documentation | **BOUNDED BASELINE ACCEPTED** | Owner accepts minimal Stage 2 direction; deferred decisions and documentation visual acceptance remain explicit |
| Genuine App positive evidence | **PUBLISHED FOUNDATION PASS** | [DOC-03 receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) preserves its historical evidence. Published DOC-04 `99a0e94` has both required App `5032971` checks SUCCESS; 33 local mobile tests (mocked native bridges) are not hosted mobile CI. |
| Full operational security acceptance | **DEFERRED FOR LIMITED DEVELOPMENT** | Owner risk disposition, not test PASS; negative publication and bypass remain prohibited |
| Mobile foundation | **PUBLISHED DEVELOPMENT SHELL** | [Stage3 receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7760958114); usable tunnel and Owner physical-device acceptance pending |
| F01/F02 and Welcome | **PUBLISHED DEVELOPMENT PREVIEWS** | [Recovery fixes](https://github.com/im-tnyx/Tnyx/commit/27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7) and [Welcome route](https://github.com/im-tnyx/Tnyx/commit/3069c3063be3cdbf9cf8bc84ef6266b08e1a1b70); source tests do not establish native acceptance |

---

<a id="working-in-this-repository"></a>

## 05 / Working in this repository

### Choose a reading path

- **Owner:** [product decisions](docs/product/workout-app.md#open-product-decisions) → [delivery gates](.ai/tasks/active/phase-1-mobile-foundation.md#live-security-sequence-and-unresolved-gates).
- **Developer:** [architecture](docs/architecture/mobile-foundation.md) → [preview and validation](docs/development/mobile-preview.md).
- **Architect:** [decision records](docs/architecture/mobile-foundation.md#architecture-decision-records) → [ownership and recovery](docs/architecture/data-ownership-and-backup.md).
- **AI Agent:** [operating contract](AGENTS.md) → [current task](.ai/current.md) → exact live PR evidence.

**Status vocabulary:** *Approved* means Owner-accepted direction; *Proposed* awaits a decision; *Implemented* requires source; *Verified* requires named evidence; *Deferred* is outside the active delivery. A diagram never implies implementation.

Start with [AGENTS.md](AGENTS.md), the [task router](.ai/current.md), [engineering guidance](.ai/core/engineering.md) and the [security contract](docs/security/COMMIT-ATTRIBUTION-GUARD.md). Keep approved requirements, proposed decisions and actual validation evidence distinct. AI-assisted development is allowed with truthful provenance and genuine human attribution; automatic AI commit-credit trailers are prohibited.

Documentation follows the [documentation design contract](docs/design/DOCUMENTATION_DESIGN.md): GitHub-native headings, tables, callouts and meaningful Mermaid diagrams. No external presentation assets or documentation framework is required. Published checks, independent review, Owner approval and operational acceptance remain separate gates.

> [!NOTE]
> **Documentation identity.** Charcoal groups local modules, lime marks key outcomes, blue identifies cloud services and amber marks approval gates. Labels carry the same meaning without color. This palette and typographic wordmark are documentation proposals; they do not establish approved app branding. Technology/status chips describe direction and delivery state, not certifications or passing checks.

---

## 06 / Build the workout app first

**Local experience → account integration → recoverable production app.**

| Build | Connect | Harden |
| :--- | :--- | :--- |
| Foundation → Design → SQLite → Exercise library → Builder → Active workouts → History | Auth → Profile/onboarding → Secure account binding | Encryption engine → Drive/iCloud → Native security → Release |

[Explore the fourteen-slice roadmap →](docs/product/workout-app.md#app-first-implementation-order) · [Review intended onboarding →](docs/product/workout-app.md#production-onboarding)

Each slice needs bounded approval. Development-only preview is isolated from the accepted account-optional production direction; Guest Mode remains a future implementation. The Owner accepts the bounded Stage 2 foundation and Stage 3 Core Theme direction, not all V3 proposals; published checks certify only their recorded revisions.


## 07 / Run the development preview

Use Node 24 LTS (tested with 24.22.3) and pinned pnpm 10.34.10. From the repository root:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm format:check
corepack pnpm dev:tunnel
```

Scan the Expo Go QR on Android/iOS using a client compatible with SDK 58. No local native toolchain or cloud project is needed. The tunnel needs network access; [full startup instructions and acceptance limits](docs/development/mobile-preview.md) explain account matching, diagnostics and troubleshooting. This preview has no training data or account connection and does not establish approved production branding.


<a id="documentation-language"></a>

## 08 / One documentation language

The document system uses text hierarchy, whitespace and semantic diagrams instead of decorative assets. This visual language belongs to documentation; mobile appearance/fonts follow the approved visual contract, while numerical geometry and native visual acceptance remain pending.

| Role | Reference | Non-color meaning |
| --- | --- | --- |
| Local modules | `#27272A` | Device/group label and boundary box |
| Primary outcomes | `#BEF264` | Explicit result label |
| Cloud services | `#93C5FD` | Named external service and payload arrow |
| Decisions / approval | `#FBBF24` | Question/gate label and distinct node shape |

Use these as accents with readable text/surfaces, not as a promise of contrast on every background. Check both themes, avoid light blue/lime text on white, and never convey approval by color alone. Diagram source keeps readable labels, accessible titles/descriptions and a consistent charcoal surface; it need not switch palette with the surrounding GitHub theme.

Main-document anatomy: identity → title → purpose/scope/status → related navigation → contents when long → requirements/decisions → meaningful diagrams → risks/failure states → acceptance → references. Use numbered major sections and stable explicit anchors when renaming headings. Each fact has one canonical owner:

| Owner | Contract |
| --- | --- |
| This README | Entry point, status vocabulary, documentation visual language and navigation |
| Product | Journeys, requirements, acceptance and roadmap |
| Architecture | Runtime/feature boundaries and ADR decisions; links to visual and technical Design System owners |
| Design / module | DESIGN.md owns visual rules; Theme README owns actual integration and known technical risks |
| Data ownership | Identity/data boundaries, threats and recovery |
| Development | Reproduction, future testing strategy and device evidence |

The target information architecture is an evolution plan, not a file checklist. Keep feature/Design System ADRs in the existing architecture page, threats in data ownership, and testing in the preview guide. The existing `docs/design/DESIGN.md` is the canonical visual contract. Further design pages, dedicated feature/testing/standards pages and an ADR directory need demonstrated size/ownership benefit and explicit path approval. No empty catalogs, mirrored specifications or copied third-party template are needed.


## 09 / Core appearance foundation

Stage 3 implemented and published: monochrome Light/Dark/System, neutral or optional accent, System/Inter/Nunito fonts, Solid and capability-gated Glass, device-local preferences and a development-only settings preview. Native/device/visual acceptance remains pending; publication is recorded in the Stage3 receipt. The earlier F01/F02 audit findings have [published source corrections](apps/mobile/src/theme/README.md#confirmed-unresolved-audit-findings); native font/persistence acceptance remains pending. Welcome is a published development preview with honest unimplemented-flow feedback, not production onboarding. [Visual contract](docs/design/DESIGN.md) · [Technical Theme contract](apps/mobile/src/theme/README.md). No workout/account feature is added.


<a id="documentation-authority"></a>

## 10 / Documentation authority

| Question | Authoritative owner |
| --- | --- |
| What is implemented? | Runtime TypeScript/configuration, installed dependency pins and verified runtime evidence |
| What direction/rules are approved? | Canonical docs/ product, visual design, architecture and acceptance requirements |
| What architecture was accepted? | Existing ADR records own their stated decisions/history; ADR-011 accepts Core Theme direction, while ADR-010 and ADR-007 remain proposed; ADRs are not duplicate usage manuals |
| How should a feature use Theme/UI? | Theme README owns public API usage, token ownership, preferences, fallback behavior and shared UI integration |
| What was delivered/tested, and what is blocked? | Current task checkpoints and exact-head GitHub receipts/checks |
| What happened earlier? | Historical preparation/audit records, retaining their original revision and limits |

When statements conflict, identify the question and conflicting text, consult its authoritative owner/source and reconcile the stale current document or label it historical. Never silently combine incompatible statuses. Publication is not production readiness; successful App checks do not close all operational security gates. Appearance preference persistence exists; workout, account, health and nutrition persistence do not. Approved monochrome direction, implemented code, proposed numerical geometry, deferred features and UNVERIFIED native/device acceptance remain distinct. No new file or competing specification is created by this contract.

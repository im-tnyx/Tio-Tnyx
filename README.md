<div align="center">

<p><strong>T N Y X</strong><br><sub>WORKOUTS · OWNERSHIP · MOMENTUM</sub></p>

<h1>Your training.<br>Your device. Your data.</h1>

<p>A local-first workout app for Android and iOS.<br>Built around offline training and user-controlled recovery.</p>

<p>
<kbd>React Native</kbd> &nbsp; <kbd>Expo</kbd> &nbsp; <kbd>Android + iOS</kbd><br>
<kbd>STAGE 1 · DOCUMENTATION</kbd> &nbsp; <kbd>APP · PLANNED</kbd>
</p>

<p>
<a href="docs/product/workout-app.md">Product</a> &nbsp; / &nbsp;
<a href="docs/architecture/mobile-foundation.md">Architecture</a> &nbsp; / &nbsp;
<a href="docs/development/mobile-preview.md">Preview plan</a> &nbsp; / &nbsp;
<a href="https://github.com/im-tnyx/Tnyx/pull/2">Draft PR #2</a>
</p>

</div>

---

> [!IMPORTANT]
> **Current delivery — documentation only.** Product direction is approved; the app is not implemented. Installation, mobile preview, backup and production acceptance remain future gates. Owner reports the scoped Actions policy configured. Genuine App positive acceptance requires successful checks on the current PR head; consult [PR #2](https://github.com/im-tnyx/Tnyx/pull/2) for current evidence.

## 01 / Built around your training

| ◈ Train locally | ◇ Own your history |
| :--- | :--- |
| **Offline at the core.** Planned workout recording, resume and history use device data. | **Primary data stays on-device.** Supabase remains Auth-only under current approval; narrowly scoped private account services are proposed for review. |
| **Android + iOS.** React Native and Expo are the approved mobile direction. | **Recovery on your terms.** Planned encrypted Google Drive and iCloud backups are user-controlled. |

These are product requirements and proposals, not shipped features. Detailed MVP behavior belongs to the [product specification](docs/product/workout-app.md).

---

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
| **[Architecture](docs/architecture/mobile-foundation.md)**<br>Structure & decisions | Module map, technology evaluation, version evidence and ADRs |
| **[Data ownership](docs/architecture/data-ownership-and-backup.md)**<br>Privacy & recovery | Profile isolation, local model, encryption and restore failure handling |
| **[Mobile preview](docs/development/mobile-preview.md)**<br>Develop & validate | Proposed Codespaces → Expo Go workflow and device acceptance |
| **[Current task](.ai/current.md)**<br>Authority & continuity | Authorized work, baseline, evidence and next bounded action |

> [!NOTE]
> **V3 architecture proposal.** Production onboarding requires an account; local workout development remains app-first and isolated. Private Supabase account metadata and optional avatar storage require explicit boundary acceptance. Workout/fitness records remain local with no automatic synchronization. [Review the decision](docs/architecture/mobile-foundation.md#v3-account-boundary).

## 04 / Delivery, with evidence

| Milestone | State | Evidence / next gate |
| :--- | :--- | :--- |
| Security foundation | **DELIVERED** | [PR #1](https://github.com/im-tnyx/Tnyx/pull/1), same-tree signed root and [Phase 0 receipt](.ai/tasks/active/phase-0-foundation.md) |
| Main CI, push and catch-up audits | **VERIFIED** | Historical runs linked in the Phase 0 receipt |
| Stage 1 documentation | **IN REVIEW** | [Draft PR #2](https://github.com/im-tnyx/Tnyx/pull/2); original candidate has 560 hosted regressions PASS |
| Genuine App positive acceptance | **VERIFY CURRENT HEAD** | Owner-configured policy; actual App `5032971` outcomes belong in [PR #2](https://github.com/im-tnyx/Tnyx/pull/2) |
| Negative live enforcement tests | **UNAPPROVED** | Separate authorization and recovery constraints |
| Mobile implementation / device preview | **PROPOSED** | Applicable security acceptance and separate Stage 2 approval |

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

Documentation uses GitHub-native headings, tables, callouts and meaningful Mermaid diagrams. No external presentation assets, documentation framework or duplicated specification is required. Published checks, independent review, Owner approval and operational acceptance remain separate gates.

> [!NOTE]
> **Documentation identity — proposed.** Charcoal groups local modules, lime marks key outcomes, blue identifies cloud services and amber marks approval gates. Labels carry the same meaning without color. This palette and typographic wordmark are documentation proposals; they do not establish approved app branding. Technology/status chips describe direction and delivery state, not certifications or passing checks.

---

## 06 / Build the workout app first

**Local experience → account integration → recoverable production app.**

| Build | Connect | Harden |
| :--- | :--- | :--- |
| Foundation → Design → SQLite → Exercise library → Builder → Active workouts → History | Auth → Profile/onboarding → Secure account binding | Encryption engine → Drive/iCloud → Native security → Release |

[Explore the fourteen-slice roadmap →](docs/product/workout-app.md#app-first-implementation-order) · [Review intended onboarding →](docs/product/workout-app.md#production-onboarding)

Each slice needs bounded approval. Development-only preview is isolated from the account-required production experience. V3 is a working documentation proposal; published checks certify only their recorded revisions.

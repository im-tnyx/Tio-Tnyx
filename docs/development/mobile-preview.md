<p><sub><strong>TNYX / DEVELOPMENT / 04</strong></sub></p>

# Cloud mobile preview

<kbd>STAGE 1</kbd> &nbsp; <kbd>DOCUMENTATION</kbd> &nbsp; <kbd>IMPLEMENTATION DEFERRED</kbd>

**Purpose:** define the future Codespaces-to-phone workflow. **Status:** proposed Stage 2 procedure; no app/dependencies exist and these app commands have not been executed for TNYX.

[Repository](../../README.md) · [Architecture](../architecture/mobile-foundation.md) · [Product](../product/workout-app.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Prerequisites after implementation approval](#prerequisites-after-implementation-approval)
- [Proposed startup and validation](#proposed-startup-and-validation)
- [Physical-device acceptance](#physical-device-acceptance)
- [Expo Go versus future builds](#expo-go-versus-future-builds)
- [App-first preview boundary](#app-first-preview-boundary)

---

<a id="prerequisites-after-implementation-approval"></a>

## 01 / Prerequisites after implementation approval

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Gated cloud development and delivery
    accDescr: Documentation and genuine App positive evidence precede security acceptance and separate implementation approval. Preview verification does not authorize merge.
    DOC[Approved Stage 1 documentation] --> CHECK[Exact-head tests and genuine App checks]
    CHECK --> GATE{Applicable security acceptance and Owner Stage 2 approval?}
    GATE -->|Not yet| HOLD[Keep implementation deferred]
    GATE -->|Approved| BUILD[Implement minimal mobile foundation]
    BUILD --> VALIDATE[Codespace install and bundle validation]
    VALIDATE --> TUNNEL[Start Expo tunnel]
    TUNNEL --> DEVICE[Owner Android and iOS preview]
    DEVICE --> REVIEW[Record evidence and independent review]
    REVIEW --> OWNER[Separate exact-revision merge decision]

    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    classDef cloud fill:#172554,stroke:#93c5fd,color:#dbeafe
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    class DOC,CHECK,BUILD,VALIDATE,TUNNEL,DEVICE,REVIEW local
    class OWNER accent
    class GATE,HOLD gate
```

1. Verify authorized branch/head and preserve existing workspace changes.
2. Pin Node/pnpm compatible with the selected Expo SDK; use the lockfile.
3. Install compatible Expo Go on the phone. Each build supports a specific SDK; recheck platform availability at implementation time.
4. For physical iOS development-server preview, follow current account-matching guidance: Expo CLI and Expo Go signed into the same Owner account. Do not paste credentials into chat.
5. Review/install the tunnel prerequisite (`@expo/ngrok`) through a reproducible development setup; no silent global install or credential exposure.

References: [Expo Go compatibility](https://github.com/expo/expo/blob/main/docs/pages/develop/development-builds/faq.mdx), [iOS account matching](https://github.com/expo/expo/blob/main/docs/pages/troubleshooting/expo-go-sign-in-required.mdx), [CLI tunneling](https://github.com/expo/expo/blob/main/docs/pages/more/expo-cli.mdx).

---

<a id="proposed-startup-and-validation"></a>

## 02 / Proposed startup and validation

These workspace scripts must be implemented/tested in Stage 2 before being called supported TNYX commands:

```bash
# Repository root, after approved app and lockfile exist
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm format:check

cd apps/mobile
npx expo install --check
# Use a reviewed, pinned Expo Doctor version in the final setup
npx expo-doctor
npx expo start --tunnel
```

Record actual tool versions, tested SHA, results and tunnel startup. Inspect native peer dependencies and pnpm resolution. Verify Android/iOS JS exports separately; bundle checks do not build/test native binaries. Do not automatically install missing packages to hide compatibility failures.

> [!WARNING]
> A tunnel exposes an Internet-accessible development URL and needs connectivity on Codespace and phone. Treat its QR/link as development access, use no real workout data/secrets, stop it when finished, and do not claim offline cold-start acceptance. Codespaces, builds and provider storage may have usage costs; no new paid service is authorized here.

---

<a id="physical-device-acceptance"></a>

## 03 / Physical-device acceptance

| Check | Required evidence |
| --- | --- |
| Android QR opens | Owner device/OS/Expo Go version, exact SHA and result |
| iOS QR opens | Device/OS/Expo Go version, matching account/SDK and result |
| Starter Home | TNYX renders without redbox; safe areas, text scaling and basic accessibility |
| Development cycle | Reload/reconnect and tunnel interruption behavior |
| Offline workout | Deferred until persisted workout functionality and appropriate installed build |

> [!TIP]
> A Linux Codespace does not provide a local iOS simulator. A physical phone is an acceptance device, not a local development-computer dependency.

---

<a id="expo-go-versus-future-builds"></a>

## 04 / Expo Go versus future builds

| Capability | Acceptance route |
| --- | --- |
| Starter Home and supported Router/native modules | Expo Go |
| Custom native modules, iCloud entitlements, SQLCipher | Later development build and approved configuration/dependencies |
| Native OAuth callbacks | Validate chosen provider/runtime; do not assume Expo Go parity |
| Production offline startup, app identity and packaging | Installed application build and device testing |

EAS is a future option, not an authorized resource/deployment. No Supabase project, OAuth client, Apple container, build project or production secret is needed to write these docs.

---

<a id="app-first-preview-boundary"></a>

## 05 / App-first preview boundary

Follow the canonical [implementation order](../product/workout-app.md#app-first-implementation-order). Slices 01–07 may develop a functional local workout experience with synthetic, isolated development profiles after bounded approval. They do not require a completed cloud account backend. Define local ownership and versioned migration contracts at the database slice.

Production requires the intended account onboarding and secure account binding. Development namespaces/configuration must not leak into release builds; no production skip-auth switch is accepted. Before release, prove the build excludes preview entry points and that another account cannot open local data. Auth, iCloud, provider credentials and SQLCipher need their own approved integration/native validation stages. No application or resource work is authorized by V3.

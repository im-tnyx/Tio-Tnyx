# Cloud mobile preview

**Purpose:** define the future Codespaces-to-phone workflow. **Status:** proposed Stage 2 procedure; no app/dependencies exist and these app commands have not been executed for TNYX.

[Repository](../../README.md) · [Architecture](../architecture/mobile-foundation.md) · [Product](../product/workout-app.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Prerequisites after implementation approval

```mermaid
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
```

1. Verify authorized branch/head and preserve existing workspace changes.
2. Pin Node/pnpm compatible with the selected Expo SDK; use the lockfile.
3. Install compatible Expo Go on the phone. Each build supports a specific SDK; recheck platform availability at implementation time.
4. For physical iOS development-server preview, follow current account-matching guidance: Expo CLI and Expo Go signed into the same Owner account. Do not paste credentials into chat.
5. Review/install the tunnel prerequisite (`@expo/ngrok`) through a reproducible development setup; no silent global install or credential exposure.

References: [Expo Go compatibility](https://github.com/expo/expo/blob/main/docs/pages/develop/development-builds/faq.mdx), [iOS account matching](https://github.com/expo/expo/blob/main/docs/pages/troubleshooting/expo-go-sign-in-required.mdx), [CLI tunneling](https://github.com/expo/expo/blob/main/docs/pages/more/expo-cli.mdx).

## Proposed startup and validation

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

## Physical-device acceptance

| Check | Required evidence |
| --- | --- |
| Android QR opens | Owner device/OS/Expo Go version, exact SHA and result |
| iOS QR opens | Device/OS/Expo Go version, matching account/SDK and result |
| Starter Home | TNYX renders without redbox; safe areas, text scaling and basic accessibility |
| Development cycle | Reload/reconnect and tunnel interruption behavior |
| Offline workout | Deferred until persisted workout functionality and appropriate installed build |

> [!TIP]
> A Linux Codespace does not provide a local iOS simulator. A physical phone is an acceptance device, not a local development-computer dependency.

## Expo Go versus future builds

| Capability | Acceptance route |
| --- | --- |
| Starter Home and supported Router/native modules | Expo Go |
| Custom native modules, iCloud entitlements, SQLCipher | Later development build and approved configuration/dependencies |
| Native OAuth callbacks | Validate chosen provider/runtime; do not assume Expo Go parity |
| Production offline startup, app identity and packaging | Installed application build and device testing |

EAS is a future option, not an authorized resource/deployment. No Supabase project, OAuth client, Apple container, build project or production secret is needed to write these docs.

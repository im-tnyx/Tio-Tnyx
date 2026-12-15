# Mobile foundation architecture

**Purpose:** evaluate a minimal mobile foundation and record consequential decisions. **Status:** React Native/Expo direction approved; detailed stack and implementation proposed. **Scope:** Stage 1 documentation only.

[Product](../product/workout-app.md) · [Data ownership](data-ownership-and-backup.md) · [Preview](../development/mobile-preview.md) · [Task](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Boundaries](#boundaries)
- [Technology evaluation](#technology-evaluation)
- [Version evidence](#version-evidence)
- [Architecture decision records](#architecture-decision-records)
- [Validation strategy](#validation-strategy)

## Boundaries

```mermaid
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
    AUTH -->|Auth requests only| SUPABASE[Supabase Auth]
    PROVIDER -->|Encrypted archives only| CLOUD[Google Drive or iCloud]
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

## Technology evaluation

| Technology | Proposed disposition | Alternative / reason |
| --- | --- | --- |
| React Native + Expo | Approved product foundation | Bare RN adds native setup without current benefit |
| TypeScript + Expo Router | Stage 2 strict types/minimal routing | Manual navigation viable; Router follows Expo's supported path |
| pnpm Workspaces | Stage 2 one lockfile, pinned manager | npm workspaces viable; pnpm is the requested proposal |
| Turborepo | Stage 2 small local task graph; no remote cache | pnpm-only scripts simpler for one app; keep Turbo minimal |
| Expo SQLite | Deferred to persistence slice | Custom DB bridge unnecessary without measured need |
| Drizzle ORM | Typed schema/migrations proposed; deferred | Direct SQLite SQL is a simpler alternative to evaluate |
| Zustand | Defer until shared transient state needed | React state sufficient for starter Home |
| Supabase Auth | Approved exclusive backend purpose; integration deferred | No workout DB, Storage, sync or Edge Functions |
| SecureStore | Small credentials/key material; deferred | Not a workout store or sole recoverable key copy |
| Google Drive / iCloud | Approved destinations; integration deferred | Provider consent/native capability spike required |
| Expo EAS | Future cloud native-build option; deferred | No resource, build, deployment or paid service authorized now |

Expo's [monorepo guide](https://github.com/expo/expo/blob/main/docs/pages/guides/monorepos.mdx) supports workspace discovery and modern pnpm isolated installs. Use Metro defaults; alter hoisting only for demonstrated failures. Avoid duplicate React/RN versions. [Turborepo](https://turborepo.com/docs/getting-started/add-to-existing-repository) orchestrates tasks, not an app backend.

## Version evidence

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

## Architecture decision records

Records remain here until size/ownership justifies a separately approved ADR file.

Records documented on 2026-12-15. ADR-001 derives from the Owner's Stage 1 approval recorded in the [active task](../../.ai/tasks/active/phase-1-mobile-foundation.md); its approval date was not recorded. ADR-002 through ADR-006 are proposals dated 2026-12-15.

| ADR | Status | Decision / alternatives | Consequences and gate |
| --- | --- | --- | --- |
| ADR-001: runtime | **Accepted requirement** | Owner-approved React Native/Expo, local-first Android/iOS, Auth-only Supabase | Does not authorize installation, all libraries or resources |
| ADR-002: workspace | **Proposed** | pnpm + minimal Turbo versus pnpm-only scripts | Reproducibility first; one app, no empty packages/remote cache |
| ADR-003: persistence | **Proposed / deferred** | SQLite; Drizzle versus direct SQL | Real schema, migration and encryption validation required |
| ADR-004: identity | **Proposed / deferred** | Local profiles independent of online sessions; guest-first | Owner must accept adoption, sign-out, offline lock and deletion behavior |
| ADR-005: recovery | **Proposed / deferred** | Encrypted versioned archives; keys independent of Auth tokens | Key-loss/rotation design and provider feasibility; login alone cannot restore |
| ADR-006: preview | **Proposed** | Expo Go Home now; development builds for native needs | Tunnel does not prove offline cold-start or production encryption |

## Validation strategy

Stage 1: existing 560 regressions, governance/links/whitespace, eight-path review, exact-range attribution/integrity, genuine App source/head verification and independent read-only review retries.

Stage 2 proposal: frozen install, strict typecheck, lint/format, `expo install --check`, pinned Expo Doctor, Android/iOS JS exports, actual tunnel and meaningful Home checks. Owner device verification is separate. Later slices need interruption, isolation, invalid-data, migration, corruption and key-loss tests.

All `.github/workflows/**` are protected; no new app workflow is authorized. Existing foundation CI does not validate future app code. Report Codespace app checks explicitly until a separately approved hosted app CI path exists. Green docs do not authorize implementation or merge.

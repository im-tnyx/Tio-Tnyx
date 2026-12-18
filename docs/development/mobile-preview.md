<p><sub><strong>TNYX / DEVELOPMENT / 04</strong></sub></p>

# Cloud mobile preview

For the current variable-driven Expo identity, Codespace runner, EAS operations and standalone Android QA APK, follow [mobile previews and builds](mobile-builds.md). Export `EXPO_OWNER`, `EXPO_SLUG` and `EAS_PROJECT_ID` before raw Expo commands, or use that guide's wrappers to read the repository variables. The foundation receipts below retain their historical validation limits.

<kbd>STAGE 3</kbd> &nbsp; <kbd>DEVELOPMENT ONLY</kbd> &nbsp; <kbd>PUBLISHED DEVELOPMENT SHELL</kbd>

**Purpose:** start the minimal mobile foundation from a Codespace or Linux Cloud workspace. **Status:** Stage 3 Core Theme/shared UI and development Appearance controls published with [exact-head evidence](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7760958114); Owner physical-device acceptance remains pending. This refinement changes documentation only.

[Repository](../../README.md) · [Architecture](../architecture/mobile-foundation.md) · [Product](../product/workout-app.md) · [Documentation design](../design/DOCUMENTATION_DESIGN.md) · [Task and validation receipt](../../.ai/tasks/active/phase-1-mobile-foundation.md)

## Contents

- [Prerequisites after implementation approval](#prerequisites-after-implementation-approval)
- [Proposed startup and validation](#proposed-startup-and-validation)
- [Physical-device acceptance](#physical-device-acceptance)
- [Expo Go versus future builds](#expo-go-versus-future-builds)
- [App-first preview boundary](#app-first-preview-boundary)
- [Testing strategy](#testing-strategy)

<a id="prerequisites-after-implementation-approval"></a>

## 01 / Prerequisites after implementation approval

1. Use the branch assigned in the [current task router](../../.ai/current.md). Preserve local work and verify the active assignment before editing; publication requires current Owner authority and exact-candidate checks.
2. Use Node 24 LTS; this candidate is validated with Node 24.22.3. Expo 58 supports Node `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0`. Root `packageManager` pins pnpm 10.34.10. Use Corepack if available; `corepack pnpm --version` must report that version. If Corepack is unavailable, use `npx --yes pnpm@10.34.10` in place of `corepack pnpm`; no global installation is required.
3. Install Expo Go compatible with **SDK 58** on the physical phone. Recheck the current [Expo Go compatibility guidance](https://docs.expo.dev/get-started/set-up-your-environment/) if the store client or SDK changes. Android and iOS compatibility is not inferred from a successful bundle.
4. For iOS physical-device previews, follow [Expo account matching](https://github.com/expo/expo/blob/main/docs/pages/troubleshooting/expo-go-sign-in-required.mdx): Expo CLI and Expo Go may need the same Owner account. Use `corepack pnpm --filter @tnyx/mobile exec expo login` interactively if required; never put credentials in source, logs or chat. The existing EAS project is selected through repository variables; this setup creates no project.
5. `@expo/ngrok` is a pinned development dependency. Its platform binary is an optional package selected by pnpm. Do not accept CLI prompts to install a global helper or upgrade dependencies automatically.

Official selection sources: [published Expo 58.1.3 package](https://www.npmjs.com/package/expo/v/58.1.3), its `bundledNativeModules.json`, [Router installation](https://docs.expo.dev/router/installation/), [monorepo guidance](https://docs.expo.dev/guides/monorepos/) and [Expo TypeScript template](https://www.npmjs.com/package/expo-template-blank-typescript/v/58.0.39). The exact manifest and lockfile own the installed dependency set. SDK 54+ supports isolated pnpm installations; there is no custom Metro resolver, hoisting override or Babel configuration.

<a id="proposed-startup-and-validation"></a>

## 02 / Proposed startup and validation

The legacy anchor is retained; these are the implemented candidate commands. Start at the repository root:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm format:check
corepack pnpm check:expo
corepack pnpm expo:doctor
```

`lint` and `typecheck` use Turbo. Formatting checks only the new root workspace/configuration files and mobile application; historical evidence is not reformatted. Documentation links/whitespace and governance are checked separately.

For a physical phone connecting to a Codespace:

```sh
corepack pnpm dev:tunnel
```

This runs `expo start --go --tunnel ngrok --port 8084` from `apps/mobile`. Wait for **Tunnel ready**, then scan the QR with Expo Go on Android or Camera on iOS. On the same reachable network you can instead use `corepack pnpm dev` for LAN Metro. Codespace port forwarding alone does not make an Expo LAN QR reachable from your phone. Port 8084 avoids Cloud system ports including reserved 8081; if occupied, identify its owner rather than killing unrelated services. Stop Metro with Ctrl+C after testing.

SDK 58’s default signed Expo tunnel requires an Expo login; this script explicitly selects the supported ngrok tunnel and its pinned helper. The tunnel needs outbound access to Expo/ngrok services. A network-restricted Cloud machine may start Metro successfully while tunnel startup fails. Record those outcomes separately. Do not change network policy, provision infrastructure or claim a device connection to work around a failed tunnel. If an account sign-in is needed, the Owner completes it interactively.

> [!WARNING]
> A tunnel exposes a public development server. Use synthetic development content only, keep credentials and real data out, and stop it when finished. The application persists only device-local appearance preferences; it has no account, workout storage, analytics or backend. Expo CLI and the tunnel are development tooling with their own network activity; do not infer production privacy or offline startup from this shell.

To validate both native JavaScript bundles without native builds:

```sh
corepack pnpm --filter @tnyx/mobile exec expo export --platform android --platform ios --output-dir dist
```

This is local bundling, not publishing, deployment, native compilation or physical-device acceptance. The release render shows only an unavailable-development message via `__DEV__`; there is no release login bypass. Metro must still be checked with a development Android/iOS bundle request; a listening port alone is insufficient.

### Troubleshooting

- SDK mismatch: verify the phone's Expo Go SDK support before changing the pinned app dependencies.
- Port busy: choose a free non-system port explicitly with `corepack pnpm --filter @tnyx/mobile exec expo start --go --tunnel ngrok --port PORT`.
- Stale Metro cache: stop your own server and restart with `--clear`.
- Tunnel error: preserve a redacted error and check connectivity/provider status. Metro startup, tunnel connection and device render remain separate evidence.
- `expo-doctor` network failure: distinguish unavailable remote checks from local compatibility checks; do not mark diagnostics fully passed.


### Selected exact versions

| Package | Installed version |
| --- | --- |
| Node / pnpm | 24.22.3 / 10.34.10 |
| `prettier` | `3.10.3` |
| `turbo` | `2.11.15` |
| `expo` | `58.1.3` |
| `expo-router` | `58.1.0` |
| `expo-constants` | `58.0.16` |
| `expo-linking` | `58.0.17` |
| `expo-status-bar` | `58.0.6` |
| `react` | `19.3.0` |
| `react-native` | `0.88.2` |
| `react-native-safe-area-context` | `5.11.1` |
| `react-native-screens` | `4.31.0` |
| `react-dom` | `19.3.0` |
| `react-native-gesture-handler` | `3.3.0` |
| `react-native-reanimated` | `4.7.1` |
| `react-native-worklets` | `0.13.0` |
| `@expo/ngrok` | `4.1.3` |
| `@types/react` | `19.3.4` |
| `eslint` | `9.39.5` |
| `eslint-config-expo` | `58.0.4` |
| `expo-doctor` | `1.21.9` |
| `typescript` | `6.0.3` |
| `@react-native/metro-config` | `0.88.2` |

React DOM, gesture-handler, Reanimated, Worklets and React Native Metro config satisfy current transitive Router/CLI peers under strict pnpm validation. They add no implemented features or web target. ESLint9 is required by the current React plugin peer range; its deprecation warning and transitive ngrok `uuid@3.4.0` warning are disclosed maintenance limitations.

<a id="physical-device-acceptance"></a>

## 03 / Physical-device acceptance

| Check | Required Owner evidence |
| --- | --- |
| Android QR opens | Device/OS/Expo Go version, exact candidate identity and result |
| iOS QR opens | Device/OS/Expo Go version, matching account/SDK and result |
| Starter Home | TNYX renders without redbox; safe areas, portrait/tablet layout, text scaling, screen-reader headings and contrast |
| Development cycle | Reload/reconnect and tunnel interruption behavior |
| Offline workout | Deferred; no workout persistence exists |

Owner physical-device acceptance is **PENDING**. A Linux workspace has no local iOS simulator. Source-level accessibility decisions and Metro exports do not certify actual device layout, screen readers, native behavior or offline cold start.

<a id="expo-go-versus-future-builds"></a>

## 04 / Expo Go versus future builds

| Capability | Acceptance route |
| --- | --- |
| Starter Home and supported Router/native modules | SDK-compatible Expo Go on Owner device |
| Custom native modules, iCloud entitlements, SQLCipher | Later approved development build/configuration |
| Native OAuth callbacks | Later provider/runtime validation |
| Production offline startup, identity and packaging | Separately approved installed application build and device testing |

No EAS project, Supabase resource, OAuth client, Apple container, build service or production secret is needed or authorized.

<a id="app-first-preview-boundary"></a>

## 05 / App-first preview boundary

The Owner accepts the bounded Stage 2 foundation and Stage 3 Core Theme direction from the [implementation order](../product/workout-app.md#app-first-implementation-order). Current Supabase authority remains **Auth-only**; ADR-007 private services and sensitive enrollment/binding/recovery decisions are proposed or deferred. SQLite is a future authoritative workout database, with no schema or database package in this foundation.

The app uses a distinct development name, scheme and native identifiers (`TNYX Preview`, `tnyx-preview`, `dev.tnyx.preview`), a visible development label and a release-render guard. There is no production account entry point, preview-data adoption or skip-auth flag. Device-local appearance preference persistence exists; workout/account/health/nutrition data persistence does not. These boundaries do not establish a production release security model. The restrained Home styling is an original development direction, not accepted production branding.

The Owner explicitly defers remaining live negative/source/freshness/credential-isolation tests for limited local development. Those tests have not passed; all security protections remain mandatory. Scoped signed publication was authorized; negative publication, settings/credential changes, merge and deployment remain unauthorized. Historical receipts are retained in the task brief. Documentation Mermaid SVG, viewport and light/dark acceptance remains pending.


## 06 / Historical Stage 2 validation receipt

Historical Stage 2 preparation and subsequent signed publication at `31ccc7f4bb4a961195d0646b333d1b9dd1246f95` (not a new test run for this documentation refinement): lint, strict TypeScript, formatting and all560 existing regressions passed. Local Metro on8084 returned full Android/iOS development bundles HTTP200, and local Hermes exports passed for both platforms. This is startup/bundling evidence, not actual device rendering.

Online Expo compatibility failed through the proxy. Offline bundled-metadata compatibility reported dependencies up to date with an offline warning. Expo Doctor passed18/20; config-schema and React Native Directory checks failed on unavailable remote services. Full diagnostic acceptance remains pending. The default signed tunnel required login; the explicit ngrok fallback timed out. There is no usable tunnel or Owner device acceptance from this environment.

Sandbox validation redirected Expo state to a writable scratch directory with `__UNSAFE_EXPO_HOME_DIRECTORY` and disabled CLI telemetry with `EXPO_NO_TELEMETRY=1`. Offline local startup additionally used `EXPO_OFFLINE=1`. Turbo passes these explicit environment variables through. These overrides are unnecessary in a normal Codespace with a writable user home. An optional React Native DevTools download fell back after a read-only cache warning; bundle responses succeeded.

Root generated `node_modules/` and `.turbo/` directories are excluded in the root `.gitignore`. Keep generated directories out of commits; no credentials or build artifacts belong in the candidate. Exact clean-install, candidate identity and independent review results belong in the [active brief](../../.ai/tasks/active/phase-1-mobile-foundation.md).


<a id="testing-strategy"></a>

## 07 / Testing strategy

**Proposed future feature enforcement; current Theme tests are separate.** Existing local scripts cover lint/types/format and the published F01/F02 focused Theme cases. The current local mobile suite has 33 passing tests. Hosted560 regressions check repository governance/security; the [DOC-03 receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) remains historical evidence for its own HEAD. Hosted governance CI does not run mobile lint/types/format/Theme tests/bundles or certify workout/native behavior. No hosted mobile workflow or guard is added.

| Contract | Owning future check | Acceptance boundary |
| --- | --- | --- |
| Design Token boundary | Import/literal checks with explicit reviewed layout exceptions | Features consume semantic variants; component state/style fixtures in both themes |
| Dumb Screen boundary | Import and hook review; event-prop component tests | No storage/SDK/domain decisions in presentation; controller handles cancellation/error mapping |
| Dependency direction | Feature public exports and import-graph checks | Domain has no React/native SDK imports; use cases depend on ports; UI never imports features |
| Domain / use cases | Deterministic unit tests; test-only in-memory repository adapters and repository contract tests only when a concrete feature requires them | Invalid values, units, typed failures, cancellation and idempotent retries; no production implementation inferred |
| Persistence / adapters | Real temporary database integration and migration tests | Round trip, constraints, owner isolation, transaction failure and corrupt/older data |
| Offline reliability | Process/background/network/clock fault scenarios | Durable state after interruption, no duplicate finish and explicit online-privilege denial |
| Accessible shared UI | Roles/state/focus tests plus native screen readers | Touch targets, large text, keyboard, safe areas, reduced motion and modal focus restoration |
| Appearance | Component state matrix and device captures | System changes and explicit Light/Dark, narrow/wide, long/localized text, loading/empty/error |
| Native security / providers | Approved development build on Android/iOS | Key storage, SQLCipher, OS backups, callbacks, provider consent and restore failures |

Validate real persistence separately through integration tests, including database transactions, migrations and recovery. Never treat test doubles as production implementations. Do not create speculative repository interfaces, fake backends, mock APIs or unused adapters. Backend-free development is governed by the [architecture boundary](../architecture/mobile-foundation.md#backend-free-development), not a fake network service.

Record candidate SHA, device/OS/runtime, scenario, expected/actual result and redacted evidence. Static review, JavaScript exports, native execution and Owner acceptance are separate levels. Use synthetic owner-isolated fixtures. A mock provider cannot establish real consent, quotas or key recovery. Failures should identify a responsible module and reproducible case rather than an unexplained screenshot.

Documentation validation: supported relative Markdown/HTML paths and anchors, semantic consistency, Mermaid parser/rendering where available, and desktop/mobile Light/Dark layout review. Local preview CSS is a rendering aid, not GitHub fidelity. Source checks cannot establish viewport or screen-reader acceptance. Report unavailable checks as UNVERIFIED and retain historical receipts with their original revision.


```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#18181b","primaryColor":"#27272a","primaryTextColor":"#fafafa","primaryBorderColor":"#a1a1aa","lineColor":"#a1a1aa","secondaryColor":"#172554","tertiaryColor":"#27272a","clusterBkg":"#18181b","clusterBorder":"#71717a","titleColor":"#fafafa","edgeLabelBackground":"#27272a","actorBkg":"#27272a","actorTextColor":"#fafafa","actorBorder":"#a1a1aa","signalColor":"#a1a1aa","signalTextColor":"#fafafa","labelBoxBkgColor":"#27272a","labelBoxBorderColor":"#a1a1aa","labelTextColor":"#fafafa","loopTextColor":"#fafafa","noteBkgColor":"#365314","noteTextColor":"#ecfccb","noteBorderColor":"#bef264","activationBkgColor":"#365314","activationBorderColor":"#bef264"}}}%%
flowchart TD
    accTitle: Documentation and development delivery gates
    accDescr: A scoped candidate is reviewed and signed before normal publication. Exact-head checks precede Owner acceptance. Neither publication nor device testing authorizes merge or release.
    SCOPE[Owner bounded scope] --> DOC[Source and documentation validation]
    DOC --> REVIEW[Independent review]
    REVIEW --> SIGN[Signed forward commit and range scans]
    SIGN --> PUSH[Normal push to existing PR]
    PUSH --> CHECK{Fresh exact-head App and CI success?}
    CHECK -->|No| HOLD[Investigate without bypass]
    CHECK -->|Yes| OWNER[Owner review and applicable device acceptance]
    OWNER --> GATE[Separate merge or release decision]
    classDef local fill:#27272a,stroke:#a1a1aa,color:#fafafa
    classDef gate fill:#451a03,stroke:#fbbf24,color:#fef3c7
    classDef accent fill:#365314,stroke:#bef264,color:#ecfccb
    class SCOPE,DOC,REVIEW,SIGN,PUSH local
    class CHECK,HOLD,GATE gate
    class OWNER accent
```


## 08 / Stage 3 appearance acceptance

Published Stage3 adds theme/accent/font/surface controls to the existing development-only Home. Run `pnpm --filter @tnyx/mobile test` for focused JavaScript/component tests, then existing lint/types/format/Expo checks. Stage3 and [DOC-03 signed publication](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) are complete; B-1 documentation and F01/F02 fixes were subsequently [published in27ba4d8](https://github.com/im-tnyx/Tnyx/commit/27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7). [Published recovery status](../../apps/mobile/src/theme/README.md#confirmed-unresolved-audit-findings) distinguishes implemented corrections from pending native acceptance; their earlier local-only checkpoints are historical. QA expectations below are acceptance targets.

F02 regression tests in published source exercise read-only retry, late read success/failure, pending intent, save failure/order, watchdog and reset with test-only storage doubles. The current Home distinguishes read failure/retry, temporary/pending choices, explicit save, save failure/retry and acknowledged persistence. Use the [module contract](../../apps/mobile/src/theme/README.md#preferences-startup-and-failures) for API/state ownership. These checks do not establish real device persistence or hosted mobile CI.

On Android and iOS verify all mode/accent/font/surface choices, cold reopen, large text, screen readers, focus, reduced transparency, custom-font timeout/retry and Solid fallback. Glass must be labeled available only when native capability checks succeed. System Font recovery and Reset to Monochrome stay accessible. JavaScript/mock tests and exports cannot certify native fonts/glass. Existing Doctor network errors, ngrok timeout and Project7 permission limitation remain unresolved unless freshly verified.


<a id="stage3-device-qa"></a>

## 09 / Stage 3 device QA matrix

No physical-device acceptance is established. Every row must be executed separately on Android and iOS; current native results are UNVERIFIED, not inferred from source, mocks or bundles. Use the supported startup commands above. Glass capability is platform-dependent; unsupported Glass resolves Solid rather than counting as native Glass acceptance.

| Test / steps | Expected result |
| --- | --- |
| Start via compatible Expo Go/development build | Development Home/Appearance opens without redbox; release guard remains outside this preview |
| Select System, Light, Dark; change OS appearance in each | System follows OS; explicit modes remain selected; StatusBar/text stay readable |
| Select Neutral, Green, Blue, Violet, Teal, Red | Selected controls/focus/actions change; canvas, neutral surfaces and primary text remain neutral |
| Select System, Inter, Nunito; inspect body/title/label and representative glyphs | System uses platform default; custom400/600 weights/glyphs are correct and readable; no asset-load-only acceptance |
| Select Solid, then Glass on supported/unsupported devices | Solid usable everywhere; Liquid Glass label only with capability support, native compositing/contrast/performance inspected |
| Toggle iOS Reduce Transparency | Glass falls back to Solid; selected preference preserved; unknown capability fails closed |
| Change all preferences; terminate/reopen app | Device-local choices restore; resolved System/material remain derived from OS/capability |
| Reproduce storage read rejection/timeout safely; change choices and retry reading | Zero writes; stored base intact; recovered values merge deliberate pending choices, remain unsaved until explicit save |
| Reproduce save rejection/delay safely; retry saving and explicit reset separately | Intended values retry in order; no duplicate active retry or false success; reset is intentional replacement; a permanently hung write may need restart |
| Reproduce font load rejection/timeout safely in a controlled harness; retry/use System | System remains readable; retry works and stale results do not replace newer choice; no corrupting real assets |
| Reset to Monochrome; cold reopen | System mode, neutral accent, System Font and Solid persist after successful save |
| Increase OS text size; inspect narrow/wide layout and scroll | Labels/actions readable, reachable and not clipped; no duplicated safe insets |
| Use TalkBack/VoiceOver and available keyboard/focus navigation | Labels, selected/disabled/loading states announced; focus borders visible on filled and unfilled controls |
| Interrupt network/reconnect and restart Metro | Record connection/recovery behavior separately from offline app reliability; bundled fonts do not imply offline cold-start acceptance |
| Test future custom motion with Reduce Motion | No custom transition currently exists; add acceptance when one is introduced, not a fabricated current motion result |

For **each** platform/test record: device model; OS version; Expo Go or development-build version; exact Git commit; test steps; expected result; actual result; PASS / FAIL / BLOCKED / UNVERIFIED; screenshot/video evidence reference where appropriate. Missing device/session evidence stays UNVERIFIED. Unsafe/unavailable fault injection is BLOCKED with its reason, not simulated device PASS. Do not edit production storage or damage fonts to manufacture failures.

Stage3 [publication receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7760958114) records Doctor18/20 local checks, two unavailable remote schema/Directory checks, offline compatibility and manifest warnings, successful Metro HTTP200/bundles and Hermes exports. Earlier ngrok timeout remains unresolved. These are historical exact-Stage3 evidence, not fresh DOC-03 native tests; exports/HTTP200 do not prove font, Glass, persistence or accessibility behavior. Nine Theme tests were local mocked-native/JavaScript evidence, not hosted Theme CI. Full operational security acceptance remains pending.


<a id="ws01-welcome-preview"></a>

## WS-01 / Welcome preview and device QA

**Published development preview; device acceptance remains pending.** WS-01 was published in signed commit [3069c30](https://github.com/im-tnyx/Tnyx/commit/3069c3063be3cdbf9cf8bc84ef6266b08e1a1b70) and is present at published baseline `99a0e94f3d6db6c38bde201c914038992e068d57`. Its historical starting baseline was PRODUCT-04 `165ef066881373091270da562124c55b0e68837f`; earlier receipts above remain evidence for their own revisions. WS-01 does not add Auth, Guest owners, workout setup, persistence, analytics or network operations. Existing appearance storage remains owned by ThemeProvider and is unchanged.

Start the existing preview with the startup commands above. On Development Home choose **Open Welcome preview** to push `/welcome`; **Back to Appearance preview** replaces it with `/`. Existing Appearance controls remain available. Select modes/fonts/materials there and reopen Welcome under the same provider. The production root guard is unchanged; the Welcome route also renders nothing outside development. JS exports are validation artifacts, not production access approval.

Get Started, Log In and Skip for now each show and announce destination-specific **not implemented** feedback. They do not navigate to Signup/Login/Guest setup or claim a save. Only Log In is interactive in the account footer. No account, Guest identity or local workout is created. PRODUCT-04’s intentional future Guest capability is distinct from this development-only UI.

Use the [existing device evidence template](#stage3-device-qa): exact Git revision plus candidate digest when uncommitted, device model, OS, Expo Go/development-build version, steps, expected/actual result, PASS/FAIL/BLOCKED/UNVERIFIED and screenshot/video references. All native WS-01 outcomes are currently UNVERIFIED.

| Android and iOS scenario | Expected result / evidence needed |
| --- | --- |
| Open Welcome and return | `/welcome` opens from Home, Back returns to unchanged Appearance controls; provider choices retained |
| System/Light/Dark and live OS change | Canvas/text follow resolved mode; no duplicated provider or neutral-core accent leakage |
| All six accents and three font choices | Semantic actions/focus stay readable; System fallback, Inter/Nunito glyphs and semibold weight checked natively |
| Solid/Glass/Reduce Transparency | Welcome keeps a Solid canvas; existing Appearance/Card material fallback remains unchanged |
| Standard text and measured CTA | Pill visible height46, radius fully rounded, full content width and interactive target at least48 logical units |
| Short/narrow/wide layouts and maximum supported text scale | Skip stays at top-right inside safe area; center/footer wrap or scroll without overlap, clipped labels or unreachable controls; large-text CTA may grow |
| Notch/Dynamic Island/status bars, both orientations | Interactive content stays inside native safe-area insets |
| VoiceOver/TalkBack and keyboard/switch focus | Each action has its own label/hint, only Log In is interactive in footer; focus and press feedback visible; destination message announced, including repeated activation |
| Three future actions and repeated presses | Correct not-implemented message; no fake success, navigation, account, Guest identifier or persistence write |
| Reduced Motion and interruption/offline | No custom motion or Welcome network requirement; this does not prove Expo Go offline cold-start or future Guest functionality |
| Release boundary | Release root shows development-unavailable message and does not mount provider/routes; direct Welcome render is empty outside development |

Physical-device, native accessibility, safe-area and visual acceptance remain pending. Linux mocked-native tests and Android/iOS JavaScript/Hermes exports cannot establish them. Earlier Doctor remote-check warnings, tunnel timeout and full operational security gates remain unresolved; WS-01 does not waive them.

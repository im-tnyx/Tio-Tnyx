# Mobile previews and Android QA builds

Use Node 24.22.3 and the repository's pinned pnpm 10.34.10. Commands below run at the repository root. The mobile app lives in `apps/mobile`.

## Expo identity

`EXPO_OWNER`, `EXPO_SLUG`, and `EAS_PROJECT_ID` are public repository variables, not committed defaults. Workflows pass `${{ vars.NAME }}` into the process environment. Local wrappers first use the environment, then read missing values through the authenticated GitHub CLI repository-variables API. If that API is unavailable, export those three values in your terminal. Raw `pnpm`/Expo/EAS commands require them in the environment. Nothing writes GitHub variables or secrets.

`config/expo-project.json` contains only app identifiers: QA/preview `dev.tnyx.preview`, production `com.tnyx`. `TNYX_APP_VARIANT` selects `preview` (default), `production`, or credential-free offline `qa`. The QA APK disables OTA and Android backups. `expo-updates` is pinned to the version recommended by the installed Expo SDK.

## Codespace Live

Open a Codespace on the branch you want to preview and run VS Code **Tasks → Start Expo Runner**, or:

```sh
node scripts/codespaces/start-codespace-expo.mjs
```

The runner installs frozen pnpm dependencies and starts the existing Expo Go tunnel on port 8084. Use the QR/Expo URL from the terminal. Stop it with Ctrl+C before syncing:

```sh
node scripts/codespaces/pull-latest-pr.mjs 3
```

PR sync requires a clean checkout on that same open, owner-authored Tnyx PR branch. It verifies repository/owner IDs, captures and rechecks the exact head, and permits only a fast-forward. It never resets, stashes, switches branches, or discards work. Restart the runner afterward. A crashed runner can leave `apps/mobile/.expo/runner`; check its recorded PID and running processes before removing that directory manually.

After merging this setup, **Actions → Codespaces Live** accepts `operation`: `codespaces_live` starts or wakes the runner in a dedicated owner Codespace on `main`, and `codespaces_stop` cleanly stops that dedicated Codespace and polls until `Shutdown` (`ALREADY_STOPPED` if already shut down). In the `codespaces-trusted` Environment set:

| Name                         | Value                                                                 |
| ---------------------------- | --------------------------------------------------------------------- |
| `CODESPACES_TOKEN`           | Secret with access to the dedicated Codespace and repository metadata |
| `TANIX_PREVIEW_CODESPACE`    | Actual Codespace name                                                 |
| `TANIX_PREVIEW_CODESPACE_ID` | Actual numeric Codespace ID                                           |

`false` or missing values stop remote launch/stop with an error. This does not affect manual local preview. Live now validates immutable target identity, explicitly starts a `Shutdown` Codespace through the API, and waits for verified `Available` state before SSH. Already-available or starting targets are not started again; unexpected states, changed identity and timeout stop the request. This bounded startup wait is not periodic PR refresh or automatic wake after Stop.

The remote checkout for `codespaces_live` must be `/workspaces/Tnyx`, clean and on `main`. The action verifies the selected Codespace's owner/repository, fast-forwards to the dispatched main SHA, and requests a detached runner. Open the Codespace terminal and read `apps/mobile/.expo/runner.log` for the actual startup outcome and QR. A launch request alone is not a running-preview verdict. Existing runner locks require manual inspection; the action never kills an editing session. Hosted PR-source execution for live Metro is deliberately absent; use a separate PR Codespace for local PR previews.

## EAS preview and automatic main Projects card

Merges/pushes to `main` run **Mobile CI** (`check` -> `publish_main_card`): the credential-free `check` job validates the repository, exports both Android and iOS SDK-runtime Expo Go bundles (`TNYX_APP_VARIANT=preview`), and uploads `tnyx-main-card-<sha>`. `publish_main_card` then uses the `eas-preview-trusted` Environment (`EXPO_TOKEN`), skips stale commits if `main` advanced, and publishes/verifies the `expo-go-preview` family branch (`exposdk:<sdkVersion>`) so Expo Go's **Projects** card aligns with `main`.

After merge, use **Actions → EAS Preview**, choosing `update`, `draft_update`, or `build`:

- `update` publishes to branch `tnyx-preview`; the preview build profile uses the corresponding channel.
- `draft_update` inspects a selected open, owner-authored **Draft** PR (`pr_number`) whose diff is strictly limited to `apps/mobile/(src|assets|tests)/*`, `docs/*`, `.ai/*`, or `README.md`. Admission rechecks the exact PR head and inspects both old/new paths for renames. The credential-free `prepare_draft` job checks out the Draft snapshot, runs lint/typecheck/tests, exports `tnyx-draft-ota-<run_id>`, and passes only that artifact to the `preview` job (`eas-preview-trusted` + `EXPO_TOKEN`), which verifies branch isolation (`pr-draft-<PR>` unmapped by any EAS channel before and after publish) and runs `eas update --skip-bundler`. Bundle provenance is the verified PR SHA in the prepared artifact. EAS Git metadata is the real trusted main publisher SHA, not the PR SHA; the summary labels both. Publication never spoofs a Git checkout or executes PR tooling with the Expo token. Main/PR refs are rechecked immediately before publish and after it. If a ref moves during the external operation, fail and inspect the isolated branch before retrying; a failed postcheck does not undo an already-published update.
- `build` queues an internal cloud Android APK and returns an Expo build link; it uses EAS quota.

The `eas-preview-trusted` Environment supplies `EXPO_TOKEN`. All three identity variables come from repository variables. Only a fresh owner dispatch from current `main` is accepted; rerun attempts are rejected. Preview uses the SDK runtime policy; production uses fingerprint runtime matching. Native dependency changes require a compatible new build.

For direct Codespace commands, install the separately locked EAS CLI without lifecycle scripts, then use the wrappers:

```sh
corepack pnpm install --frozen-lockfile
npm ci --prefix .github/preview-eas-cli --ignore-scripts --no-audit --no-fund
node scripts/mobile/eas.mjs update
node scripts/mobile/eas.mjs build
```

Authenticate EAS locally or provide `EXPO_TOKEN`. The wrapper does not print it. The EAS CLI lock/overrides were adapted from TK-Money; they remain a separate tool dependency graph from the pnpm app. The existing release-render guard is preserved: release-mode EAS APKs display **Development preview only**. Use Expo Go or the standalone debug QA APK to inspect Appearance/Welcome. No production app or production deployment is introduced.

## Standalone Android QA APK

After merge, use **Actions → TNYX Android QA APK** on `main` (`admit` -> `build` -> optional `sign`). Dispatch accepts `source` (`main` or `pr`), `signing` (`ephemeral` or `persistent-test`), optional `pr_number` (when `source` is `pr`), and optional `expected_sha` (exact 40-char HEAD check). When `source` is `pr`, the PR must be an open same-repository owner PR targeting current `main` with no behind commits; trusted orchestration stays on `main` while the isolated `_qa_src` PR checkout builds only with `ephemeral` signing (`persistent-test` is restricted to `main`). This is a GitHub-hosted native compile, with no EAS cloud build quota. Android only; release and iOS signing/builds are outside this workflow.

The workflow uses Ubuntu 24.04, Node 24.22.3, JDK 17, SDK platform 37.0, build tools 37/36, NDK 27.1.12297006, CMake 3.22.1, and checksum-pinned Gradle 9.4.1. The locked Expo template generates `apps/mobile/android` in the disposable runner. A development bundle (`--dev true`) preserves `__DEV__`; the generated native host explicitly disables Metro dev support and consumes that embedded bundle. The SDK's local-network startup request is suppressed only in this disposable QA dependency copy. No application source guard is removed.

| Signing input     | Behavior                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `ephemeral`       | Fresh run-local debug key; no `mobile-signing` credentials or enablement needed           |
| `persistent-test` | Build with a fresh key, then independently verify and re-sign in a separate protected job |

For persistent signing, the `mobile-signing` Environment needs `MOBILE_SIGNING_ENABLED=true`, lowercase 64-character hex `ANDROID_CERT_SHA256` (no colons), and secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. The signer rechecks current main before key access and before upload. It installs no application/npm dependencies and executes no APK code. Missing values fail; there is no fallback from persistent mode to an ephemeral final artifact. iOS secrets are unused.

The verifier checks the APK's signature/certificate, package/debug flag, disabled backup/OTA, absent Metro local-network permission, development bundle, both `arm64-v8a` and `x86_64`, every native library's ELF architecture and 16 KiB LOAD alignment, and ZIP page alignment. The artifact ZIP includes `TNYX-debug.apk`, `SHA256SUMS`, and `build-info.json`. Verify `sha256sum --check SHA256SUMS` after extracting. Final artifacts request seven-day retention; persistent signing inputs request one day. Failed signing leaves an intermediate explicitly labeled as input only.

Fresh ephemeral keys cannot upgrade an installation signed by a previous run. Persistent upgrades require the same verified certificate. Do not automatically uninstall the app or clear its data. Physical Android startup, offline restart, UI/fonts/accessibility, and real install/upgrade behavior need device acceptance. No APK success is claimed before an actual hosted build passes.

## Validation and delivery gates

Mobile CI runs lint, TypeScript, existing mobile tests, preview/security tests, APK parser fixtures and formatting on PRs without secrets. Credential-using workflows are manual `main` workflows, never `pull_request_target` execution. First dispatch requires this PR to land on default `main`.

Adding workflows intentionally triggers **Attribution guard integrity**. Only the human Owner may personally execute an eligible integrity-only exception after reviewing the exact head and all other gates; the agent does not bypass, merge, or change settings. Attribution failures remain blocking. Independent review, App checks, workflow activation and device acceptance are separate from local validation.

## Owner activation checklist

The Expo Go **Projects card** is separate from Codespaces Live and native QA APKs. GitHub Project-board automation is outside this task.

1. Review the exact PR #3 candidate and independent findings. Required attribution must pass; protected workflow integrity remains a separate human-owner delivery gate. No agent may bypass or merge.
2. Privately verify repository variables `EXPO_OWNER`, `EXPO_SLUG`, `EAS_PROJECT_ID`; verify Environment names/scopes and required credential presence without sharing values.
3. After separately authorized delivery to main, inspect the main-push Mobile CI and its **Publish main Expo Go Projects card** job. Require both platform update IDs and matching current main in the job summary. A PR's skipped publisher is expected and proves no card publication.
4. Verify the new card on Android/iOS Expo Go. Preview publication success does not prove a physical phone opened it.
5. Separately authorize a Live/Stop test on the dedicated Codespace and an ephemeral Android QA build. Inspect runner logs/QR, verify shutdown after Stop, then verify APK hashes and real-device startup. Persistent signing requires its own configured protected Environment.

Do not dispatch these operations from the unmerged PR or change refs/protections to force activation. No actual Live launch, Expo publication or native build is claimed by local synthetic tests.

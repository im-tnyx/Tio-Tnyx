# Core Theme implementation

**Purpose:** own implementation, not duplicate the [visual contract](../../../../docs/design/DESIGN.md). **Status:** published development Core Theme, including [F01/F02 corrections](https://github.com/im-tnyx/Tnyx/commit/27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7), at published baseline `99a0e94f3d6db6c38bde201c914038992e068d57` with local PR #2 review-remediation updates. DOC-03 [publication](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) and earlier preparation evidence retain their historical scope. Native/device/Owner acceptance remains pending. Parent: [ADR-011](../../../../docs/architecture/mobile-foundation.md#application-design-system). Documentation presentation: [TNYX documentation design](../../../../docs/design/DOCUMENTATION_DESIGN.md).

## Quick start

Example placement: `apps/mobile/src/app/example.tsx` (illustration only, no new route created). Existing development root already mounts ThemeProvider; do not mount another provider per feature. Production root intentionally does not expose these routes.

```tsx
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Button, Card, ScreenScaffold } from '../components/ui';

export default function ExampleScreen() {
  const theme = useTheme();
  return (
    <ScreenScaffold>
      <Card>
        <AppText variant="title" accessibilityRole="header">
          Appearance
        </AppText>
        <View
          style={{
            borderBottomWidth: 1,
            borderColor: theme.colors.surfaceBorder,
          }}
        >
          <AppText style={{ color: theme.colors.textSecondary }}>
            Resolved mode: {theme.mode}; selected mode: {theme.preferences.mode}
          </AppText>
        </View>
        <Button
          title="Follow system"
          selected={theme.preferences.mode === 'system'}
          onPress={() => theme.update({ mode: 'system' })}
        />
        {theme.readError !== '' && (
          <Button
            title="Retry reading preferences"
            onPress={() => {
              void theme.retryRead();
            }}
          />
        )}
        <AppText accessibilityLiveRegion="polite">
          {theme.readError ||
            theme.saveError ||
            (theme.pendingChanges
              ? 'Appearance has unsaved changes.'
              : 'No pending changes.')}
        </AppText>
        <Button
          title={
            theme.saveError
              ? 'Retry saving appearance'
              : 'Save pending appearance'
          }
          loading={theme.saving}
          disabled={theme.readStatus !== 'ready' || !theme.pendingChanges}
          onPress={theme.retrySave}
        />
        <Button title="Reset to Monochrome" onPress={theme.reset} />
      </Card>
    </ScreenScaffold>
  );
}
```

AppText's typography prop is `variant` (`title`, `body`, `label`, `caption`), not an invented `role` prop. Button accepts title/onPress and optional selected/disabled/loading; loading blocks interaction. Card accepts ViewProps; ScreenScaffold takes children. Semantic colors come from `theme.colors`; use current component contracts first. This example uses an explicit structural divider width, not a new visual token catalog. No new API is implied.

## Reuse and maintenance contract

Use an existing shared UI component → existing semantic/component token → existing governed foundation value → propose a new reusable contract only for a demonstrated consumer. Do not add per-screen token catalogs or duplicate ThemeProviders. All current token layers live together in `model.ts`; separate token directories have not been implemented and are not required for architecture appearance.

A future material change to public Theme APIs, shared component props/states, token ownership, typography, surface behavior or preference schema requires same-scope documentation and focused test review. Update the owning contract rather than duplicate it; obtain scope/Owner approval when required. Resolve conflicting claims using the [authority contract](../../../../README.md#documentation-authority). docs/ owns approved visual/product direction; this README owns actual technical integration; task/GitHub receipts own delivery evidence.

## Ownership and dependencies

`model.ts` owns Primitive → Foundation → Semantic → Component tokens and pure preference/mode/material resolution. Shared UI consumes those roles; feature composition consumes UI. Layout spacing may consume the foundation scale, never local palette/font/radius literals. `preferences.ts` owns the validated version1 storage schema and injected StoragePort. `fonts.ts` owns native font loading/cache/family mapping. `ThemeProvider.tsx` is the only appearance/context owner. Shared `AppText`, `Button`, `Card`, `ScreenScaffold` live in components/ui; Router only composes development guards/providers/screens.

One provider follows OS appearance through useColorScheme, preserving explicit mode separately. app.json uses automatic appearance with SDK58-compatible expo-system-ui58.0.7 for Android native configuration; StatusBar follows resolved mode. The release root renders only the development-unavailable message and never mounts ThemeProvider/Slot/settings. No production skip-auth flag is added. Static font module imports bundle assets but do not hydrate storage in release.

## Preferences, startup and failures

Defaults are mode=`system`, accent=`neutral`, font=`system`, surface=`solid`. Selected values live in `theme.preferences`; resolved `theme.mode` follows OS only in System mode, while `theme.material` may be Solid despite a Glass preference.

AsyncStorage2.2.0 stores only mode/accent/font/surface at `tnyx.preview.appearance.v1`, never credentials or workout data. Null storage (first launch) and valid version1 objects hydrate cleanly, resolving unknown field values to field defaults and ignoring unrelated extra fields. Corrupt JSON, oversized data, non-object payloads, or unsupported versions keep `readStatus='error'` with temporary fallback display so edits cannot silently overwrite unread storage until `retryRead()` succeeds or `reset()` is explicitly chosen. No automatic write occurs on hydration or read retry. A3s read timeout/failure exposes temporary fallback choices with a read error; that fallback is not an authoritative stored base. A loading scaffold with OS-neutral canvas gates the feature until the initial attempt settles; a cold custom-font choice may visibly use System while the custom font loads, not an unreadable blank screen.

Recovery has separate `readError` and `saveError` states. `retryRead()` coalesces an active read and performs no writes. While the stored base is unknown, `update()` keeps only deliberately selected fields as a pending patch, displays them immediately and blocks persistence; `retrySave()` cannot write temporary defaults. Successful recovery merges the current pending patch over validated stored values without saving. `pendingChanges` remains visible until an explicit Save pending appearance action (`retrySave()`) or a subsequent different choice intentionally persists the merged values.

With a known base, normal changes queue validated snapshots in order. `retrySave()` requires a pending mutation and is a no-op while saving or when nothing is pending. The existing `reset()` is a separate explicit full replacement, not read recovery; it invalidates outstanding reads and queues defaults intentionally. Read generations ignore stale success/failure after timeout, retry or reset. A5s write watchdog reports delay without abandoning the native write or racing retries; later writes remain serialized. A permanently hung write requires restart. Only acknowledged persistence of the latest mutation sets `saved=true` and clears pending state; failures remain visible. No cross-device synchronization or encrypted preference claim.

Compatibility: key/schema stay version1. `update`, `reset`, `retrySave`, `saving` and aggregate `error` remain available; `error` derives from separate read/save errors. Additive `retryRead`, `readStatus`, `readError`, `saveError`, `pendingChanges` and `saved` drive recovery UI. Legacy `hydrated` means the initial attempt settled so existing root composition can show recovery controls; it never authorizes persistence. `readStatus='ready'` means a validated read base or an explicitly chosen reset base, not necessarily a completed save. Initial hydration without a mutation never claims a new save.

Inter0.4.3/Nunito0.4.2 distribution packages supply licensed assets; the bundle references only Regular/Semibold for each family. expo-font58.0.12 caches successful loads, shares in-flight loads, times out visible loading after5s, releases a timed-out cache entry for retry and retries failures. Failure and timeout cleanup remove a cache entry only when it still references that same operation. A timed-out operation rejecting late cannot evict a newer pending or successful retry; late success never reinstalls the expired entry. Current failures still evict their own entry for a legitimate retry. The public `Promise<void>` API,5s bound, asset names and successful/in-flight reuse are unchanged. Native font work cannot be cancelled; the inactive hook ignores stale UI results and overlapping same-font retries use identical assets. Cache identity safety does not certify native loading, glyphs or cancellation. Switching ignores stale results. Preferred font stays stored during failure; `Use System Font` remains available. iOS resolves System explicitly; Android uses its native default; custom weights map to named assets, not fabricated files. Native appearance/glyph completeness remains UNVERIFIED.

<a id="confirmed-unresolved-audit-findings"></a>

## Audit findings and published recovery status

Stage 3.1A demonstrated both findings against published source using controlled promises/storage doubles. Stage 3.1B-1 documented them without runtime changes. F02 recovery and F01 cache hardening were published together in signed commit27ba4d8 and remain present at the current baseline. Their earlier local-only status is historical; publication is not native-device evidence.

- **F01 — font cache operation identity (MEDIUM audit finding):** published source allowed expired A’s late rejection to unconditionally delete newer B’s entry. Published Stage 3.1C-1 correction guards that cleanup by exact operation identity. Controlled regressions cover late rejection during and after B success, late A success, owned failure cleanup, reuse, family independence and actual provider state. The fix and controlled regression tests are in published source; historical validation/review remains recorded in the checkpoint/handoff.
- **F02 — read failure versus save retry (MEDIUM audit finding):** published source could overwrite existing stored preferences with fallback defaults through a generic retry. Published Stage 3.1C-2 correction separates read-only recovery, pending user intent, explicit save and reset as described above. Deterministic regression coverage validates the published correction; final validation/review is recorded in the active checkpoint/handoff. Real native storage acceptance remains pending.

The Quick Start uses the published F02 API. Both corrections are present; F01 leaves F02 behavior and its existing tests intact; device persistence and native font acceptance remain UNVERIFIED.

## Materials and shared components

expo-glass-effect58.0.6 is already SDK58's compatible native module; direct dependency makes current Card use explicit. The implementation checks Platform.OS===ios, isGlassEffectAPIAvailable() and isLiquidGlassAvailable(); caught/unsupported capability states fail closed. These checks and Reduce Transparency jointly resolve material, defaulting Solid until accessibility availability is known. No blur package/prebuild/service is introduced. Card uses resolved appearance and native default noninteractive material, not recursive Glass components. Static contrast cannot certify composited Glass.

Button owns target size, accessible state and press/focus/loading behavior. AppText owns type roles/font fallback. ScreenScaffold owns safe insets/scrolling. No feature imports storage/font/native material APIs directly. No global service locator, unused package, persistence abstraction for workouts or speculative component catalog.

## Tests, licensing and performance

Run `pnpm --filter @tnyx/mobile test`: Node test runner with TypeScript transpilation and real React/react-test-renderer19.3.0. Native primitives, storage, fonts and OS events are mocked for component/provider tests. The renderer's upstream deprecation warning is disclosed; it is test-only, pinned to matching React, and not native accessibility/visual evidence. Contrast and preference logic are pure; actual provider subscriptions, save failure/retry, typography fallback, component state and release guard are exercised. Focused tests cover zero-write read rejection/timeout/retry, corrupt/oversized/unsupported-version read-error protection, saved-base preservation, pending-field reconciliation, stale read/reset outcomes, intended save retry, rapid ordered mutations, hung-write watchdog (hiding the Retry button while the serialized write remains in flight), v1 field fallback, actual Home recovery states, and F01 font-cache identity races (`pending`, `success`, timeout/retry, stale rejection/success, family isolation, and provider loading/fallback state). Test module mocks/cache entries are restored; no new test dependency or native execution is introduced. Deferred promises and controlled clocks replace elapsed-time assumptions for new recovery cases. Native Android/iOS checks are separate; storage doubles cannot certify AsyncStorage durability.

Font files are upstream Inter/Nunito OFL-1.1 distributions, package tooling MIT. Preserve each package's bundled OFL text in distribution/license handling; do not claim trademark ownership. See `node_modules/@expo-google-fonts/inter/LICENSE_FONT` and `node_modules/@expo-google-fonts/nunito/LICENSE_FONT`. No external font fetch at runtime; no new cloud or analytics code. Font payload and native surface performance require device measurement before release. Avoid per-screen OS listeners and repeated native font loads; tokens are memoized by resolved mode/accent.

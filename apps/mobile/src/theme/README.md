# Core Theme implementation

**Purpose:** own implementation, not duplicate the [visual contract](../../../../docs/design/DESIGN.md). **Status:** Stage 3 local candidate; no publication authorized. Parent: [ADR-011](../../../../docs/architecture/mobile-foundation.md#application-design-system).

## Ownership and dependencies

`model.ts` owns Primitive → Foundation → Semantic → Component tokens and pure preference/mode/material resolution. Shared UI consumes those roles; feature composition consumes UI. Layout spacing may consume the foundation scale, never local palette/font/radius literals. `preferences.ts` owns the validated version1 storage schema and injected StoragePort. `fonts.ts` owns native font loading/cache/family mapping. `ThemeProvider.tsx` is the only appearance/context owner. Shared `AppText`, `Button`, `Card`, `ScreenScaffold` live in components/ui; Router only composes development guards/providers/screens.

One provider follows OS appearance through useColorScheme, preserving explicit mode separately. app.json uses automatic appearance with SDK58-compatible expo-system-ui58.0.7 for Android native configuration; StatusBar follows resolved mode. The release root renders only the development-unavailable message and never mounts ThemeProvider/Slot/settings. No production skip-auth flag is added. Static font module imports bundle assets but do not hydrate storage in release.

## Preferences, startup and failures

AsyncStorage2.2.0 stores only mode/accent/font/surface at `tnyx.preview.appearance.v1`, never credentials or workout data. Invalid JSON, unknown version, oversized data and unknown fields resolve validated defaults. No automatic write occurs on hydration. Read timeout3s/failure allows a readable fallback with an overwrite warning. A loading scaffold with OS-neutral canvas gates the feature until hydration; a cold custom-font choice may visibly use System while the custom font loads, not an unreadable blank screen.

Changes apply immediately in memory and queue device-local writes in order. Save failures are visible and retryable; reset uses the same write queue. A5s watchdog exposes delayed storage without racing a late uncancellable native write against newer writes. Retries remain serialized; a permanently hung native write requires restart. This deliberately prefers ordering over falsely reporting persistence success. No cross-device synchronization or encrypted preference claim.

Inter0.4.3/Nunito0.4.2 distribution packages supply licensed assets; the bundle references only Regular/Semibold for each family. expo-font58.0.12 caches successful loads, shares in-flight loads, times out visible loading after5s, releases a timed-out cache entry for retry and retries failures. Native font work cannot be cancelled; late completion is ignored by the inactive hook, and duplicate same-font retries use identical asset names. Switching ignores stale results. Preferred font stays stored during failure; `Use System Font` remains available. iOS resolves System explicitly; Android uses its native default; custom weights map to named assets, not fabricated files. Native appearance/glyph completeness remains UNVERIFIED.

## Materials and shared components

expo-glass-effect58.0.6 is already SDK58's compatible native module; direct dependency makes current Card use explicit. Capability checks and Reduce Transparency jointly resolve material, defaulting Solid until accessibility availability is known. No blur package/prebuild/service is introduced. Card uses resolved appearance and native default noninteractive material, not recursive Glass components. Static contrast cannot certify composited Glass.

Button owns target size, accessible state and press/focus/loading behavior. AppText owns type roles/font fallback. ScreenScaffold owns safe insets/scrolling. No feature imports storage/font/native material APIs directly. No global service locator, unused package, persistence abstraction for workouts or speculative component catalog.

## Tests, licensing and performance

Run `pnpm --filter @tnyx/mobile test`: Node test runner with TypeScript transpilation and real React/react-test-renderer19.3.0. Native primitives, storage, fonts and OS events are mocked for component/provider tests. The renderer's upstream deprecation warning is disclosed; it is test-only, pinned to matching React, and not native accessibility/visual evidence. Contrast and preference logic are pure; actual provider subscriptions, save failure/retry, typography fallback, component state and release guard are exercised. Native Android/iOS checks are separate.

Font files are upstream Inter/Nunito OFL-1.1 distributions, package tooling MIT. Preserve each package's bundled OFL text in distribution/license handling; do not claim trademark ownership. See `node_modules/@expo-google-fonts/inter/LICENSE_FONT` and `node_modules/@expo-google-fonts/nunito/LICENSE_FONT`. No external font fetch at runtime; no new cloud or analytics code. Font payload and native surface performance require device measurement before release. Avoid per-screen OS listeners and repeated native font loads; tokens are memoized by resolved mode/accent.

# TNYX visual design contract

**Purpose:** own the mobile visual contract. **Status:** Stage 3 Owner-approved direction; Core Theme implementation published at `3ac11f3`; native/device/visual acceptance pending. Numerical scales and geometry below are development candidates, not finalized production branding.

[Repository](../../README.md) · [Parent ADR-011](../architecture/mobile-foundation.md#application-design-system) · [Technical contract](../../apps/mobile/src/theme/README.md) · [Preview and acceptance](../development/mobile-preview.md) · [Documentation presentation](DOCUMENTATION_DESIGN.md)

## Identity and appearance

The current source of implemented semantic colors is [`model.ts`](../../apps/mobile/src/theme/model.ts). The table below is a compact visual reference to its neutral foundation; values are implementation observations, not new Owner branding decisions. The documentation palette is governed separately by [documentation design](DOCUMENTATION_DESIGN.md).

| Neutral role | Light | Dark |
| --- | --- | --- |
| Canvas | `#F5F5F5` | `#090909` |
| Surface | `#FFFFFF` | `#171717` |
| Primary text | `#171717` | `#FAFAFA` |
| Surface border | `#737373` | `#A3A3A3` |

Canvas and primary text stay neutral for every Accent choice. Solid is the default surface; the border remains visible without accent hue.

Typography roles in source: title **36/44**, body **16/25**, label **15/23**, caption **13/21** (font size/line height). Spacing **8/16/24/32**, shared control minimum **48** and card radius **16** are development measurements; the [device QA matrix](../development/mobile-preview.md#stage3-device-qa) owns visual acceptance. This table is text-first so it remains readable in GitHub Light/Dark modes and on narrow screens.

TNYX is monochrome-first: neutral black/white/grey canvas, surfaces, borders and primary text in Light and Dark. System follows OS changes; explicit Light/Dark overrides persist separately. The earlier green-tinted starter Home is not the production brand. No documentation lime/blue palette is copied into the mobile foundation.

Neutral is the default accent. Optional Green, Blue, Violet, Teal and Red affect selected controls, focus and explicitly accented actions only. They cannot recolor canvas, neutral surfaces or primary text. Reset to Monochrome resets appearance preferences to System mode, neutral accent, System Font and Solid. Optional preferences never replace the neutral foundation.

## Typography and geometry

System Font is default (iOS System; Android native default). Inter and Nunito are optional; only Regular400 and Semibold600 have consumers and are loaded. Display/title, body, label and caption roles centralize size, line-height and weight. During load/error, readable System Font remains available; recovery must not require a custom font. Asset loading is not proof of native glyph metrics or weight correctness.

Development candidate scales: spacing8/16/24/32, control minimum48, control radius10, card radius16, maximum content width640. Typography: title36/44, body16/25, label15/23, caption13/21. These values support current Home/settings only and need Owner/native visual acceptance. No unused elevation/icon/motion catalogs are created. Current preview uses text labels rather than a speculative icon family. Future icons must have accessible names or be hidden when decorative.

## Surface and interaction language

Solid is complete and usable by default. Glass is optional, labeled Liquid Glass only when the installed iOS native API and OS capability checks succeed and Reduce Transparency is disabled. Unsupported/unknown/accessibility-restricted states resolve Solid while preserving the user's preference. Current Card is the single material boundary; no nested blur layers or custom native infrastructure. Native glass foreground contrast, platform appearance and performance require actual device review.

Buttons use visible labels and selected, disabled, pressed, loading and focus states. Selection is exposed to assistive technology, not conveyed only through accent hue. No animation implies a saved preference or workout. No custom motion is currently implemented, so Reduce Motion has no custom transition to disable; future transitions must respect it. Native material animations remain platform controlled and require device acceptance.

## Accessibility and responsive acceptance

Normal text and action text require4.5:1 contrast; large text3:1, meaningful control borders/focus3:1. Automated tests measure all semantic pairs on neutral surfaces in both modes, including every accent; transparent native compositing still needs device validation. Touch targets are at least48 logical units. Text scales without fixed text heights. ScreenScaffold owns safe areas and scrolling; no duplicated feature insets. No text inputs exist, so no keyboard-obscured control is introduced; future forms require keyboard avoidance tests.

Before production acceptance: Android/iOS large text and screen readers; narrow/wide layouts; OS/System/explicit theme switches; focus visibility and selected-state announcements; native font glyphs/weights and fallback; reduced transparency and Glass availability; cold reopen, persistence failure and recovery. Numerical geometry, native glass/font correctness and physical-device acceptance remain pending. This document authorizes no account, workout, backup or production release behavior.


## Visual acceptance matrix

All native/Owner results below remain UNVERIFIED. Use the [device QA matrix and evidence template](../development/mobile-preview.md#stage3-device-qa) for steps and records; this visual contract owns expected design outcomes, not a duplicate test log.

| Dimension | Visual expectation |
| --- | --- |
| Modes / accents | Neutral core across System/Light/Dark and all accents; selected/focus cues remain visible |
| Typography | System recovery stays readable; Inter/Nunito400/600 glyphs, hierarchy and large text verified per platform |
| Materials | Solid always usable; supported Glass readable and compositing verified; Reduce Transparency forces Solid |
| Controls / layout | Labels, selected/loading states, focus borders, touch targets and narrow/wide scrolling remain usable |
| Motion | No custom animation today; future custom transitions require Reduce Motion acceptance |

The [documentation authority contract](../../README.md#documentation-authority) separates this approved visual direction from runtime implementation, technical usage, delivery evidence and historical checkpoints.


## WS-01 Welcome preview geometry

Owner-approved Welcome-specific control geometry: Get Started uses a full-width pill, 46 logical units visible at standard text size, a fully rounded border and a separate minimum48-unit interactive wrapper. Semantic `actionPrimary`/`actionForeground` own its colors; accent choices do not recolor the neutral canvas or primary text. Semibold text comes from AppText, including its existing font fallback. At large text sizes the pill can grow vertically rather than clip its label;46 is not a fixed text container height.

This route-local control does not change shared Button defaults or introduce a new token catalog. Skip for now and Log In are text actions with minimum48-unit targets, press feedback and visible focus. Safe areas, a growing center region, wrapping footer and scrollable content accommodate short/narrow screens. The tagline is candidate copy, not accepted production branding. Solid canvas remains usable for all surface selections; Welcome adds no Glass layer. Native notches, text metrics, focus, screen-reader announcements and touch geometry still require [WS-01 device QA](../development/mobile-preview.md#ws01-welcome-preview). No custom animation is introduced.

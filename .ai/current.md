# Current task router

**Purpose:** agent orientation and exact-revision handoff, not product/architecture authority. **Status:** published development foundation (`99a0e94f`); `PR2-REVIEW-REMEDIATE-01` local review-remediation candidate.

| Field | Current checkpoint |
| --- | --- |
| Repository / branch | `im-tnyx/Tnyx` (1496080772), `feat/mobile-foundation` |
| Task / writer | `PR2-REVIEW-REMEDIATE-01`; Antigravity local writer under Owner remediation authorization; independent reviewers read only |
| Published HEAD / delivery | `99a0e94f3d6db6c38bde201c914038992e068d57`; existing Open/Ready-for-Review/unmerged [PR #2](https://github.com/im-tnyx/Tnyx/pull/2), 17 commits / 31 changed files at this published baseline (includes DOC-04 `docs/design/DOCUMENTATION_DESIGN.md`) |
| Main / base | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8`, unchanged |
| Implemented development scope | Expo Router/Home, Core Theme/shared UI, local appearance preferences; F01/F02 recovery fixes published in [27ba4d8](https://github.com/im-tnyx/Tnyx/commit/27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7); Welcome preview published in [3069c30](https://github.com/im-tnyx/Tnyx/commit/3069c3063be3cdbf9cf8bc84ef6266b08e1a1b70); release-render guard preserved. Local candidate adds root `.gitignore` exclusions (`node_modules/`, `.turbo/`), corrupt/unsupported-version read-error guard (`model.ts`/`preferences.ts`), delayed-save Retry button guard (`index.tsx`), `ReactNode` import cleanup (`ui/index.tsx`), focused tests (`33` total) and status reconciliation |
| Published check evidence | Exact-HEAD (`99a0e94f`) App `5032971` run `50093587641` (`Commit attribution guard` and `Attribution guard integrity`) SUCCESS; hosted `519+33+8` regressions PASS (`50093592748`). These certify `99a0e94f`, not this uncommitted local candidate |
| Current authority | Local review-remediation edits in root `.gitignore`, mobile Theme/UI/tests, Theme README, `mobile-preview.md`, `README.md`, this router and active brief. No `.github/workflows/**` or guard edits, commit, push, PR change, merge or deployment |
| Policy / product boundary | Account-optional direction; Guest runtime and Auth are not implemented. Supabase remains Auth-only; optional Username Option C selected. Detailed identity policy deferred from final tree; [architecture checkpoint](../docs/architecture/mobile-foundation.md#identity-policy-deferral) owns the compact decision and historical reference |
| Acceptance | Physical Android/iOS, native fonts/Glass, real preference durability, accessibility and Owner visual/geometry acceptance remain UNVERIFIED. Hosted mobile CI (`lint`, `tsc`, `node --test`) is absent (protected `.github/workflows/**` requires separate Owner integrity exception). Historical Doctor18/20, two remote checks unavailable, offline warnings and earlier tunnel timeout remain open |
| Security | Full operational negative/source/freshness/credential-isolation acceptance and all production Auth gates remain pending; no waiver or bypass |
| Next action | Owner reviews local diff and check results, decides separate mobile-CI workflow scope if desired, then authorizes signed publication + PR description update and exact-HEAD merge preflight |
| Project | Prior Project7 sync limitation remains unresolved; no tracker write or refreshed acceptance claimed |

Read [active task](tasks/active/phase-1-mobile-foundation.md), [documentation authority](../README.md#documentation-authority) and [workflow](core/workflow.md). Source/configuration owns implementation truth. Historical receipts retain their original scope; they cannot override current authority.

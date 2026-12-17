# PR2-REVIEW-REMEDIATE-01 — PR #2 audit & review remediation

**Current status:** local validated candidate; commit/publication unauthorized. **Goal:** resolve actionable PR #2 audit/review findings (`99a0e94f` status reconciliation, root `.gitignore`, corrupt/unsupported-version storage protection, delayed-save Retry UI state and `ReactNode` import cleanup) without modifying protected guard/workflow files.

| Field | Current checkpoint |
| --- | --- |
| Baseline / delivery | `99a0e94f3d6db6c38bde201c914038992e068d57`, `feat/mobile-foundation`, existing Open/Ready-for-Review/unmerged [PR #2](https://github.com/im-tnyx/Tnyx/pull/2) (17 commits / 31 changed files); `main` `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` |
| Authority / writer | Owner-authorized remediation in `.gitignore`, `apps/mobile/src/**`, `apps/mobile/tests/theme.test.cjs`, `README.md`, `docs/development/mobile-preview.md`, `.ai/current.md` and this brief; no `.github/workflows/**` or protected guard edits |
| Published checks (`99a0e94f`) | App `5032971` run `50093587641` (`Commit attribution guard`, `Attribution guard integrity`) SUCCESS; hosted `519+33+8` fixture regressions (`50093592748`) and push audit (`50093581341`) SUCCESS. Not certification for this uncommitted candidate |
| Code & hygiene changes | 1) Root `.gitignore` excludes `node_modules/` and `.turbo/`; 2) `readStoredPreferences` in `model.ts` + `preferences.ts` keeps non-null corrupt, oversized, non-object or unsupported-version blobs in `readStatus='error'` (`baseKnown=false`) so edits cannot overwrite unread data until `retryRead()` or explicit `reset()`; 3) Home `index.tsx` hides `"Retry saving appearance"` while `t.saving` is true so delayed writes do not show a disabled spinner Retry button while keeping the serialized write queue; 4) `ui/index.tsx` uses `import type { ReactNode }` |
| Local validation | Verified after final edits: `33` mobile tests PASS (mocked native bridges), `pnpm lint` PASS, `pnpm typecheck` PASS, `pnpm format:check` PASS, `scripts/governance/check.py` (+ `--self-test`) PASS, `519` attribution + `33` security tests PASS, `git diff --check` PASS, 24-doc Markdown link/anchor check PASS |
| Remaining gates | PR #2 description update to `99a0e94f`+, Owner publication/signing authorization, hosted mobile CI decision (`.github/workflows/**` requires separate Owner integrity exception), physical Android/iOS device acceptance (including Android `fontWeight: '600'` + dedicated Semibold check) and operational security gates |

## Historical preparation checkpoints — superseded current-status instructions

Everything below is retained verbatim from earlier published/local checkpoints for provenance. Its delivery status and earlier test counts (`31` / `23` / `17` / `9`) describe those historical points in time only and are superseded by the current checkpoint above.

# PR2-STATUS-RECONCILE-01 — published foundation status reconciliation

**Current status:** local documentation candidate; publication unauthorized. **Goal:** resolve PR2-ACCEPTANCE-01's MEDIUM stale-delivery finding without runtime changes.

| Field | Current checkpoint |
| --- | --- |
| Baseline / delivery | `0a403a520c679e4b235d6d9ab3c3153fd7b513f7`, feat/mobile-foundation, existing Open/Draft/unmerged PR2; main `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` |
| Authority / writer | Owner authorizes exactly five local documentation paths: router, this brief, root README, Theme README and mobile-preview; Codex `/root` sole writer; reviewers non-implementing |
| Published implementation | Core Theme/Home/shared UI/local appearance preferences; [F01/F02 signed publication](https://github.com/im-tnyx/Tnyx/commit/27ba4d8e5f4b2485d04cfd25e8c95b5b7018deb7); [Welcome signed publication](https://github.com/im-tnyx/Tnyx/commit/3069c3063be3cdbf9cf8bc84ef6266b08e1a1b70); later [palette/pressed-state correction](https://github.com/im-tnyx/Tnyx/commit/04e11e31ff37eba4b2a4cafce41d3b89ab40a6d7) |
| Source/test evidence | PR2-ACCEPTANCE-01 independently reviewed current source: F01 operation-identity cache cleanup and F02 read/save/reset separation are present;31 mocked mobile tests, TypeScript/lint/format passed. These are source/JavaScript evidence, not device acceptance; new checks for this candidate belong in its handoff |
| Published checks | App5032971 attribution154217251683/integrity154217255893 SUCCESS at recorded baseline; hosted519 attribution +33 security +8 governance PASS; not evidence for a future commit |
| Policy deferral | [Forward deferral](https://github.com/im-tnyx/Tnyx/commit/0a403a520c679e4b235d6d9ab3c3153fd7b513f7) removed the detailed security-policy file from final tree. Its signed historical snapshot remains in ancestry; no relocation. [Username Option C](../../../docs/architecture/mobile-foundation.md#identity-policy-deferral) remains selected; unrelated input policies pending |
| Product/security limits | Optional Signup; independent Guest Mode is future capability, not implemented runtime. Auth-only Supabase/UUID identity and future Backend boundary remain. No workout/SQLite fitness/cloud profile/backup/nutrition/AI implementation |
| Acceptance | Native Android/iOS, fonts/Glass, real durability, device accessibility and Owner visual acceptance UNVERIFIED. Historical Doctor18/20, two unavailable remote checks, offline warnings/tunnel timeout and full operational security acceptance stay open |
| Auth gates | Initial password enrollment, OTP recovery-purpose isolation, consent-only Google linking, direct endpoint-bypass protection, hosted abuse enforcement and native acceptance unresolved |
| Validation / next gate | Exact scope, history preservation, docs links/anchors/Markdown, regressions and independent reviews; then Owner publication approval. No commit/push/PR/ready-state/merge/deployment authority |

## Historical preparation checkpoints — superseded current-status instructions

Everything below is retained verbatim from the published baseline for provenance, including old local/unpublished/unresolved statements and test totals. It describes those earlier checkpoints only. The current checkpoint above supersedes their delivery status and authority; no old result becomes fresh evidence.

# Stage 3.1C-1 — F01 font cache race hardening

**Status:** local correction validated; Owner review pending, publication unauthorized. **Goal:** prevent stale native font rejection from evicting a newer cached operation without changing F02 or visual behavior.

| Field | Record |
| --- | --- |
| Task / assignment / writer | TNYX-MOBILE-01 / STAGE-3.1C-1 / Codex `/root`, sole writer; independent reviewers read only |
| Starting local/remote HEAD / delivery | `f66e14e89479d85dcfcaa31872abc3c603cf02dd`, feat/mobile-foundation, existing open Draft PR2 |
| Main / parent | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` unchanged / parent3ac11f3 |
| Preserved candidate | B-1 + F02 combined digest `0fbcbbb8863a4e9636411fe233c4a888a8c8d3d26f740c3994bff38658b1df9c` verified before edits; full12-file raw snapshot and tracked hashes preserved outside repo |
| Scope | Only fonts.ts, existing theme.test.cjs, Theme README, current router and this brief |
| Authority / non-goals | Local F01 correction/tests/docs/checks/review only; no F02 changes, assets/tokens/geometry/APIs/dependencies/configuration/ignore/protected edits, new branch/PR, commit/push/PR metadata, merge or deployment |
| Ownership / next gate | One local worktree; no observed competing edits, other machines UNKNOWN. Exact-candidate engineering/security review then Owner F01 review; publication remains separately authorized |

## Root cause, correction and validation

Before edits, actual current source reproduced A timeout → B success → A late rejection → unnecessary third native load. The inner rejection handler deleted by font key without checking ownership; the existing outer timeout handler already checked identity. The minimal local correction applies the same cached-operation identity guard to inner failure cleanup. Public font API, assets,5s timeout, pending/success reuse, fallback and native cancellation limitations are unchanged.

All prior17 tests/mocks/assertions remain a byte-identical prefix of the test file. Six appended deterministic groups bring focused coverage to23 PASS: normal/pending/success reuse, current failure/retry, old rejection during/after B success, old success after retry, family independence and real provider loading/fallback state with mocked native work. No test dependency added. Fresh lint, strict TypeScript, root formatting, virtual Quick Start types, supported links/anchors across25 documents, committed governance and whitespace PASS. Fresh519 attribution +33 security +8 governance regressions PASS. A targeted new race regression also failed as expected against unmodified HEAD font source loaded only in a test process, confirming it detects the original defect without editing working files. Initial independent engineering/security reviews found no actionable issue and independently ran23 tests; exact final payload/review evidence belongs in handoff.

The [Theme technical contract](../../../apps/mobile/src/theme/README.md#confirmed-unresolved-audit-findings) owns current local F01/F02 status. Native fonts/Glass/persistence/accessibility, Owner visual/device/geometry acceptance and operational negative/source/freshness/credential-isolation security gates remain pending. Earlier Doctor18/20 with2 remote checks unavailable, offline warnings, ngrok timeout and missing hosted mobile CI remain limitations. No native or publication acceptance is inferred from local tests.

## Preserved B-1 and F02 checkpoints

Everything below is the exact pre-F01 local task checkpoint/history, preserved verbatim. Its F01-unresolved and F02-only authority statements record those earlier slices; current F01 authority/status above supersedes only that task boundary. No prior receipt or F02 implementation is rewritten. Final digest and exact reviewer outcomes remain in handoff to avoid self-reference.

# Stage 3.1C-2 — F02 preference recovery hardening

**Status:** local implementation validated; Owner review pending, publication unauthorized. **Goal:** prevent read recovery from overwriting stored appearance while preserving deliberate pending user changes.

| Field | Record |
| --- | --- |
| Task / assignment / writer | TNYX-MOBILE-01 / STAGE-3.1C-2 / Codex `/root`, sole implementation writer |
| Starting local/remote HEAD | `f66e14e89479d85dcfcaa31872abc3c603cf02dd`; parent3ac11f3; existing open Draft PR2 on feat/mobile-foundation |
| Main | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8`, unchanged |
| Existing work | Eight-file Stage3.1B-1 candidate digest `985e3ef6dd932b569cfd20d65b5c72a3204bd3d71cc2fbc9ad224546f2e9cfe3` verified; raw snapshot preserved outside repository; no competing edits observed |
| Scope | preferences.ts, ThemeProvider.tsx, Home index.tsx, existing theme.test.cjs, Theme README, mobile-preview, current router and this brief only |
| Non-goals / authority | No F01 fix, geometry/tokens/assets/schema/key changes, dependencies/configuration/ignore/protected edits, new branch/PR, commit/push/PR metadata, merge or deployment |
| Review / next gate | Focused independent non-implementing engineering/security review, then Owner F02 implementation review; publication separately authorized |

## Defect, implementation and evidence

Before edits, actual source reproduced F02: read failure followed by generic retrySave wrote fallback defaults over existing dark/violet/Inter settings. Reproduction used test-only storage; no real device data touched. Stage3.1C-2 separates read errors/retry from save errors/retry, retains pending field intent while the base is unknown, merges it after read-only recovery and requires an explicit action to persist. Read generations guard stale results/reset; existing ordered writes and non-abandoning5s watchdog remain. Storage key/schema stayv1. The [Theme contract](../../../apps/mobile/src/theme/README.md#preferences-startup-and-failures) owns public API compatibility and recovery details.

Focused17 groups PASS, including zero-write read rejection/timeout/retry, pending merge and stale/reset outcomes, intended save retry/order, watchdog, fallback compatibility and real Home component states with mocked native bridges. Fresh lint, strict TypeScript, root formatting, virtual Quick Start typecheck, supported links/anchors across25 documents, committed governance and whitespace PASS. Existing519 attribution +33 security +8 governance regressions PASS. Independent engineering/security source reviews found no actionable issue; exact final full-candidate review outcomes and commands are recorded in handoff. Earlier test expectations that saved after a read timeout were replaced with non-destructive recovery coverage; no current assertion promises that unsafe behavior.

F01 remains confirmed/unresolved; fonts.ts is unchanged. Real native persistence, font/Glass/accessibility and Owner visual/device acceptance remain UNVERIFIED. Earlier Doctor18/20 with2 unavailable remote checks, offline warnings, ngrok timeout and operational negative/source/freshness/credential-isolation gates remain pending. Local tests are not hosted mobile CI, publication or production readiness.

## Preserved Stage 3.1B-1 checkpoint and earlier history

Everything below is the exact prior local documentation checkpoint/history, retained verbatim. Its F02-unresolved and docs-only authority statements describe that earlier slice; current F02 scope/status above supersedes only those statements for this task. Outside the approved overlap, B-1 documentation bytes remain unchanged. Final candidate identity, checks and reviewer findings belong in handoff; no self-referential digest is embedded.

# Stage 3.1B-1 — Canonical documentation reconciliation

**Status:** local documentation candidate; Owner review pending. **Goal:** reconcile current implementation/publication status and bounded development guidance without runtime changes.

| Field | Current record |
| --- | --- |
| Task / assignment / writer | TNYX-MOBILE-01 / STAGE-3.1B-1 / Codex `/root`, sole writer and coordinator |
| Starting local/remote HEAD / parent | `f66e14e89479d85dcfcaa31872abc3c603cf02dd` / `3ac11f3949ca6d23652139904c9f54f8ea056a97` |
| Delivery / base | Existing open Draft PR2, feat/mobile-foundation; main `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` unchanged |
| Ownership evidence | Clean checkout and matching refs verified before edits; one local worktree; no observed competing edits; other machines UNKNOWN |
| Owner authority | Local documentation edits, validation and separate review only; no commit/push/PR/tracker changes, runtime/tests/dependencies/configuration/protected edits, merge or deployment |
| Review / next gate | Independent non-implementing documentation/engineering and security review of exact candidate; Owner documentation review before any separately authorized publication |

Allowed existing paths: `.ai/current.md`, this brief, `README.md`, `docs/product/workout-app.md`, `docs/architecture/mobile-foundation.md`, `docs/architecture/data-ownership-and-backup.md`, `docs/development/mobile-preview.md`, `apps/mobile/src/theme/README.md`. No new documents/directories, security baseline, backend scaffolding, F01/F02 remediation or other implementation slice.

## Current evidence and open findings

Stage3 Core Theme, four shared UI primitives, development Appearance controls and appearance-only device preferences are implemented. Workout/SQLite/production Auth/backup/AI/backend functionality is not implemented. Accepted direction, proposals and native acceptance follow the [existing authority contract](../../../README.md#documentation-authority); no ADR is newly accepted here.

[DOC-03 signed publication receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7764782527) verifies starting HEAD, parent, six-file payload SHA256 `3fea91cea03cd06e9f1ff2fe80513b416af14f2b32f8605a0119db1fcfa79c04`, valid GitHub signature and hosted560 PASS (run49757989601/job153285507767). Required App5032971 checks153286160810/153286165291 succeeded at that HEAD. These are publication evidence, not a new test run or evidence for this uncommitted candidate. Prior local9 Theme tests use mocked native bridges, not hosted mobile CI or native acceptance.

Stage3.1A read-only audit confirmed MEDIUM F01/F02, owned by the [Theme technical findings](../../../apps/mobile/src/theme/README.md#confirmed-unresolved-audit-findings); both remain unresolved and require separately approved fixes/tests. Its root format check failed on Theme README; this slice corrects documentation formatting only. Hosted mobile lint/types/format/Theme/bundle gates remain absent. Tracked-ignore hygiene, ADR-010 adoption and deferred identity/data/recovery decisions require separate scopes.

Native fonts/Glass, real-device persistence, accessibility and Owner Theme/geometry/device acceptance remain UNVERIFIED/pending. Historical Doctor18/20, two unavailable remote checks, offline warnings and ngrok timeout remain unresolved. Full operational negative/source/freshness/credential-isolation security acceptance remains pending. No new native result, security waiver or production-readiness claim.

## Validation and handoff boundary

Definition of Ready: Owner eight-path authority, unchanged audited source, clean matching refs and current PR receipts verified. Definition of Done for local review: exact allowed-file diff, preserved history/anchors, consistent current/proposed/deferred states, supported links/anchors, existing formatting and governance checks, unchanged TSX behavior/type validity, whitespace and independent review. Actual commands/results and final candidate identity belong in handoff; unavailable checks stay explicit. Next action is Owner review of this local documentation candidate; no later slice is authorized.

## Historical DOC-03 preparation and earlier checkpoints

Everything below is preserved verbatim. Its local-preparation and publication-restriction wording records its original point in time; the signed DOC-03 receipt above supersedes its delivery status. Earlier evidence is not a fresh validation of Stage 3.1B-1.

# DOC-03 — Documentation reconciliation

**Status:** local candidate preparation; Stage 3 publication is complete. **Purpose:** reconcile current facts and documentation authority without application changes.

| Field | Record |
| --- | --- |
| Task / assignment | TNYX-MOBILE-01 / DOC-03 |
| Writer / coordinator | Codex `/root`, sole writer; prior contribution history preserved verbatim below |
| Starting HEAD / parent | `3ac11f3949ca6d23652139904c9f54f8ea056a97` / `e591750f2137c976c7b21bde992c31360b0810ec` |
| Delivery / main | Existing feat/mobile-foundation, open Draft PR2; main `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` unchanged |
| Owner scope | Exactly current router, this brief, root README, mobile-preview, DESIGN and Theme README; six existing files only |
| Ownership evidence | Clean matching local/remote HEAD/parent verified; no competing local edits; other machines UNKNOWN |
| Review | Two independent non-implementing documentation/architecture and security reviewers; exact outcomes in handoff |
| Authority / next gate | Local edits/checks/review only; new Owner publication approval needed before any commit, push or PR metadata change |

## Published facts and evidence

Stage3 Core Theme/shared UI/Appearance controls are implemented and published, including device-local versioned appearance preferences, fonts/material fallbacks and fail-closed release root. No workout/account/health/nutrition persistence is implemented. [Stage3 receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7760958114) is the publication authority for delivery evidence, not production readiness. Verified via live GitHub/source readback: signed HEAD verified:true/reason:valid;18-file Stage3 payload digest `3774e9c5c457271a8c34f664b64c2902c114b2215f2a248c786b8d61d7216edd`;560 hosted regressions PASS run49730626933/job153195625131; required App5032971 checks153196074174/153196078081 SUCCESS. Nine focused Theme tests remain local Stage3 evidence, not hosted Theme CI or new DOC-03 app evidence.

## DOC-03 validation and handoff

Definition of Ready: expected clean checkout, live identity/refs, governance and actual Theme/UI source read. Definition of Done for local review: exact six-file scope, accurate API examples, consistent current/historical states and authority, supported links/anchors, available Markdown rendering, whitespace, all560 existing regressions and independent reviews. Do not rerun native app testing as if required for a documentation-only change. No source, package, lockfile, protected policy, workflow or GitHub publication state may change. Next action is Owner publication review after exact local candidate validation.

Numerical geometry, native Font/Glass/persistence/accessibility and Owner device/visual acceptance remain pending. Stage3 Doctor18/20 with2 unavailable remote checks, offline warnings, earlier ngrok timeout and full operational security/negative enforcement gates remain open. Documentation cannot approve new Supabase private services, workouts/schemas/backups/AI/nutrition or production release. Source-of-truth and conflict resolution follow the [authority contract](../../../README.md#documentation-authority).

## DOC-03 local validation receipt

Fresh519 attribution +33 security +8 governance regressions PASS; committed-governance baseline and working-doc supported links/anchors/whitespace PASS across25 documents. Quick Start TSX typechecked against actual published API types through virtual compiler input: no example route/source file created. Current six-file inventory and all other tracked bytes are validated independently; no package, lockfile, protected file or runtime source changed.

Available Chromium/Marked/bundled Mermaid local preview rendered the six modified documents in desktop/mobile Light/Dark profiles. This checks documentation layout/parsing, not native app behavior or GitHub-renderer fidelity. Initial independent reviews identified two LOW persistence/Stage2-only wording issues, corrected within scope. Final exact-candidate reviews and digest belong in handoff; no new hosted/native results are claimed. Earlier Stage3 local9 tests and hosted560/App evidence remain identified by their original published revision.

## Historical Stage 3 preparation and earlier checkpoints

Everything below is preserved verbatim as earlier preparation/history. Its “local candidate”, “publication unauthorized” and pending-review instructions were superseded by the signed Stage3 receipt above; they do not describe live Stage3 delivery or grant DOC-03 publication authority. Historical test/review evidence retains its original scope and revision.

# Stage 3 — Core Theme local implementation

**Status:** Owner publication-review preparation; local implementation only. Owner Stage 3 request in this session authorizes bounded core appearance implementation, needed dependencies, canonical documents and tests. No commit/push/PR metadata/merge/deployment is authorized.

| Field | Record |
| --- | --- |
| Task / assignment | TNYX-MOBILE-01 / THEME-03 |
| Writer / coordinator | Codex /root, sole local writer; previous Codex contributions preserved below |
| Starting HEAD / base | e591750f2137c976c7b21bde992c31360b0810ec / 4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8 |
| Delivery | Existing feat/mobile-foundation, Draft PR2; no new branch/PR |
| Workspace | Clean matching local/remote HEAD verified before edits; other machines UNKNOWN; no competing local writer observed |
| Scope | Owner's Stage3 allowlist: design/DESIGN, architecture/preview/README; theme/UI/app/tests, app.json/mobile package, lockfile, router/brief only |
| Current / pending | Core theme/settings prepared; focused9 tests and560 regressions PASS; Metro/native bundles PASS; independent final digest review pending |
| Review agent | Independent engineering/design and security reviewers requested before handoff |
| Security | Auth-only, no data/auth/cloud features; existing development release guard preserved; operational acceptance still pending |
| Project | PENDING_SYNC: Project7 inaccessible with available API credentials; no successful board update claimed |
| Next action | Validate/review exact local candidate; stop at READY FOR OWNER STAGE 3 PUBLICATION REVIEW |

[Design](../../../docs/design/DESIGN.md) owns approved visual direction and proposed numeric values; [Theme](../../../apps/mobile/src/theme/README.md) owns technical behavior. Owner approves monochrome foundation, optional accents/fonts/material, local preferences; no final production geometry/native acceptance. Definition of Ready: verified identity/head/clean checkout and bounded direction; Done for local review requires exact-file inventory, compatible pinned dependencies, meaningful tests/diagnostics/startup, honest unavailable evidence and independent non-implementing reviews. Previous source/hosted results below remain historical evidence, not certification of this candidate.

## Stage 3 local validation and handoff

Current changes:18 files, only Owner-allowed paths. Four consumed UI components, one provider and local preferences; no cloud/auth/workout data implementation. Exact runtime additions: AsyncStorage2.2.0, expo-font58.0.12, expo-glass-effect58.0.6, expo-system-ui58.0.7, Inter0.4.3 and Nunito0.4.2; test-only react-test-renderer19.3.0 matches React19.3.0. Official Expo58.1.3 bundled module map and registry peer/license metadata were checked. Four font weights (two per family) are included in Android/iOS exports; packaged OFL license texts verified.

Fresh519 attribution +33 security +8 governance regressions PASS. Nine focused test groups PASS: actual provider/component code with real React renderer and mocked native/storage/font/OS bridges, plus pure contrast/resolution and timed/racing persistence/font recovery. Renderer deprecation warning is disclosed; these are not native accessibility or rendering tests. Lint/strict TypeScript/format PASS, scoped links/governance/whitespace PASS across25 documents. Fresh empty-module/empty-store frozen install passed; final lockfile unchanged on frozen verification. No claim of current-candidate hosted CI/signatures: committing/publishing is unauthorized.

Actual Metro start/status and full Android/iOS development bundles HTTP200 passed with appearance controls and font registrations present. Latest local Hermes exports passed both platforms with four consumed font assets. Offline Expo install check reports dependencies up to date with its offline reliability warning. Fresh Doctor command exited1:18/20 passed, remote config-schema and React Native Directory checks unavailable (DNS/proxy). Metro manifest-assets resolution also warned in offline mode; bundles/export success does not certify phone asset loading. Server was stopped after verification.

Independent initial engineering review found MEDIUM filled-button focus-ring visibility and LOW unselected-loading spinner contrast issues. Fixed with contrasting inner focus borders/variant foreground and provider/component regression assertions. Initial security review found no actionable issue. Final exact-payload re-review results belong in handoff; source snapshot hashes recorded outside repo to avoid self-reference. Font timeout retry eviction, stale query/event handling and delayed-save queue ordering have focused coverage.

UNVERIFIED: Android/iOS native font glyph/weight rendering, real persistence behavior, Liquid Glass compositing/performance, reduced-transparency native transitions, large text/screen readers/keyboard focus and Owner physical-device/visual acceptance. A deliberately unanimated UI introduces no custom Reduce Motion transition. Existing ngrok timeout and Project7 permission limitation remain open; no new tunnel success or board sync claimed. App numerical geometry remains a development proposal. Next action: Owner reviews exact local candidate and limitations; no commit, push, PR change, merge or deployment. Historical content below remains immutable evidence, not current authority.

## Historical documentation and Stage 2 checkpoints

# Premium documentation and architecture refinement

**Purpose:** make existing specifications consistent, useful and maintainable while preserving approved product/security boundaries. **Scope:** documentation only. **Status:** Independent Review preparation.

[Router](../../current.md) · [Documentation language](../../../README.md#documentation-language) · [Architecture](../../../docs/architecture/mobile-foundation.md) · [Testing](../../../docs/development/mobile-preview.md#testing-strategy)

## Current assignment and authority

| Field | Record |
| --- | --- |
| Task ID / assignment ID | `TNYX-MOBILE-01` / `DOC-02` |
| Current implementation agent / coordinator | Codex `/root`, sole writer; prior contributions preserved below |
| Previous implementation agent / Last commit agent | Codex `/root`, Stage 2, actual contribution rather than manual-human-authorship claim |
| Observed base / head | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` / `31ccc7f4bb4a961195d0646b333d1b9dd1246f95` |
| Owner authority / scope | Original Premium Documentation & Architecture Foundation request clarified in this session; signed forward commit/normal publication and PR description reconciliation on existing Draft PR #2 |
| Task phase / ownership | Independent Review preparation; sole local writer, starting worktree clean; other machines UNKNOWN |
| Context / development / publication / security | Docs refinement authorized; app work/install/resources prohibited; normal signed publication conditional on fresh review/scans; operational gaps remain open |
| Current / pending work | Documentation candidate prepared; links/parser/visual/regressions and fresh architecture/documentation/security reviews, then signed publication/readback |
| Next action | Validate and independently review exact documentation candidate |
| Local workspace / competing writes | `/workspace/Tnyx`, one worktree, no observed competing edits; not a global lock |
| Review agent | Independent architecture/documentation and security reviewers requested; exact results in handoff/PR receipt |
| Project sync | N/A |

Allowed files: README, product/workout-app, architecture/mobile-foundation, architecture/data-ownership-and-backup, development/mobile-preview, this active brief and current router, all existing Markdown files. No new tracked files, application code, dependencies, protected policies/guards/workflows, resources, extra branch/PR, history rewrite, force push, merge or deployment.

## Audit and decisions

Before: strong ownership/recovery and honest proposed account boundaries, but stale Stage 1/no-implementation text after published Stage 2; no canonical feature/token/component/testing/threat contracts, and overlapping lifecycle/crypto/enrollment diagrams. After: one README-owned documentation language/IA; architecture-owned ADR-010/011 proposals; product-owned acceptance; data-owned threat table; development-owned testing strategy. Three overlapping diagrams consolidated and two boundary diagrams added. Existing meaningful system/account/offline/workout/ER/restore coverage and legacy anchors retained.

No app colors/fonts/geometry, private Supabase services, OTP enrollment, local unlock or recovery mechanism is approved. Owner acceptance of minimal Stage 2 and account-required production remains distinct from these proposals. New architecture is incremental, with no empty packages or generic scaffolding. Target design/feature/testing/threat/standards files and ADR directory deferred until a demonstrated need and explicit path approval.

## Validation and acceptance

Definition of Ready: exact live repo/branch/head, clean starting checkout, policies and existing evidence read; bounded existing-file scope. Definition of Done: coherent statuses/links/anchors, meaningful accessible Mermaid source, available parser and Light/Dark desktop/mobile review, current governance/security regressions, fresh independent review, signed forward commit with exact-range guards, normal push and exact-head App readback. No source review substitutes for visual acceptance.

Starting Stage 2 signature and App checks are verified in the [publication receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7759973496). They do not certify this new documentation candidate. Prior Metro/native bundles remain historical same-app evidence; no app checks are rerun as new mobile acceptance. Expo Doctor remote checks, ngrok timeout, Owner device acceptance and full operational security acceptance remain unresolved. Documentation visual results and exact candidate reviews belong in the final handoff; never import claims from the incomplete uploaded patch as evidence.

## Current validation receipt

Local candidate governance, all supported relative Markdown/HTML paths/anchors across23 documents and whitespace PASS. Existing regression source is unchanged; freshly rerun519 attribution,33 security and8 governance tests PASS. No application test/CI or dependency installation was added.

Existing Chromium, installed Marked and bundled Mermaid rendered all15 diagrams across five reader pages at1280px and390px in Light/Dark (20 page captures,60 diagram render instances). No parser errors, page JavaScript errors or document-level horizontal overflow remained. Initial parsing exposed a historical sequence-message semicolon bug; corrected to commas and rerendered. Wide tables retain internal scrolling; dense ER/lifecycle diagrams can require zoom at390px. Representative mobile README and desktop-dark architecture captures were inspected. This is local preview CSS with a browser-only loader shim, not GitHub-renderer fidelity, native mobile or assistive-technology acceptance. GitHub/Owner visual acceptance remains UNVERIFIED.

Fresh independent architecture/documentation and security reviewers found stale README publication wording and ADR002/003/006 status inconsistencies; corrected. Rendering failure identified in initial review is resolved by the parser rerun. Final exact-candidate re-review and published-head App/CI evidence belong in the handoff/PR receipt; no historical run is presented as fresh candidate evidence.

## Historical Stage 2 and earlier evidence

The following checkpoint is preserved verbatim as historical context; its authority and next-action statements are superseded above. Owner-authorized signed Stage 2 publication actually occurred at the starting HEAD. Do not repeat its local preparation or publication actions.

# Phase 1 — Stage 2 mobile foundation

**Purpose:** deliver a minimal reproducible development-only Expo app. **Status:** Owner Acceptance — local candidate ready for publication review; no publication authorized.

[Router](../../current.md) · [Preview instructions](../../../docs/development/mobile-preview.md) · [Product](../../../docs/product/workout-app.md) · [Architecture](../../../docs/architecture/mobile-foundation.md)

## Assignment and authority

| Field | Record |
| --- | --- |
| Task ID / assignment ID | `TNYX-MOBILE-01` / `MOBILE-02` |
| Task phase | Owner Acceptance; local preparation/review complete, publication blocked pending separate Owner authority |
| Planning agent / Current implementation agent / Coordinator | Codex `/root`, this session; sole implementation writer |
| Previous implementation agent | Prior Codex `/root` sessions; Stage 1 contributions and receipts preserved below |
| Last commit agent / Last commit SHA | V3 preparation agent per historical checkpoint; observed published HEAD `d9c4eb7c2ba838a242ebcd1b938d882e55879858`; no Stage 2 commit authorized |
| Review agent | Codex `/root/engineering_review` and `/root/security_review`, independent non-implementers; source review PASS with limitations below |
| Ownership state | Active in `/workspace/Tnyx`; clean fresh checkout before edits; one local worktree, no observed competing writer; other machines UNKNOWN |
| Owner authority / scope | Owner Decision & Stage 2 Development Authorization in this session; local implementation, installs, validation and independent review only |
| Existing PR / Issue / Project | Existing open Draft [PR #2](https://github.com/im-tnyx/Tnyx/pull/2), `feat/mobile-foundation`; no new branch/PR; Issue/Project N/A |
| Observed base / head | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` / `d9c4eb7c2ba838a242ebcd1b938d882e55879858` |
| Context / development / publication / security | Context and local development authorized; commits/push/PR metadata NOT authorized; scoped security deferral, controls mandatory |
| Current / pending work | Local shell/validation/independent review complete; Owner publication review, remote diagnostics, usable tunnel and device acceptance pending |
| Next action | Owner reviews the local candidate and limitations before deciding separate commit/publication authority |
| Project sync | N/A |
| Local workspace / competing writes | Empty unrelated `/workspace/Tio-Tnyx` preserved; fresh checkout from exact remote branch; no technical lock or global credential isolation claimed |

## Requirement and expected outcome

Starting revision contains documentation and governance only. Provide a strict TypeScript Expo Router Home, pnpm lockfile, minimal Turbo tasks, lint/format/typecheck and reproducible Codespaces-to-Expo-Go instructions. Startup, tunnel availability and Owner device acceptance are separate outcomes.

## Approved scope and acceptance

Allowed paths: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, `apps/mobile/**`, `.ai/current.md`, this brief, `README.md`, `docs/development/mobile-preview.md`. No other tracked file modification is authorized.

No authentication, cloud account resources, workout schemas/features, Drizzle, SQLCipher, backups, subscriptions, nutrition or AI coaching. No empty packages or future dependencies. No protected edits, new branch/PR, main write, negative publication, history rewrite, force push, policies/Rulesets/credentials/workflows, merge, deployment or cloud resource provisioning. Signed commits, push and PR metadata need separate explicit Owner authority after candidate review.

Definition of Ready: exact repository/base/head/PR, clean checkout, single local writer, contracts and Owner scope verified. Definition of Done for local preparation: frozen install, versions/Expo compatibility, lint/format/strict types, diagnostics, actual Metro startup, tunnel attempt where supported, all 560 regressions, links/whitespace/range integrity and independent engineering/security review with exact working-candidate identity. Report unavailable device/network/native evidence. Stop at `READY FOR OWNER STAGE 2 PUBLICATION REVIEW`.

## Technical decisions

Owner accepts V3 only as this minimal Stage 2 baseline: Expo/React Native Android/iOS, strict TypeScript, pnpm/minimal Turbo, Router, future local/offline-first SQLite workouts, account-required production, isolated development preview and future encrypted user-controlled backups. **Supabase remains Auth-only.** ADR-007 private services/profiles/entitlements/client snapshots/avatar storage remain proposed. OTP-first enrollment, sensitive account data, offline account binding, recovery keys, Drizzle, SQLCipher and native backups remain deferred. Product/architecture documents outside this write scope retain proposal text; this explicit disposition controls Stage 2.

Owner defers live negative attribution/protected-path/wrong-or-missing-source/stale-base/complete credential-isolation acceptance for this limited local development stage. This is risk disposition, never PASS, bypass or full operational acceptance. Rules remain mandatory. Workflow transition permits safe isolated work and forbids publishing as though full acceptance occurred; no explicit prohibition of this bounded Owner disposition was found. Documentation SVG, desktop/mobile and light/dark visual acceptance remains pending.

Official compatibility selection: registry metadata and published Expo 58.1.3 `bundledNativeModules.json`, Expo SDK 58 blank TypeScript template, official Router installation and monorepo guides. Exact SDK-compatible packages; TypeScript 6.0.3 from template, ESLint 9 because eslint-plugin-react excludes ESLint 10. Native-only target. Strict peer validation required React DOM, gesture-handler, Reanimated and Worklets through Router, plus React Native Metro config through Worklets/CLI; these are current framework peers, not future feature packages. No web target or react-native-web is installed. Default isolated pnpm layout; no custom Metro/Babel config needed. Root formatting scopes new application/configuration files rather than reformatting historical evidence. Port 8084 avoids Cloud system ports (including 8081). Development identity `dev.tnyx.preview`; release render is blocked by `__DEV__`, not an account bypass. No account, persistence or real user data.

## Current checkpoint and agent contributions

| Agent / session | Actual contribution | State | Evidence |
| --- | --- | --- | --- |
| Prior Codex / Owner | Stage 1, V3, signed published docs and historical security evidence | Preserved | Starting HEAD and historical receipts below |
| Codex `/root`, this session | Preflight, Owner-decision reconstruction, minimal local implementation, tests/startup and receipt | Prepared and self-reviewed | Uncommitted working candidate on starting HEAD |
| Codex `/root/engineering_review` | Read-only engineering review; no actionable findings | PASS, source/check scope only | Initial snapshot below; final receipt review in handoff |
| Codex `/root/security_review` | Read-only security/governance review; no actionable findings | PASS, scoped local-development review only | Initial snapshot below; final receipt review in handoff |

## Validation and review

All six existing reachable commits (root through starting HEAD): GitHub signatures verified=true/reason=valid; root-inclusive attribution scan PASS. Both exact-head required checks succeeded from App5032971 in [run49595069898](https://github.com/im-tnyx/Tnyx/actions/runs/49595069898). These certify the published starting HEAD only. Active ruleset29462643 readback: strict required contexts bound to App5032971, signatures required, empty bypass list. Supplemental fixture/advisory/push audit succeeded on starting HEAD. No current local candidate hosted checks or signature exists.

Local validation (uncommitted working files based on the starting HEAD):

| Check | Result / evidence |
| --- | --- |
| Existing regressions | PASS: 519 attribution + 33 security + 8 governance = 560; original scripts unchanged |
| Published range attribution/integrity | PASS: exact `4b0dd78..d9c4eb7`; this is existing history, not a Stage 2 commit scan |
| Committed governance | PASS: 18 committed documents; working documents checked separately |
| Working governance/links/anchors/scope/whitespace | PASS: 23 Markdown/MDC documents, supported Markdown/HTML relative links and anchors; regular-file/allowed-path checks; `git diff --check` |
| Lint / strict TypeScript / formatting | PASS: `pnpm lint`, `pnpm typecheck`, `pnpm format:check` |
| Expo compatibility | Online API failed (HTTP proxy Forbidden); `EXPO_OFFLINE=1 pnpm check:expo` PASS against bundled compatibility metadata with Expo's offline reliability warning |
| Expo Doctor | 18/20 PASS; remote config-schema and React Native Directory checks UNAVAILABLE due network failure (`exp.host` DNS/proxy, metadata fetch). Overall command exit1; not a full diagnostic PASS |
| Metro | PASS: `EXPO_OFFLINE=1 pnpm dev` via Turbo on8084; status200 `packager-status:running`; full non-lazy Android/iOS development bundles HTTP200 containing Home and development label |
| Native JS exports | PASS: Android/iOS local Hermes exports, 1131/1137 modules; no native compilation or publication |
| Tunnel | UNAVAILABLE: default signed tunnel requires Expo login; explicit supported `--tunnel ngrok` timed out. No ready tunnel or Owner connection claimed |
| Device / visual acceptance | PENDING: Android/iOS Owner testing, safe areas/text scaling/screen readers; documentation Mermaid SVG/viewport/light-dark still pending |
| Commit / publication / hosted candidate checks | NOT AUTHORIZED / N/A: no Stage 2 commit/signature or hosted candidate checks |

Cloud validation uses Node24.22.3, pnpm10.34.10. Expo state is redirected with `__UNSAFE_EXPO_HOME_DIRECTORY=/workspace/work/expo` and telemetry disabled using `EXPO_NO_TELEMETRY=1`, passed through Turbo explicitly. These are process-local sandbox settings, not credentials or production flags. Expo's optional latest React Native DevTools download fell back after a read-only home-cache error; native bundle responses succeeded. No home-directory changes, credentials, security settings or external resources were created. Root generated `node_modules`/`.turbo` exclusions are local `.git/info/exclude` only; tracked root ignore policy is outside allowed scope.

Clean frozen installation PASS: removed generated module trees from this checkout, used a fresh empty store, installed751 packages with `pnpm install --frozen-lockfile`; no resolution changes and lockfile SHA256 unchanged. Every direct installed version matches its exact manifest pin. Lint/format/strict types and offline compatibility rechecked after reinstall. Independent initial payload reviews PASS as recorded below; candidate identity is recorded in the external working manifest (not a commit SHA). No physical-device acceptance, production readiness or full security acceptance is claimed.


### Independent review receipt

Codex `/root/engineering_review` and `/root/security_review` are separate, non-implementing reviewers; neither changed files or hosted state. Both independently verified all16 changed-file hashes and initial aggregate SHA256 `4f59e63712c48283ba25f1085c0844a30a17f9712c6f09daf558aee616d3ae7b` against baseline `d9c4eb7c2ba838a242ebcd1b938d882e55879858`. Both returned PASS, no actionable findings. Engineering independently reran direct non-caching ESLint/types/format checks and inspected Expo compatibility plus saved native development bundles. Security verified scope/regular files, unchanged governance/Phase0/security evidence, preserved historical task body, credential-pattern source scan, pins/strict peers, Auth-only disposition and release-render guard. A later final receipt/router update is reviewed separately in the handoff; no self-referential commit identity is claimed.

Review limits: source/local-check review only; no independent physical device, tunnel success, dependency vulnerability audit, native binary execution or complete operational security acceptance. Security reviewer did not independently repeat live GitHub readback. Doctor’s two network-dependent failures remain unavailable, not waived or passed. ESLint9 deprecation and transitive ngrok uuid maintenance warnings remain disclosed. Self-review confirmed the full16-file delta is in authorized paths; protected policies/workflows/guard source, main, Phase0 and historical evidence are unchanged.

## Handoff

Keep this same branch/PR; preserve policies, main and historical evidence. Owner reviews the local candidate before any separate commit/publication authority. Fresh exact-head pre-publication scans, signatures and genuine hosted checks remain later gates. Do not treat prior green results as candidate certification.

---

## Historical evidence — superseded preparation instructions

The following snapshots preserve previous contributions and open security evidence. Their no-app/preparation/uncommitted-V3 statements describe earlier stages, not current authority. V3 is actually published at the starting HEAD; current acceptance and partial deferrals are recorded above. Do not repeat historical publication actions.

# Historical Stage 1 preparation and receipts

**Purpose:** own the documentation-first delivery and security evidence. **Status:** In Progress; application implementation and negative tests remain unapproved.

[Router](../../current.md) · [Phase 0 evidence](phase-0-foundation.md) · [Product](../../../docs/product/workout-app.md) · [Architecture](../../../docs/architecture/mobile-foundation.md)

## Assignment and authority

| Field | Record |
| --- | --- |
| Task ID / assignment ID | `TNYX-MOBILE-01` / `DOC-01` |
| Task phase | In Progress — preparation; publication/review outcomes in exact-head PR receipt |
| Planning agent | Codex `/root`, read-only proposal/live discovery |
| Current implementation agent | Codex `/root`, sole documentation writer |
| Coordinator | Codex `/root`; Owner retains implementation/negative-test/merge authority |
| Previous implementation agent | Phase 0 Codex preparation and Owner root replacement; earlier history in Phase 0 brief |
| Last commit agent / SHA | Stage 1 commit pending at preparation; base `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` |
| Review agent | Independent A/B/C retries required; prior proposal-stage authentication errors are not review PASS |
| Ownership state | Active single writer; clean local main at start; other workspaces UNKNOWN |
| Owner authority / scope | Explicit Stage 1 approval: eight docs paths, regressions/scans, normal publication, Draft PR, clean App positive evidence |
| Existing PR / Issue / Project | PR #1 preserved; PR #2 authorized but creation unverified at preparation; no Issue/Project assignment |
| Observed base / head | Base `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8`; actual candidate SHA belongs in subsequent PR receipt |
| Context / development / publication / security | Context verified; docs authorized; exact-range publication scans required; operational acceptance distinct |
| Current / pending work | Docs/validation, commit/publish, App readback and independent-review retry |
| Next action | Complete exact-candidate validation and clean publication; stop before negative probes/Stage 2 |
| Project sync | N/A |
| Local workspace / competing writes | Codespace verified; one starting worktree; recheck before publication; no technical lock claimed |

## Requirement and expected outcome

Establish maintainable product/architecture docs without implementing the app. Approved: React Native/Expo Android/iOS workouts, offline core, local primary data, Auth-only Supabase, encrypted user-controlled Drive/iCloud backup, cloud-only development and initial Expo Go preview.

A real PR event can validate genuine App positive behavior. This stage does not claim full Phase 0 acceptance or authorize application publication ahead of security acceptance. Owner explicitly approved docs-first sequencing in the same eventual delivery; stable transition policy is unchanged.

## Approved scope and acceptance

Allowed paths only:

- `.ai/current.md`
- `.ai/tasks/active/phase-0-foundation.md`
- `.ai/tasks/active/phase-1-mobile-foundation.md`
- `docs/product/workout-app.md`
- `docs/architecture/mobile-foundation.md`
- `docs/architecture/data-ownership-and-backup.md`
- `docs/development/mobile-preview.md`
- `README.md`

Delivery: `feat/mobile-foundation` from verified main; Draft PR title `feat: establish local-first workout app foundation`. No extra PR, app code/install, protected edits, negative publication, resources, workflow/Ruleset changes, force push/history rewrite, main writes, merge or recovery deletion.

Definition of Ready: explicit scope/base/branch authority, clean start and reviewed contracts. Definition of Done: approved/proposed/deferred docs; eight-path review; 560 regressions and docs validation; actual-range attribution/integrity PASS; normal publication; Draft PR URL/head and genuine App results; independent-review availability/findings and operational gaps disclosed. Application readiness is a later decision.

## Technical decisions

Canonical owners: [product](../../../docs/product/workout-app.md), [architecture ADRs](../../../docs/architecture/mobile-foundation.md), [data boundaries](../../../docs/architecture/data-ownership-and-backup.md), [preview](../../../docs/development/mobile-preview.md).

Only explicit product direction is accepted. Detailed stack, SQLite/Drizzle, guest/account rules, backup-key lifecycle, provider integrations, native builds and MVP flows remain proposed/deferred. No future dependencies or placeholder packages installed.

Design uses consistent purpose/status/navigation, headings, tables, GitHub callouts and meaningful Mermaid. ADRs live in the architecture document, not extra files/frameworks.

## Current checkpoint and agent contributions

| Agent / session | Actual contribution | State | Evidence |
| --- | --- | --- | --- |
| Prior Codex / human Owner | Root preparation/validation; Owner replacement/restoration/cleanup | Historical delivery preserved | Phase 0 receipt and linked runs |
| Codex `/root`, proposal | Read-only evaluation and negative-test/history conflict | Completed planning | Owner Stage 1 approval bounds this work |
| Codex `/root`, Stage 1 | Docs, checkpoint reconciliation and validation preparation | In Progress | Exact publication/check/review receipt follows in PR |

Automated Codex assistance uses authorized genuine attribution; not a claim of manual human authorship. Only Owner unlocks the signing key; private key/passphrase never enter evidence.

## Validation and review

| Check | Preparation status | Required evidence |
| --- | --- | --- |
| Base/protections | Verified at start | Root, both strict App `5032971` contexts, empty bypass list |
| Main CI/push/catch-up | Historical base PASS, not candidate certification | Phase 0 links |
| Docs / 560 regressions | Pending candidate run | Exact tested head/logs in PR |
| Attribution / integrity | Pending actual commit | Non-empty `base..head` scan |
| App positive | Pending real PR event | Genuine names/App IDs/exact head/conclusions |
| Independent A/B/C | Retry pending | Same revision, relationship/findings/disposition; auth errors stay UNAVAILABLE |
| Merge / app / negatives | NOT AUTHORIZED | Separate Owner decisions |

This committed checkpoint describes preparation. Its own SHA and final outcomes belong in subsequent PR metadata, avoiding self-referential hashes or preclaimed results.

## Live security sequence and unresolved gates

1. Validate/scan clean docs, publish non-force, open only the approved Draft PR #2. Trusted `pull_request_target` uses base code and requires current-main ancestry.
2. Record both required checks from App `5032971`, exact head/base and publisher outcomes. Actions App `15368` is supplemental; never manufacture checks or expose credentials.
3. Observe pending-check/source binding without a merge attempt. Configuration readback is not complete negative enforcement testing.
4. Collect App/Environment evidence. Main-only/admin-bypass-disabled is verified; classic protection and credential metadata were inaccessible. Successful publication proves useful runtime behavior, not exhaustive credential isolation.
5. Stop before negative publication. Prohibited attribution remains in PR history after a forward revert; clean-head restoration is not authorized. Protected-path probing/restoration, wrong-source and stale-base runtime probes also require separate approval. Never advance main/rewrite history to manufacture tests.

Full Phase 0 acceptance remains pending where negative/source/freshness or isolation evidence is absent. Integrity configuration is not live acceptance. Failed/missing required checks block delivery; no workflow/protection workaround authorized.

## Handoff

Preserve main, PR #1, recovery refs and persistent bundles. Do not repeat root finalization. Read live PR head/checks and final receipt before resuming; changes need fresh scans/review. Proposed Stage 2: minimal Expo Home/Router/strict TS, pinned pnpm/Turbo/lint/format and preview, after applicable gates and explicit implementation approval. Merge remains a separate exact-revision decision.

## Visual redesign checkpoint

Owner authorized a visual documentation redesign within the same eight paths and Draft PR #2. Previous published head is `8d54f1107ac9cb98f1e50960b4dbf310497467de`. Codex `/root` remains the sole writer. The working candidate updates five reader-facing pages with a centered text hero, native technology/status chips, numbered sections with preserved legacy anchors, navigation tables and a shared semantic Mermaid palette. No external assets or dependencies are used. Proposed documentation styling does not approve app branding.

The existing [publication receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7741558423) records the previous signed candidate and 560 hosted tests. Those results do not certify this new working candidate. The Actions policy blocker remains unresolved; no policy or workflow change is part of this redesign. Next action is scoped documentation validation and Owner visual review. Rendered diagrams, mobile layout and light/dark appearance require actual evidence. Preparation, publication, independent review and visual acceptance remain distinct.

Redesign validation: eight governance self-tests PASS; supported working-tree Markdown/HTML paths and anchors PASS; whitespace PASS. GitHub Markdown API returned sanitized HTML for all five redesigned reader pages, retaining the centered hero, native chips, tables and Mermaid fences. This verifies server-side Markdown conversion only. Actual browser layout and Mermaid SVG rendering remain UNVERIFIED. Independent non-implementing reviewer `visual_redesign_review` inspected the working diff against the previous published head, found one LOW duplicate-separator issue, and the writer removed it. No technical source or regression test changed; the previous 560 hosted tests remain historical evidence. Redesign remains an uncommitted Owner-review candidate.

## Authorized visual delivery and activation

Owner authorized signed publication of the redesign to the existing PR #2 and genuine workflow activation. Prior visual preparation statements above are historical. Owner reports the narrowly scoped event policy configured. Direct policy inventory remains UNAVAILABLE (403); Environment readback confirms main-only and admin bypass disabled, and Ruleset readback confirms strict App5032971 checks with no bypass actors. A supported PR edited event was triggered after the zero-job run rerun API returned403. Final run/check evidence belongs in the subsequent PR receipt. Negative/source/freshness and full credential-isolation acceptance remain pending.

The final candidate retains the proposed documentation identity and approved technical requirements. All560 regressions are required for this publication. Independent documentation/security review, exact-range scans and a compliant signed forward commit precede normal non-force publication. Actual browser/Mermaid/mobile/light-dark acceptance remains unavailable in this environment; GitHub sanitized Markdown conversion is recorded separately. No application work or merge is authorized.

## V3 architecture and documentation refinement

Owner authorized preparation only within the existing eight documentation paths. Published PR #2 head is `5756bd485b39487a3ea5a1be2fa3eecd128145e2`; main remains `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8`. Codex `/root` remains sole writer. V3 documents intended account-required onboarding and an app-first local workout roadmap. Proposed ADR-007 expands Supabase beyond accepted Auth-only scope to private account services; this needs explicit Owner boundary acceptance. No cloud schema/resource or application work is authorized. Prior guest-first proposal is superseded as a proposal, with history preserved in Git.

Canonical owners remain product for screen order/roadmap, architecture for ADRs/provider feasibility, data ownership for field/access/backup contracts and preview for isolated cloud development. The existing positive App activation, 560-test receipt and unresolved negative/source/freshness/credential gates remain preserved in [the published receipt](https://github.com/im-tnyx/Tnyx/pull/2#issuecomment-7742129898). They do not certify V3 working changes.

Definition of Ready: exact base/head, bounded docs scope and no competing local edits verified. Definition of Done for preparation: consistent proposal boundaries, current official provider research, working links/diagram source checks, applicable regressions, independent design/architecture/security review and explicit rendering limits. Final working-diff identity and actual validation outcomes belong in the handoff; no self-referential commit SHA. Before publishing present the boundary changes and unresolved decisions. Stop at READY FOR OWNER DOCUMENTATION V3 ACCEPTANCE.

V3 preparation results: existing regressions519 attribution +33 security +8 governance PASS. Working-document governance, supported Markdown/HTML relative links/anchors, Mermaid initialization JSON/accessibility across16 blocks and whitespace checked. Independent non-implementing architecture, security and design reviewers inspected the same working diff against published5756bd4; optional-Mobile wording, boundary anchor placement and spacing findings were corrected. Actual Mermaid parsing/browser layout/mobile/light-dark acceptance remains UNVERIFIED. GitHub Markdown HTML conversion is a separate rendering observation.

Exact-range attribution/integrity PASS applies to the existing published root-to5756bd4 range. V3 is uncommitted; no new commit range, signature or App checks are claimed. Its new paths remain within the eight approved mutable documentation paths; Phase0 historical brief, workflows, policies and guard source are unchanged. After Owner acceptance, a signed forward candidate would require fresh range scans/review and genuine hosted checks before delivery acceptance. Current action is Owner DOCUMENTATION V3 ACCEPTANCE, including the proposed account boundary and unresolved enrollment/privacy decisions.

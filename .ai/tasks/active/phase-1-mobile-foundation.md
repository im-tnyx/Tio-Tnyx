# Phase 1 — Mobile foundation, Stage 1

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

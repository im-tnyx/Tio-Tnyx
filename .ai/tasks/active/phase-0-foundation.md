# Phase 0 — Security and AI Governance Foundation

**Purpose:** preserve delivery and operational evidence. **Current status:** foundation/root delivery verified; full live enforcement acceptance open. **Active delivery:** [Phase 1 Stage 1](phase-1-mobile-foundation.md).

## Current receipt — supersedes historical checkpoints below

| Evidence | Verified outcome |
| --- | --- |
| Repository / PR #1 | `im-tnyx/Tnyx`, ID `1496080772`; [PR #1](https://github.com/im-tnyx/Tnyx/pull/1) merged, historical squash `559ab5a15f18b9451ecdd54962bf71e9b07469fc` |
| Owner root replacement | Main `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8`, one parentless commit; GitHub `verified:true`, reason `valid` |
| Preserved content | Tree `c19193de7becf4ec9069cf777aec9e6e48c3b8f1`; all 37 foundation paths/modes/blobs unchanged |
| Main regressions | [Run 49483512300](https://github.com/im-tnyx/Tnyx/actions/runs/49483512300): 519 attribution + 33 security + 8 governance = 560 PASS |
| Replacement audit | [Run 49483512669](https://github.com/im-tnyx/Tnyx/actions/runs/49483512669): detected replacement, root-inclusive resulting-history scan PASS |
| Hosted catch-up | [Run 49525711379](https://github.com/im-tnyx/Tnyx/actions/runs/49525711379): manual main event, exact-root catch-up PASS |
| Protections | Ruleset `29462643` active; deletion/non-fast-forward/PR restored; both required contexts strict and App `5032971` bound; no bypass actors |
| Environment/settings | Trusted Environment main-only, admin bypass disabled; squash-only, no auto-merge/rebase/merge commits |
| Cleanup/sync | Owner completed; only remote main, clean synchronized local main/origin-main before Stage 1; recovery retained |
| Root independent reviews | Prior non-implementing Codex reviews validated signed roots, identical trees, 560 tests and recovery/leases; not new PR approval |

Owner-controlled recovery outside repository: `/workspaces/tnyx-owner-recovery/root-929c8a3/recovery-and-candidate.bundle` (SHA256 `c8561845e72fb898ee22b87d4588436916e358e76f3bdb7163cdd82413584bce`) and `/workspaces/tnyx-owner-recovery/root-ssh-4b0dd786/recovery-and-candidates.bundle` (SHA256 `9f487cc1e4dee6a55eeeae77c97accae1ff4332fae624a05929f16b69395fed3`). Both verified; Codespace persistence does not protect against Codespace deletion. Retain `recovery/pre-root-sync` and `refs/recovery/tnyx-root-finalization-559ab5a` at the original squash. Old GPG candidate `929c8a3d7d196b2ceb58a7fddcc8aee15365e0fb` is preserved evidence; its hosted `unknown_key` was not accepted. No private key material belongs in receipts/bundles.

> [!IMPORTANT]
> Delivery is not full operational acceptance. App positive/negative/source/freshness behavior and complete installation/credential isolation evidence remain distinct. Classic protection and credential metadata were inaccessible (`403`); App lookup failure inconclusive. Stage 1 authorizes clean docs PR positive validation only, not app publication, negative probes, merge or settings changes. Read subsequent exact-head outcomes in its PR receipt.

Recent contributions: Codex prepared/validated candidates; human Owner generated/unlocked the SSH key, executed root replacement, restored protections and performed cleanup/sync. Unrecorded historical workspace facts remain UNKNOWN. Next bounded action is authorized docs-first PR #2/App positive readback, not repeated Phase 0 implementation.

## Historical implementation checkpoints

Remaining sections preserve prior observations/contributions verbatim. Old main/PR/activation statements are historical, not current instructions or authority; current receipt and live evidence control resumption.

| Field | Checkpoint |
| --- | --- |
| Task ID / assignment | TNYX-FOUNDATION-01 / GOV-01 |
| Existing delivery | [PR #1](https://github.com/im-tnyx/Tnyx/pull/1), setup/attribution-guard → main |
| Owner scope | Existing PR #1 only: preserve foundation and implement explicitly authorized P2 ROOT-01 audit compatibility, related workflow, fixtures, security documentation and task evidence; no application, new PR/branch, merge, force push, protection change or bypass |
| Planning agent | Codex Cloud `/root`, Owner-authorized ROOT-01 correction |
| Current implementation agent | Codex Cloud `/root`; existing GOV-01 assignment, ROOT-01 correction |
| Coordinator | Codex `/root` coordinates bounded implementation and read-only reviews; human Owner retains merge/exception authority; no exclusive technical lock claimed |
| Previous implementation agent | Prior ChatGPT connector-assisted rename implementation; exact prior session UNKNOWN |
| Last commit agent | Prior connector-assisted rename implementation; recheck correction publication |
| Last commit SHA | `31243d938ee749e3f2d99250ac22795e9bca4a3b` (verified pre-correction HEAD; read back published correction) |
| Review agent | Prior exact-HEAD independent A/B/C reviews passed source/continuity; ROOT-01 correction requires fresh independent read-only review |
| Ownership state | Single implementation writer in Cloud detached checkout; reviewed baseline clean; no competing remote change observed; other workspaces UNKNOWN |
| Previous contribution | Attribution prevention, scanner, trusted publisher, push/catch-up, fixtures and compact governance delivered to existing candidate; prior workspace UNKNOWN |
| Observed pre-finalization HEAD | 9eae341074e3448c41743c47ef411d53e5b3cda8 (historical anchor; read back publication) |
| Observed main | 3fc179c094b79512393da14af02b661e3d9f528c |
| Context / development | Repository and approved scope verified; candidate extends governance without application assumptions |
| Publication / security | Full Cloud checkout now available; historical DNS limitations below remain historical. Verify non-force expected-HEAD publication, attribution and fresh hosted CI. Other workspaces UNKNOWN. Missing trusted App bootstrap check and live activation remain separate Owner gates |
| Project | No linked Project verified; N/A until explicitly assigned |

## Requirement and expected outcome

An authorized Agent starting the next real task can understand the requirement, existing behavior, scope, risk and acceptance; make routine technical decisions within approval; implement, validate, self-review and hand off from repository evidence without previous chat. Stable governance is classified as protected; active task/router/evidence updates remain mutable under authorized scope.

## Approved scope and acceptance

Update the existing governance docs, root operating contract, task template, review/PR guidance, integrity classifier and its fixtures; add stack-neutral engineering guidance and a small dependency-free advisory checker in the existing fixture workflow. Preserve scanner attribution policy, trusted App publisher, client settings and prior history. Check link paths, required documents, template contract, protected/mutable classification and fresh exact-head regression. No new PR/branch, application, dependencies, secret, settings/ruleset, merge, bypass, mandatory reviewer or advanced ownership automation.

## Contributions and decisions

| Agent / session | Actual contribution | State / evidence |
| --- | --- | --- |
| Prior attribution implementation | Standalone scanner, prevention, trusted publisher, push/catch-up | Published through `eec736331731b33b5296ded37d3541c85cc2fe2d`; earlier evidence in PR |
| Prior governance implementation | Compact routing, workflow, templates, tool adapters | Published `c7ea2053065b8b5930cfa1e5b5fc3a1da10677a9`; earlier exact-head evidence in PR |
| Prior ChatGPT session | Engineering execution, task contract, validation and expanded integrity candidate | Historical preparation receipt; verify exact published revision in PR/Git history |
| Prior ChatGPT session (role refinement) | Split Agent roles, last commit agent/SHA, ownership state and next action into explicit fields; preserve contribution history | Prepared role refinement against `1896dc0084d5c1b6fde67832ffcb35847050af3b`; publication readback and fresh CI required |
| Prior ChatGPT rename session | Reconcile canonical repository name, links, trusted App token target, publisher identity and matching security fixture | Published `31243d938ee749e3f2d99250ac22795e9bca4a3b`; independently reviewed before ROOT-01 correction |
| Current Codex Cloud `/root` | Root-inclusive scanning and main/push audit migration, fixtures, security contract and current task correction | Explicit Owner authorization for ROOT-01 in PR #1; fresh exact-HEAD tests, hosted CI and independent reviews required |

Keep one canonical root contract and load only relevant guidance. The checker is a narrow candidate regression signal, not a required independent gate, live ownership lock or full Markdown parser. Template references use repository-root code paths to remain valid when copied. No new product or domain architecture is approved.

## Validation, findings and next action

Historical exact-head fixture CI on `c7ea2053065b8b5930cfa1e5b5fc3a1da10677a9`: [519 attribution + 17 security tests](https://github.com/im-tnyx/Tnyx/actions/runs/49320351646/job/151761573048) passed. New revision needs its own checks; do not inherit that PASS. Local exact prepublication scanner execution unavailable; report this gap and verify actual raw identities, message, parent, scope and hosted CI. Record final self-review separately from independent security review, which must come from a non-implementing reviewer or owner. Zero open findings cannot be inferred from absent review threads.

Next: read back exact published HEAD and full delta; verify hosted attribution/security/governance fixtures, push audit and squash advisory; present remaining independent review and owner bootstrap decision. Live App checks, landed main audit, catch-up run and real Agent switching/concurrency/client auto-loading are not accepted by this candidate. Preserve main and prior commits. See [guard contract](../../../docs/security/COMMIT-ATTRIBUTION-GUARD.md), [engineering](../../core/engineering.md) and [post-merge verification](../../../.github/POST-MERGE-SYNC.md).

## Upgrade regression correction

Candidate `ce9e0ef957b86adf83557bd85bec9a0ea6220240`: [hosted fixture run](https://github.com/im-tnyx/Tnyx/actions/runs/49325960944/job/151781716717) passed all 519 attribution tests but one of 19 security fixtures errored before asserting the governance parent-replacement case. Git removed the empty `.ai` parent during the fixture's `git rm`. Recreate the parent explicitly, retaining the same protected-change assertion. An isolated synthetic local Git reproduction verified the corrected fixture constructs the intended path-replacement diff; this is not an exact-revision full suite. No guard or production assertion was weakened. Read back the correction commit and require fresh hosted evidence at that exact HEAD. Independent review and bootstrap acceptance remain pending.

## Final foundation v1.0 checkpoint

Owner authorized finalization in existing Draft PR #1 only; no new PR or branch. Baseline `9eae341074e3448c41743c47ef411d53e5b3cda8` had hosted [fixture evidence](https://github.com/im-tnyx/Tnyx/actions/runs/49326974515/job/151785368400): 519 attribution, 19 security and 7 governance tests passed; push and advisory succeeded. Historical evidence is not a PASS for the new revision.

- Expand conventional tracked Agent override/configuration and CODEOWNERS protection, with positive/negative fixtures; retain ordinary development and mutable task paths. Preserve scanner, publisher, workflows and client settings.
- Extend existing engineering/workflow/template with first-development startup, architecture decision management when required, lifecycle and context growth. No speculative product or new delivery.
- Extend the existing advisory checker with startup/lifecycle markers. Perform repository-only reconstruction; keep implementer self-review distinct from a receiving non-implementer acceptance. Record exact evidence in existing PR metadata or receipt.
- Initial bootstrap blocker remains open. Integrity coverage correction needs exact-head regression and independent review. Squash-only settings alignment, client auto-loading, App installation/environment, live enforcement, landed audit and catch-up remain pending.

Lifecycle: In Progress (final validation); Blocked overlay for activation. Next: verify publication, current CI and full delta; obtain non-implementer acceptance and owner bootstrap decision. No merge, bypass, settings/ruleset/secret change, new branch/PR or application code.

## MCP integrity coverage correction

Owner authorized the final scoped MCP configuration correction in existing PR #1. Observed baseline `c06cd6631567a4cd13914452f2c2216edc969d74` had 547 passing regression tests ([fixture evidence](https://github.com/im-tnyx/Tnyx/actions/runs/49362437152/job/151912928346)); all checks on the changed revision must be verified afresh. P2-01 from the technical self-review: classify additions and changes to root/nested `.mcp.json` and `.vscode/mcp.json` as protected, preserve ordinary application files and task records, and verify modification/deletion/rename handling. No MCP server configuration itself is created or executed.

Targeted local validation used an isolated synthetic Git repository and a byte-identical reconstruction of the baseline classifier (Git blob `2c869f6406c535dd791aaa4748028e1db8801626`). The corrected classifier (expected blob `c384c23a4ea511c2ba0466d007c3b78cbb939a57`) passed Bash syntax and 13 targeted path/mutation checks. This is not a full repository checkout, full regression suite or exact-commit attribution scan. Full clone unavailable in this environment (GitHub DNS resolution unavailable); competing workspace evidence remains UNKNOWN. Verify final candidate tree, parent, actual attribution metadata, non-force expected-head publication and fresh hosted CI.

Keep the attribution scanner, publisher, workflows, client settings, existing governance architecture and all unrelated files unchanged. Remaining steps: exact-head validation, non-implementer review and repository-only acceptance; owner-controlled bootstrap and post-merge live acceptance. No new PR/branch, merge, bypass, settings/ruleset/secret changes, application implementation or new governance feature.

## Agent role field refinement — latest checkpoint

The owner authorized this small refinement in existing Draft PR #1 after comparing task handoff clarity. Only `.ai/tasks/TEMPLATE.md` and this active brief are in scope. Planning, current/previous implementation, coordinator, last commit agent/SHA, review and ownership fields are explicit. Retain one task-owned contribution table; update actual role evidence when starting/resuming, switching Agents, at meaningful checkpoints and before stopping. Role labels do not alter Git identity, authorization, independent review or technical locks. No new registry, application work, guard/CI code, settings, branch, PR, merge or bypass.

Observed baseline `1896dc0084d5c1b6fde67832ffcb35847050af3b`; main `3fc179c094b79512393da14af02b661e3d9f528c`. Prior exact-head [fixture evidence](https://github.com/im-tnyx/Tnyx/actions/runs/49366951498/job/151929152873): 519 attribution, 21 security and 8 governance tests passed; historical only. Connector-only scope and baseline inspected; local checkout and exact local prepublication scanner unavailable; historical and other workspace state UNKNOWN. No competing remote change observed at preparation. Verify non-force expected-HEAD publication, actual metadata and two-file delta; obtain fresh CI, independent review and repository-only acceptance before owner bootstrap. No live App, concurrency or client auto-loading acceptance claimed.

## Repository rename reconciliation — latest checkpoint

The owner renamed the same repository to `im-tnyx/Tnyx` (immutable repository ID `1496080772`); GitHub resolves the previous URL to the same repository. Observed pre-reconciliation HEAD `28bb809e2651724c6e67f9adad1242352f9aa429`, main `3fc179c094b79512393da14af02b661e3d9f528c`, existing Draft PR #1 and `setup/attribution-guard` preserved. Ruleset `29462643` remains active, with strict App-owned `Commit attribution guard` and no bypass actors. Prior exact-head [fixture evidence](https://github.com/im-tnyx/Tnyx/actions/runs/49373742922/job/151953271168) recorded 519 attribution, 21 security and 8 governance tests passing; not evidence for this candidate.

Scope is limited to repository name/link reconciliation in governance records, Cursor description, the trusted workflow's token target, publisher identity constant and matching fixture. The original attribution policy, App ID, required check names, permissions, environment, integrity boundaries and application scope are unchanged. Historical checkpoints remain historical. Connector-only publication; local full checkout and prepublication exact-range scan UNAVAILABLE, competing local workspace evidence UNKNOWN. Verify candidate parent, actual metadata, exact eight-file delta, non-force expected-HEAD update and fresh hosted checks. Independent review, repository-only acceptance, owner bootstrap and live App/landed/catch-up acceptance remain pending. No new PR/branch, merge, bypass, ruleset/settings/secret changes or application work.

## ROOT-01 — current authorized correction

Owner explicitly authorized the bounded P2 ROOT-01 correction in existing PR #1 at observed HEAD `31243d938ee749e3f2d99250ac22795e9bca4a3b`, base `3fc179c094b79512393da14af02b661e3d9f528c`. This current scope supersedes earlier scanner/workflow freeze statements for their historical tasks only. Previous independent reviews found source/governance/continuity acceptable, but demonstrated that the fixed bootstrap ancestry check rejects a same-tree parentless replacement root. Main still has one empty commit; no squash or real root finalization has occurred.

Definition of Ready: Owner scope, exact refs, clean Cloud checkout, affected consumers and fail-closed requirements verified. Allowed paths: attribution scanner, `scan_main_catchup.sh`, `scan_push.sh`, existing security fixtures, push workflow, security contract, this brief and current router. Preserve detection policy, trusted publisher/PR workflow, integrity classifier, client settings and unrelated governance. No additional dependency or application implementation.

Decision: add an explicit `--root-inclusive <head-ref>` scanner mode over every reachable commit, including every root and merged ancestry. Catch-up always uses that mode. Push keeps before..after for fast-forward events, scans all resulting history for new branches and detected non-fast-forward replacements/rewinds, and fails if previous-event history cannot be recovered or ancestry cannot be determined. No fixed root SHA, automatic rewrite or authorization bypass. A clean audit of replacement history does not authorize its publication. Deleted branches remain an explicit non-audit event.

Acceptance covers original bootstrap history; clean parentless same-tree root; prohibited root author/committer/message; subsequent and side-history violations; human credits; fresh clone/new branch without old bootstrap; normal push ranges and history replacement; missing commit objects, invalid inputs, wrong ref/head, shallow history and replacement-ref masking. Run the existing full attribution/security/governance suites, shell/workflow validation, exact proposed-commit attribution and complete diff review. Updated security contract permits only the separately Owner-approved and Owner-executed one-time root finalization before application development, with unchanged merged tree, recovery/lease, rollback/restoration and fresh new-SHA runtime evidence.

Lifecycle: In Progress (implementation/self-review), with activation Blocked. Actual test/publication/review outcomes belong in the subsequent exact-HEAD receipt; no preclaimed PASS. Owner-associated noreply publication records automated Codex work, not a claim of human authorship. Next: publish only a locally validated non-force correction to the existing branch after rechecking expected HEAD; assign three independent read-only reviews and verify fresh hosted CI; report bootstrap readiness and stop before merge. App installation/permissions and environment credential metadata remain unverified where inaccessible; main-only Environment and squash-only repository settings were previously read back and must be rechecked. No protection/secret change, merge, probe branch/PR, force push or Agent bypass is authorized.

Prepared-tree self-review: 519 attribution fixtures, 33 security tests and 8 governance self-tests passed; the 17-document contract, Bash syntax, actionlint and whitespace checks passed. The full eight-path diff is within scope; trusted PR/publisher workflows, App publisher, integrity classifier, client settings and detection patterns are unchanged. These are local pre-publication results, not hosted or independent acceptance. Re-read published SHA and fresh exact-HEAD CI/reviewer verdicts in the existing PR receipt. Environment was rechecked main-only with admin bypass disabled; repository squash-only and strict App-bound ruleset unchanged. Secret/variable/classic-protection metadata remain inaccessible (403), App slug lookup 404 is inconclusive; Owner verification remains necessary.

# Phase 0 — Security and AI Governance Foundation

| Field | Checkpoint |
| --- | --- |
| Task ID / assignment | TNYX-FOUNDATION-01 / GOV-01 |
| Existing delivery | [PR #1](https://github.com/im-tnyx/Tnyx/pull/1), setup/attribution-guard → main |
| Owner scope | Existing PR #1 only: preserve prior foundation; final integrity coverage, first-development startup, architecture decisions, task lifecycle, context growth, repository-only acceptance and exact-head review; owner-approved explicit Agent role fields in existing template and repository rename reconciliation; no application implementation or new PR/branch |
| Planning agent | ChatGPT, owner-authorized repository identity reconciliation |
| Current implementation agent | ChatGPT, connector-assisted identity reconciliation; existing GOV-01 assignment |
| Coordinator | Human repository owner; no exclusive technical lock claimed |
| Previous implementation agent | Prior recorded ChatGPT connector-assisted implementation; exact prior session UNKNOWN |
| Last commit agent | Prior connector-assisted implementation; exact session UNKNOWN |
| Last commit SHA | `28bb809e2651724c6e67f9adad1242352f9aa429` (verified pre-reconciliation revision; recheck published HEAD) |
| Review agent | Rename reconciliation: self-review by implementer; independent reviewer NOT_ASSIGNED |
| Ownership state | Active for bounded repository identity reconciliation; remote baseline verified; other workspaces UNKNOWN |
| Previous contribution | Attribution prevention, scanner, trusted publisher, push/catch-up, fixtures and compact governance delivered to existing candidate; prior workspace UNKNOWN |
| Observed pre-finalization HEAD | 9eae341074e3448c41743c47ef411d53e5b3cda8 (historical anchor; read back publication) |
| Observed main | 3fc179c094b79512393da14af02b661e3d9f528c |
| Context / development | Repository and approved scope verified; candidate extends governance without application assumptions |
| Publication / security | Connector-only implementation; local clone unavailable (DNS). Competing workspace state UNKNOWN; no technical lock claimed. Verify expected HEAD, clean candidate metadata/message, exact delta and fresh hosted CI. Independent review, repository-only receiving-Agent acceptance and live bootstrap/App acceptance remain pending |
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
| Current ChatGPT session | Reconcile canonical repository name, links, trusted App token target, publisher identity and matching security fixture | Owner-authorized rename-only candidate; verify published revision and fresh CI |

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

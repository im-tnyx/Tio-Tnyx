# Task workflow and Agent continuity

This guide implements the [root contract](../../AGENTS.md); it cannot expand authority.

## Start and resume

Read the root contract, current router, and relevant existing task brief. Discover live PR/branch by explicit task identity, not most recent activity. Reconcile exact head/base, changed paths, open review findings and applicable checks. If remote-only, record local evidence UNKNOWN. Read only needed canonical decisions and source; stop affected writes if authorization or task identity cannot be established.

## Understand, plan and deliver

Before coding, confirm the requested outcome, observed behavior or absence of an implementation, scope, non-goals, acceptance criteria, affected contracts and risks. Use [engineering guidance](engineering.md) for decision boundaries, Definition of Ready/Done and proportional testing. Reuse existing source and patterns; document assumptions that affect the result. Clarify only material uncertainties that cannot be safely resolved from evidence; do not ask permission repeatedly for routine decisions within approved scope.

Use the smallest useful plan and implement one coherent outcome. Validate normal, edge and failure/recovery paths as applicable, inspect the complete diff, correct actionable findings within scope, and rerun affected checks after corrections. Record unresolved findings and why. A self-review is not independent review. Before publication verify scope, attribution, actual expected head and required evidence; after publication read back the commit, full diff and current hosted checks. Keep implementation, review, merge, acceptance and production readiness distinct.

## Task lifecycle and foundation transition

Use one active lifecycle phase: Discovery, Planning, Ready, In Progress, Self-Review, Independent Review, Owner Acceptance, Merged, Verified & Complete. Blocked is an overlay: record last phase, affected operation, reason, responsible party and next safe action. Use N/A for inapplicable stages (including no-delivery tasks); do not invent transitions. Implementation, technical review, authorization, delivery and verified acceptance are distinct. Reopen affected stages after material evidence changes.

For the first application task, verify PR #1 and main. Until delivery and applicable App/operational acceptance are verified, read-only discovery and authorized safe isolated planning may proceed; do not publish application work as if the foundation were accepted. After owner-controlled bootstrap, verify the actual squash, restored App enforcement, landed audit, catch-up and live acceptance under the [guard contract](../../docs/security/COMMIT-ATTRIBUTION-GUARD.md). Once accepted, the owner may authorize a bounded product task. Follow [first-development startup](engineering.md#first-development-startup), use an actual active brief and route the task. Reconcile or archive the historical Phase 0 pointer only as part of an explicitly authorized delivery or existing receipt, preserving evidence and links. No separate governance-only PR is needed just to update the router. No new PR, branch or application implementation is authorized by this transition.

## Bounded work and multi-agent coordination

Record stable task and assignment IDs, implementation owner/session, approved scope/non-goals, baseline and allowed paths. An identified coordinator owns shared paths such as root routing files and lockfiles. Parallel assignments need distinct branches/worktrees when authorized, non-overlapping literal paths (including parent/generated/shared paths) and explicit dependency order. No second registry, automatic lock, force-push or new delivery branch/PR without owner confirmation.

One related outcome stays in the existing PR. Record the owner's explicit new-PR decision if a different delivery is needed. Keep existing PRs and branches intact. Subagents may investigate/review; delegate implementation only within recorded scope. A competing assignment freezes affected writes until reconciled; it does not freeze unrelated safe work.

## Agent switching and recovery

1. Incoming agent discovers the identified task and verifies repository, branch, head/base, existing changes and actual authorization.
2. Reconstruct completed work, current/pending work, previous/current agents and last implementation commit. Record unknown prior workspace state rather than inventing release evidence. Owner-directed continuation of approved scope does not require the outgoing agent's consent or old conversation.
3. With verified baseline and scope, isolated preparation/testing may proceed even if historical workspace evidence is UNKNOWN. Publication requires reconciliation of current competing writes, relevant unpublished work, path scope, expected HEAD and applicable checks. Use a non-force expected-head update, then read back the resulting commit/diff. An assignment is not an atomic lock or technical credential separation.
4. Assess context recovery, development resumption, publication safety and security separately. Record actual evidence and unresolved gates; read-only recovery does not prove implementation or safe publication. Exceptional security recovery is a separate owner-approved task.

## Repository-only acceptance

Before foundation acceptance, a receiving reviewer who did not implement the candidate reconstructs the assignment from the exact-revision root contract, router, active task, relevant engineering/security/workflow guidance and live GitHub evidence, without prior chat, assumed client auto-loading or outgoing workspace access. Record exact revision, reviewer relationship, evidence and PASS/FAIL/UNAVAILABLE for: project/phase; goal, scope and non-goals; completed/pending work; authority matrix; next bounded action; Ready/Done and validation; unresolved publication/security gates; and route into owner-authorized application work. Reason through blocked-bootstrap and accepted-foundation scenarios without changing the repository or claiming the latter occurred. Implementer reconstruction is self-review only; real cross-client loading, concurrency and live App behavior need separate evidence.

## Checkpoints and validation

Maintain one compact brief per task using [the template](../tasks/TEMPLATE.md). Save the goal, observed behavior, acceptance criteria, material decisions, actual contributions, last verified revision, current/pending work, findings, status and one next action at meaningful boundaries. Before stopping, ensure a receiving Agent can discover the correct task/branch, reproduce applicable checks, identify unresolved gates and resume the next bounded action without prior chat. Do not self-reference a commit's own SHA within its content; record the observed previous head and read back the published head in a subsequent receipt or existing PR metadata. Historical receipts must not override current instructions.

Validate the smallest meaningful scope: links/paths and whitespace for docs, applicable regression tests for code, exact-head review and required security checks for guarded changes. Use PASS / FAIL / PENDING / NOT_RUN / UNAVAILABLE / SKIPPED / N/A honestly. Required non-passing checks block normal merge. For completion and Project sync use the [post-merge guide](../../.github/POST-MERGE-SYNC.md) and [Project guide](../../.github/PROJECTS.md).

Advanced automated snapshot validation, a new assignment service and live concurrency/agent-runtime acceptance are deferred until needed. Documented rules are procedural, not proof of technical enforcement.

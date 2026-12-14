# Task workflow and Agent continuity

This guide implements the [root contract](../../AGENTS.md); it cannot expand authority.

## Start and resume

Read the root contract, current router, and relevant existing task brief. Discover live PR/branch by explicit task identity, not most recent activity. Reconcile exact head/base, changed paths, open review findings and applicable checks. If remote-only, record local evidence UNKNOWN. Read only needed canonical decisions and source; stop affected writes if authorization or task identity cannot be established.

## Bounded work and multi-agent coordination

Record stable task and assignment IDs, implementation owner/session, approved scope/non-goals, baseline and allowed paths. An identified coordinator owns shared paths such as root routing files and lockfiles. Parallel assignments need distinct branches/worktrees when authorized, non-overlapping literal paths (including parent/generated/shared paths) and explicit dependency order. No second registry, automatic lock, force-push or new delivery branch/PR without owner confirmation.

One related outcome stays in the existing PR. Record the owner's explicit new-PR decision if a different delivery is needed. Keep existing PRs and branches intact. Subagents may investigate/review; delegate implementation only within recorded scope. A competing assignment freezes affected writes until reconciled; it does not freeze unrelated safe work.

## Agent switching and recovery

1. Incoming agent discovers the identified task and verifies repository, branch, head/base, existing changes and actual authorization.
2. Reconstruct completed work, current/pending work, previous/current agents and last implementation commit. Record unknown prior workspace state rather than inventing release evidence. Owner-directed continuation of approved scope does not require the outgoing agent's consent or old conversation.
3. With verified baseline and scope, isolated preparation/testing may proceed even if historical workspace evidence is UNKNOWN. Publication requires reconciliation of current competing writes, relevant unpublished work, path scope, expected HEAD and applicable checks. Use a non-force expected-head update, then read back the resulting commit/diff. An assignment is not an atomic lock or technical credential separation.
4. Assess context recovery, development resumption, publication safety and security separately. Record actual evidence and unresolved gates; read-only recovery does not prove implementation or safe publication. Exceptional security recovery is a separate owner-approved task.

## Checkpoints and validation

Maintain one compact brief per task using [the template](../tasks/TEMPLATE.md). Save actual contributions, last verified revision, current/pending work, findings, status and one next action at meaningful boundaries. Do not self-reference a commit's own SHA within its content; record the observed previous head and read back the published head in a subsequent receipt or existing PR metadata. Historical receipts must not override current instructions.

Validate the smallest meaningful scope: links/paths and whitespace for docs, applicable regression tests for code, exact-head review and required security checks for guarded changes. Use PASS / FAIL / PENDING / NOT_RUN / UNAVAILABLE / SKIPPED / N/A honestly. Required non-passing checks block normal merge. For completion and Project sync use the [post-merge guide](../../.github/POST-MERGE-SYNC.md) and [Project guide](../../.github/PROJECTS.md).

Advanced automated snapshot validation, a new assignment service and live concurrency/agent-runtime acceptance are deferred until needed. Documented rules are procedural, not proof of technical enforcement.

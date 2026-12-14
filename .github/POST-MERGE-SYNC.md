# Delivery verification and post-merge sync

After a separately authorized merge, verify GitHub's actual merge state, intended Squash Merge, resulting main revision/tree and applicable checks. Do not infer completion from a PR title, local tracking ref or ancestor check. For the first delivery, follow the [guard bootstrap and operational acceptance](../docs/security/COMMIT-ATTRIBUTION-GUARD.md); required App enforcement, landed audit and live probes are separate gates.

When a local checkout exists, inspect worktree, current branch and refs before any authorized synchronization. Preserve staged, unstaged, untracked and unpublished work. Use safe fast-forward-only sync when applicable; do not auto-stash, reset, force-delete or modify another agent's workspace. For connector-only sessions, record local sync UNAVAILABLE, not clean.

Reconcile the task brief/router and existing Project item if authorized, preserve remaining acceptance and record readback. No duplicate PR, new branch, deletion or follow-up commit merely to pretend metadata is current. Record pending follow-up in the existing PR receipt where appropriate; a separate new delivery requires owner approval. Archive only when actual completion and preserved follow-ups are verified. A non-merge task can complete with verified deliverable evidence and explicit disposition of applicable gates.

For Phase 0 follow the [foundation transition](../.ai/core/workflow.md#task-lifecycle-and-foundation-transition). Preserve bootstrap/acceptance receipts and reconcile the historical router within authorized work or an existing receipt, not a separate governance-only delivery just for housekeeping.

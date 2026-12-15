# PR review and merge gates

Read [AGENTS.md](../AGENTS.md) and the assigned brief. A read-only review does not change files, workflow settings or tracking.

Verify repository, source/target, exact HEAD/base, full changed paths, owner scope, required rules and actual check evidence. Report path/line, impact, minimal correction and severity for actionable findings. Review by the owner, a non-implementing Agent/Subagent or tool is permitted; record real identity/session, implementation relationship, reviewed SHA and disposition. An implementer's self-review is not independent even under a different account. Bot comments and technical assessments are not formal GitHub approval. Apply configured CODEOWNERS and thread-resolution requirements; re-review changed material evidence.

Review the actual requirement and observable acceptance criteria as well as the code. Follow [engineering guidance](../.ai/core/engineering.md): inspect the complete diff, affected consumers, failure/recovery behavior, risks, assertions and security boundaries. Record findings with stable IDs and exact evidence; verify corrections with affected checks. Self-review, independent review, required CI and owner authorization are distinct. Do not report complete acceptance or production readiness merely because a change is merged.

Before opening a new PR or delivery branch, present the plan, existing PR alternative, scope and reason, and obtain explicit owner confirmation. Preserve existing PRs and branches. A draft or stacked PR is not an exception.

Before requesting merge permission, report exact PR/head/base, actual scope, fresh required and supplemental checks, findings, remaining acceptance, clean intended squash message, normal or blocked route and post-merge plan. Owner permission is specific to this revision; recheck immediately before executing any separately authorized normal non-bypass Squash Merge. No direct main write or automatic merge.

For bootstrap or eligible integrity-only exception, follow the [guard contract](../docs/security/COMMIT-ATTRIBUTION-GUARD.md). Only the human owner can personally execute an explicitly approved eligible exception. Never bypass attribution or use owner credentials to bypass as an agent. Missing, stale or failed required checks block normal merge; fixture CI cannot satisfy the trusted App gate.

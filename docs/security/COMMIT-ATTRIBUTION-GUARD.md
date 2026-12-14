# Attribution Guard — setup, operation and recovery

## Policy

Known AI author/committer identities and explicit AI credit in Git commit messages are rejected, including Copilot, Cursor and Claude Code automatic credit formats. Real human co-authors and normal technical mentions remain allowed. Do not fabricate a human identity or remove genuine human credits. AI-assisted development, truthful provenance in PR conversations/task records and review accounts remain allowed. The scanner detects known patterns, not all possible undisclosed AI use.

## Prevention and checks

- VS Code workspace: .vscode/settings.json sets git.addAICoAuthor to off (https://code.visualstudio.com/docs/sourcecontrol/staging-commits).
- Copilot CLI: .github/copilot/settings.json sets includeCoAuthoredBy to false; local/managed overrides can differ (https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference).
- Claude Code project: .claude/settings.json disables automatic attribution text. Actual authorship is unchanged. Check loaded settings in the client (https://code.claude.com/docs/en/settings).
- Cursor: Settings > Agents > Attribution > Commit Attribution off. Project rule reinforces the policy; cloud/CLI settings and native authorship can differ (https://forum.cursor.com/t/bug-report-git-commit-commands-automatically-add-unsupported-trailer-option/153427/3).
- Optional local commit-msg hook: first inspect git config --get core.hooksPath and existing hooks. If no existing hooks would be displaced, opt in with git config --local core.hooksPath .githooks. Do not replace other hooks or set global config. Hook validates the proposed message, not identity, and can be skipped by clients. GitHub CI is still necessary.
- Fixture CI runs regression tests and scans actual PR commits. PR title/body advisory treats those fields as a possible squash message; a technical discussion is not itself prohibited. If a footer example is intentionally in the description, use an exact clean merge message. Advisory jobs are not App-owned enforcement.
- Push audit scans before..after for every branch push; new branches exclude only the reviewed bootstrap commit ancestry. Missing history fails; deletion is explicitly not a scan. A main push audits the actual landed commit, including squash. It cannot undo a commit already landed, and branch-controlled workflows are detection only.
- Trusted pull_request_target validation runs the base scripts with read-only access, fetching PR objects as data. No PR checkout, import or execution. A separate main-only environment publisher rechecks exact base/head, mints a repository-scoped Checks-write token and publishes two independent App-owned check contexts. The PR-specific mutable message advisory is deliberately not a commit-scoped trusted App verdict.
- The scanner emits fixed categories and offending SHA (or candidate-message marker), not raw email or arbitrary commit text. Inspect Actions job summary and annotations.

## Owner bootstrap — PR #1 only

The reviewed root is 3fc179c094b79512393da14af02b661e3d9f528c. Existing main has no trusted guard. The first PR cannot create its own trusted check. Do not fabricate a success, disable checks globally or push directly to main. Fixture CI is not a substitute.

1. Review exact PR HEAD and all regression results. Confirm actual raw author and committer metadata and clean proposed squash message. No open security blockers except documented bootstrap activation.
2. Owner verifies dedicated App ID 5032971 / slug tio-attribution-guard, repository installation, Checks write and Metadata read. Environment attribution-guard-trusted must be restricted to main; review admin bypass and keep the key only in its environment secret ATTRIBUTION_GUARD_APP_PRIVATE_KEY, with client ID variable ATTRIBUTION_GUARD_APP_CLIENT_ID. Do not expose raw keys; the private key has authority over all installations of that App.
3. Owner records current ruleset and the smallest temporary bootstrap exception/restoration procedure, with exact PR and HEAD. Only Owner executes after separate authorization. Preserve other protections. No agent bypass. If an acceptable bootstrap route is unavailable, remain blocked.
4. Squash merge exactly once using the reviewed message. Verify resulting main SHA, restore/verify App-bound Commit attribution guard with strict up-to-date checks, no agent bypass and squash-only repository settings; disable merge commits, rebase merge and auto-merge. Prefer default squash title only, but preserve genuine human credits intentionally included in the final message. Do not rewrite the bootstrap history.
5. Verify actual main push audit and App positive/negative live behavior on approved disposable candidates. Do not merge negative probes. Verify wrong-source or missing checks cannot satisfy the required gate. Configure Attribution guard integrity as its own App-bound strict required rule only after live evidence; any future protected change requires an independently approved Owner-only integrity exception (never bypass attribution). If no narrow exception is available, stop for owner review. No second implementation PR is required for this setup; runtime acceptance still requires owner-approved tests after bootstrap.

## Normal merge and recovery

From a full checkout of trusted main, with the reviewed head Git objects available, save the exact intended UTF-8 squash title and body to a local file. Run:

    bash scripts/attribution-guard/merge_preflight.sh <live-base-sha> <reviewed-head-sha> <message-file>

Verify the actual current PR, required App source, CI, review threads, and owner authorization immediately before using the exact message and expected head for squash. The helper performs read-only freshness and attribution checks; it does not send a merge request or bind the GitHub UI message. Manual UI/API edits after preflight can bypass message validation on plans without native commit metadata rules. The actual main audit is detection, not rollback. Require explicit owner approval for merge; agent must never bypass.

If CI fails, inspect the exact offending SHA and reason. Preserve real contributors; correct only unwanted automatic text using an explicitly authorized safe workflow. No automatic history rewrite, force-push or deletion. If history is unavailable, or the App check is missing, red, stale, or publication ambiguous, hold affected merges. Rerun the relevant Actions run for transient errors; if the base/head changed, update the PR normally and obtain new checks. Do not treat a prior green check as evidence for a changed candidate. On main audit failure, stop further merges pending owner disposition; record the landed SHA and investigate. No automatic reset or rollback. Strict GitHub freshness is necessary because GitHub check publication and merge are not atomic. Existing checks can remain visible during cancellation/API outage; manual recovery and revalidation are required. A general publisher journal and centralized release platform are intentionally out of scope.

## Acceptance

Run the fixture workflow on PR #1, including original fixtures plus new Made-with, known bot mailbox and candidate-message cases. Review the exact HEAD and verify no unrelated paths. Live GitHub App enforcement, ruleset readback, bootstrap, actual landed audit and positive/negative probes are operational gates, not claimed by green fixture CI.

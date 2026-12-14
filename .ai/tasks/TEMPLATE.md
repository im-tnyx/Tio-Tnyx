# Task title

Copy only for a real approved task. A brief is a checkpoint, not authorization.

| Field | Record |
| --- | --- |
| Task ID / assignment ID | Stable identifiers |
| Task phase | Planning / In progress / Blocked / Review / Complete |
| Current implementation owner / coordinator | Actual agent/session or unknown |
| Previous agent / last implementation commit | Actual role/session, verified SHA or unknown |
| Owner authority / scope | Verified instruction; bounded allowed paths, non-goals |
| Existing PR / Issue / Project | Verified references; no new item by default |
| Observed base / head | Exact historical observation |
| Context / development / publication / security | Separate observed status and blockers |
| Current / pending work | One concrete next safe action |
| Project sync | VERIFIED / PENDING_SYNC / N/A or reason |
| Local workspace / competing writes | Observed evidence or UNKNOWN |

## Approved scope and acceptance

Allowed paths, dependencies, non-goals, checks, expected result and explicit new-PR decision if needed.

## Current checkpoint and agent contributions

| Agent / session | Actual contribution | State | Commit / evidence |
| --- | --- | --- | --- |
| Verified identity or unknown | Completed/current work | Prepared / Published / Reviewed / Pending | Exact revision or evidence |

Preserve open findings, previous/current/pending work and decisions. Historical receipts are not current instructions.

## Validation and review

| Check | Result | Exact revision / environment | Evidence / gap |
| --- | --- | --- | --- |
| Applicable check | PASS / FAIL / PENDING / NOT_RUN / UNAVAILABLE / SKIPPED / N/A | Observed SHA | Link or limitation |

Reviewer relationship, findings, disposition, required versus supplemental checks, exact-head owner merge authorization (or not granted), remaining operational acceptance.

## Handoff

Previous/current assignment, actual release/competing-write evidence, allowed paths, expected head/base, next bounded action and publication readback. Context recovery does not prove technical lock or safe publication. See [workflow](../core/workflow.md) and [post-merge](../../.github/POST-MERGE-SYNC.md).

# Task title

Copy only for a real approved task under `.ai/tasks/active/`. A brief is a checkpoint, not authorization. Keep it proportional: combine short fields when useful; mark inapplicable material fields N/A rather than inventing facts. Paths below are repository-root references, so copying this file cannot break relative Markdown links.

| Field | Record |
| --- | --- |
| Task ID / assignment ID | Task ID: stable task identity; Assignment ID: stable current assignment identity |
| Task phase | Discovery / Planning / Ready / In Progress / Self-Review / Independent Review / Owner Acceptance / Merged / Verified & Complete; Blocked overlay (last phase, affected operation, reason, responsible party, next action) |
| Planning agent | Actual agent/session, N/A or UNKNOWN |
| Current implementation agent | Actual assigned agent/session or Not assigned; one writer for this task |
| Coordinator | Actual shared-scope coordinator or N/A/UNKNOWN |
| Previous implementation agent | Actual prior agent/session, N/A or UNKNOWN |
| Last commit agent | Actual agent responsible for the latest implementation commit, or UNKNOWN; not Git authorship |
| Last commit SHA | Verified implementation revision or UNKNOWN; never self-reference this containing commit |
| Review agent | Actual reviewer/session and relation to implementer, Not assigned, N/A or UNKNOWN |
| Ownership state | Not assigned / Active / Handoff pending / Paused / Released / Blocked / Complete; evidence, not a technical lock |
| Owner authority / scope | Verified instruction; bounded allowed paths, non-goals |
| Existing PR / Issue / Project | Verified references; no new item by default |
| Observed base / head | Exact historical observation |
| Context / development / publication / security | Separate observed status and blockers |
| Current / pending work | Actual current progress and remaining work |
| Next action | One concrete next safe action |
| Project sync | VERIFIED / PENDING_SYNC / N/A or reason |
| Local workspace / competing writes | Observed evidence or UNKNOWN |

Record actual role/session and ownership evidence at meaningful checkpoints, including starting/resuming, transfer, material progress and before stopping. Each authorized Agent records its own actual contribution in this same task brief; preserve prior contributions and update previous/current implementation roles on transfer. The last commit agent is distinct from the current writer. Do not infer a role from Git author/committer metadata. An Agent may hold multiple roles, but self-review is not independent review. Read-only reviewers report evidence without unauthorized writes; review does not grant implementation ownership. These fields record responsibility and provenance, not authority, Git credit or a technical lock.

## Requirement and expected outcome

User goal, existing behavior/evidence (or absence), expected result, root cause if known, and material assumptions or unresolved decisions.

## Approved scope and acceptance

Allowed paths, dependencies, non-goals, smallest useful implementation plan, observable acceptance criteria, affected consumers/regression risk, Definition of Ready and explicit new-PR decision if needed.

## Technical decisions

Relevant approved decisions, options/tradeoffs and rationale; record canonical decision links, unresolved material decisions and owner evidence where applicable. Follow `.ai/core/engineering.md` for first-development startup and architecture records. Proposed changes do not authorize themselves.

## Current checkpoint and agent contributions

| Agent / session | Actual contribution | State | Commit / evidence |
| --- | --- | --- | --- |
| Verified identity or unknown | Completed/current work | Prepared / Published / Reviewed / Pending | Exact revision or evidence |

Preserve open findings, previous/current/pending work and decisions. Historical receipts are not current instructions.

## Validation and review

| Check | Result | Exact revision / environment | Evidence / gap |
| --- | --- | --- | --- |
| Applicable check | PASS / FAIL / PENDING / NOT_RUN / UNAVAILABLE / SKIPPED / N/A | Observed SHA | Command, link or limitation |

Risk-based checks, self-review and corrected findings, unresolved findings (ID/severity/status/evidence), independent reviewer relationship, required versus supplemental checks, exact-head owner merge authorization (or not granted), actual delivery evidence, applicable Definition of Done and remaining operational acceptance. Record N/A for inapplicable lifecycle stages.

## Handoff

Previous/current assignment, actual release/competing-write evidence, allowed paths, expected head/base, reproducible validation, next bounded action and publication readback. Context recovery does not prove technical lock or safe publication. Repository-root references: `.ai/core/workflow.md`, `.ai/core/engineering.md`, `.github/POST-MERGE-SYNC.md`.

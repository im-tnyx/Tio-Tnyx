# AI context

Start with [AGENTS.md](../AGENTS.md), verify live repository/task identity and read [current.md](current.md). Open only the assigned task brief and relevant core guidance. These files record context, not new authority.

| Path | Purpose |
| --- | --- |
| [current.md](current.md) | Compact router; reconcile against live refs and PRs |
| [core/workflow.md](core/workflow.md) | Startup, handoff, coordination and checkpoints |
| [core/security.md](core/security.md) | Security boundaries and authoritative guard links |
| [core/engineering.md](core/engineering.md) | Requirement understanding, decisions, quality, risk-based validation and completion |
| [tasks/TEMPLATE.md](tasks/TEMPLATE.md) | One bounded task per brief |
| tasks/active/ | Actual approved active briefs |
| evidence/ | Historical validation and delivery receipts |
| archive/ | Verified completed or superseded briefs |

Create new task briefs under `tasks/active/` using the template's repository-root path references. Read engineering guidance for implementation and review; load domain decisions only when relevant. Create evidence and archive directories only when real records are needed. Git does not track empty directories. Suggested size targets: root contract 8–12 KB maximum, router 2–4 KB, active brief 5–10 KB; shorter is welcome. Do not cut material blockers to meet a target. Preserve historical provenance and links, but never load all history at startup. At handoff, consolidate superseded narrative into immutable receipts or evidence/archive after preserving active decisions, unresolved findings, acceptance and link targets. Prefer concise results with exact SHA and links over pasted logs, duplicate policies or chat history; review size without discarding material evidence.

Source of truth: verified owner instruction for authorization, accepted requirements for intent, Git/PR/checks for observed revision and delivery, and the brief for the bounded checkpoint. No task file or historical receipt can grant permissions. See [review](../.github/REVIEW_GUIDE.md) and [completion](../.github/POST-MERGE-SYNC.md).

# Current task router

**Purpose:** route incoming Agents to the authorized task and evidence. **Status:** Stage 2 local candidate ready for Owner publication review; publication not authorized.

| Field | Checkpoint |
| --- | --- |
| Repository | `im-tnyx/Tnyx` — ID `1496080772` |
| Active task | [Phase 1 mobile foundation](tasks/active/phase-1-mobile-foundation.md) |
| Task / assignment | `TNYX-MOBILE-01` / `MOBILE-02` |
| Writer / coordinator | Codex `/root`, this session; independent reviewers do not implement |
| Delivery | Existing `feat/mobile-foundation`, open Draft PR #2; no new branch/PR |
| Verified base / starting HEAD | `4b0dd786e3a1fe114b1bbc2ccab2dd891149e7c8` / `d9c4eb7c2ba838a242ebcd1b938d882e55879858` |
| Authority | Owner explicitly accepts bounded V3 baseline and Stage 2 local implementation; Supabase remains Auth-only, ADR-007 proposed |
| Scope | Minimal pnpm/Turbo Expo Router/strict TS/Home, validation and development preview; exact allowed paths in active brief |
| Workspace | Fresh `/workspace/Tnyx` checkout; clean before edits; sole local writer observed, other machines UNKNOWN |
| Security | Starting HEAD: both strict required checks succeed from App `5032971`; live negative/source/freshness/isolation acceptance explicitly deferred for limited development, never passed or bypassed |
| Previous delivery | [PR #1](https://github.com/im-tnyx/Tnyx/pull/1), [Phase 0 historical evidence](tasks/active/phase-0-foundation.md), Stage 1 history retained in active brief |
| Next action | Owner reviews validated local candidate and limitations before separate commit/publication decision; independent engineering/security source reviews PASS, no actionable findings |
| Restrictions | No commit, push, PR metadata, negative publication, protected edits, extra branch/PR, main writes, merge, history rewrite, settings/workflow/resource/credential changes or recovery deletion |
| Project | N/A |

This pointer is evidence, not authority or a lock. Read the active brief and Owner instructions. Documentation visual acceptance and Owner physical-device acceptance remain pending. Follow [workflow](core/workflow.md).

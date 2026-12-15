# Engineering quality and execution

Apply this stack-neutral guidance with [AGENTS.md](../../AGENTS.md), the [workflow](workflow.md) and [security boundaries](security.md). It does not approve a product, application stack, new scope or publication. Scale documentation and checks to the change; one clear bug fix does not need a long proposal.

## Understand the task

1. Identify the actual user goal, requested behavior and acceptance criteria. Inspect current source, tests, existing contracts, approved decisions and live task/PR state. For a greenfield task, record what does not exist instead of inventing it.
2. Distinguish a symptom from a root cause. For a defect, reproduce or establish evidence where practical. Record an unknown cause honestly; do not present a hypothesis as fact.
3. Define the in-scope outcome, non-goals, affected consumers, dependencies and regression risk. State material assumptions and alternatives. Resolve minor uncertainty from evidence or a conservative reversible choice; ask the owner only when a material decision cannot be safely inferred.
4. Choose the smallest coherent implementation and define observable acceptance. Do not expand a task to unrelated cleanup, speculative features or infrastructure.

## First-development startup

After Phase 0, an Agent starting an owner-authorized application task must verify actual foundation delivery and operational gates using the [foundation transition](workflow.md#task-lifecycle-and-foundation-transition). Foundation acceptance does not authorize application work or a new PR.

1. Establish product goal, users/platforms, the first requested vertical slice, non-goals and observable acceptance. Record existing state, approved constraints and unresolved decisions.
2. Identify material stack/runtime, UI/data boundaries, persistence, auth, integrations, privacy, offline and delivery decisions where applicable. Compare reasonable alternatives and obtain owner approval for material decisions. Do not invent a stack, product, cloud dependency or data model.
3. Define the smallest coherent outcome, allowed paths, shared-file ownership, risks, validation and manual acceptance. Establish Ready and the explicitly authorized delivery scope before implementation. Use the existing task template.
4. Set up only what the approved outcome needs, validate real behavior and failure paths, and do not claim production readiness from a skeleton, lint or mocked integration.

## Decision and approval matrix

| Decision | Authority |
| --- | --- |
| Read-only discovery, planning and review | Allowed within the request |
| Routine implementation detail, reuse, scoped refactor, focused tests and relevant review fixes | Proceed within approved scope; record meaningful tradeoffs |
| Minor reversible configuration or dependency detail within an explicitly approved implementation boundary | Verify need, compatibility, maintenance, security and impact; record decision |
| New dependency introducing material cost, permissions, data transfer, compatibility, licensing or architecture impact | Explicit owner approval unless already specifically included in approved scope |
| Product behavior change, scope expansion, new stack, cross-module architecture contract, persistence/schema migration, new auth or cloud/data boundary, deployment | Explicit owner approval before implementation/action |
| New delivery branch/PR, published history rewrite, settings/protection change, merge or external resource creation | Separate action-specific owner approval; follow root constraints |
| Bypass | Never by an Agent; only an eligible separately authorized human-owner action |

Do not seek repeated approval for already authorized routine implementation. If one decision is blocked, continue independent authorized work when safe. Record durable approved product/architecture decisions with rationale, alternatives, consequences and evidence in the owning canonical documentation (an ADR only when justified). Record local task tradeoffs in the brief. Never elevate a proposed decision or past chat into approval.

## Architecture and decision records

Use existing canonical documentation when present. When actual application work needs durable architecture, establish a concise owning document (for example, `docs/architecture/README.md`) within its approved scope and link it from the active task and project entry point. Record actual approved stack, module boundaries, UI, persistence, dependencies, security and testing there or in owning domain documents as relevant. For consequential decisions record status (proposed/accepted/superseded), date, decision, alternatives, rationale, impact, owner authorization evidence and replacement link when superseded. Avoid empty catalogs and duplicate decisions in Agent adapters or tasks. Reconcile docs, code and evidence when they disagree; surface conflicts before affected writes. A proposed decision is not permission.

## Implementation standards

- Fix the root cause where established; avoid masking failures or silently swallowing errors. Preserve existing behavior outside the approved scope, including UI geometry and accessibility where applicable.
- Inspect and reuse existing components/contracts first. Maintain one source of truth for state, configuration and business rules; separate presentation, domain behavior and persistence/integration boundaries appropriate to the approved architecture.
- Prefer readable, typed or explicitly validated contracts, deterministic behavior, focused modules and simple changes. Introduce abstractions or dependencies only for demonstrated need. Avoid premature generalization, duplicate helpers, unrelated formatting and broad rewrites.
- Handle applicable loading, empty, error, retry, cancellation, permission, recovery and offline states. Preserve user data and accessibility. Do not fake successful persistence, validation or integration; clearly label temporary scaffolding only if approved.
- Apply least privilege, explicit trust boundaries, input validation, privacy-safe diagnostics and synthetic test data. Never expose credentials or real personal data. Keep secrets out of Git and client code where applicable.
- Update relevant tests and owning docs when behavior or contracts change. Keep generated artifacts, lockfiles and shared paths under their actual ownership. Do not add packages or infrastructure just to run speculative tests.

## Risk-based validation

| Change | Minimum applicable evidence |
| --- | --- |
| Documentation/governance text | Relative paths, links in supported syntax, whitespace, consistency and actual scope |
| UI/presentation | Relevant states, layout/visual regression, accessibility and affected device/platform checks where available |
| Business/domain logic | Focused deterministic unit tests, edge and invalid input cases, affected contracts |
| Persistence/data | Round trip, failure/retry/recovery, data integrity and migration compatibility where applicable |
| Auth/permissions/integration | Allowed and denied paths, session/error handling, isolation and least privilege |
| Shared components/contracts | Affected callers and integration/regression tests |
| Security, workflow or guard | Exact-head regression, negative/fail-closed cases, trust boundaries, required checks and independent security review before acceptance |

Run the smallest meaningful checks, expanding for shared contracts or higher risk. Preserve actual test assertions; never weaken tests, checks or access rules to make a result pass. Record commands, revision, environment, outcomes, unavailable checks and remaining manual/device/hosted acceptance. A simulated test is not proof of live behavior.

## Definition of Ready

The goal and expected outcome are understood; owner scope and task identity are verified; relevant source and existing behavior are inspected; acceptance criteria and material non-goals are clear; dependencies and risks are identified; affected write scope and branch are known. A read-only discovery task can establish missing evidence without claiming readiness to implement. An isolated authorized preparation may proceed under the workflow's UNKNOWN-workspace rule.

## Self-review and correction

Review the complete actual diff against the approved baseline, including generated/config changes, not only the files intentionally edited. Verify requirements, regressions, error handling, security/privacy, test assertions, maintainability and documentation. Fix actionable in-scope findings, rerun affected checks and review the resulting delta. If new scope, ownership conflict or material security decision is required, record the finding and stop only affected work. Record self-review separately from independent review; never approve your own implementation as independent.

## Definition of Done and handoff

An implementation is ready for review when applicable acceptance criteria are met or explicit unresolved criteria are recorded, the complete diff is in scope, meaningful checks have actual evidence, self-review is complete and outstanding findings are visible. A task is complete only when its applicable delivery and acceptance gates are satisfied; a merge, fixture result, or code completion alone is not production readiness.

Leave the brief with the goal, current task/assignment, actual contributions, relevant approved decisions, exact observed revision, commands/results, pending checks, unresolved findings, next bounded action and publication/ownership limits. Recheck live refs and owner authorization before writes. A receiving Agent must be able to reconstruct the task from the repository and live evidence, without previous conversation.

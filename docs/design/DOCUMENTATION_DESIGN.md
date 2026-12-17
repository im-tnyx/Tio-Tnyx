# TNYX documentation design

**Document Status:** Canonical Live Doc · **Last source verification:** 2026-12-17 · **Owner:** Documentation architecture · **Truth boundary:** presentation and information structure only. [Runtime source](../../apps/mobile/src/theme/README.md) owns implemented behavior; [visual design](DESIGN.md) owns the mobile app. This document does not approve app colors, features or release readiness.

[Repository](../../README.md) · [Product](../product/workout-app.md) · [Architecture](../architecture/mobile-foundation.md) · [Preview](../development/mobile-preview.md)

## Identity

**Minimal. Technical. Athletic.** Use the TNYX wordmark as searchable text. “Workouts · Ownership · Momentum” and “Your training. Your device. Your data.” identify the product; they do not imply that planned workout features are shipped. Prefer short, confident descriptions and whitespace over decorative badges or repeated separators. Keep screenshots out until real device captures, provenance and permission are available.

The documentation palette is independent of the monochrome-first application theme. These are candidate presentation tokens, not mobile design tokens:

| Token | Value | Meaning | Use |
| --- | --- | --- | --- |
| Obsidian | `#09090B` | Dark documentation foundation | Optional dark artwork background |
| Graphite | `#27272A` | Local system / neutral structure | Diagram nodes |
| Snow | `#FAFAFA` | Light foreground / identity | Text on dark artwork |
| Momentum | `#BEF264` | Product outcome / progression | Dark artwork or diagram cues |
| Cloud | `#93C5FD` | Cloud / external boundary | Diagram cues |
| Gate | `#FBBF24` | Decision / pending gate | Diagram cues |
| Muted | `#A1A1AA` | Secondary detail | Dark artwork text |
| Critical | `#EF4444` | Failure / critical warning | Dark artwork cue |

Measured WCAG relative-luminance contrast against Obsidian: Snow 19.06:1, Muted 7.76:1, Momentum 15.23:1, Cloud 11.03:1, Gate 11.92:1 and Critical 5.29:1. Graphite on Snow is 14.27:1. Momentum, Cloud and Gate on Snow are only 1.25:1, 1.73:1 and 1.60:1; **never use these as light-background body text**. GitHub controls its own page colors, so plain Markdown text remains the default. Recheck every colored illustration in Light and Dark rendered views before visual acceptance.

## Three document profiles

| Profile | Documents | Presentation contract |
| --- | --- | --- |
| Brand and product | Root README, product requirements, mobile visual contract | Text wordmark, a clear product claim, concise status, readable journeys and navigation |
| Technical | Architecture, data ownership, preview guide, Theme module, technical security references | Purpose and status first, authority links, decision boundaries, meaningful diagrams, reproducible commands |
| Operational | AGENTS, CLAUDE, `.ai/`, `.github/`, task and review instructions | Predictable plain headings, exact scope and evidence, minimal styling; no branding treatment that obscures commands |

Do not paste one template into every file. The current document's audience and authority determine how much navigation or visual structure it needs.

## Page anatomy and rhythm

1. Lead with one H1 and a one-sentence purpose. A small section identity may precede the H1 in long canonical documents.
2. State `Approved`, `Proposed`, `Implemented`, `Published`, `Verified`, `Deferred`, `Superseded` or `UNVERIFIED` with an exact source or revision when the distinction matters. A historical receipt owns only its original revision.
3. Put two to five related links near the top. Add a table of contents for long references; preserve explicit anchor IDs and incoming links when changing headings.
4. Use H2 for major questions and H3 for detail. Retain numbered sections where they help map requirements. Keep paragraphs short enough to scan on a phone; split a dense requirement by responsibility, not by arbitrary length.
5. Prefer one concept per table row. On mobile, turn very wide comparison tables into short lists or smaller tables without dropping requirements.
6. Use GitHub alerts only for a real decision gate, risk or implementation boundary. Do not stack alerts or repeat the same warning on every page.
7. Use fenced code blocks with an explicit language. Commands must name their working directory or context and must be checked against current scripts before being presented as runnable.

Preserve document ownership: product requirements live in [product](../product/workout-app.md), architecture and ADRs in [mobile foundation](../architecture/mobile-foundation.md), local data and backup in [data ownership](../architecture/data-ownership-and-backup.md), app visuals in [DESIGN](DESIGN.md), Theme APIs in the [module README](../../apps/mobile/src/theme/README.md), and test steps in the [preview guide](../development/mobile-preview.md). Link to the owner instead of copying its contract.

## Diagrams and assets

Use Mermaid only where topology, order, state or trust boundaries are easier to understand visually. Give each diagram an accessible `accTitle` and `accDescr`. Label local, cloud, user, decision and failure paths in text; color alone carries no essential meaning. Keep graph direction consistent within a flow, reduce crossing edges and separate a crowded diagram by concern. Treat proposed nodes as proposed in nearby prose. Preserve meaningful Mermaid source rather than replacing it with static decoration.

For a future repository-owned SVG or image, require a documented purpose, descriptive alt text, responsive sizing, valid SVG syntax, no scripts or remote tracking, and Light/Dark inspection. Keep all essential product and architecture text in Markdown. Store no fabricated app screenshots. A new asset directory is justified only by a real approved asset.

## Maintenance and acceptance

For a documentation change, check authority and status claims against source and exact GitHub evidence. Review changed headings and incoming anchors, relative links, Mermaid syntax, tables at mobile width, and semantic contrast in Light/Dark rendering. Run repository governance and whitespace checks. Record which renderers and viewports were actually inspected; source review is not visual acceptance. Preserve historical findings and signed receipts without presenting them as current tests.

This contract can be refined without changing application design. Material policy or governance semantics need their own Owner decision and review; documentation styling cannot grant implementation, publication or merge authority.

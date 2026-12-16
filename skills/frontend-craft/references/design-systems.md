# Agent-usable design systems

Use for explicit design-system review, creation or evolution. Consuming or
extending an existing owner for a feature does not require this workflow, a new
inventory or a broad audit; follow the local contracts.

## Scope and authority

Identify the product families, consumers and environments in scope and whether
the request authorizes review, proposal or implementation. Start from the actual
stack, adopted foundations, design guidance and available examples. User
requirements and governing project contracts take precedence over generic
heuristics and optional companion advice. Reuse an adopted visual direction
(including Impeccable's resolved context if the project uses it); otherwise use
supplied requirements and relevant UI as evidence, without inventing companion
files. Creating a system does not authorize a brand redesign or library
replacement. Use compatible existing foundations before introducing new ones.
When a governing design contract (such as `DESIGN.md`) already exists, read it
in full before writing code and treat its token lists as **closed sets**—never
eyeball intermediate spacing, font-size, radius or color values outside the
declared scale.

## Review a design system

A review alone produces prioritized findings and an improvement proposal, not
edits. If implementation is also requested, carry the authorized scope through
without a separate approval round. Apply the relevant
[style coverage](shared-ui-patterns.md#style-coverage) and
[audit method](shared-ui-patterns.md#audit-the-application) at the declared
scope for owners, consumers, bypasses and inspection depth. Add these usability
questions:

- Can a consumer find the right semantic role without choosing raw palette values
  or copying another page's utility bundle? Are theme mappings and scope clear?
- Can an agent choose between components and variants from documented use cases,
  defaults, alternatives and real examples, rather than appearance or names alone?
- Do recurring domain compositions have discoverable owners where useful, while
  genuinely different tasks retain their behavior and state authority?
- Do documented APIs, variants and states actually exist? Are proposals and
  unresolved choices distinguished from supported contracts?
- Can someone trace a recurring rule to its reason, owner and applicable scope?
  Does a local exception accidentally read as an application-wide default?

Prioritize consumer-visible failure and shared causes: incorrect status, missing
focus/recovery, inaccessible role colors, misleading documentation and divergent
consumers. Missing layers or catalog entries are not defects by themselves.
Report each material gap with evidence, affected scope, proposed owner/correction
and verification needed. Separate source findings from rendered observations using
[review evidence](review.md). A review can recommend the creation branch below;
load it when a creation/evolution proposal is part of the requested deliverable.

## Create or evolve a design system

A proposal names intended owners and unresolved decisions without claiming they
were built. An authorized implementation carries the applicable decisions below
through consumers and verification.

1. **Ground the system in real work.** Select representative tasks, screens,
   content and reachable states. When the system is new, compose examples from
   the product brief before extracting patterns; use contrasting cases where
   they expose meaningful variation. Prefer bounded families over a speculative
   catalog. Separate adoption, observation and gaps using the
   [mapping evidence rules](mapping.md#record-evidence-and-authority-separately).
   Resolve choices from the brief and project evidence; ask only when a material
   decision remains blocked or requires authority the request did not grant.
2. **Establish the foundations the compositions need.** Run recursive
   pre-generation token discovery before proposing or emitting new tokens:
   inspect existing CSS directories, follow local `@import` chains, and check
   `:root` custom properties (`--*`), Tailwind v4 `@theme` blocks and theme
   config files so you extend the live system instead of creating a parallel
   one. Do not invent a universal palette, type scale or motion scheme to fill
   a catalog. Account for supported themes, density, responsive behavior and
   applicable [accessibility contracts](interaction-accessibility.md).
3. **Give shared values meaning.** Where roles need independent control, map
   semantic surface, text, action, focus, status and layout roles to foundations.
   Consumers choose the role; supported themes change its mapping. Preserve status
   meaning and verify contrast in the actual foreground/background combinations;
   color alone cannot communicate state. When exporting or syncing tokens between
   design tools and code, prefer the **W3C DTCG** (`$value` / `$type`) format
   over ad-hoc JSON schemas. Follow the existing
   [ownership contract](shared-ui-patterns.md#ownership-contract): a simple shared
   recipe may suffice, and a local one-off value does not require a new token tier.
4. **Make components selectable.** Extend actual owners and supported variants
   through [component contracts](components.md). Document purpose, when to use an
   alternative, default variant and applicable interaction/data states. Define
   **deterministic state precedence** (`disabled > loading > active > focus >
   hover > default`) in component specs and CSS so overlapping states never
   fight in the cascade. A static separator needs no loading state; a mutation
   control needs its reachable pending/outcome behavior. Distinguish visual
   feedback from authoritative domain state so success or approval text cannot
   outlive the underlying state.
5. **Extract useful domain blocks.** Name the job of a recurring composition and
   preserve its data/actions, state owners and accessibility. Keep local
   composition local when only a surface treatment is shared. Use
   [reuse and consistency](reuse-consistency.md) for owner selection; build a
   new composition when the product task needs it.
6. **Record selection rules and reasons.** Use the documentation contract below
   for implemented owners. Describe a recurring decision as a short rule with its
   rationale, scope and meaningful exceptions. For example, make a task's current
   status discoverable because people scan a list between other work. Scope action
   hierarchy to the task/decision region rather than imposing one primary action
   on every possible screen. Keep proposed variants and unresolved values out of
   the supported catalog; record them as decisions still needed.
7. **Apply and prove the system.** For authorized implementation, migrate included
   consumers through [consolidation](shared-ui-patterns.md#consolidate-when-implementation-is-requested)
   and [propagation verification](shared-ui-patterns.md#verify-propagation-and-keep-ownership-discoverable).
   Inspect actual representative compositions, relevant states/themes and existing
   previews as [review evidence](review.md#critique-the-rendered-composition).
   Verify behavior as well as appearance; a token table or screenshot alone does
   not prove correct focus, pending/error recovery or current status.
   Report excluded consumers and missing proof rather than claiming full adoption.

## Document for the next consumer

Extend the existing inventory, owner documentation or stories using the
[mapping destination and shape](mapping.md); keep implementation as the authority
for values and APIs. An authorized creation request includes the needed owner
index, subject to repository documentation policy. Link rather than mirror token
values, full prop tables or Impeccable's visual narrative.

For each included shared component or domain block, make these discoverable:

- Purpose, scope, source owner and representative consumer/story.
- Selection rule, default/supported variants and when to choose an alternative.
- Applicable states, themes and interaction behavior, with reachable examples.
- A grounded use example; explain a plausible misuse and its correction where it
  would help a consumer choose. Examples illustrate the selection rule rather
  than prescribing a page template; do not ship broken fixtures.
- Rationale, intentional exceptions and unresolved decisions where relevant.

For stories and catalog previews, wrap components that depend on router, theme,
store or i18n context with preview decorators rather than duplicating the app
shell, and keep examples updated alongside prop changes. Exclude generated
static builds (e.g., `storybook-static/`) from version control, and never use a
catalog preview to mask an exploding variant matrix—converge or split the API.

Keep durable project instructions small: a pointer stating when to consult this
inventory, with the detailed rules beside their owners. Ordinary feature work
uses those contracts instead of rerunning system creation.

When maintaining a design contract (`DESIGN.md` or equivalent), keep it
proportional and bound to live code:

- **Create only when warranted:** author a contract for a new surface, a
  multi-component system or an explicit request—not for a single-element tweak.
- **Derive from live code and expose `Discrepancies`:** when documenting an
  existing app, extract values from real token and component files, and record
  contradictions under an explicit `Discrepancies` section instead of silently
  normalizing them in prose.
- **Sync code and contract together:** when a missing semantic role is needed,
  add it to both the code tokens and the contract in the same change; if code
  and contract diverge without an approved change, flag the mismatch rather
  than inventing a third value.
- **Record scoped brand exceptions:** list intentional brand rules (rule, scope,
  rationale—such as an official brand purple or signature gradient) so future
  anti-slop audits do not false-positive deliberate identity decisions.

## Completion and evidence

A review is complete when its declared families have coverage or explicit gaps,
prioritized corrections and bounded verification needs. A proposal adds the
intended owners, selection rules, composition examples and decisions still needed.

An implemented system is complete for its declared scope when another consumer
can locate the owner, choose a supported variant and compose a representative
screen without inventing shared decisions; intended consumers use those owners,
applicable state/theme behavior has been exercised, and documentation describes
what exists. Report source-traced adoption separately from rendered and behavioral
proof. Neither this workflow nor one successful example establishes universal
agent reliability or commercial improvement.

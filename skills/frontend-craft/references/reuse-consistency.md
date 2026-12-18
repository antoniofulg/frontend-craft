# Reuse and consistency

Use the relevant section for substantive reuse, new surfaces, supplied designs,
prototypes or consistency reviews. A narrow repair can follow the nearest
applicable project contract without loading this reference or auditing siblings.

## Select a precedent by responsibility

Current user requirements and governing project contracts take precedence over
this guide's defaults. Adopted design rules govern their scope; observed UI is
evidence of a precedent, not proof of a rule. Follow the local reuse policy, if
present. Inspect the closest actual use and implementation in the matching
domain flow; widen only when equivalence, ownership or shared impact is unclear.
A marketing hero is not a dashboard-header precedent.

Find semantic equivalents through domain terms, labels, importers and handlers.
Compare behavior, data/actions, state ownership and runtime boundaries before
declaring implementations interchangeable.

Choose the first suitable option:

1. Reuse the existing domain component and its intended variant.
2. Compose the existing shell, primitives and shared patterns as established.
3. Extend the owning component for a genuine missing requirement; inspect its
   consumers and preserve their contracts.
4. Build the smallest new composition or component when existing owners do not
   fit. Keep it local until it has a real shared responsibility; explain the
   mismatch if introducing a shared owner.

Do not bypass a richer domain component with a generic primitive or extract
an abstraction solely because two pages look alike. For behavior with hidden
edge cases (focus management, keyboard menus, virtualization), check project
owners, supported platform primitives and installed libraries before building
or adding a dependency. Choose by supported behavior and accessibility,
maintenance, bundle cost and fit with the current stack.

### Same setting, same control

When adding or changing how a setting is edited, search by field name, schema
key and label across surfaces such as onboarding, admin and bulk editing, not
just the page family. Equivalent editors share a control so validation, units
and allowed values stay consistent. A genuinely different action, such as a bulk
command that can only apply a preset, can compose the shared rules without
pretending to be a full editor. Do not migrate unrelated consumers unasked.

A full preset editor offers the domain's "no limit" or empty choice when allowed
and shows an off-preset stored value as the current selection rather than
discarding it. Verify those cases and consistent behavior in affected editors.

### One editor on every surface

When a secondary surface (assistant, side panel, wizard, inline summary) offers
the same edit as an existing full editor, render that editor against the same
authoritative draft or store. Do not substitute a reduced picker that hides
stored exceptions or saves a different result from what it shows. An explicitly
narrower action may edit only its stated field using the shared control and
validation; it must leave other stored values intact and must not claim to edit
the whole entity.

If the smaller host needs different layout, adapt the owner (for example, a
compact variant or container query) and keep
[labels and units visible](build-verification.md#labels-survive-a-narrow-container).
Exercise a value the simpler-looking controls could lose, such as an exception
price or a second shift, and verify its visibility, editability and persistence
as applicable to that surface's scope.

### Reuse the real render path for previews and helpers

A preview that represents an implemented surface uses the real render path.
Pass sample data and use supported options for differences such as read-only
behavior or hidden chrome; extend the owner when needed without changing its
default behavior. Cite the mirrored source and list intentional differences
before review. A draft exploring an unbuilt direction is not a fidelity preview.
Check for existing shared primitives before adding another state or motion hook.

## Keep shared decisions in their owner

Recurring appearance follows the same ownership rule as behavior: consume the
shared component or style recipe and its tokens rather than copying its utility
bundle into each page. Use its supported variants for intentional differences.
Apply the [ownership contract](shared-ui-patterns.md#ownership-contract) when
introducing a pattern or resolving an override. For a requested application-wide
reuse audit or consolidation, use that reference's full workflow; ordinary page
work stays within its relevant family and affected consumers.
For a requested visual change across consumers, follow
[change a shared style](shared-ui-patterns.md#change-a-shared-style) to select
the owner at the intended scope and check its variants and propagation.

Use the project's button, link or field when it fits; use its variant or size
rather than overriding shared states at the caller. Native controls are valid
where the project uses them or no shared owner fits. In the changed scope,
verify visible keyboard focus and applicable hover, press and other feedback
regardless of how the control is implemented.

## Compare the whole pattern

| Surface | Compare with the matching family |
| --- | --- |
| Page shell | Content bounds, gutters, navigation, scrolling and responsive structure |
| Header | Heading semantics, font/token source, size/weight, spacing, breadcrumbs and actions |
| Supporting text | Whether subtitle/eyebrow/help exists, its purpose, placement and terminology |
| Controls | Domain component, variants, selection/display behavior, validation and feedback |
| Collections | Density, formatting, filters, sorting, selection, pagination and empty states; use the [collection contract](components.md#collections-sorting-and-selection) for query and selection scope |
| State feedback | Loading, pending, success, failure, recovery, permission and disabled behavior |

Inspect wrappers, class/style overrides and caller props, even when every page
imports the same component. Prefer correcting the owner when the defect is
systemic; avoid a leaf override that disguises an owner-level mismatch.

Descriptions are content decisions. Add one when the requirement or established
family calls for explanatory content, not as a decorative completion of a header.
Use the same name for the same action throughout a flow; distinguish actions
with different consequences even when their buttons share styling.

For the requested journey, trace handoffs and supported return/resume paths over
time. Compare equivalent actions by object/scope, commitment point, resulting
state and recovery, not appearance alone. Keep status, offer and
[limit meanings](interaction-accessibility.md#limits-and-unavailable-states)
consistent with their owners. Explain legitimate changes of authority, policy or
outcome on return rather than retaining stale promises. Exercise transitions via
the existing [navigation/draft contract](interaction-accessibility.md#navigation-and-draft-resilience).
Preserve meaningful family variants; this scoped comparison does not require a
whole-product audit or new synchronization/persistence infrastructure.

## Design a new interface

Start with who is using it, what decision or action it must support and what
information makes that possible. Ground candidate layouts in realistic content,
relevant states and the available data/actions. Use adopted foundations and
compatible components without forcing a new task into an old composition.

Where direction is delegated, choose and implement the best fit. Where no
established family applies, set a local direction from the product, audience
and constraints; a new surface does not by itself require a new design system
or style migration. Compare alternatives when they could materially change
usefulness, fit or implementation cost, not to generate options for their own
sake. Escalate conflicts that change an approved requirement or need authority
the task did not grant.

**Choose the surface expression mode per surface, not per whole product.**
A brand's documentation stays a reading surface even when its marketing home is
expressive, and an internal tool's public page still persuades:

- **`Operate`** (apps, consoles, dashboards, editors): bound visual identity to
  at most four axes—typography, palette, density and one signature element or
  motion—while keeping familiar navigation, structure and controls intact. Use a
  fixed `rem` type scale with a tight ratio (about `1.125–1.2`) rather than
  fluid `clamp()` jumps that distort narrow panels.
- **`Read`** (docs, guides, articles, specs): let identity shape the framing
  (header, sidebar, canvas, section openings, tables and code blocks) while
  keeping the reading column calm, neutral and free of competing decoration.
- **`Persuade` / `Experience`** (landing pages, showcases, interactive stories):
  let a committed visual world organize the page while keeping it an operable
  interface, never a painted poster; in `Persuade`, make the category's real job
  (search, booking, purchase, trial) directly operable rather than hiding it
  behind a generic link.

**Two-step pre-code anti-convergence gate (open direction only).** When no
approved design contract or inherited family settles visual direction, run two
brief passes before writing markup or CSS:

1. **Write a concrete mini-contract.** State: (a) a one-line physical scene
   (who uses it, where and under what lighting—this drives light vs. dark
   polarity and density, never a category stereotype); (b) 4–6 named color roles
   and an explicit color posture (*restrained* with accent under ~5%, *committed*
   at 30–60% surface coverage, *full palette*, or *drenched* where the ground
   itself carries the color); (c) the leading structural device (*typographic*,
   *product-image*, or *architectural*); (d) **one** visible signature
   differentiator that will render in pixels, not merely in prose; and (e) 2–3
   explicit **"breaks if..."** boundaries (concrete tells that invalidate the
   direction and prevent lukewarm hybridization). If any line reads as vague
   vibe adjectives, the decision is not made yet.
2. **Run the neighboring-prompt and double-ditch check.** Name both the
   category's default visual rut *and* its predictable opposite or literal-name
   cliché. Rewrite any axis in the mini-contract that would still look identical
   for a competitor or neighboring brief before opening the editor.

## Implement from a design and map tokens

When implementing a supplied source (design frame, spec, screenshot or live
reference), assess it before coding. Post-build fidelity verification follows
[binding design comparison](build-verification.md#compare-a-render-with-a-binding-design).

**Assess the design source.** Distinguish a binding design from inspiration.
Prefer structured variables, dimensions, layout constraints and exports when
available. Use detailed section captures rather than guessing from a compressed
overview. Request missing detail only if a material fidelity decision cannot be
resolved from the design or project. Identify conflicts with adopted tokens,
component contracts or accessibility before implementing the affected detail.

**Extract structure and reject lossy artifacts.** Before writing code, note the
layout structure, visual hierarchy, color and type roles, spacing rhythm, media
slots, interactive states and responsive risks. Follow the binding versus
non-binding boundary in
[binding design comparison](build-verification.md#compare-a-render-with-a-binding-design):
the design governs visual language, not product truth. Never copy unreadable
text, fake placeholder data, broken contrast or uninspectable mockup artifacts
as literal product content. Use real exported assets from the design tool when
supplied instead of inventing placeholders.

**Map design values to existing tokens first.** Before introducing CSS values or
new tokens, map extracted colors, spacing, typography, radii and elevation
against the project's existing tokens and theme variables in three buckets:

- **Matched.** Maps directly to an existing semantic token; use it.
- **Unmatched.** Appears in the design with no current token; record where it
  appears and check whether an existing semantic role fits before hardcoding a
  scoped literal.
- **Proposed new token.** A recurring design value with a clear semantic role
  that warrants extending the token layer; propose it at the shared token owner
  per the [ownership contract](shared-ui-patterns.md#ownership-contract), never
  ad hoc in a leaf component.

After implementation, check for raw color drift with the project's lint or token
rule, or as an optional first pass with
[detect-token-drift.mjs](../scripts/detect-token-drift.mjs).

**Resolve implementation decisions before editing.** Identify affected owners,
relevant state and data flow, responsive behavior and applicable states the
design omits. Record mappings, unresolved gaps and material trade-offs in
proportion to the work. A substantial or requested plan can make those
decisions reviewable; a clear local match needs no separate planning artifact
or approval. Check that the best available source informed the implementation,
mockup artifacts did not become product content, and existing owners and tokens
were considered before adding new ones.

## Compare variants when direction is open

Compare variants when requested or when competing approaches could materially
change the outcome. Name the axis and the decision it affects: layout, density,
flow, emphasis or feedback, for example. When calibrating open visual direction,
set three orthogonal calibration axes—**compositional variance** (symmetric
grid to asymmetric editorial), **motion intensity** (minimal feedback to staged
choreography) and **spatial density** (airy editorial to compact operational)—each
at `low`, `medium` or `high`, alongside the leading structural device and color
posture above. A difference in color or copy matters when it tests the actual
question (such as contrast or offer clarity), not when it merely recolors the
same answer. Use realistic content and enough fidelity to test the trade-off; a
comparison of interactions needs working controls and relevant states, not just
stills. Call out draft-only behavior.

Inspect each at full size in its real or representative context; thumbnails
can orient a reviewer but cannot prove density or interaction. Make comparison
easy with the existing preview workflow or stable links when useful. Explain
where each fits and what it costs, and recommend a choice when helpful. If
selection is delegated, choose and finish the requested implementation; if the
user reserved the choice or sign-off is required, keep alternatives in review
and do not promote one as accepted. When a choice is implemented, keep it in the
real owner and remove temporary alternatives and controls unless the project
needs them as supported variants or examples. Follow the
[harness lifecycle](review.md#stress-a-real-component); for page-level work see
[compare compositions](commercial-visuals.md#compare-compositions-when-direction-is-open).

## Prototype with production components

Use the project's existing preview tooling and production views when the
prototype claims to represent implementation. If there is no preview tool, use
the temporary harness rules in
[stress a real component](review.md#stress-a-real-component), which also govern
read-only reviews and servers, or set up one canonical dev-only
[in-project design playground](design-playground.md) (Workbench shell +
top-level floating dock over a single typed registry) when the project wants a
reusable mini design tool. This skill ships a [review dock](#review-states-top-level),
not a standalone hosted server.

**Pick a kind.** A *component prototype* renders library and production
components, not duplicate view markup. An *exploratory draft* can use local
markup and tokens while the view is undecided or absent; do not claim product
parity for it. If the draft progresses to implementation, replace it with a
prototype of the real view when the preview is still needed. Preserve review
links and equivalent states, report states the real view cannot express, and
remove the superseded draft.

**Render in isolation.** Use existing preview seams to supply data and inert
callbacks. Where needed and in scope, split a pure view from a container that
owns queries, stores, preload or OS menus without changing its production
behavior or entry point. Import the leaf when a barrel pulls in runtime
dependencies. If isolation would require work outside the authorized scope,
report that limit rather than bypassing safeguards or inferring parity from a
draft.

**Fixtures and isolation.**
- Typed fixtures live with the owning module and are shared with its stories,
  never copied. Builders default to inert handlers; stories can pass logging
  ones.
- A prototype makes no network or API calls. A guard that rejects such imports
  is fixed in the code, never loosened.
- The production build must never include prototype code. Check the build
  fails or omits it, and keep imports of it out of application source.

**Declare states.** A prototype lists the states it shows (populated, empty,
loading, error, permission denied, long content), and each is reachable. The
declared list feeds the [stress test](review.md#stress-a-real-component) and
the [binding comparison](build-verification.md#compare-a-render-with-a-binding-design),
which judges only drawn states. A state the production view cannot express is
noted, not faked. A prototype of an implemented surface follows
[redesign parity](review.md#prove-redesign-parity).

**Forced-state previews.** For static side-by-side inspection of pseudo-states
without hovering each control manually, preview harnesses may pair pseudo-classes
with helper classes (such as `.btn:hover, .btn.is-hover`, `.is-focus`,
`.is-active`). Keep those helpers strictly inside the preview harness; never
ship them to production.

**Journeys.** To show a flow, link states with edges. Name each edge by the
exact text of the real button or link that causes it, so a reviewer can find it
in the product. Each state is reachable from the start, and a state with no
exit is marked as an end. Report states no journey reaches as a gap, not a
failure.

**Feedback and approval.** Keep reviewed regions and controls identifiable
across iterations. Apply comments in the owning files. Only people can grant
required sign-off; making a delegated design choice is not sign-off. For
browser annotation, use [top-level state URLs](#review-states-top-level).

**Honest content.** Label illustrative data as illustrative. Never invent
sources, endorsements, metrics or backend guarantees, and use the correct asset
for a named real person, product or brand, or label a placeholder. When an
approved prototype needs backend implementation before an API contract exists,
translate its declared states, actions and domain assumptions into a
[backend handoff](backend-handoff.md) rather than letting fixture shapes dictate
backend schemas.

Check: declared prototype states are reachable with isolated fixtures, the
component prototype uses the real views, and production does not import or
include it. Inspect each declared state in preview and name any missing proof.

### Review states top-level

For element-level browser annotation, provide a stable, unframed URL per
reviewed state. Many annotators cannot target elements inside an iframe.
Keep the relevant prototype, state, theme, input density and story step in the
URL so reports can point to what was observed. If the project uses an iframe
gallery or [Workbench shell](design-playground.md#keep-both-modes-over-one-registry-dual-mode-architecture)
for viewport comparison, link each frame to its top-level equivalent with
the same state, theme, locale and story step—`review-dock.js` stays inactive
inside the iframe and activates automatically top-level (with an optional
`workbenchUrl` return link). Do not build a gallery just to review a single state.

Use the project's existing review controls if they leave the real layout and
elements inspectable. When repeated state or story navigation needs an overlay,
use [review-dock.js](../scripts/review-dock.js) rather than building another one:

- **Float it top-level only.** A pinned bar covers or displaces the app's own
  chrome and changes full-height, sticky or fixed layout. The collapsed dock
  shows the position (n/N) without reserving space; drag it aside and it
  remembers the position. Expand it for story guidance, previous/next, state
  picker, theme and viewport. ←/→ move outside text fields, Escape collapses and
  `.` hides it. It does nothing inside a frame.
- **Wire it from the declared states.** Copy the file into the preview harness,
  load it with a script tag and call `ReviewDock.mount()` with the states, the
  story steps (each naming the exact text of the real control that leads to it),
  themes and layout breakpoints; its header comment lists the options. Real
  controls in the prototype call `ReviewDock.goTo(stateId)`, so clicking the
  actual button advances the story. A modal opened with `showModal()` makes the
  dock inert while it is open; the keys still work. If a separate inspection
  state omits the top layer to expose the dock, label the difference and verify
  the real modal behavior separately.
- **Guide flows when useful.** Each step points at an existing state with its
  story text and what to evaluate. Drop and report a step whose state no longer
  resolves.

**Be honest about viewport.** A top-level preview uses the browser's actual
viewport. Resize the pane, use responsive mode, or emulate a device with the
browser tool (Orca: `orca set device --name "iPhone 12" --page <id>`). Emulation
can reset on reload; read the actual size back before judging layout. Keep the
dock's readout tied to the actual width and its matching layout.

**Apply batched annotations.** The reviewer annotates many elements and sends
them at once. Read the batch from the tool (Orca:
`orca tab annotations --page <id> --json`, with the id from
`orca tab list --json`) or from a pasted feedback list giving selector, intent,
text and note per item. Answer every item as applied, question or declined with
a reason, make the changes in the owning files, then reopen each affected state
top-level in a browser and inspect it. The agent cannot operate the reviewer's
annotation UI itself: claim that annotation reaches the elements only once the
reviewer confirms it or their notes come back, and otherwise report it as
unverified.

Check that each reviewed state opens unframed at a stable URL and every
annotation has an answer. When using the dock, verify it drags clear of the
reviewed elements, is absent from frames, reports actual viewport width and
navigates steps or states with arrow keys.

## Exceptions and evolution

For conversion, activation, monetization or retention work, apply the objective
and precedence from the [offer brief](offer-brief.md) or `gtm-craft`'s
commercial strategy reference. A diagnosed
decision barrier can justify changing composition or flow within the authorized
scope. Explain the commercial hypothesis and validation; preserve compatible
owners rather than reproducing a weak pattern merely for visual consistency.

Consistency permits purposeful variants: dense operational lists, explanatory
onboarding, or destructive confirmation can have different needs. Name the
trigger and owner of the difference. Distinguish a required correction from an
optional extraction or aesthetic preference.

An existing accessibility or behavior defect is not a standard to reproduce.
Use a compliant existing alternative or a scoped owner correction, and explain
the necessary difference. Preserve unrelated appearances and workflows.

Explicit redesign changes the visual authority for its approved scope. Retain
compatible domain behavior and composition; do not let the old map silently
override the new direction. Before redesigning or replacing an existing form or flow, prove
[redesign parity](review.md#prove-redesign-parity). Refresh affected map
entries after implementation.

## Prove the result

Verify the changed use. When comparing a family or changing a shared owner,
trace intended consumers and render representative affected uses under comparable
states, viewport, theme and realistic content. Exercise changed interactions,
including their [in-motion states](build-verification.md#exercise-the-build-in-motion).
State the selection and gaps; a snapshot of one page proves nothing about
unvisited siblings.

For a finding, cite both locations, the common responsibility, the concrete
difference, its user/maintenance consequence, and the smallest owner-level fix.
If rendering is unavailable, report source facts and precise visual checks still
needed. Reuse the project's existing captures/checks when their inputs remain valid.

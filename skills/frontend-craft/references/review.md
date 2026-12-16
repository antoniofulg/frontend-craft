# Interface and commercial review

Use for interface reviews, authorized whole-screen repair or component stress
inspection. A routine fix needs only its affected contracts and verification,
not this workflow. [Build verification](build-verification.md) owns live-browser
motion and interaction, viewport sweeps, binding-design comparison, recovery and
built-bundle checks. For standalone strategy, offer or sales reviews, use
[commercial findings](#commercial-findings) and the relevant specialty; trace
components and render only when an interface is in scope.

## Resolve the unit

Identify the review mode and exact target before inspecting code or renders. Use
the project's established change-scope rules; do not silently expand a narrow
request into a whole-repo audit. A missing target requires a small clarification,
not a fabricated verdict.

- **Change review:** when a diff, PR, commit range or active working-tree edits
  are requested. Inspect staged and unstaged changes (or staged-only when asked)
  plus the caller and consumer context needed to verify behavior. If no changes
  exist in that scope, report that nothing is in scope rather than falling back
  to the last commit.
- **Targeted review:** when specific files, components, routes, flows or
  directories are named. Review the existing code in that scope, unchanged code
  included, without needing a Git diff.
- **Broader / project review:** only when an application-wide or whole-product
  audit is requested. Inventory project-owned code, explicitly exclude build
  outputs, dependencies, generated files and third-party directories, and work
  in bounded batches.

Lead the report with the selected mode, inspected scope and material exclusions.
Reading callers or running checks is not manual review of untouched files; label
batch-limited passes partial and list remaining modules. Use applicable project
product/design contracts (including already resolved Impeccable context) without
repeating setup; name material gaps or conflicts. Trace changed components into
actual consumers and affected variants/states.

Judge each region by the decision it supports, not by its route or visual style.
A billing row inside a dense work list needs enough context for a trust decision;
acquisition-style emphasis can bury the actions people repeat all day. Keep the
established kit for ordinary work. Before recommending removal, identify what
the element helps someone understand, decide, do or recover from; a subtle cue
may be doing useful work. See [content restraint](ui-copy-and-localization.md#content-restraint).

Read the removed and added sides of a diff. A lost focus cue or disabled state
may be a regression even when the final screenshot looks clean. Check for a
replacement elsewhere in the change before reporting the removal as a defect.

## Apply only relevant lenses

Start with the decision, risk or failure the review must explain. Use the
surface owner when reviewing its purpose or journey (for example, visitor
decision on a landing page or first useful result in onboarding). Add only the
sections below that govern a material question not already covered by the
project's contracts or a selected reference. The table is a lookup, not a
reading list: a screenshot review of a clipped pricing label does not require a
pricing teardown, and a whole-journey review does not end at label legibility.

| Concern | Reference |
| --- | --- |
| Design-system quality or agent usability: semantic roles, component/block selection and documented contracts | [design systems](design-systems.md), using its review branch |
| Owner bypass, generic replacements, header/content drift or journey handoff/return inconsistency | [reuse and consistency](reuse-consistency.md) |
| Style-family coverage, duplicated appearance, shared style updates or state/theme bypasses | [shared UI patterns](shared-ui-patterns.md) |
| State ownership and component API | [components](components.md) |
| Request races, mutation uncertainty, optimistic rollback or actual undo | [async recovery](components.md#async-state-and-recovery), [undo](components.md#undo-and-reversibility) when offered |
| Table semantics, query scope, paging and bulk selection | [collections](components.md#collections-sorting-and-selection), then its applicable behavior routes |
| Controls, forms, layout, typography, color, feedback or blocked/limit states | [interaction and accessibility](interaction-accessibility.md) |
| Keyboard shortcuts, keycap hints and multi-step keyboard flow | [keyboard shortcuts](interaction-accessibility.md#keyboard-shortcuts) |
| Control choice, cardinality, defaults and dependent options against the real domain | [model the real domain](components.md#model-the-real-domain) |
| Redundant copy, duplicated feedback or unnecessary controls | [content restraint](ui-copy-and-localization.md#content-restraint) |
| History, drafts and restored-page freshness | [navigation resilience](interaction-accessibility.md#navigation-and-draft-resilience) |
| Client security boundaries, XSS/open-redirect sinks, browser storage, CSP/CSRF, uploads, third-party scripts or dependency triage | [security](security.md) |
| Localized amounts/messages and calendar/time-zone values | [locale-sensitive values](ui-copy-and-localization.md#locale-sensitive-values-and-messages) |
| Matching a design supplied with the request, state by state | [binding design comparison](build-verification.md#compare-a-render-with-a-binding-design) |
| Live-browser motion, focus clipping, scroll edges, recovery and built-bundle checks | [build verification](build-verification.md) |
| Motion, timing, interruption and reduced motion | [motion](motion.md) |
| Public-page argument, visitor decision path or public redesign contracts | [landing pages](landing-pages.md) |
| Marketing wording, brand voice, naturalness or stale commercial copy | [marketing copy](copywriting.md#write-edit-and-refresh-marketing-copy) |
| Public indexing, SSR content, metadata, canonical/discovery URLs and response policies | [technical SEO and discovery](technical-seo.md) |
| Media selection, representation, provenance, crops and delivery | [imagery](imagery.md) |
| Commercial review or objective, audience, persuasion and growth priorities | [commercial strategy](commercial-strategy.md) |
| Business constraint, offer, sales process and full strategic audit | [growth and sales](growth-sales.md) |
| Commercial hierarchy, proof placement, visual comparison of plans or success feedback | [commercial visuals](commercial-visuals.md) |
| Purchase/lead completion, perceived effort, trust or payment outcome recovery | [checkout and forms](checkout.md) |
| Dashboard decisions, context and role-specific actions | [dashboards](dashboards.md) |
| Feature scope, adoption and differentiation | [product strategy](product-strategy.md) |
| Audience fit, channels and sales motion | [positioning and distribution](positioning-distribution.md) |
| Defaults, framing, confidence, halo effect, cognitive load/fluency, peak-end, change resistance or service-recovery claims | [behavioral design](behavioral-design.md) |
| Rendered QA of a wizard, onboarding, checkout or any flow with steps, tabs or modes | [every step of a multi-step flow](build-verification.md#every-step-of-a-multi-step-flow) |
| Onboarding guidance and path to the first useful result, even without analytics | [activation](activation.md) |
| Plans, trial, checkout and upgrade decisions | [monetization](monetization.md) |
| Continued value, renewal and cancellation | [retention](retention.md) |
| Commercial metrics, causal claims and experiment design | [experimentation](experimentation.md) |
| Revenue/pipeline definitions, attribution, CRM quality or PQL scoring | [GTM measurement](gtm-measurement.md) |
| Enrichment, sales handoffs, revenue workflows or GTM agents | [GTM automation](gtm-automation.md) |
| Loading, responsiveness, shifts, measured smoothness, request delivery or production bundles | [performance](performance.md), including its optional audit procedure |
| Skeleton fidelity and pending/ready geometry | [loading states](performance.md#skeletons-and-loading-states) |
| Nested geometry, font features, bidi and advanced color | [visual details](visual-details.md) |
| Chart encoding, truthful comparisons and data access | [charts](charts.md) |
| Filters, configurators, outcome previews and decision aids | [choice surfaces](components.md#choice-surfaces-and-decision-support) |
| Test layering, flaky suites, visual baselines or validation-fix discipline | [verification and testing](verification-testing.md) |

For concerns outside these lenses, name the material concern and its project
owner rather than claiming a full audit; measure before reporting performance
defects. If delegating review, pass the exact slice, constraints and readable
surface/lens paths (never assuming parent reads transfer), require source-linked
findings and inspection gaps, and verify combined coverage; delegation is
optional.

## Stress a real component

Derive scenarios from its public inputs, slots, states and real consumers.
First list every rendered value, including header counts, badge text,
timestamps, data-driven labels, tooltips, avatars and the list length, with its
source, type, limit and whether it can be missing. Take limits from the real
schema, API or database; where none exists, record the value as unbounded, and
report a frontend limit that disagrees with the backend one.

| Axis | Applicable examples |
| --- | --- |
| Content | Empty/long/unbreakable names, localization, missing optional media; the [worst-case shapes](#worst-case-value-shapes) below |
| Quantity | No items, one item, realistic large collection, no search matches, exactly one page and one page plus one record |
| State | Selected, disabled, pending, denied, error/retry, repeated action, every status value at once |
| Container | Actual narrow/wide hosts, dense layout, nested scroll/overlay, a full-width component reused in a narrow sidebar |
| Environment | Supported themes, forced colors, zoom/text scaling including a 200% root font size, 320 px and very wide viewports, keyboard/touch, hover-only actions on touch, RTL, reduced motion |

Select relevant axes, not their Cartesian product. Render the actual imported
component with synthetic realistic data in the project's fonts, tokens and
providers: plausible values at the real limit, not random strings. Spread
different failures across the first visible rows so one screen shows several.
Change the data, not the CSS, until inspection is done. Use existing
stories/preview/test facilities first. Container width does not substitute for
viewport tests when media queries change behavior.

A read-only review must not add routes or fixtures to the user's working tree.
When a scratch harness is authorized, import the real component but use isolated
fixture data; production entrypoints must never import the harness. Track its
lifecycle and remove it afterward unless retention was requested. Do not leave
servers or temporary pages running silently. A worst-case fixture the owner
wants to keep becomes a regression fixture in the project's existing story or
test facility, never a production route.

Inspect rendered scenarios and report actual breaks. A source-only prediction
is a risk to verify, not an observed overflow or successful keyboard journey.
Grade each break by consequence: content or a control unreachable or unreadable;
visibly wrong but usable; or holding today on an assumption the data can break.
Record what held up, and list the product decisions the breaks expose (truncate
or wrap, hide or disambiguate) separately from the fixes. Map each break to a
[failure signature](#failure-signatures) before proposing CSS.

### Worst-case value shapes

Cover the shapes that apply to the component's values:

- **People**: a one-letter or two-letter name, a name made of emoji with joiners,
  surrounding whitespace, a missing name with only an email, two identical names
  (needs a disambiguator), the current user in the list, and CJK or single-word
  names whose initials cannot be derived from spaces; a generational suffix
  (Jr, III) or a lowercase particle ("van der Berg") that initials code turns into
  the wrong letters. Derive initials from
  grapheme clusters, not string index 0; fall back to an icon when no initials
  exist, and to initials when the avatar image fails to load. Size avatars with
  `object-fit: cover` and `flex-shrink: 0`.
- **Identifiers and text**: a plus-addressed email, a UUID, a long URL or path,
  a camera-style file name, a newline inside a single-line field, a string
  that looks like markup or a template, which must render literally, an
  unbroken compound word of about 30 characters, a translated label about a
  third longer than its source, and a title that is empty or only spaces,
  which leaves a zero-height heading or row.
- **Numbers**: 0, 1 and 1,000,000; a float artifact such as `0.1 + 0.2`; a
  percentage past its bounds; `null` and `NaN`; one value ten times larger than
  its siblings; a live value crossing a digit boundary (99 to 100) while
  aligned or animated; a negative amount, checked for how the minus or the
  parentheses and the color rule render; and a count in a badge that needs
  compact notation.
- **Time**: a relative time at "now", in the future and across a day or
  time-zone boundary; a zero or missing timestamp; a duration that never rolls
  up into the next unit.
- **Media**: a panoramic and a very tall image, a transparent logo on both
  themes, a dark logo on a dark surface, and a slow image with no reserved
  aspect ratio.
- **Collections**: partial data across rows, every enum status at once, a
  record whose optional sections are all empty, a dozen tags on one item (the
  row needs a limit and a count of the rest), one tag wider than its
  container, and a badge listing many weekdays or categories, which compacts
  to ranges (`Tue–Sat`, `Sun and Mon`) instead of wrapping.
- **Errors**: a failure whose message is the raw exception or server text; the
  screen shows what happened and what to do in the product's words.
- **Direction**: render the component under `dir="rtl"`. Icons that point
  along the reading direction (back, forward, disclosure) mirror; spacing and
  offsets written with [logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values)
  such as `margin-inline-start` follow; and an action placed at the end of a
  row lands on the left.

### Failure signatures

Map each observed break to its cause and the fix at the owner:

| Symptom | Cause and fix |
| --- | --- |
| Avatar, icon or badge squished | The flex item shrinks; give it a fixed box with `flex-shrink: 0` and keep badge text on one line |
| Text column pushes siblings off the row or overflows its grid cell | Flex and grid items default to `min-width: auto`; set `min-width: 0` on the text column or size the track with `minmax(0, 1fr)` |
| Email, URL or hash refuses to wrap | Use `overflow-wrap: anywhere` on that value; `word-break: break-all` splits ordinary words too |
| Trailing action pushed out of view | The middle column must yield; the action keeps its intrinsic width |
| Avatar floats mid-height beside wrapped text | Align items to the start once the text can wrap to several lines |
| Fixed-height container cuts a row mid-glyph | Add a scroll container or a fade affordance; never hide the overflow silently |
| Stacked diacritics or descenders clipped | Tight `line-height` with `overflow: hidden`; check complete text `Range` and rendered pixels per [viewport sweep](build-verification.md#sweep-a-page-across-viewports), then loosen `line-height` or remove the clip |
| Fixed-width button breaks under a translated label | Use `min-width` and let the label size the button |
| Shadow or focus ring cut to a square corner | A parent clips paint (`overflow`, `content-visibility`, `contain`); fix clearance or scroll positioning at the clipping parent rather than shrinking or insetting an approved outward ring, per [scroll geometry and edges](build-verification.md#scroll-geometry-and-edges) |
| Open picker squeezed into one track of a multi-column grid | Let the open group span the row with `grid-column: 1 / -1` |
| Long name or email runs under a trailing or floating control | `min-width: 0` on the text column, then ellipsis or a second line by the per-field rule; reserve the control's width |

Truncation decisions follow the per-field rule in
[layout, typography and color](interaction-accessibility.md#layout-typography-and-color).

## Critique the rendered composition

Inspect actual renders through the project's browser workflow or existing
Impeccable pass. For page composition, capture the opening view and relevant
scroll positions at representative wide and narrow sizes, intermediate widths
where layout changes, and applicable states, themes and real content. For a
localized issue, inspect the affected region in its actual context. These
captures are review evidence, not automated gates. Screenshots alone cannot
verify focus order, changing focus/active states, destinations, motion or
recovery. Exercise changed or reviewed behavior in a live browser, including
in-motion checks and probes where applicable, through
[build verification](build-verification.md). If fresh rendering is unavailable,
inspect supplied screenshots, name their viewport/state and freshness limits,
and keep conclusions conditional.

Choose the questions relevant to the surface:

- **Existence:** if this element or screen were removed, who would notice and
  what would they do instead? An element that exists because data was available,
  rather than because a decision needs it, is a removal candidate. When the honest
  finding is that a screen should be merged or removed, report that instead of
  polishing it.
- **Focus and hierarchy:** is the first impression coherent with the audience,
  promise and approved direction, and does initial attention match the user's
  task? Check competing emphasis, readable type and useful actions; apparent
  polish does not establish trustworthiness or product quality.
- **Content restraint:** how much interpretation is needed to understand the
  result, relationships and next action? Does each message or control add needed
  meaning? Apply [content restraint](ui-copy-and-localization.md#content-restraint)
  and preserve context, accessible feedback and recovery; fewer elements alone
  do not prove lower cognitive effort.
  For claimed fluency/usability benefits, identify the audience and distinguish
  [perception, performance and recall](behavioral-design.md#separate-perception-performance-and-recall);
  a rating or screenshot alone does not establish improved task performance.
- **Alignment and grouping:** do shared edges, spacing and proximity express
  actual relationships, including around removed elements?
- **Substance and rhythm:** does each section answer a needed question with
  enough content or evidence? Inspect both repetitive template blocks and empty
  regions created by removing decoration. Deliberate whitespace is not a defect.
- **Identity:** for public pages, does the subject-specific concept survive
  beyond the hero? Use the [specificity test](landing-pages.md#ground-the-visual-concept-in-the-subject)
  when direction is in scope; consistent operational layouts need not be novel.
- **Media and typography:** inspect relevant crops, actual loaded fonts, wrapping,
  legibility and labels. Use [imagery](imagery.md) when asset decisions are involved.
  Use [visual details](visual-details.md#display-typography-and-optical-alignment)
  when display spacing or optical alignment needs refinement.
- **Adaptation and collisions:** check relevant reading order, sticky regions,
  zoom/long text and intermediate scroll positions. Check missing media and
  disabled/reduced motion when they can hide essential content. For responsive
  or clipping changes, measure horizontal overflow on the document at the
  narrowest supported width after fonts load and after fixes; inspect clipping
  parents too, since they can hide overflow without fixing it. For appearance
  changes, inspect affected supported themes, not just the default.
- **Measurement validity:** confirm the measured state before trusting a result.
  Read the viewport width from the page, not the tool's resize response; wait
  for a hydration signal from the app rather than `readyState`; compare the
  element count with the page opened by hand, because a driver timeout can return
  a partial page without error. Zero findings with no content is a failed
  measurement, not a clean screen.
- **Data truth:** render the best and worst real records, not only empty or
  ideal fixtures, and run data-backed views with requests failing. A failed
  request painted as zero or empty is indistinguishable from a real zero; a zero
  denominator shown as `0%` claims a measurement that does not exist.

For a journey review, inspect the relevant high-effort/high-salience moments,
useful outcome and ending: is the result real, acknowledged and usable, and is
the next step clear? Use [recovery verification](build-verification.md#verify-a-recovery-path) when
interruptions or failures are in scope. Screenshots support composition
observations, not successful completion, users' remembered experience or a
peak-end effect; those need interaction and, for claims about users,
behavioral/research evidence.

For each material issue, name the screenshot, viewport/state, visible consequence
and concrete correction in the existing finding format. Diagnose rendering
causes in source after observing the result; implementation intent cannot cancel
a visible defect. Distinguish broken access or an adopted contract from a taste
preference. Aesthetic scores and counts of ornaments are not usability or sales
evidence, and generic no-gradient/no-border rules do not override the brief.

When implementation is authorized, fix the highest-consequence causes first
and inspect affected states again. Use the existing inspection loop instead of
starting another. Continue while evidence shows material defects within scope;
keep effective choices and stop when the requested outcome is evidenced or the
remaining differences are optional preferences. Report any unresolved defect
or missing evidence rather than calling it a pass. A read-only review stops at
findings.

### Hero-first checkpoint

If the opening establishes a new public page's argument or identity, preview it
at representative sizes while changing direction is still cheap. Ask what the
visual adds beyond the copy: evidence, explanation, orientation or a recognizable
tone can all be useful. If it adds none of these or hides the task, simplify it.
Also inspect the transition into the next decision; the hero need not contain
the whole argument.

### Fresh-context visual review

An independent look helps when familiarity obscures first impressions, without
requiring another agent or pass. **Unanchor judgment first:** inspect the render
and record specificity, hierarchy, cognitive load (`<= 4` simultaneous decision
points per choice region) and **craft before boldness** (aligned nav/column
edges, untruncated primary values, uncluttered first fold, contrast intact over
textures—weak craft sinks bold direction) *before* reading builder notes, source
or automated linter output; reconcile automated alerts afterward and note false
positives. Track three composition checks—**Seen before** (template convergence),
**Clean** (elements without a job or empty scroll screens) and **Carried**
(visual concept surviving past the hero)—then compare with the brief. Recapture
blank, partial, unhydrated or failed-asset views first. Name one effective
choice to preserve during substantial repair so fixes do not dilute what works.
This checks composition, not interaction or
[fidelity to a binding design](build-verification.md#compare-a-render-with-a-binding-design).

## Repair a generated-looking screen

Use for an explicit request to repair, polish or de-template a whole screen.
A review alone stops at findings. A narrow label, control or motion fix keeps its
affected contracts and consumers; it does not start this whole-screen sequence.
This workflow adapts Enmera's agent guidance; its [MIT notice](../licenses/enmera-ai-design-check.txt)
is retained. It uses the project's preview/browser workflow, not an external
design checker, token generator, editor hook or finding-count target.

1. **Keep a trustworthy before state.** Retain comparable screenshots, taken as
   [review evidence](#critique-the-rendered-composition), and the relevant source
   state outside production routes/assets. Record scope, viewport, theme and state. Include reachable open
   menus and pending/error states where affected so a cleaner default frame
   cannot hide lost content or behavior.
2. **Diagnose the rendered cause.** Use [rendered critique](#critique-the-rendered-composition)
   and [generated defaults](#check-generated-interface-defaults), then trace the
   owners. When spacing, alignment or shape drifts, record actual gaps, padding,
   row heights, edges and radii for comparable roles. Match the adopted scale and
   explain intentional differences; numerical equality and a universal 4 px grid
   are not goals. Rank access and task/trust failures before decoration.
3. **State the repair brief.** Briefly recover the user's job, the screen's
   supported promise or outcome, the real content/result that demonstrates it,
   and what must stay: brand, wording, data, actions, destinations and behavior.
   Reuse existing product/design context, including Impeccable's direction; do
   not create a parallel brief file or reopen settled art direction. Resolve a
   consequential missing choice before changing it; an authorized repair needs
   no additional approval ritual.
4. **Repair by consequence across the affected screen.** Apply the relevant
   passes below at existing owners rather than finishing one decorative tile
   while the same cause remains elsewhere. Follow actual dependencies; the
   passes are a priority guide, not a requirement to modify every layer.

   | Pass | Required decision |
   | --- | --- |
   | Access and task truth | Preserve readable content, focus/input access and usable narrow layouts; verify that figures, status and feedback match actual state using [interaction](interaction-accessibility.md) and [component contracts](components.md). |
   | Wording and hierarchy | Keep approved meaning, labels, numbers and comparisons accurate; change copy only within authorized scope. Prioritize the task's action and distinguish useful context from repetition. |
   | Shared rhythm and treatment | Resolve measured spacing/type/shape drift at the owning tokens, component or recipe through [shared ownership](shared-ui-patterns.md#ownership-contract); preserve real variants and local placement. |
   | Composition and product evidence | Keep operational conventions familiar. For public-page proof, use the subject's real output through [landing-page composition](landing-pages.md#ground-the-visual-concept-in-the-subject), [imagery](imagery.md) or a [useful demonstration](landing-pages.md#demonstrate-value-through-a-useful-interaction); a static example can suffice. |
   | Decoration and movement | Retain working brand treatments and meaningful interactions; simplify only what obscures the task or evidence. Use [motion](motion.md) when movement helps; animation and showcase stages are not prerequisites for a convincing page. |

5. **Compare what must survive.** For an existing form or flow, use the
   [parity table](#prove-redesign-parity). Check before/after wording, names, figures,
   links, section/reading order and features, including controls revealed only
   after interaction. Preserve them unless their change was requested or is
   needed to fix the stated defect. Repair proof and announcement elements
   (customer logos, testimonials, figures, a launch pill) instead of removing
   them quietly: a claim the project cannot verify stays as written and goes to
   the owner as an open item, and content known to be invented comes out with
   the report naming it and asking for the real input, using the
   [missing-fact placeholder](copywriting.md#decline-claims-with-an-unlock-path)
   where its slot remains. Keep the approved identity; if a brand
   treatment conflicts with accessibility, show the measured conflict and resolve
   a supported accessible treatment rather than freezing a known access failure
   or silently rebranding. Adapt reference techniques to this product instead of
   importing the reference's copy, palette, layout sequence or showcase object.
6. **Prove the correction in the same loop.** Reinspect corresponding
   states/themes and wide/narrow layouts, with long supported-language content
   where relevant. Exercise changed actions, keyboard access and failure recovery;
   fit content by wrapping, stacking or intentional contained scrolling, not by
   shrinking essential text, removing data or clipping overflow. Use the same
   [rendered critique](#critique-the-rendered-composition) pass and applicable
   [recovery evidence](build-verification.md#verify-a-recovery-path), not a
   second polish loop. Report concrete before/after consequences and what was
   preserved, together with checks and remaining gaps; a lower issue count is
   not proof of better design.

A screen without material defects need not be redesigned. Keep sound choices
and stop once the requested corrections are evidenced; report any unavailable
rendering or unresolved decision without claiming a visual or behavioral pass.

### Calibrate intensity without redesigning

For targeted requests to boost, calm or simplify without reopening layout or
brand direction:

- **Amplify:** keep sovereign scope (untouched regions stay put; stay inside
  existing palette, type and primitives unless authorized). Flat sections
  usually underuse the system's range—display scale, structural motifs or
  density contrast. Make **one decisive gesture** and quiet the rest; boosting
  everything flattens it again. Run the **skeleton test**: drop copy mentally
  and confirm geometry and hierarchy still convey the section's role and weight.
- **Calm:** name the exact noise source (saturation, extreme contrast, competing
  heavy weights, uniform scale or busy motion) and dial it down without
  sterilizing character—calm is neither monochrome nor uniformly small.
- **Distill:** clear obstacles to the main task (duplicate actions, redundant
  variants, nested boxes substituting for proximity) without hiding function,
  cues or access.
- **2nd-pass subtractive polish:** when refining a working screen, add no new
  badges, cards, icons or ornaments—only tighten alignment, rhythm and contrast,
  or remove superfluous chrome.

## Prove redesign parity

Before redesigning or replacing an existing form, flow or screen that users rely on,
prove that nothing is lost silently. Why: a redesign judged by how it looks
drops fields, validation and help text that nobody notices until users need them.

**Name the redesign depth first:**

- **`polish`:** layout and visual system stay; fix only defects, states, contrast,
  motion and token drift, and report structural flaws as recommendations instead
  of rebuilding.
- **`restyle`:** layout stays; visual system changes (color, type, radius,
  elevation, controls).
- **`full`:** content and wiring stay; visual system and composition change.

Depths do not blend: a `polish` pass that concludes the concept is wrong
recommends a `full` redesign rather than smuggling one in.

1. **Inventory from the code.** List every field, control, validation rule,
   help or error text, state (empty, pending, error, disabled) and conditional
   branch, each with its `path:line`. Derive it from source, not from a
   screenshot, which shows only one state. Separate what must survive into two
   tiers:
   - **Hard parity (wiring):** links, form fields, hidden inputs and submits,
     event handlers, test and analytics hooks (`data-testid`, `data-track*`,
     `data-analytics*`), `<script src>`, JS-queried DOM selectors and the
     `[hidden]` CSS guard.
   - **Soft parity (content):** headings, numeric figures, image sources, element
     IDs and `> 40%` total word-count drops.
   For static or rendered HTML snapshots, the optional zero-dependency helper
   [`check-redesign-parity.mjs`](../scripts/check-redesign-parity.mjs) can
   capture and compare that inventory.
2. **Render both.** Show the current and the proposed version side by side in
   matching states, viewport and theme. When no visual-diff tool exists, a
   disposable local side-by-side HTML diff view helps before/after inspection.
   When rendering is unavailable, say so and compare source states.
3. **Include a parity table** for a substantial redesign, or track the affected
   items directly for a localized change. Mark each item kept, moved, changed
   or removed, with the reason. Lead with removals; an unapproved removal
   outside the authorized scope needs the owner's decision, not silent omission.
4. **Keep the scope.** Change only what the stated depth and problem require.
5. **Ask: "What did the old page do better?"** Every post-redesign review must
   answer this explicitly—listing anything a visitor could do, read or find
   before that is harder now—before calling the redesign ready.

Use the current shipped anatomy, behavior and component owners as the baseline
for an existing surface, not an archived mockup. Check history when a recent
migration or an unclear source makes the baseline uncertain. An authorized
concept may depart from that baseline; mark what changes and why so a proposal
cannot roll back shipped behavior unnoticed. Label genuinely new requested
surfaces as new. Scale the inventory to the affected region; a substantial
redesign needs the full procedure above.

During a legacy or structural migration, **never change architecture, UI
behavior and backend APIs simultaneously**. Preserve functional equivalence
first in vertical slices that keep the existing product runnable, then modernize
or optimize in a separate step.

Check: every inventory row has a status, no hard-parity wiring is broken, no
item is missing from the new version without appearing in the removals list, and
"What did the old page do better?" is answered.

## Check generated-interface defaults

Treat familiar generated patterns as diagnostic leads, not defects just because
they appear. Compare with approved direction and the project's tokens, then name
the actual consequence in the affected state. For example:

| Signal | What to check |
| --- | --- |
| Hover enlarges a tile or reveals its best state | Does it cover a neighbor, hide a necessary control from touch/keyboard, or ignore reduced motion? Keep useful content reachable; the right visual feedback depends on the context. |
| `transition: all` on interactive or layout elements | Animates unintended layout or paint properties; list the specific animated properties and follow [motion](motion.md). |
| Accents, edge stripes, badges, translucency or colored values everywhere | Can readers still distinguish real status, emphasis and layer? Keep an established cue that carries meaning; repair a measured contrast or compositing problem, not a style in isolation. |
| Emphasis token used for hover fills, borders or chrome | Dilutes real emphasis into noise; verify the token's role and use the neutral hover/border role from [shared owners](shared-ui-patterns.md#ownership-contract). |
| Monospace font used for currency or ordinary numbers | Clashes with the type system and reads like a terminal unless code/ID alignment is intended; use tabular figures (`tabular-nums`) in the body font and reserve monospace for IDs and code. |
| Four or more opacity tiers of one color in a block | Hierarchy by ad-hoc alpha steps is untokenized color that drifts across themes; replace with two or three explicit semantic text/surface tokens. |
| Pointer-cursor mismatch: non-interactive elements with `cursor: pointer`, or clickable controls missing it | Static elements promise an action that does not exist, or a CSS reset strips affordance from real controls; restrict `cursor: pointer` to interactive roles at the shared owner. |
| Redundant dividers between blocks that spacing already separates | Visual noise doing spacing's job; rely on whitespace and alignment, reserving lines for tables and dense lists. |
| Arrows or hand-drawn symbols repeated on actions | Are they needed for direction, disclosure or destination? Keep meaningful marks, silence decorative duplicates for assistive technology and prefer existing icons where they fit. |
| Single highlighted/italic headline word, `A · B · C` dot chains, `WORD — fragment` labels or `//` kickers | Common 2026 template tells—always diagnostic, overridden by an approved brand contract; otherwise replace with plain labels or real structural hierarchy. |
| Reflexive `→` on controls, Unicode-as-icon (`▣`, `◊`) or isolated side accent bars on rounded boxes | Ornamental defaults that blur affordance and icon consistency unless contracted by the brand; keep arrows for real direction/disclosure, use the icon set and drop non-semantic edge bars. |
| Showcase in a fake frame, with `"hover me"` captions or stacked variations | Chrome and instructions obscure the piece; show one clear specimen with a quiet selector when variants are needed. |
| Title, intro and label repeat; two entry points look identical | Is there a real difference in scope or destination? Make it visible or use one entry point; do not discard needed context. |
| A pending row collapses, an overlay clips its label or every item looks active | Exercise the real state and repair the sizing, clipping or selection owner. Check [loading states](performance.md#skeletons-and-loading-states) or [shared owners](shared-ui-patterns.md#ownership-contract) as relevant. |
| Default favicon/title, `href="#"`, placeholder domains or invented contact details on a public page | Verify launch content and destinations. Use the owner's real material and the [launch readiness](technical-seo.md#check-public-launch-readiness) check where applicable. |

A pattern can be right in one context and wrong in another: a translucent
photo caption can preserve composition while an identical operational treatment
makes labels hard to read over variable data. Report the harmed task or contract,
not a count of translucent boxes. See
[public-page examples](landing-pages.md#question-generated-marketing-defaults).

## Consolidate findings

Each finding includes location, evidence, user consequence, and the smallest
correction. Reuse findings cite the existing owner and the competing usage.
Deduplicate and merge findings that share the same root cause across files or
review batches, citing affected locations under one entry; fix the shared source
where appropriate.
For a large target, rank shared shells, primitives and containers by consumers
affected times findings before fixing pages: one wrong owner produces many
identical leaf findings that point at the wrong file.

Classify every finding into one of three tiers and rank by impact within them:

- **Floor (non-waivable):** accessibility, correctness, claim/data honesty and
  broken states or wiring (task blockers, loss of essential access/information,
  data loss, off-screen focus, clipped active/selected/focus states or a state
  change that loses the user's place). A jump that violates an explicit
  interaction contract also belongs here. Never waived for taste.
- **Default (context-dependent):** evidenced friction in comprehension,
  orientation or efficiency, including abrupt layer, layout or step changes
  without a task-specific reason for instant feedback and problems exposed by
  [generated-interface patterns](#check-generated-interface-defaults).
  Distinguish an actual problem from a justified tradeoff; project conventions
  and surface-specific evidence outweigh generic heuristics. A repeated,
  intentional exception may warrant an agreed house rule through
  [learn from corrections](learn-from-corrections.md).
- **Finish (non-blocking craft detail):** typographic polish, micro-alignment
  and minor spacing refinements. Report these clearly without inflating blocking
  severity.

When sequencing batch polish fixes, triage in five layers: (1) access, task or
data-loss blockers, (2) missing states, (3) flow, hierarchy and system drift,
(4) visual or motion inconsistencies, (5) code and asset cleanup. Tag each
drift cause—`missing token`, `one-off bypass`, `conceptual mismatch` or
`local defect`—so repairs land at the owning layer.

Distinguish contract violations from optional improvements and personal taste.
For a change review, classify introduced, regression and pre-existing issues;
keep unrelated pre-existing work out of the change verdict.
Match the closing verdict to the review mode: a change review can state merge or
ship readiness for the diff, whereas a targeted or broader audit gives a risk
and priority assessment highlighting blocking defects rather than claiming merge
readiness for unrelated work.

Return a compact report: review mode, inspected scope (labeled partial with
remaining modules when incomplete), briefly identified applied guidance,
prioritized findings, justified differences, checks performed and gaps, including
uninspected scope. Coverage can be verified, source-only, or not inspected. A
clean result means no confirmed findings in that scope, not blanket product
approval. Evidence collection failures are limitations, not defects in the UI.
Use the repository's report when one already exists; no separate guidance ledger
is needed.

When a QA round produces several captures, especially before and after pairs,
clear stale captures before retaking and keep them in the project's gitignored
QA directory (proposing one when none exists) so they outlive a temporary
folder. Offer a self-contained HTML index beside them: before and after side by
side for each finding, the finding's tier (Floor, Default or Finish) as a badge,
and a click that opens the full-size image. Inspect focused/active captures at
native resolution and embedded gallery images at 100% plus zoom—image decoding
proves file integrity, not visual correctness. It links the images by relative
path and loads nothing from the network. It serves the owner's review; commit it
only when asked.

Review alone does not authorize fixes. When fixes are requested, repair the
owning cause, recheck failing states and relevant consumers, and update affected
map entries. Close with a **Verdict Pass** against fresh evidence, rating each
addressed item `resolved`, `partial` or `unresolved` (author notes do not count;
mechanical pixel tweaks that leave the underlying quality defect intact are at
most `partial`), check the batch for regressions, and state explicitly that
sign-off covers only the fixed items—not a fresh audit of untouched surfaces.

## Commercial findings

For a commercial review, lead with the intended outcome, audience and inspected
business evidence or path. Use [commercial strategy](commercial-strategy.md) when
the objective or constraint is in question; use the specialty that owns the
actual barrier. Present one prioritized report rather than separate visual and
commercial verdicts. Each actionable item contains:

- **Location and evidence:** the segment, offer, channel, sales stage, element
  or step, observed problem and source;
  label source-only or uninspected behavior explicitly.
- **Commercial consequence:** how the barrier could affect qualified demand,
  activation, purchase or retained revenue; distinguish inference from measured loss.
- **Concrete change:** a specific correction or variant and why it addresses
  this audience's barrier. Respect actual claims, terms and implementation scope.
- **Priority and effort:** affected volume when known, consequence, evidence
  strength and implementation effort. Explain the order without invented lift
  percentages or numerical scoring unsupported by inputs.
- **Validation:** a success metric and suitable observation, research or
  experiment; add functional checks when an interface or implementation is affected.

Surface access and task blockers first; rank remaining opportunities against the
commercial objective. Separate observed defects, hypotheses to test and optional
polish. Missing analytics limits commercial certainty but does not block a useful
review. End with what to do first and the material evidence still missing, rather
than presenting a generic checklist or claiming an aesthetic change will sell more.

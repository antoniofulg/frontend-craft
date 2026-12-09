# Interface and commercial review

Read for reviews of a page, component, flow, change, or consistency; also for
authorized whole-screen repair and focused component stress inspection.
For standalone strategy, offer or sales reviews, use commercial findings below
and [growth and sales](growth-sales.md); component tracing and rendering apply
only when an interface is part of the requested scope.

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

State the selected mode, target scope, exclusions and any unreviewed areas up
front. Reading callers for context or running project-wide lint, typecheck or
test commands does not count as manual review of untouched files. When batch or
time limits leave modules uninspected, label the pass partial and list the
remaining modules.

Before choosing review criteria, discover and read available project surface,
product and design guidance, including an existing onboarding philosophy when
onboarding is in scope. Follow actual project links/paths and reuse context
already established, including Impeccable's resolved documents; do not repeat
setup, require a nonexistent document or invent its location. Use adopted
constraints to assess the surface, and label material gaps or conflicts.

Trace changed components into actual consumers, prioritizing those with affected
variants and states. Shared shells/tokens can warrant broader sampling. Record
which consumers were traced and which remained outside the inspected scope.

Classify each inspected region by its job: acquisition (a visitor who is not yet
a customer), repeated work (a task done daily), reading (docs, help, long-form)
or trust (money, permissions, identity or destructive actions). Classify by
region, not file: a billing row inside a listing is a trust region. Emphasis and
persuasion suited to acquisition slow repeated work and bury reading content;
density suited to repeated work can under-explain a trust decision. Repeated-work
surfaces keep their established kit unless a redesign was requested. For each element in scope, name what it helps the user understand,
decide, do or recover from, or the business result it affects. An element that
names nothing is a removal candidate under
[content restraint](interaction-accessibility.md#content-restraint).

Read the removed and added sides of a diff. A lost focus cue or disabled state
may be a regression even when the final screenshot looks clean. Check for a
replacement elsewhere in the change before reporting the removal as a defect.

## Apply only relevant lenses

Select cumulatively: identify every named surface/journey, then every requested
review lens, and read each matching reference below. Generic review is not a
substitute for a surface owner. Landing-page and onboarding reviews always use
their respective surface rows; visual/conversion and commercial lenses add their
overlays. A mixed review covers both surfaces and all requested lenses.
Cumulative means covering applicable routes, not reading every reference in full.
Follow further pointers when their conditions apply; broaden when a finding
exposes another relevant contract.
Narrow heading, copy, motion or control repairs use only affected contracts;
they do not trigger a whole-funnel audit or unrelated market, roadmap or retention
guidance.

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
| Redundant copy, duplicated feedback or unnecessary controls | [content restraint](interaction-accessibility.md#content-restraint) |
| History, drafts and restored-page freshness | [navigation resilience](interaction-accessibility.md#navigation-and-draft-resilience) |
| Client security boundaries, XSS/open-redirect sinks, browser storage, CSP/CSRF, uploads, third-party scripts or dependency triage | [security](security.md) |
| Localized amounts/messages and calendar/time-zone values | [locale-sensitive values](interaction-accessibility.md#locale-sensitive-values-and-messages) |
| Matching a design supplied with the request, state by state | [binding design comparison](#compare-a-render-with-a-binding-design) |
| Motion, timing, interruption and reduced motion | [motion](motion.md) |
| Landing-page review: visitor decision path, including visual-only reviews | [landing pages](landing-pages.md) |
| Marketing wording, brand voice, naturalness or stale commercial copy | [marketing copy](copywriting.md#write-edit-and-refresh-marketing-copy) |
| Public indexing, SSR content, metadata, canonical/discovery URLs and response policies | [technical SEO and discovery](technical-seo.md) |
| Media selection, representation, provenance, crops and delivery | [imagery](imagery.md) |
| Commercial review or objective, audience, persuasion and growth priorities | [commercial strategy](commercial-strategy.md) |
| Business constraint, offer, sales process and full strategic audit | [growth and sales](growth-sales.md) |
| Visual/conversion review of landing pages or onboarding; commercial hierarchy, proof imagery, pricing emphasis and success feedback | [commercial visuals](commercial-visuals.md) |
| Purchase/lead completion, perceived effort, trust or payment outcome recovery | [checkout and forms](checkout.md) |
| Dashboard decisions, context and role-specific actions | [dashboards](dashboards.md) |
| Feature scope, adoption and differentiation | [product strategy](product-strategy.md) |
| Audience fit, channels and sales motion | [positioning and distribution](positioning-distribution.md) |
| Defaults, framing, confidence, halo effect, cognitive load/fluency, peak-end, change resistance or service-recovery claims | [behavioral design](behavioral-design.md) |
| Rendered QA of a wizard, onboarding, checkout or any flow with steps, tabs or modes | [every step of a multi-step flow](#every-step-of-a-multi-step-flow) |
| Onboarding review: first-useful-result philosophy, guidance/pattern choice and path to value, even without analytics | [activation](activation.md) |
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

Use the project's correctness/security/performance workflow for concerns outside
these lenses. Name a material concern and its owner rather than claiming a full
technical audit. If slowness matters, load the performance reference and measure
under stated conditions before reporting a performance failure.

If the project workflow delegates review, pass the exact slice, applicable
constraints and relevant surface/lens file paths and sections, with readable
content or access. Use the host's actual inheritance behavior; supply missing
context rather than assuming the parent's reads transfer. Reviewers return
source-linked findings and inspection gaps, not just a completed task label.
The coordinator checks combined coverage of every requested surface/lens and
reports evidence gaps. Delegation is optional, not a required review round.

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
| Stacked diacritics or descenders clipped | Tight `line-height` with `overflow: hidden`; loosen one or remove the clip |
| Fixed-width button breaks under a translated label | Use `min-width` and let the label size the button |
| Shadow or focus ring cut to a square corner | A parent clips paint (`overflow`, `content-visibility`, `contain`); pad the clipping parent or move the clip inward, per [scroll geometry and edges](#scroll-geometry-and-edges) |
| Open picker squeezed into one track of a multi-column grid | Let the open group span the row with `grid-column: 1 / -1` |
| Long name or email runs under a trailing or floating control | `min-width: 0` on the text column, then ellipsis or a second line by the per-field rule; reserve the control's width |

Truncation decisions follow the per-field rule in
[layout, typography and color](interaction-accessibility.md#layout-typography-and-color).

## Critique the rendered composition

For page creation, visual refinement or a visual review, inspect screenshots of
the actual rendered page through the existing browser/Impeccable pass: the
opening view and relevant full-page or scroll-position views at a wide and narrow
viewport, intermediate widths where the layout changes, and project-supported
sizes, states, themes and representative content. Rendered screenshots are
inspection evidence for this review. Take them with the browser workflow and
don't encode them as automated tests or gate steps. Automated proof follows the
project's test contract. A screenshot alone cannot verify focus order, destinations, submission or motion;
exercise relevant behavior separately. If fresh rendering is unavailable, inspect
supplied screenshots and report their viewport/state and freshness limits. Keep
conclusions conditional where actual rendered evidence is missing.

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
  meaning? Apply [content restraint](interaction-accessibility.md#content-restraint)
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
- **Adaptation and collisions:** check mobile reading order, sticky regions,
  zoom/long text, horizontal clipping and intermediate scroll positions. Check
  missing media and disabled/reduced motion when they can hide essential content.
  Measure horizontal overflow on the document, not one element, at the narrowest
  supported viewport after fonts load, and again after each fix; a clipping parent
  can hide an element's overflow or cut its text. Check every supported theme,
  especially the one the team uses least.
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
the next step clear? Use [recovery verification](#verify-a-recovery-path) when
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

When implementation is authorized, fix the highest-consequence causes first,
normally the top three material issues from the pass, then inspect affected
states again. Coordinate with the existing polish loop; do not start a second
one. Stop when the relevant issues are resolved or only optional preferences
remain. Limit open-ended aesthetic iteration to three rounds; report material
issues still unresolved, without treating the limit as a pass. A read-only review
ends with findings and does not enter the fix loop.

### Hero-first checkpoint

Optional for new public pages and full redesigns: inspect the opening viewport
(`375×812`, `1280×800`, `1440×900`, `1920×1080`) before building below-the-fold
sections, while weak hierarchy or generic framing is still cheap to replace.
Apply the **delete the visual in your head** test: if the hero communicates the
exact same thing without its visual, that visual is decorative or too weak and
needs to carry real subject evidence before you build the rest of the page.

### Fresh-context visual review

Optional complement to [binding design comparison](#compare-a-render-with-a-binding-design)
when an independent visual check is helpful and the host can start a fresh
reviewer without builder context or source code:

- **Blind comprehension opener:** before reading the brief, the fresh reviewer
  writes two lines from the captures alone—*what the page is about* and *the one
  thing a visitor remembers*—then checks **Seen before** (template convergence),
  **Clean** (elements without a job or empty scroll screens) and **Carried**
  (whether the visual idea survives past the hero).
- **Four-state verdict (`recapture | rebuild | fix | ship`):** `recapture` (blank
  frame, unhydrated view, broken image or HTTP `>= 400` font/CSS fallback)
  invalidates the evidence and does not burn a review or fix round. After fixes,
  re-invoke the fresh reviewer only on `rebuild` or Floor/blocking defects;
  otherwise the builder self-scores each fix against recaptures as `resolved`,
  `partial` or `unresolved`.
- **Closing anti-dilution line:** end the critique with one line naming **what
  must not be diluted while fixing** so repair passes do not sand away what
  already works.

## Sweep a page across viewports

Use for "review this page on every screen size", "check small viewports", "find
overlapping or cut elements" or "is this page responsive". It extends the rendered
critique with measurement; do not start a second review loop.

1. **Pick widths from the page's own breakpoints, plus the edges:** the smallest
   supported phone, each side of every breakpoint in the CSS, and one very wide
   screen (a typical run is 8 to 11 widths). Alternate light and dark across the
   widths instead of doubling the run. Emulate touch on the narrow ones. Add
   another axis only when it changes what the page draws (signed in versus
   signed out, a reduced-effects mode): run the full set of widths on one base
   combination and each extra axis at the narrowest and the widest width, not
   every width times every axis.
2. **Visit as a visitor would.** Load, wait for the app's interactive signal, then
   scroll the whole page in steps of about 60% of the viewport height with a short
   pause, so reveals, lazy sections and embedded frames mount. Let the page settle
   before measuring.
3. **Measure in the page, and in every same-origin frame** using the project's
   existing browser, Playwright or DevTools pass (no extra dependency). Apply
   [measurement validity](#critique-the-rendered-composition) first, then run one
   script returning findings as data per viewport:
   - **Capture validity (`recapture`):** verify `img.complete && img.naturalWidth > 0`
     on visible images and flag failed font or stylesheet requests (HTTP `>= 400`
     or request failure); reject and retake captures rendered with broken media
     or fallback fonts.
   - **Overflow, occlusion and stuck-hidden text:** horizontal scroll (document
     `scrollWidth` minus viewport width); boxes past a side edge that no ancestor
     clips; text cut by its own box (excluding intended ellipsis and line clamps);
     text boxes on top of each other (neither contains the other, shared area at
     least a quarter of the smaller); containers that cut content vertically;
     `document.elementsFromPoint` spot-checks confirming non-sticky elements,
     images or pseudo-elements do not paint over text; large blocks of body text
     stuck at `opacity: 0` after load and scroll; and console or page errors.
   - **Mobile content-loss, off-screen tables and wrapping:** compare visible
     non-nav content between wide desktop (`1440px`) and phone (`375px`) so
     substantial copy is not silently hidden on mobile; flag tables opening with
     multiple columns pushed off-screen; check `Range.getClientRects()` (or
     rendered line count) at intermediate widths (`768`, `1024`, `1280`) to catch
     buttons or primary nav links wrapping onto 2+ lines; and flag touch targets
     under 40 px on narrow viewports only.
   - **Rendered typography and spacing:** overly wide lines (`> ~88ch` across
     `>= 3` lines) or narrow text slivers (`< 8 × fontSize` across `>= 4` lines);
     heading proximity inversion (heading closer to the preceding section than its
     own content); cramped boxes (text `< max(8px, 0.5em)` from a container edge
     or `< 8px` from a phone edge); straining text (`< 12px` running, `< 11px`
     functional, or `< 1.3` multi-line `line-height`); and single-item orphan rows
     on multi-column grids.
   - **Focus, control and pixel-behind contrast:** Tab interactive controls to
     verify a visible style delta and `>= 3:1` focus-ring contrast against
     adjacent pixels, plus `>= 3:1` border or fill contrast on form controls
     (`<input>`, `<textarea>`, `<select>`); wherever text sits over a photo or
     gradient, verify contrast against actual rendered pixels rather than CSS
     token math alone.
   On narrow widths with text fields, also list fixed or sticky bottom actions:
   emulation never opens a software keyboard, so check them in code against the
   keyboard row of [mobile web](interaction-accessibility.md#mobile-web).
4. **Capture each section**, at up to five scroll positions for tall ones, and have
   the images read by a reviewer. Numbers find what the eye misses (a 3 px
   overflow); images find what numbers miss (an empty block, a line through an icon).
5. **Triage every finding:** fix now; record for later (issue, width and capture);
   or dismiss as an artefact with the measurement that proves it.
6. **Prove a suspicious finding before fixing it.** Capture artefacts look like
   defects: a sticky header "covering" a section top when the shot was taken at the
   section top rather than at scroll 0, an element caught mid-transition, an active
   nav item that a programmatic jump does not move like a real scroll. Measure the
   element's box in the state a visitor sees, settled. A frame taken mid-transition
   on purpose is evidence, not an artefact: judge it under
   [scroll-driven state changes](#scroll-driven-state-changes).
7. **Fix at the owning stylesheet or component**, then re-capture only the widths
   the fix touches.
8. **Bound it:** one sweep, one batch of fixes, one confirming round. One browser at
   a time, viewports in sequence, closed in `finally`. Read-only unless fixes are
   authorized.
9. **Report four lists:** fixed, recorded for later, dismissed with the reason, and
   not checked (other browser engines, real devices, the open keyboard). Name the
   engine that ran.

### Every step of a multi-step flow

Applies when the target is a wizard, onboarding, checkout or any surface with
steps, tabs or modes. Defects collect in the steps a first pass reaches least:
the later ones, the optional ones and the ones reached only through a branch.

1. **List the steps from the source.** Before measuring, list every step `1..N`
   and each branch-only step from the flow's definition, not from what a first
   pass happened to reach.
2. **Fill one row per step.** Columns: narrowest width, widest width and, when
   the product ships more than one language, a second locale. Run the
   measurements of step 3 above on each cell, with one width in light and the
   other in dark. Run the second locale at the narrowest and the widest width,
   as for any extra axis: longer strings truncate, and a hardcoded string shows
   up as a second language on the screen.
3. **Read each step's accessible text once** in the accessibility tree: visually
   hidden text that repeats the visible text ("/mo per month") is a finding.
4. **Compare the surfaces that show the same state.** On each step, the step
   number, the count and the values agree in every surface that shows them: a
   side summary, the stepper, a sticky bar and the review screen. The strings
   themselves follow [copy follows the flow state](#copy-follows-the-flow-state).

Done when every cell holds a capture or `not checked` with its reason. A step
counts as checked only when it was rendered; sharing a layout with a checked
step does not cover it.

## Compare a render with a binding design

Use when a design came with the request (a mockup, frame, capture or live page)
and the built screen must match it. [Rendered critique](#critique-the-rendered-composition)
asks whether a screen is good; this asks whether it is the design. Run both when
both apply. Why: a screen can pass critique, tests and a quick look while it
overflows at the design's width or drops a control the design draws, because
nobody compared the two element by element. The pictures here are review
evidence too, not automated tests or gate steps.

**Decide what binds.** A design supplied with the request binds unless the user
called it inspiration, and only the user changes it. Removing, renaming or
departing from something it draws is asked, not decided while building. Before
judging, list every departure the user approved; that list is the only accepted
difference.

A design binds visual language only: layout, anatomy, type, tokens and motion.
It does not bind content. Data, copy, brand marks and which controls and views
exist belong to their owners: runtime truth, the copy authority, the brand
inventory and the surfaces already shipped. A placeholder, demo figure or
omission in a mockup is never an instruction. Resolve it toward the owner and
list the difference as an authorized one. Why: a mockup is lossy, and treating
every pixel as binding turns stand-in art into brand inventory and omissions
into deletions. Artwork from a design never extends a shared brand primitive
with a variant that reproduces it.

**Capture each state the design draws, at its size.** Take one picture per
state from a browser window whose size is the design's pixel size over its
scale: a 2880 × 1800 frame exported at 2× needs a 1440 × 900 window. Never
capture a wider window and resize the image: the page at the design's width
lays out differently, and the resized picture hides it. Text gives a resize
away: compare a label both images contain, and if the picture's is smaller,
retake it. A picture must show its whole state; when part of it is cropped or
scrolled away, retake it before judging. Judge only the states a design draws,
each picture against its own state: what belongs to another state, or the
click that led here, is not missing from this one. Other states, and existing
screens the change leaves alone, are proven by tests or by exercising them,
with no picture and no judge.

**Give the judgement to someone who did not build it.** When the host can start
a subagent, a fresh one judges. It receives the design, the pictures and the
departures list. It does not receive the code, the diff or the builder's notes:
they carry the builder's reasoning and explain a difference away instead of
reporting it. It judges the files it was given and does not open the app or take
new captures. Without a subagent, the builder judges the same inputs before
rereading source and reports that the judge was not independent.

**Write the inventory first; it is the judgement.** Before comparing, walk the
design and give everything visible its own row: every region and how its
contents are laid out, every control, every piece of text down to single
labels, and every chip, status mark, rule and legend entry. Then compare row by
row, with the departures list applied, recording `same` or `differs`; a
`differs` row also records what the picture shows in its place.

| Kind | `differs` when |
| --- | --- |
| Controls | the picture lacks a control from the design, or has an extra one |
| Arrangement | regions are added, missing, moved or nested differently |
| Copy | fixed text in the design reads differently; text that depends on when the picture was taken, such as today's date, does not count |
| Drawing | an element takes another form: a different rule, border or badge, bar shape, or meter or form layout |
| Render | content collides, is clipped, falls outside the window or cannot be read, or a component appears that the app uses nowhere else |

Small gaps in spacing, color shade or font weight do not make a row
`differs`; write them as a note beside `same`. A single `differs` row is enough
for the screen to diverge; with none, it matches. Fixes follow the rows, and
only the rows, so anything left off the inventory escapes the comparison
entirely: a short inventory is a short judgement. Report each picture with the
commit it was taken at, its verdict and its rows:

| Element | Result | Picture draws |
| --- | --- | --- |
| header: title `Billing`, close button on the right | same | |
| card form: number, expiry and CVC on one row | differs | expiry and CVC on a second row |
| `Update card` button, filled, under the form | differs | outlined button |

**One more round, then the user.** A verdict describes the commit the pictures
came from and no later one, so a fix pass that changes code needs a second
round. Retake every picture
at the new commit. The same judge, or a fresh one given the first inventory,
reopens only the `differs` rows and marks each again; a `same` row that the new
picture visibly breaks becomes `differs (regression)`. Rows that passed are not
judged again and no new rows join. There is no third round: report what still
differs to the user, with its rows, instead of iterating. These two rounds
measure fidelity; they are separate from, and not counted in, the critique's
aesthetic iteration limit.

After the judgement, diagnose each differing row's cause in source, as in
[rendered critique](#critique-the-rendered-composition); keeping the code from
the judge applies to judging, not to fixing.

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
   shrinking essential text, removing data or clipping overflow. Follow the
   existing [critique iteration limit](#critique-the-rendered-composition) and
   [recovery evidence](#verify-a-recovery-path), not a second polish loop. Report
   concrete before/after consequences and what was preserved, together with
   checks and remaining gaps; a lower issue count is not proof of better design.

A screen without material defects need not be redesigned. Keep sound choices
and stop once the requested corrections are evidenced; report any unavailable
rendering or unresolved decision without claiming a visual or behavioral pass.

## Check a build before delivery

Run this checklist on the elements a build adds or alters, and on interface
reviews, for the applicable rows. Each answer is yes, no or not applicable.
When building, fix each "no" the change introduces at its shared owner and
report the consumers that inherit the fix; report problems that were already
there outside the change as gaps without fixing them. In a review, report each
"no" as a finding. The linked rule holds the reason and how to check it.

| Check | Rule |
| --- | --- |
| Does every conditional reveal in a form (field errors, dependent fields, collapsible sections) ease height and opacity through its shared primitive, instantly under reduced motion? | [conditional reveals](motion.md#reveal-conditional-content-smoothly) |
| Does every animation the change adds or alters pass the five frame-budget rows (property, driver, count, moment, surface), with a failing row measured or reported as a risk? | [frame budget](motion.md#build-inside-the-frame-budget) |
| Does every visible keycap or shortcut label trigger its action from anywhere in its scope, including inside a text field for modifier shortcuts, through the same validation and disabled/pending path as a click? | [keyboard shortcuts](interaction-accessibility.md#keyboard-shortcuts) |
| When the app has a shortcut registry, is every shortcut registered through it, so it appears in the shortcut help, including on routes outside the app shell? | [keyboard shortcuts](interaction-accessibility.md#keyboard-shortcuts) |
| In a multi-step flow that offers keyboard step actions, does its primary-action shortcut (Mod+Enter by default) run from anywhere in the step, and does Escape dismiss one layer per press before going back, never from the first step or while pending? | [multi-step keyboard flow](interaction-accessibility.md#multi-step-keyboard-flow) |
| Can every single-key shortcut be turned off, remapped or limited to its focused component, and does it stay inactive while typing? | [keyboard shortcuts](interaction-accessibility.md#keyboard-shortcuts) |
| Does every interactive element have hover, active and focus-visible states from the design-system control, with no raw `<button>`/`<a>` or class overrides on the shared control? | [interactive states](reuse-consistency.md#keep-shared-decisions-in-their-owner) |
| Is each setting edited with the same shared control everywhere it appears, offering "no limit" where allowed and showing off-preset values? | [same setting, same control](reuse-consistency.md#same-setting-same-control) |
| Does each choice match the real object's cardinality, with type chosen before its options, a reset on type change and the same rule on the server? | [model the real domain](components.md#model-the-real-domain) |
| Do defaults match the common real case, and do users edit the base value directly (uncheck a day) instead of adding an exception with its own toggle, keeping at least one valid option where required? | [model the real domain](components.md#model-the-real-domain) |
| Do time ranges handle next-day closes, 24-hour days and overnight overlaps, with clock times formatted by one locale helper? | [locale-sensitive values](interaction-accessibility.md#locale-sensitive-values-and-messages) |
| Does a summary or live preview show the whole entity, grouped by category, with short display labels that keep names the user set and leave stored names unchanged? | [summaries and live previews](components.md#summaries-and-live-previews) |
| Do Tabbed controls show a visible focus delta with `>= 3:1` focus-ring contrast, do form controls (`<input>`, `<textarea>`, `<select>`) meet `>= 3:1` border/fill contrast, and does text over photos or gradients pass contrast against actual rendered pixels? | [viewport sweep](#sweep-a-page-across-viewports) |
| Are rendered captures valid (`img.complete && img.naturalWidth > 0`, no failed font/CSS requests), free of non-sticky text occlusion (`elementsFromPoint`) and stuck `opacity: 0` body copy, with no silent mobile content loss (`1440px` vs `375px`), off-screen multi-column tables or unexpected 2+-line button/nav wraps at `768`/`1024`/`1280`? | [viewport sweep](#sweep-a-page-across-viewports) |
| Does rendered type and spacing pass line-length/sliver bounds (`<= ~88ch`, `>= 8 × fontSize`), heading proximity, box/phone edge padding (`>= max(8px, 0.5em)` / `>= 8px`), readable sizes (`>= 12px` running, `>= 11px` functional, `>= 1.3` multi-line `line-height`) and multi-column grid balance without single-item orphan rows? | [viewport sweep](#sweep-a-page-across-viewports) |
| When the change redesigns or replaces an existing form, flow or screen, does the delivery include a code-derived inventory (with `path:line`), a side-by-side render and a parity table with every removal listed first? | [redesign parity](#prove-redesign-parity) |
| When a full editor for the same data already exists, does every other surface that edits it (assistant, side panel, wizard, summary) render that editor instead of a reduced picker that hides fields or exceptions? | [one editor on every surface](reuse-consistency.md#one-editor-on-every-surface) |
| Where a container query or breakpoint hides column headers, does each control still show its own label and unit (`15m`, `1h30`, not `15`, `90`), with no label left duplicated or orphaned? | [labels in a narrow container](#labels-survive-a-narrow-container) |
| In a multi-step flow, was every step `1..N` rendered at the narrowest and the widest width (and in a second locale when the product ships one), with each unrendered step reported as not checked? | [every step of a multi-step flow](#every-step-of-a-multi-step-flow) |
| Was every click that shows, hides, adds or removes content exercised in a live browser, mid-scroll as well as at rest, with an eased transition, a smooth scroll and no jump? | [interaction pass](#exercise-the-build-in-motion) |
| At the top and the end of every scroll container, open and closed, is there no dead space, no "scroll to end" control left showing and no shadow or focus ring cut by a clipping parent, in each theme? | [scroll geometry and edges](#scroll-geometry-and-edges) |
| Do title, step label, placeholder, banner and exit links match the flow's state when it is empty, filled, reopened for editing and at the final review? | [copy follows state](#copy-follows-the-flow-state) |
| Where scroll position changes what the page draws (a shrinking or transparent header, a sticky bar, a scroll reveal), were mid-transition frames captured and a slow, jittered scroll measured, with constant document height, one flip per crossing and no layout shift? | [scroll-driven state changes](#scroll-driven-state-changes) |
| When the product has a reduced-effects mode, is the list of elements with a computed `backdrop-filter`, blur filter or running animation empty in that mode, or each entry justified? | [reduced-effects mode](motion.md#honor-a-reduced-effects-mode) |
| When the change adds or alters a WebGL, canvas or CSS 3D effect, does the page paint complete with a still image, choose full, light or static before first paint (iPhone and iPad detected by name), release every context it creates, and stay within its layer and pixel budgets, with each verification tier reported as checked or not? | [GPU-heavy effects](gpu-effects.md) |
| When the change uses a platform feature that is not Baseline Widely available (or outside the project's stated policy), does it sit behind feature detection with a fallback that keeps the task working, inside the existing owner rather than beside it? | [web platform features](web-platform.md#browser-support-policy) |
| When the change ships to a hosted build the agent can open, or the production build runs locally, did a short pass on the built bundle find no console errors or failed chunk and asset requests, keyed resources loaded, one language and theme throughout and no horizontal scroll, or is the missing access reported? | [smoke the built bundle](#smoke-the-built-bundle) |
| Does a polish or transition applied on one surface or mode also reach its siblings (assistant and form, one-column and two-column grid), and do older controls on the screen match the new ones in relief, hover, contrast and transition? | [parity across modes](#parity-across-modes-and-surfaces) |

## Exercise the build in motion

A still capture proves layout at rest. Most defects an owner finds on the first
real use appear only while something moves: content that pops in, a scroll that
jumps, a shadow cut at a corner, a control left over from the previous state.
After the static checks, drive the changed surface in a live browser, in each
supported theme, before reporting it done. A narrow copy or style fix exercises
only the interactions it touches.

Do each of these on the changed surface and watch the transition, not only the
end state:

1. Open and close every disclosure, accordion, popover and picker the change
   touches, twice in a row and once while the previous transition is still
   running.
2. Add a row, remove a row, and remove the last one.
3. Trigger an action from the middle of a scrolled region, not only from its
   top: select a value, expand a group, submit.
4. Scroll each container to its top and to its end, with collapsible content
   open and closed.
5. Repeat the steps that changed layout at the narrowest and widest host the
   component really has, including each grid arrangement (one column and two).
6. Leave every layer by each exit it offers: confirm, cancel, close, Escape and
   a click outside. Each exit eases out as the entry eased in. Focus lands where
   the person continues: on the trigger after a plain close, or inside the panel
   the exit opened (closing a sheet to open an inline picker moves focus into
   the picker), with the ring drawn only there.
7. After every action that scrolls a target into view (`scrollIntoView`, an
   anchor, an inline panel opening), measure the target heading's top against
   the bottom of each fixed or floating bar over it once the scroll settles. The
   heading clears the bar through `scroll-margin-top` on the target or
   `scroll-padding-top` on its container, sized to the bar plus a gap (see
   [layout](interaction-accessibility.md#layout-typography-and-color)). A
   section, card or heading focused by script (`tabindex="-1"`) moves the
   reading position and draws no ring; rings belong to controls.

Every show, hide, add or remove uses the project's expand/collapse primitive and
easing token ([conditional reveals](motion.md#reveal-conditional-content-smoothly));
programmatic scrolling is smooth and both are instant under reduced motion. A
jump is a defect even when the final layout is correct. Why: a person's eye is
on the element they just clicked; when it moves without a transition they lose
their place and read the interface as broken.

Check: name each interaction exercised and the theme and width it ran in. An
interaction that was not driven is reported as not checked, never as passed.

### Scroll-driven state changes

Applies when scroll position changes what the page draws: a header that
shrinks, hides or turns opaque, chrome that floats transparent over content, a
sticky bar that appears past a threshold, a scroll-linked reveal. A page that
only scrolls needs none of this.

- **Capture the middle, not only the two ends.** Take a frame partway through
  each scroll-triggered transition, and at the scroll positions where content
  passes under the chrome. Look for text that cannot be read, text showing
  through a transparent bar and an element drawn twice for an instant (the old
  and the new state both visible).
- **Scroll slowly, and jitter at each threshold.** Scroll from top to end and
  back in steps of a few pixels, then move back and forth about 10 px around
  each point where the state flips. Record three numbers: document height
  (constant throughout), the count of state flips (one per crossing, no loop)
  and layout shift from a `PerformanceObserver` on `layout-shift` (none caused
  by the flip). A state that changes layout height at the point that triggers
  it moves that point and flips back: reserve the space, animate `transform`
  instead of height, or use separate enter and leave thresholds.
- **The scrim belongs to the text, not to the picture.** When chrome or a
  caption sits over an image that scrolls or changes, its contrast cannot
  depend on which image or theme is behind it. Put the veil, shadow or solid
  backing on the element that carries the text, and check it over the
  lightest and the darkest content that can pass under it.
- **A scroll-triggered state change is eased.** Background color, opacity and
  width do not switch in one frame; they use the project's transition tokens
  and are instant under reduced motion, within the
  [frame budget](motion.md#build-inside-the-frame-budget).

Fix what this pass finds, then repeat it once on the states and widths the
fixes touched. Fix a new finding only when the first fix caused it; report the
rest as open. There is no third pass.

Check: the report separates what was seen in a capture, what was only measured
and what was not checked (real scrolling by hand, a real device, other
engines).

### Scroll geometry and edges

- **No dead space at either end.** A spacer, a negative margin or reserved
  height that helps mid-list leaves an empty band at the top or the end. Measure
  `scrollHeight - clientHeight - scrollTop` at the end: it is 0, and the last
  item sits at the container's padding, not above a gap.
- **A "scroll to end" or "jump to latest" control disappears at the end.** Its
  visibility test uses the same geometry as the scroll position; a negative
  margin or a sub-pixel remainder keeps it showing. Compare with a tolerance of
  about 1 px and check it at the true end, with content open and closed.
- **Scrolling keeps context.** When content is added or a picker opens, scroll
  only as far as needed to show it, and never when the person scrolled away on
  purpose; streamed content follows the rule in
  [AI interfaces](ai-interfaces.md#design-every-streaming-state).
- **Nothing that paints outside its box is cut.** `overflow` other than
  `visible`, `content-visibility: auto`, `contain: paint` and scroll containers
  clip shadows, focus rings and raised states at their edge, usually as a
  square corner on a rounded card. Give the clipping parent padding that covers
  the largest shadow and ring, compensated with a negative margin when the
  alignment must hold, or move the clip to an inner element. Check the first
  and last item, hovered and focused, in each theme: a dark theme hides a cut
  shadow that the light one shows, and the reverse for a glow.

### Labels survive a narrow container

When a table or grid collapses to a stack, its column headers usually go with
it. Every control that relied on a header then shows its own visible label, and
every value carries its unit: `15m`, `30m`, `1h`, `1h30`, never `15 30 45 60 90
120`. Show the local label only where the header is hidden, so the wide layout
does not say it twice, and keep the accessible name in both. Why: a bare number
in a narrow card has no column to explain it, and the person has to guess
between minutes, hours and a price.

A group that opens a wide control (a time picker, a date range) inside a
multi-column grid spans the full row while open (`grid-column: 1 / -1`) instead
of being squeezed into one track.

Check: at the narrowest real host, capture one stacked row on its own and read
each control without the header. Each one still says what it sets and in which
unit.

### Copy follows the flow state

Titles, step labels, placeholders, banners and exit links are written for the
first visit and go stale in every other state. Walk the flow in four states:
empty, filled, reopened for editing, and final review. In each one:

- A step counter appears only while the person is moving through the steps, not
  when one step was reopened from the summary.
- A placeholder or prompt asks only for what is still missing, and says so when
  nothing is ("6 of 6 ready").
- A provenance banner ("filled in by the assistant") appears only on the steps
  that source actually wrote.
- A focused flow carries no exit link that belongs to another role or journey
  at its top.
- A summary shows the real stored values: ranges as ranges, totals computed
  from the data (including fractions), and split shifts with their gap.

Check: capture each of the four states and read every string in it as a person
arriving in that state. Any sentence that is only true on the first visit is a
finding.

### Parity across modes and surfaces

Two surfaces that edit the same thing (an assistant and a form, a wizard and a
settings page) and two arrangements of one surface (one column and two) are
siblings. A polish, transition or fix applied to one is applied to the others in
the same change, at the shared owner where one exists, and each is inspected.
Controls that were already on the screen get the same relief, hover, contrast
and transition as the ones the change adds; an older flat control beside a new
raised one reads as unfinished. Bring it in line through its owner, or report
it as a gap when that owner is outside the requested scope.

Check: list the sibling surfaces and arrangements before delivery and state
which were rendered. Compare one old and one new control side by side in each
theme.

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
3. **Include a parity table** in the proposal or delivery report. Mark each
   inventory item kept, moved, changed or removed, with the reason. List every
   removal at the top, so the owner approves it explicitly.
4. **Keep the scope.** Change only what the stated depth and problem require.
5. **Ask: "What did the old page do better?"** Every post-redesign review must
   answer this explicitly—listing anything a visitor could do, read or find
   before that is harder now—before calling the redesign ready.

A prototype or redesign of a surface that is already implemented starts as a
transcription of its current anatomy and the components that ship it, plus
labeled deltas; it is never a reinterpretation. Without that baseline a
reviewer cannot tell a proposal from drift, and the build that follows rolls
back shipped behavior. Do not seed from an archived mockup or hand-roll a near
copy of an exported component. Scale the baseline to the scope: a substantial
redesign needs the full inventory above, a small change only the affected
region. A requested surface the spec leaves out of scope is drawn and labeled
as new, not refused; a delta is never left unmarked.

During a legacy or structural migration, **never change architecture, UI
behavior and backend APIs simultaneously**. Preserve functional equivalence
first in vertical slices that keep the existing product runnable, then modernize
or optimize in a separate step.

Check: every inventory row has a status, no hard-parity wiring is broken, no
item is missing from the new version without appearing in the removals list, and
"What did the old page do better?" is answered.

## Check generated-interface defaults

These defaults recur in generated and template interfaces. They pass linters
because they are decisions, not syntax. In the [finding tiers](#consolidate-findings),
a match is a **Default** finding—waivable only with concrete, surface-specific
guard evidence (approved direction, a marketing piece, an overlay on imagery or
a contrast reference), never generic boilerplate. Confirm the match at its
source and rendered state and record the reason beside the code or in the
finding. When a project intentionally waives the same default repeatedly for a
consistent product reason, propose recording it as a house rule through
[learn from corrections](learn-from-corrections.md) or the design system instead
of re-flagging it every session.

| Default | Consequence | Prefer |
| --- | --- | --- |
| Hover that scales a card, tile or button | Reads as template motion; the enlarged box can cover neighbors and ignores reduced motion | A color, border or shadow change inside the existing box |
| Hover growth over neighboring content | Hover runs over text instead of revealing | Reserve the space at rest and grow inside it |
| Best state (glow, preview, open menu) only on hover | Absent on touch, keyboard and screenshots | Render the useful state at rest; hover intensifies it |
| Text arrows (`→`) or hand-drawn SVG as interface icons | Glyphs drift with font metrics and have no weight or size control | The project's icon library |
| An arrow glyph or icon after the text of every link or button | The text already says where the control leads, assistive technology announces the glyph as noise, and a mark repeated on every action distinguishes none | The label alone. Keep an arrow that carries meaning: an outbound mark on a link that leaves the site, an icon-only previous/next control with an accessible name, a breadcrumb or step separator |
| A thick colored stripe on one edge of a card, row, quote or alert | The stripe looks like a status code, so readers search for a meaning the color does not have | Selection from background and weight, or a full one-pixel outline; an alert with a full border in its state color. Keep a stripe that encodes real state or follows an established quote convention. Test: remove it; if the selected item no longer reads as selected, design the selection |
| Transitions of all properties | Animates layout and properties nobody chose | List the animated properties; timing follows [motion](motion.md) |
| Blur or translucency on ordinary cards | Compositing cost with nothing behind to read through | A solid surface token; keep blur for overlays on content |
| Emphasis token used for hover, borders or chrome | Emphasis becomes noise; check the token's role first | The neutral hover/border role from [shared owners](shared-ui-patterns.md#ownership-contract) |
| Fixed `active`/`highlighted` value in an item factory | Every item lights up, so none stands out | Derive it from the real state; one highlight per region |
| Every figure in its own hue | No color means anything | Neutral values; color only for real exceptions such as overdue or over limit |
| Monospace for currency or ordinary numbers | Reads as a terminal; clashes with the type system | Tabular figures in the body font; monospace for IDs and code |
| Spinner that collapses its container | Layout jumps; nothing to read while waiting | [Loading states](performance.md#skeletons-and-loading-states) that keep the structure |
| Two entry points for the same data on one screen | Users pick by chance when they write to different places | One entry point, or labels that state the difference |
| Non-wrapping label in an overlay inside a clipping parent | Text is cut, often only once fonts load | Constrain its width and let it wrap |
| Clickable element without a pointer cursor | A CSS reset removed the affordance | One rule in the shared owner for interactive roles |
| Title, intro and label repeating the page chrome | The page explains itself instead of showing content | [Content restraint](interaction-accessibility.md#content-restraint) |
| Showcase in a fake frame, with "hover me" captions or stacked variations | The explanation hides the piece | One piece large and centered, with a quiet selector |
| Framework default title or favicon, `href="#"`, `example.com`, lorem ipsum or invented contact details on a public page | The site reads as an unfinished template and its links lead nowhere | Owner-supplied content and the [launch readiness](technical-seo.md#check-public-launch-readiness) pass |
| Badges or pills on every card | Labels stop meaning anything | A badge only when it filters or changes a decision |
| Dividers between blocks that spacing already separates | Visual noise doing spacing's job | Space and alignment; lines for tables and dense lists |
| Four or more opacity steps of one color in a block | Hierarchy by transparency is an untokenized color | Two or three text roles from the tokens |

Public pages have their own decorative defaults; see
[landing pages](landing-pages.md#question-generated-marketing-defaults).

## Verify a recovery path

When changing or reviewing a recovery path, exercise the relevant interruption
or failure through correction, safe retry/reconciliation or
[undo](components.md#undo-and-reversibility) to the confirmed outcome and resumed
useful task using existing approved facilities. Check retained input, newer work,
duplicate effects and the return destination where applicable. Follow the
[async contract](components.md#async-state-and-recovery) and, for payments,
[outcome recovery](checkout.md#recover-the-payment-outcome).

When the change adds or alters the fallback or retry for a resource the page
loads (map tiles, an upload, an AI call, a payment widget, a lazy-loaded chunk),
inject one real failure in the browser: route the resource's URL to an HTTP 500,
abort the request, or go offline (Playwright `page.route`, DevTools request
blocking). Capture two states at the narrowest and the widest width: the error,
with its message and retry control placed and readable, and the state after a
successful retry, with the resource actually restored. A unit test proves the
branch, not the layout or the restoration. Intercept in the browser of a local
or preview build; leave shared services untouched.

Require evidence of the actual effect and accessible outcome feedback.
Screenshots establish presentation and source inspection establishes source
facts; a fixture establishes only the behavior exercised, not authoritative
service restoration. If the service remains unavailable or its outcome cannot
be established safely, report the last verified state and unresolved dependency,
not a recovery pass. Use appropriate existing escalation for unresolved cases.
Outage relief or a celebratory error animation is not restoration.

For a recovery-benefit claim, distinguish improvement over the failed state,
restoration of a prior level and outperformance of an error-free comparison.
Name the comparison supported by evidence and include unresolved/repeated
failures rather than selecting only successfully recovered users; apply
[behavioral measurement](behavioral-design.md#separate-perception-performance-and-recall).

## Smoke the built bundle

Applies when the change ships to a hosted preview, staging or production that
the agent can open, or when the project's production build runs locally (its
build and preview scripts). The development server hides what the bundler,
environment variables and host change. Run one short pass on the changed routes
at the narrowest and the widest width:

- The console shows no errors, and no chunk, font, image or stylesheet request
  fails (HTTP `>= 400` or a request failure).
- Resources that need a production key or token (maps, an image CDN, hosted
  fonts) load.
- One language and one theme hold throughout: the header, the body and every
  panel follow the active locale and theme. A string that stays in the default
  language under another locale is hardcoded.
- `document.documentElement.scrollWidth <= innerWidth`.

Use only the account and data the user provides and change no shared data; a
read-only review stays read-only. Without access (no URL, sign-in or network),
report the route and what blocked it under not checked.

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
  data-loss risk). Never waived for taste.
- **Default (waivable with guard evidence):** recurring
  [generated-interface defaults](#check-generated-interface-defaults) and
  impaired comprehension or efficiency patterns. Keeping one requires concrete,
  surface-specific evidence rather than generic boilerplate; when the same
  default is intentionally waived repeatedly in a project, propose recording it
  as a house rule via [learn from corrections](learn-from-corrections.md) or the
  design system.
- **Finish (non-blocking craft detail):** typographic polish, micro-alignment
  and minor spacing refinements. Report these clearly without inflating blocking
  severity.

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
keep them in the project's gitignored QA directory, and propose one when none
exists, so they outlive a temporary folder. Offer a self-contained HTML index
beside them: before and after side by side for each finding, the finding's tier
(Floor, Default or Finish) as a badge, and a click that opens the full-size
image. It links the images by relative path and loads nothing from the network.
It serves the owner's review; commit it only when asked.

Review alone does not authorize fixes. When fixes are requested, repair the
owning cause, recheck failing states and relevant consumers, and update affected
map entries. Avoid another audit of unchanged surfaces without a causal reason.

## Commercial findings

For a strategy, sales, offer, landing-page or commercial-flow review, read
[commercial strategy](commercial-strategy.md) and the relevant specialty.
Lead with the intended outcome, audience and inspected business evidence or path.
Present one prioritized report with the relevant business and interface findings.
Each actionable item contains:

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

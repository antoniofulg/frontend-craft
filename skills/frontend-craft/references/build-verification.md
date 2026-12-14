# Build verification and live browser checks

Read before building an interface (for the checklist) and before reporting it
done. This reference owns build-time checks, live-browser interaction and motion
passes, viewport sweeps, binding-design comparison, recovery checks and
built-bundle smokes. Broader audit scoping, lens routing, component stress,
visual critique, screen repair, redesign parity and finding consolidation live
in [review](review.md).

## Clean verification workflow

Builders suffer confirmation bias and stale context by the end of a change. Match
verification depth to risk without adding ceremony to trivial edits:

- **Trivial static or copy change:** builder self-check using the applicable
  checklist rows and browser probe on the touched state.
- **Interactive screen, multi-step flow, live preview, editable state with
  toggles/undo, or new layout:** run a **clean browser verifier** (a fresh
  subagent or clean pass that did not write the code) with zero trust in the
  builder's summary. Give it only the changed routes/URLs, the controls/states to
  exercise, and the project's style or domain contracts.
- **New visual direction, redesign, concept or binding design:** pair the live
  browser pass with a **blind visual reviewer** ([binding comparison](#compare-a-render-with-a-binding-design)
  or [fresh-context visual review](review.md#fresh-context-visual-review)) that
  sees native-resolution captures and the brief/design, never source code or
  builder notes. Static captures clear visual composition only, never interactive
  readiness.

Follow three evidence rules in every pass:

1. **Clear before recapturing.** Remove stale capture files from the QA folder
   before retaking screenshots after an edit, so every inspected image is newer
   than the last code change.
2. **Use the deterministic probe before trusting the eye.** Inject the optional
   zero-dependency helper [`ui-craft-probe.js`](../scripts/ui-craft-probe.js)
   (via Playwright `addInitScript` / `evaluate`, Puppeteer or DevTools) to check
   what thumbnails and background tabs hide:
   - `UiProbe.environment()` — reports `prefers-reduced-motion`, root lite/calm
     flags and `document.visibilityState` (flags background-tab throttling).
   - `UiProbe.captureRects(root)` + `UiProbe.stepAnimations(actionFn)` — pauses
     `document.getAnimations()` and steps `animation.currentTime` while diffing
     `getBoundingClientRect()` so jumps vs smooth transitions are measurable even
     in unfocused or throttled tabs.
   - `UiProbe.focusRing(el)` — compares the painted focus box (`border-box` plus
     outward `outline-width` and `outline-offset`) against the viewport, every
     clipping ancestor (`overflow`, `contain`, `content-visibility`) and fixed or
     sticky bars.
   - `UiProbe.scrollContainers(root)` — flags horizontal strips with accidental
     vertical scroll (`scrollHeight > clientHeight`), scrollbar overlap, and
     `overflow-x: hidden` containers silently clipping `scrollWidth > clientWidth`.
   - `UiProbe.textOverhang(root)` — compares full text `Range` bounds against
     line/container boxes on tight labels and returns candidates for rendered
     pixel inspection.
   - `UiProbe.audit(opts)` — runs environment, focus, scroll and text checks in
     one structured report.
3. **Inspect captures at real size and name gaps honestly.** Open focused and
   active-state captures at native resolution (and HTML galleries at 100% plus
   zoom—decoding or thumbnails never prove a visual pass). Verify cleanup or CSS
   claims with diff, grep or computed styles. Report every unexercised state,
   viewport or theme as `not checked`, never as passed.

## Check a build before delivery

Read this checklist before building, and run the applicable rows before
delivering. Each row is yes or no (skip rows that do not apply). Fix each "no"
the change introduces at its shared owner and report the consumers that inherit
the fix; report pre-existing problems outside the change as gaps without fixing
them. In a review, report each "no" as a finding.

| Check | Rule |
| --- | --- |
| Does every discrete reactive layout change (field errors, dependent groups, collapsible sections, derived notes, live preview swaps, editor panes, save docks, list moves) avoid structural shifts first and ease smoothly through its shared primitive, while keeping instant-response paths and reduced motion immediate? | [conditional reveals](motion.md#reveal-conditional-content-smoothly) |
| Does every animation the change adds or alters pass the five frame-budget rows (property, driver, count, moment, surface), survive mid-flight interruption (~30%/70%, rapid toggles, Escape), and honor any product reduced-effects mode? | [frame budget](motion.md#build-inside-the-frame-budget), [reduced-effects](motion.md#honor-a-reduced-effects-mode) |
| Does every visible keycap or shortcut label work from anywhere in its scope (registered in the app shortcut registry if one exists), with single-key shortcuts inactive while typing and multi-step Escape dismissing one layer per press before going back? | [keyboard shortcuts](interaction-accessibility.md#keyboard-shortcuts), [multi-step flow](interaction-accessibility.md#multi-step-keyboard-flow) |
| Does every interactive element use the design-system control (hover, active, focus-visible; no raw `<button>`/`<a>` overrides), with visible labelled controls for every editable property (hotspots/hover chips as shortcuts only)? | [interactive states](reuse-consistency.md#keep-shared-decisions-in-their-owner), [controls](interaction-accessibility.md#controls-and-navigation) |
| Is each setting edited with the same shared control and fullest editor across surfaces (assistant, side panel, wizard, summary), offering "no limit" where allowed and showing off-preset values? | [same setting](reuse-consistency.md#same-setting-same-control), [one editor](reuse-consistency.md#one-editor-on-every-surface) |
| Does each choice match the real domain model's cardinality, quotas and entity groupings, keep inactive branch drafts when switching modes/sources, and enforce the same rules on the server? | [model the real domain](components.md#model-the-real-domain), [undo and reversibility](components.md#undo-and-reversibility) |
| Do defaults match the common real case, and do users edit the base value directly instead of adding an exception with its own toggle, keeping at least one valid option where required? | [model the real domain](components.md#model-the-real-domain) |
| Do clock times handle next-day closes, 24-hour days and overnight overlaps via one locale helper, and do derived values (ranges, before/after, totals) match adjacent siblings' formatter, precision, i18n plurals and non-breaking spaces without regex munging? | [locale-sensitive values](interaction-accessibility.md#locale-sensitive-values-and-messages) |
| Does any preview or mock of another surface reuse that surface's real component tree via props, preserve its scroll strips/fades/truncation/density (never wrapping a scroll strip to "fix" edge clipping), and show the whole entity grouped by category? | [summaries and live previews](components.md#summaries-and-live-previews), [real render path](reuse-consistency.md#one-editor-on-every-surface) |
| Do Tabbed controls show a visible `>= 3:1` focus delta (whole control and outward ring unclipped at first/middle/last scroll positions), form controls meet `>= 3:1` borders, and text over photos/gradients pass contrast against actual rendered pixels? | [scroll geometry and edges](#scroll-geometry-and-edges), [viewport sweep](#sweep-a-page-across-viewports) |
| Are rendered captures fresh and valid (`img.complete && naturalWidth > 0`, no failed fonts/CSS), free of non-sticky text occlusion, stuck `opacity: 0` copy, silent mobile content loss (`1440px` vs `375px`), clipped tight-label text (`Range` + pixels), off-screen tables or unexpected 2+-line wraps? | [viewport sweep](#sweep-a-page-across-viewports) |
| Does rendered type and spacing pass line-length/sliver bounds (`<= ~88ch`, `>= 8 × fontSize`), heading proximity, box/phone edge padding (`>= max(8px, 0.5em)` / `>= 8px`), readable sizes (`>= 12px` running, `>= 11px` functional, `>= 1.3` multi-line `line-height`) and grid balance without orphan rows? | [viewport sweep](#sweep-a-page-across-viewports) |
| When redesigning or replacing an existing form, flow or screen (or proposing concepts for a recently rebuilt page), does the delivery anchor on current anatomy with a code-derived hard/soft parity table, removals listed first, side-by-side renders and "What did the old page do better?" | [redesign parity](review.md#prove-redesign-parity) |
| Where a container query or breakpoint hides column headers, does each control show its own label and unit (`15m`, `1h30`), with no duplicate or orphaned label? | [labels in a narrow container](#labels-survive-a-narrow-container) |
| In a multi-step flow, was every step `1..N` rendered at narrowest and widest widths (and a second locale when shipped), with each unrendered step reported as not checked? | [every step of a multi-step flow](#every-step-of-a-multi-step-flow) |
| Was the motion environment recorded and every control that reveals, resizes, reorders or swaps content exercised in a live browser (using `currentTime` stepping in agent/background tabs), mid-scroll and at rest, with zero unanimated jumps? | [interaction pass](#exercise-the-build-in-motion) |
| At the top, middle and end of every scroll container (open and closed, each theme), is there no dead space, no stray vertical scroll on horizontal strips, no overlapping scrollbar, no leftover "scroll to end" button and no clipped shadow or focus ring? | [scroll geometry and edges](#scroll-geometry-and-edges) |
| Do title, step label, placeholder, banner and exit links match the flow's state when empty, filled, reopened for editing and at final review? | [copy follows state](#copy-follows-the-flow-state) |
| Where scroll position changes what the page draws (shrinking/transparent header, sticky bar, scroll reveal), were mid-transition frames captured and a slow, jittered scroll measured with constant document height, one flip per crossing and no shift? | [scroll-driven state changes](#scroll-driven-state-changes) |
| For editable flows and changed recovery paths, were destructive/mode-toggle/undo/partial-failure paths exercised without data loss, complete removal lists shown, and resource fallbacks proven with an injected failure? | [verify a recovery path](#verify-a-recovery-path) |
| When adding or altering a WebGL, canvas or CSS 3D effect, does the page paint a still base, choose full/light/static before first paint (iPhone/iPad by name), release every context and stay inside layer and pixel budgets? | [GPU-heavy effects](gpu-effects.md) |
| When using a platform feature outside Baseline Widely available (or project policy), does it sit behind feature detection with a working fallback inside its existing owner? | [web platform features](web-platform.md#browser-support-policy) |
| When a hosted preview or local production build is accessible, did a short smoke pass find zero console/chunk/asset errors, loaded keyed resources, one language/theme and no horizontal scroll (or report missing access)? | [smoke the built bundle](#smoke-the-built-bundle) |
| Does a polish or transition applied on one surface or mode reach its siblings, matching older controls on the screen in relief, hover, contrast and transition? | [parity across modes](#parity-across-modes-and-surfaces) |

## Exercise the build in motion

A still capture proves layout at rest. Most defects an owner finds on the first
real use appear only while something moves: content that pops in, a scroll that
jumps, a shadow or ring cut at an edge, a control left over from the previous
state. After the static checks, drive the changed surface in a live browser, in
each supported theme and at desktop and phone widths, before reporting it done.
A narrow copy or style fix exercises only the interactions it touches.

**Check the motion environment first.** Before claiming motion works or judging
that it does not, inspect and record:

- OS/browser `prefers-reduced-motion`;
- app-level lite, calm or reduced-effects flags or classes on `<html>`/`<body>`;
- tab visibility and throttling (`document.visibilityState`), since unfocused or
  background agent tabs throttle rAF and CSS animations to ~3 fps. When
  reviewing in the owner's browser profile, check that profile's flags too.

**Measure deterministically in agent browsers.** Do not rely on naked-eye
playback in a throttled tab. Use `UiProbe.stepAnimations()` (or pause
`document.getAnimations()` and step `animation.currentTime` from `0` to end
while sampling `getBoundingClientRect()`) to verify that changed regions ease
through intermediate geometry instead of snapping in one frame. Note the blind
spots of `PerformanceObserver({ type: 'layout-shift' })`: browser CLS marks
click-triggered shifts `hadRecentInput: true` (so any CLS filter hides them),
and the Layout Instability API misses `transform` jitter, newly inserted
elements that do not shove siblings, cross-origin iframes and in-place text
width changes. Use `currentTime` stepping + rect diffs as primary and unfiltered
`layout-shift` only as a secondary signal.

Do each of these on the changed surface and watch both the transition and its
settled state:

1. Open and close every disclosure, accordion, popover, picker, preview swap,
   derived note and dock the change touches, twice in a row and **mid-flight**
   at ~30% and ~70% of duration (toggle 5× rapidly, press Escape mid-open, click
   behind a closing overlay). Flag non-interruptible `@keyframes` restarts,
   `isAnimating` click guards, `AnimatePresence mode="wait"` blocking input
   (prefer `"popLayout"` or `"sync"`), closing overlays still catching clicks
   (set `pointer-events: none` on close start), and stale `animationend` or
   timeout races.
2. Add a row, remove a row, move a row between groups, and remove the last one.
3. Trigger an action from the middle of a scrolled region, not only from its
   top: select a value, change a chip or option, expand a group, submit.
4. Scroll each container to its top and to its end, with collapsible content
   open and closed.
5. Repeat the steps that changed layout at the narrowest and widest host the
   component really has, including each grid arrangement (one column and two).
6. Leave every layer by each exit it offers: confirm, cancel, close, Escape and
   a click outside. Each exit eases out as the entry eased in. Focus lands where
   the person continues: on the trigger after a plain close, or inside the panel
   the exit opened (closing a sheet to open an inline picker moves focus into
   the picker), with the whole control and ring visible once scrolling settles.
7. After every action that scrolls a target into view (`scrollIntoView`, an
   anchor, an inline panel opening), measure the target heading's top against
   the bottom of each fixed or floating bar over it once the scroll settles. The
   heading clears the bar through `scroll-margin-top` on the target or
   `scroll-padding-top` on its container—never both for the same sticky header,
   because they add up—sized to the bar plus a gap (use
   `scroll-padding-block-end` for sticky footers or bottom bars; see
   [layout](interaction-accessibility.md#layout-typography-and-color)). A
   section, card or heading focused by script (`tabindex="-1"`) moves the
   reading position and draws no ring; rings belong to controls.

Every discrete reveal, resize, swap or reorder uses the project's shared
transition primitive and easing token ([conditional reveals](motion.md#reveal-conditional-content-smoothly));
programmatic scrolling is smooth and both are instant under reduced motion. A
jump on a discrete choice is a defect even when the final layout is correct.

Check: report the recorded motion environment, each interaction exercised (and
method: stepped `currentTime` vs live), and the theme and width it ran in. An
interaction that was not driven is reported as `not checked`, never as passed.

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
- **Horizontal scroll strips stay horizontal and unobstructed.** For every
  horizontal scroll container (time strips, tab bars, carousels, pill rows): set
  the vertical overflow explicitly so `overflow-x: auto` does not silently turn
  vertical overflow into a stray scrollbar when children grow, elevate or draw a
  focus ring; reserve a bottom gutter so non-overlay scrollbars never cover the
  items (test with scrollbars visible, since macOS overlay scrollbars hide
  Windows shifts); and keep the project's edge overflow fade when one exists.
- **Verify the whole focus indicator and real clipping boundaries.** Navigate by
  keyboard to the **first, middle and last** controls in scrollable rows, tabs,
  menus, timelines and dialogs—in both forward and reverse order, and on focus
  restored after closing or returning—after scrolling settles. Confirm the whole
  control and its entire painted outward ring (`border-box` + `outline-width` +
  `outline-offset`) sit inside the viewport and every clipping ancestor
  (`overflow` other than `visible`, `content-visibility: auto`, `contain: paint`)
  and are not cut or hidden by shadows, masks, fades, sticky columns or overlays
  (use `UiProbe.focusRing()` plus visual inspection in both themes—dark hides a
  cut shadow that light shows, and the reverse for a glow). Checking only
  `document.activeElement` or partial intersection misses off-screen or clipped
  focus. Preserve the approved outward focus ring: fix clearance or scroll
  positioning at the owning container (`padding`, `scroll-padding`,
  `overflow: clip` + `overflow-clip-margin`, or `overflow: hidden` only while
  animating height) rather than shrinking, hiding or moving the ring inward just
  to pass.
- **Pair shrink protection with text truncation.** Inside flex rows that scroll
  or narrow, put `flex-shrink: 0` on icons, avatars and checkboxes paired with
  `min-width: 0` on the text column so icons never squish and text never shoves
  siblings off the edge.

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

## Sweep a page across viewports

Use for "review this page on every screen size", "check small viewports", "find
overlapping or cut elements" or "is this page responsive". It extends the
rendered critique with measurement; do not start a second review loop. Treat
findings as **seen at a width, not predicted**: source widths such as `w-[480px]`
are leads until observed in a browser (without a browser, separate certain
arithmetic overflows from unverified leads). Keep fixes on the **repair side**
(wrap, cap width, `min-width: 0`, table scroll wrapper); escalate composition or
navigation-pattern changes as redesign decisions.

1. **Pick widths from the page's own breakpoints, plus the edges:** the smallest
   supported phone, each side of every CSS breakpoint and `@container` threshold,
   and one very wide screen (a typical run is 8 to 11 widths). Alternate light
   and dark across the widths instead of doubling the run. Emulate touch on the
   narrow ones. Add another axis only when it changes what the page draws
   (signed in versus signed out, a reduced-effects mode): run the full set of
   widths on one base combination and each extra axis at the narrowest and the
   widest width, not every width times every axis.
2. **Visit as a visitor would.** Load, wait for the app's interactive signal,
   then scroll the whole page in steps **less than one viewport height** (about
   60% of viewport height) with a short pause so reveals, lazy sections and
   embedded frames mount and sticky bars never hide the same strip on every
   frame. Let the page settle before measuring.
3. **Measure in the page, and in every same-origin frame** using `UiProbe` or
   the project's existing browser/Playwright/DevTools pass (no extra
   dependency). Apply [measurement validity](review.md#critique-the-rendered-composition)
   first, then return findings as data per viewport:
   - **Capture validity (`recapture`):** verify `img.complete && img.naturalWidth > 0`
     on visible images and flag failed font or stylesheet requests (HTTP `>= 400`
     or request failure); reject and retake captures rendered with broken media
     or fallback fonts.
   - **Overflow, silent clipping, occlusion and stuck-hidden text:** horizontal
     scroll (document `scrollWidth` minus viewport width); `overflow-x: hidden`
     roots silently clipping content (`scrollWidth > clientWidth`); boxes past a
     side edge that no ancestor clips; text cut by its own box (excluding
     intended ellipsis and line clamps); text boxes on top of each other
     (neither contains the other, shared area at least a quarter of the
     smaller); containers that cut content vertically; `document.elementsFromPoint`
     spot-checks confirming non-sticky elements, images or pseudo-elements do
     not paint over text; large blocks of body text stuck at `opacity: 0` after
     load and scroll; hover-induced layout shifts (bold weight or border-width
     changes nudging neighbors); and console or page errors.
   - **Complete text bounds on tight labels:** for tight labels (accents,
     diacritics, times, prices, badges, long translations), compare the full
     text `Range` rect (`UiProbe.textOverhang()`) against its line/container box
     and neighboring lines—a midpoint check misses edge overhang. Because font
     metrics can overhang a line box without visible clipping, inspect rendered
     pixels at native resolution and zoom before changing line-height or layout.
   - **Mobile content-loss, off-screen tables and wrapping:** compare visible
     non-nav content between wide desktop (`1440px`) and phone (`375px`) so
     substantial copy is not silently hidden on mobile; flag tables opening with
     multiple columns pushed off-screen; check `Range.getClientRects()` (or
     rendered line count) at intermediate widths (`768`, `1024`, `1280`) to catch
     buttons or primary nav links wrapping onto 2+ lines; and flag touch targets
     under 40 px on narrow viewports only.
   - **Rendered typography and spacing:** overly wide lines (`> ~88ch` across
     `>= 3` lines) or narrow text slivers (`< 8 × fontSize` across `>= 4` lines);
     heading proximity inversion (heading closer to the preceding section than
     its own content); cramped boxes (text `< max(8px, 0.5em)` from a container
     edge or `< 8px` from a phone edge); straining text (`< 12px` running,
     `< 11px` functional, or `< 1.3` multi-line `line-height`); and single-item
     orphan rows on multi-column grids.
   - **Focus, control and pixel-behind contrast:** Tab focusable controls (skip
     non-focusables; on WebKit/iPhone, press `Tab` once before focusing via
     script so `:focus-visible` activates) to verify a visible style delta,
     unclipped outward ring (`UiProbe.focusRing()`), `>= 3:1` focus-ring
     contrast against adjacent pixels (excluding focus outlines from alignment
     false positives), and `>= 3:1` border/fill contrast on form controls
     (`<input>`, `<textarea>`, `<select>`). Wherever text sits over a photo or
     gradient, verify contrast against actual rendered pixels rather than CSS
     token math alone.
   On narrow widths with text fields, also list fixed or sticky bottom actions:
   emulation never opens a software keyboard, so check them in code against the
   keyboard row of [mobile web](interaction-accessibility.md#mobile-web).
4. **Capture each section** at native resolution (up to five scroll positions
   for tall ones, never resizing or cropping a render from another viewport) and
   have the images read by a reviewer. Numbers find what the eye misses (a 3 px
   overflow); images find what numbers miss (an empty block, a clipped diacritic
   or ring).
5. **Triage every finding:** fix now; record for later (issue, width and
   capture); or dismiss as an artefact with the measurement that proves it.
6. **Prove a suspicious finding before fixing it.** Capture artefacts look like
   defects: a sticky header "covering" a section top when the shot was taken at
   the section top rather than at scroll 0, an element caught mid-transition, an
   active nav item that a programmatic jump does not move like a real scroll.
   Measure the element's box in the state a visitor sees, settled. A frame taken
   mid-transition on purpose is evidence, not an artefact: judge it under
   [scroll-driven state changes](#scroll-driven-state-changes).
7. **Fix at the owning stylesheet or component**, then clear prior captures and
   re-capture only the widths and states the fix touches.
8. **Bound it:** one sweep, one batch of fixes, one confirming round. One
   browser at a time, viewports in sequence, closed in `finally`. Read-only
   unless fixes are authorized.
9. **Report four lists:** fixed, recorded for later, dismissed with the reason,
   and not checked (other browser engines, real devices, the open keyboard).
   Name the engine that ran.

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
and the built screen must match it. [Rendered critique](review.md#critique-the-rendered-composition)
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

**Capture each state the design draws, at its size.** Clear prior captures
first, then take one picture per state from a browser window whose size is the
design's pixel size over its scale: a 2880 × 1800 frame exported at 2× needs a
1440 × 900 window. Never capture a wider window and resize the image: the page
at the design's width lays out differently, and the resized picture hides it.
Text gives a resize away: compare a label both images contain, and if the
picture's is smaller, retake it. A picture must show its whole state; when part
of it is cropped or scrolled away, retake it before judging. Judge only the
states a design draws, each picture against its own state: what belongs to
another state, or the click that led here, is not missing from this one. Other
states, and existing screens the change leaves alone, are proven by tests or by
exercising them, with no picture and no judge.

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
round. Retake every picture at the new commit. The same judge, or a fresh one
given the first inventory, reopens only the `differs` rows and marks each again;
a `same` row that the new picture visibly breaks becomes `differs (regression)`.
Rows that passed are not judged again and no new rows join. There is no third
round: report what still differs to the user, with its rows, instead of
iterating. These two rounds measure fidelity; they are separate from, and not
counted in, the critique's aesthetic iteration limit.

After the judgement, diagnose each differing row's cause in source, as in
[rendered critique](review.md#critique-the-rendered-composition); keeping the
code from the judge applies to judging, not to fixing.

## Verify a recovery path

When changing or reviewing a recovery path or editable state, exercise the
relevant interruption or failure through correction, safe retry/reconciliation
or [undo](components.md#undo-and-reversibility) to the confirmed outcome and
resumed useful task using existing approved facilities. Check retained input,
newer work, duplicate effects and the return destination where applicable.
Follow the [async contract](components.md#async-state-and-recovery) and, for
payments, [outcome recovery](checkout.md#recover-the-payment-outcome).

For editable screens that switch modes, replace assets or support undo, run a
**"try to lose data" pass** covering each applicable path: mode/source toggle
and back (draft preserved), reset, replace, remove (every removal named in the
save summary—no `"+N more"` hiding deletions), save + undo (single-use undo that
leaves edits made since untouched), partial-save failure + undo, discard + undo,
and navigation leave guard. Confirm status badges and counts stay truthful after
undo and retry (never `"0 of 0"`). When shipping production state logic for
these flows, cover each path in reducer or state unit tests.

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

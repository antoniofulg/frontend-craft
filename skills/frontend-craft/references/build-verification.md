# Build verification and live browser checks

Use the section that matches the risk: live interaction, geometry, design
fidelity, recovery or a built-bundle smoke. Routine fixes need no reference
prerequisite or page-wide audit. Broader critique, component stress, screen
repair and redesign parity belong to [review](review.md).

## Clean verification workflow

Verify against user outcomes and project contracts, not implementation intent.
For a narrow static change, inspect the affected rendered state. For changed
behavior, drive the relevant input and observe its outcome in a live browser;
for changed geometry or transitions, check the relevant states while they
change as well as at rest. Use the existing browser workflow and the smallest
set of environments that can expose the risk. If access is missing, say what
could not be observed; source or a still capture does not prove behavior.

Independent scrutiny pays off most where confirmation bias can hide a material
gap: new multi-step flows, interactive screens with live previews or editable
state and undo, major redesigns, new visual directions, and high-risk visual or
binding-design deliveries. When the host supports it, prefer a separate
reviewer or fresh pass against observable criteria without relying on the
builder's summary; for behavioral scrutiny give the route, inputs, expected
outcomes and contracts, and for visual scrutiny give the brief/design and
captures without implementation notes. Keep narrow fixes lightweight with a
builder self-check—delegation and separate polish loops are not mandatory
ceremony. Always state whether the pass was independent.

Keep current evidence distinct from before-state captures. When edits invalidate a
capture, clear superseded working captures or isolate the new set; retain labeled
baselines where useful. Inspect the fresh captures at native resolution (HTML
galleries at 100%, zooming for fine detail). Thumbnails do not prove a visual
pass. Support source/cleanup claims with source evidence, layout claims with
rendered evidence, and runtime claims with exercised behavior. Report material
unexercised states or environments as `not checked`, never as passed. **Never
detect headless or automation mode (`navigator.webdriver`, headless user agents
or test flags) or alter test and verification harnesses to pass checks**—fix the
underlying code or report the defect, and report partial, timed-out or skipped
measurements honestly.

**Run a deterministic probe before trusting the eye** whenever browser access
is available for dynamic transitions, focus-ring edges, horizontal strips, or
tight-label text overhang—especially in headless or unfocused tabs throttled to
~3 fps. Inject the bundled zero-dependency
[`ui-craft-probe.js`](../scripts/ui-craft-probe.js) via Playwright
`addInitScript`/`evaluate`, Puppeteer or DevTools in an authorized verification
session, or use an equivalent project tool. Never import it into application
code.

- `UiProbe.environment()` records `prefers-reduced-motion`, root lite/calm
  flags and `document.visibilityState` for throttling.
- `UiProbe.captureRects(root)` and `UiProbe.stepAnimations(actionFn)` compare
  `getBoundingClientRect()` as `document.getAnimations()` are paused and stepped
  via `animation.currentTime`, exposing snaps even in a throttled tab.
- `UiProbe.focusRing(el)` compares outward focus paint (outline and shadow)
  with viewport, clipping ancestors and fixed/sticky bars.
- `UiProbe.scrollContainers(root)` flags stray vertical scroll on horizontal
  strips, scrollbar overlap and `overflow-x: hidden` clipping.
- `UiProbe.textOverhang(root)` compares full text `Range` bounds against
  line/container boxes; confirm candidates using rendered pixels.
- `UiProbe.audit(opts)` combines environment, focus, scroll and text checks
  when those risks overlap.

## Check a build before delivery

For interactive work, apply relevant rows during design and verify them before
delivery. Use the existing browser pass, not a separate audit. Fix regressions at
their owning layer within authorized scope and verify affected consumers. Report
pre-existing gaps separately; a read-only review records findings, not fixes.

| Area changed | What to establish |
| --- | --- |
| Controls and keyboard | Use the existing design-system control where it fits, or accessible native controls consistent with the project. Visible labels and touch/keyboard access do not depend on hotspots or hover. Keycaps work throughout their scope, single-key shortcuts do not fire while typing, and Escape dismisses one layer at a time. See [controls](interaction-accessibility.md#controls-and-navigation) and [shortcuts](interaction-accessibility.md#keyboard-shortcuts). |
| Domain state and shared editing | Preserve real cardinality, limits, groupings, valid defaults and inactive drafts; server and UI agree. Equivalent edit scopes share the editor and show off-preset or unlimited values where allowed; narrower actions must not silently overwrite unedited state. See [domain model](components.md#model-the-real-domain), [shared editors](reuse-consistency.md#one-editor-on-every-surface) and [recovery](#verify-a-recovery-path). |
| Localized values, flow copy or previews | Compare derived values with siblings for [format, precision, plurals and units](ui-copy-and-localization.md#locale-sensitive-values-and-messages), including overnight and 24-hour cases. [Flow copy](#copy-follows-the-flow-state) reflects state; [live previews](components.md#summaries-and-live-previews) use the real render path, preserving density, grouping, scroll strips and edge fades. |
| Responsive layout or focus | Check reached states for missing or obscured content, usable text and actual focus/contrast; test [scroll edges](#scroll-geometry-and-edges), [narrow labels](#labels-survive-a-narrow-container), and [affected flow steps](#every-step-of-a-multi-step-flow). Use the [sweep](#sweep-a-page-across-viewports) for broad responsive work. |
| Reveals, resizes or moves | Stabilize layout first, then ease discrete changes including dismissal and dependent updates. [Exercise both directions](#exercise-the-build-in-motion), including [scroll-driven states](#scroll-driven-state-changes) where used. Check [frame budget](motion.md#build-inside-the-frame-budget), interruption, reduced motion and [reduced-effects modes](motion.md#honor-a-reduced-effects-mode). |
| Redesign, design fidelity or shared changes | Apply [redesign parity](review.md#prove-redesign-parity) to redesigns, [binding comparison](#compare-a-render-with-a-binding-design) to fidelity tasks, and [sibling checks](#parity-across-modes-and-surfaces) to shared changes. |
| New screens, flows, runtime or browser features | Use the project's [support policy and fallbacks](web-platform.md#browser-support-policy), preserve [GPU constraints](gpu-effects.md) where those effects change, and [smoke an available built bundle](#smoke-the-built-bundle) for delivery of a new screen or flow, release QA, or bundle/host changes (report missing access; don't deploy to obtain it). |

## Exercise the build in motion

A still capture proves layout at rest, not what happens when a region opens,
closes, scrolls, adds, removes, resizes, reorders or swaps its content. Drive
changed behavior in a live browser and inspect intermediate and settled states.
This includes intentional instant updates: verify that focus, scroll and
reading position stay useful without demanding an animation. Compare widths,
themes and input modes that change the behavior or its visibility.

**Check the motion environment first.** Before claiming motion works or judging
that it does not, inspect and record:

- OS/browser `prefers-reduced-motion`;
- app-level lite, calm or reduced-effects flags or classes on `<html>`/`<body>`;
- tab visibility and throttling (`document.visibilityState`), since unfocused or
  background agent tabs throttle rAF and CSS animations to ~3 fps. When
  reviewing in the owner's browser profile, check that profile's flags too.

**Measure deterministically before trusting playback.** Do not rely on
naked-eye playback in a throttled or background tab. Use
`UiProbe.stepAnimations()` (or pause `document.getAnimations()` and step
`animation.currentTime` while sampling `getBoundingClientRect()`) as the
default check for intermediate geometry vs a snap. Inspect pixels or computed
styles for paint-only changes. For a JavaScript driver not exposed by
`getAnimations()`, use its timeline controls or record the actual input in a
visible browser. `PerformanceObserver({ type: 'layout-shift' })` is only a
secondary signal: CLS excludes `hadRecentInput` shifts, and the Layout
Instability API misses `transform` jitter, newly inserted elements that do not
shove siblings, cross-origin iframes and in-place text width changes.

Exercise each changed behavior at its relevant boundaries:

- For a disclosure, overlay, preview or other animated state, open and close
  it twice and reverse or repeat input partway through (sample early and late,
  e.g. ~30% and ~70%; toggle 5× rapidly, press Escape mid-open, click behind a
  closing overlay). Flag non-interruptible `@keyframes` restarts,
  `isAnimating` click locks, `AnimatePresence mode="wait"` blocking input
  (prefer `"popLayout"` or `"sync"`), exiting layers catching clicks or
  retaining focus (set `pointer-events: none` on close start), and stale
  `animationend` or timeout completion callbacks. See
  [interruption and alternatives](motion.md#handle-interruption-and-alternatives).
  For [native dialogs and popovers](motion.md#keep-layers-visible-through-dismissal),
  keep dismissal immediate and let CSS finish painting the exit. Don't hold
  focus or defer `close()` until an animation ends. Check where focus lands
  even when the opener did not receive focus, such as a scripted opening.
- For a changing collection, drive the applicable add, remove, move and
  last-item transitions. Exercise actions mid-scroll, not only from the top.
  Check scroll edges with changing content open and closed and across host
  widths or container variants that change its layout.
- For affected dismissal paths (confirm, cancel, close, Escape, outside
  click), verify focus follows the task: back to the trigger on a plain close,
  into the new panel if it opens one, with the entire control and ring visible
  after scrolling settles.
- For actions that scroll a target into view, measure the settled target
  against every overlaid fixed or sticky bar, not just the viewport, so the
  whole target clears it. Use `scroll-margin-top` at the target or
  `scroll-padding-top` at the container, not both for the same bar (they add);
  use `scroll-padding-block-end` for a sticky footer. Script-focused headings
  and sections (`tabindex="-1"`) move the reading position and should not put a
  control's focus ring around an entire card; preserve visible focus for actual
  controls.

Check [continuity](motion.md#reveal-conditional-content-smoothly) across the
whole changed interaction. With normal motion, inspect an intermediate frame
of each distinct transition, including exit, backdrop and in-place step changes
where present. A smooth entrance alone does not pass. Flag unexplained snaps
even if the final state is correct. Distinguish deliberate instant feedback,
static contracts and unsupported-platform fallbacks from missing transitions.
Repeat under reduced motion, including programmatic scrolling.

For conditional content and step swaps, compare `getBoundingClientRect()` of
the shell and the nearest displaced control before input, at the first paint,
mid-transition and after settling. A stable box passes. When it moves, verify
intermediate positions rather than a single jump on mount or cleanup. Check
the incoming content separately: an unrelated hover, backdrop or entry effect
is not evidence. Exercise a wrapping message, its removal and rapid reversal.

Report the environment, affected interaction, method (live playback or stepped
frames), and relevant width/theme. Mark material unexercised interactions
`not checked`.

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
- **Check continuity and contrast throughout.** A change at the threshold
  must not flicker, obscure content or steal the reading position. Ease discrete
  threshold changes using project tokens within the [frame budget](motion.md#build-inside-the-frame-budget)
  and preserve a stable reduced-motion state.

When fixes are authorized, correct material findings and recheck affected
states and widths. Stop when the behavior is verified or a real scope or
environment constraint leaves a gap; do not turn new, unrelated findings into
a redesign.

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
  to pass. Capture actual keyboard focus at narrow and wide sizes and relevant
  pixel densities. For tight text, use the [full Range and pixel checks](#sweep-a-page-across-viewports)
  even in a focused repair. Cover confirmed clipping with a [browser regression
  test](verification-testing.md) where practical.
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
siblings. A polish, transition or contract change applied to one reaches its
affected siblings through the shared owner where one exists; inspect both
arrangements and themes. For peer controls of the same interactive vocabulary
on the same screen, compare an existing control with the updated one in relief,
hover, contrast and transition: bring a mismatched peer in line through its
owner when in scope, or report it as a gap when its owner is outside scope.
Respect intentional differences in role, density or edit scope, and do not
restyle unrelated controls.

Check: list the sibling surfaces and arrangements, distinguish consumers traced
in source from those rendered in each theme, and note peer gaps or out-of-scope
inconsistencies.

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
   supported phone, either side of breakpoints and `@container` thresholds that
   change the layout in scope, and a wide screen. Alternate light and dark
   themes across those widths instead of doubling the run, and emulate touch on
   narrow widths. When another axis changes rendering or input (locale, signed
   in vs out, reduced-effects), run the full width set on the base combination
   and test each extra axis at the narrowest and widest widths rather than the
   full product. Add widths if the rendered behavior suggests a gap between
   samples.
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
   - **Structural hygiene and honest live cues:** flag large unintended empty
     regions (collapsed media, broken grid tracks or blank vertical bands) and
     verify no-JS (`no-script`) readability where static content is expected to
     render without client execution. Never display live `"Open now"` (or
     equivalent real-time status) badges derived from assumed or hardcoded
     hours, and keep map links or pins faithful to the actual address
     granularity (never implying street-level precision from a city or region).
   - **Overflow, silent clipping, occlusion and stuck-hidden text:** horizontal
     scroll (document `scrollWidth` minus viewport width), checked not only at
     the top and bottom but at intermediate scroll stops where lazy or revealed
     sections can widen the page mid-scroll; `overflow-x: hidden` roots silently
     clipping content (`scrollWidth > clientWidth`); boxes past a side edge that
     no ancestor clips; text cut by its own box (excluding intended ellipsis and
     line clamps); text boxes on top of each other (neither contains the other,
     shared area at least a quarter of the smaller); containers that cut content
     vertically; sticky hand-overs where a heading collides beneath a fixed/sticky
     bar right after a ground switch or pinned stage release, or where an orphaned
     strip of media sits at a viewport edge after its section copy has scrolled
     away; control occlusion via `UiProbe.controlOcclusion()` /
     `document.elementsFromPoint` (clipped to `visualViewport` because focus can
     pan a phone; permitting an `opacity: 0` native `<input type="radio"|"checkbox">`
     over its own `<label>` text span when the label span sits immediately beneath
     it, while still flagging real opaque overlays or unrelated covering controls);
     large blocks of body text stuck at `opacity: 0` after load and scroll;
     hover-induced layout shifts (bold weight or border-width changes nudging
     neighbors); and console or page errors. After an interactive control mutates
     the page, re-check contrast and overflow in the updated state; for saved
     flows or drafts, reopen the task in a fresh tab when validating
     `localStorage` versus `sessionStorage` isolation.
   - **Complete text bounds, typography reflow and large browser font sizes:**
     for tight labels (accents, diacritics, times, prices, badges, long
     translations), compare the full text `Range` rect (`UiProbe.textOverhang()`)
     against its line/container box and neighboring lines—a midpoint check misses
     edge overhang. Pair it with `UiProbe.typographyReflow()` to surface
     multi-digit numbers splitting mid-number across lines, trailing units
     stranded on their own line, unhyphenated heading words splitting mid-word,
     and collapsed display word gaps under negative `letter-spacing`. At `320 px`,
     also test larger browser default font sizes (`16 → 20 → 32 px` / 200% root)
     to catch mid-digit breaks, clipped control labels and document widening—fix
     by wrapping the group before shrinking text. Because font metrics can
     overhang a line box without visible clipping, inspect rendered pixels at
     native resolution and zoom before changing line-height or layout.
   - **Mobile content-loss, off-screen tables and wrapping:** compare visible
     non-nav content on desktop and phone (e.g. `1440px` and `375px`) so
     substantial copy is not silently hidden; check how tables expose off-screen
     columns; use `Range.getClientRects()` (or rendered line count) at
     intermediate widths to catch wrapping that breaks primary controls. Assess
     touch target size against the adopted accessibility and design contracts;
     without a stated target floor, flag touch targets under `40 px` (aiming
     for `44 px` on primary actions) on narrow viewports, and at `320 px` check
     touch proximity and collision so adjacent controls cannot trigger accidental
     taps.
   - **Rendered typography and spacing:** investigate readability and scanning
     issues, not deviations from a universal scale. Useful leads include long
     lines (`> ~88ch`), sustained narrow text slivers (`< 8 × fontSize`),
     headings closer to the preceding section than their own content, text
     crammed against box or screen edges, tight line-height and unintended
     orphan rows. As leads, inspect running text below 12 px, functional labels
     below 11 px, multiline line-height below 1.3, or spacing tighter than
     `max(8px, 0.5em)` in a box or 8 px at a phone edge. Judge in the actual
     text face, density, language and viewport.
   - **Focus, motion toggles, control and pixel-behind contrast:** Tab focusable
     controls (skip non-focusables; on WebKit/iPhone, press `Tab` once before
     focusing via script so `:focus-visible` activates) and confirm
     `document.activeElement === el` after programmatic focus so controls inside
     inert trees, closed `<dialog>` elements or disabled fieldsets are skipped
     rather than misreported as missing focus rings. Verify a visible style
     delta, unclipped outward ring (`UiProbe.focusRing()`), `>= 3:1` focus-ring
     contrast against adjacent pixels (excluding focus outlines from alignment
     false positives), and `>= 3:1` border/fill contrast on form controls
     (`<input>`, `<textarea>`, `<select>`). Where ambient or continuous motion
     exposes a manual pause/stop toggle, activate it and confirm the animation
     actually pauses. Wherever text sits over a photo or gradient, verify
     contrast against actual rendered pixels rather than CSS token math alone.
   On narrow widths with text fields, also list fixed or sticky bottom actions:
   emulation never opens a software keyboard, so check them in code against the
   keyboard row of [mobile web](mobile-web.md#mobile-web).
4. **Capture material states and findings** at native resolution, including
   multiple scroll positions when needed; do not resize a render from another
   viewport. Inspect the captures, using independent scrutiny if it adds useful
   coverage. Numbers find what the eye misses (a 3 px overflow); images find
   what numbers miss (an empty block, a clipped diacritic or ring).
5. **Triage every finding:** fix now; record for later (issue, width and
   capture); or dismiss as an artefact with the measurement that proves it.
6. **Prove a suspicious finding before fixing it.** Capture artefacts look like
   defects: a sticky header "covering" a section top when the shot was taken at
   the section top rather than at scroll 0, an element caught mid-transition, an
   active nav item that a programmatic jump does not move like a real scroll.
   Measure the element's box in the state a visitor sees, settled. A frame taken
   mid-transition on purpose is evidence, not an artefact: judge it under
   [scroll-driven state changes](#scroll-driven-state-changes).
7. **If fixes are authorized, change the owning stylesheet or component.**
   Replace superseded captures for affected widths and states; keep labeled
   before-state evidence separate.
8. **Keep it scoped.** Recheck affected viewports after fixes and investigate
   unresolved material findings. Run one browser at a time, stepping through
   viewports in sequence, and close sessions you opened for the sweep in
   `finally`. Read-only unless fixes are authorized.
9. **Report four lists:** fixed, recorded for later, dismissed with the reason,
   and not checked (other browser engines, real devices, the open keyboard).
   Name the engine that ran.

### Every step of a multi-step flow

Use for end-to-end verification of a wizard, onboarding, checkout, tabs or
modes. For a narrow repair, apply it to affected steps and their
entry/return paths. Defects collect in late, optional and branch-only states.

1. **List the steps from the source.** Before measuring, list every step `1..N`
   and each branch-only step from the flow's definition, not from what a first
   pass happened to reach.
2. **Render each step in scope** at the narrowest and widest supported widths.
   Alternate themes across those widths when available. If the product ships
   multiple languages, repeat at both widths in a second locale to catch
   hardcoded copy and truncation. Record a capture or `not checked` with a
   reason for each case; no full width × theme matrix is needed.
3. **Read each step's accessible text once** in the accessibility tree: visually
   hidden text that repeats the visible text ("/mo per month") is a finding.
4. **Compare the surfaces that show the same state.** On each step, the step
   number, the count and the values agree in every surface that shows them: a
   side summary, the stepper, a sticky bar and the review screen. The strings
   themselves follow [copy follows the flow state](#copy-follows-the-flow-state).

Record the rendered steps, relevant captures and checks, and any in-scope
step not checked with its reason. Sharing a layout with a rendered step does
not prove an unvisited step.

## Compare a render with a binding design

Use when the user wants the build to match a supplied mockup, frame, capture or
live reference. [Rendered critique](review.md#critique-the-rendered-composition)
judges quality; this procedure judges fidelity. One does not substitute for the
other, and matching stills do not prove behavior.

**Decide what binds.** Treat a supplied design for implementation as binding
unless the request calls it inspiration. It governs the agreed visual anatomy,
hierarchy, type, tokens and motion. It does not independently change product
truth: data, copy, brand marks and the existence or meaning of controls and
views remain with their owners. Do not turn placeholders, demo figures or
omissions into content, brand variants or product deletions. Honor explicit
project requirements, accessibility and user-approved departures; record the
owner or approval behind each difference. Do not silently change a binding
decision. Surface unresolved conflicts that need a product or design decision
rather than guessing or blocking on routine choices.

**Capture each in-scope drawn state at the design's size.** Keep the capture
current and label the source revision or working state, viewport and state.
Convert export pixels to CSS viewport size by the design scale: a 2880 × 1800
frame at 2× needs a 1440 × 900 viewport. Never resize a wider (or narrower)
render to fake that viewport; wrapping and container thresholds would differ.
Text gives a resize away: compare a label both images contain, and if the
picture's reads smaller, mark it a resized render and retake it before judging.
Verify actual viewport, loaded fonts/assets and that all relevant parts of the
state are visible. For a tall design, use enough captures to show the state.
Compare like with like; an item drawn only in another state is not missing.
Verify changed behavior and other in-scope states with the appropriate
browser checks, not with the fidelity pictures alone.

**Compare against a blind inventory of what the design draws.** Before reading
author notes or inspecting the build, list the salient regions, controls,
labels, chips, status marks, rules, badges, legend entries and surface
treatments directly from the reference render. Record `same`, `differs` (with
what the build shows), or `not checked` for unobservable items. Apply authorized
differences explicitly, and distinguish actual rendering defects from
differences backed by content owners.

Run three explicit material checks against the reference render:

- **Type:** compare actual glyph character, width, weight and stroke contrast,
  not just a similar family name.
- **Material:** catch flat CSS fills or generic vectors standing in for tactile
  texture, photography or physical surfaces, as well as fake CSS embossing or
  metallic imitations.
- **Ground:** compare rendered canvas value and color temperature so subtle
  ground shifts (such as drifting toward warm cream or cool slate) are flagged.

| Kind | What to compare |
| --- | --- |
| Controls and status | Missing or extra controls, marks, labels and states; absence from a mockup is not permission to remove shipped behavior |
| Arrangement | Regions, nesting, order and relative sizing; for example, card expiry and CVC wrapping below the number instead of sharing its row |
| Copy | Fixed, approved text; not dates or runtime data that vary with the capture |
| Drawing | Shapes, rules, borders and tokens where they define the family or hierarchy; an outlined primary action replacing a binding filled one is a difference |
| Render | Unintended collisions, clipping, unreadability, off-screen content and unapproved deviations from the real component family |

Minor variations are notes only when they do not violate an agreed requirement
or change meaning, hierarchy or legibility. A material unresolved difference
precludes a match; missing evidence precludes a complete verdict.

**Separate judging from explaining.** For a binding-design comparison, prefer a
fresh reviewer when the host supports it. Give the reviewer the design, fresh
captures and authorized differences, not code, diff or builder notes. Judge the
supplied evidence before diagnosing in source. Without a separate reviewer, make
the same comparison before rereading the implementation and say the judgement
was not independent.

When correction is authorized, fix at the owner, recapture affected states and
recheck the differences and any affected neighbors for regression. A verdict
covers the states of the build actually captured, not later edits. Report
remaining differences and gaps when they are outside scope, require an
authority decision or cannot be verified; no fixed round count determines
completion.

## Verify a recovery path

When changing or reviewing a recovery path or editable state, exercise the
relevant interruption or failure through correction, safe retry/reconciliation
or [undo](components.md#undo-and-reversibility) to the confirmed outcome and
resumed useful task using existing approved facilities. Check retained input,
newer work, duplicate effects and the return destination where applicable.
For single commitments, submit twice while pending and again just after success.
Check that only a deliberate new intent can create a second commitment.
Follow the [async contract](components.md#async-state-and-recovery) and, for
payments, [outcome recovery](checkout.md#recover-the-payment-outcome).

For changed editable paths, try to lose data along the affected transitions:
switch modes/sources and back, reset, replace, remove, discard, navigate away,
or undo a save or partial failure, as applicable. Confirm drafts survive
according to the contract, removal summaries name every deletion (no `"+N more"`
hiding one), single-use undo leaves newer edits alone, and status/counts stay
truthful. Cover production state logic at the lowest layer that catches the
failure; state tests do not replace evidence from the affected UI.

For a changed resource fallback or retry (map tiles, upload, AI call, payment
widget, lazy chunk), exercise the failure in a live browser using an approved
local or isolated preview. Route to an HTTP 500, abort only the relevant
request, or go offline when connectivity is the failure being tested
(Playwright `page.route` or DevTools request blocking). Inspect the error,
accessible feedback and retry control, then verify the resource actually
returns and useful work can resume. Check widths where the message or action
changes layout. Intercept in the browser; do not mutate shared services or
exercise destructive, real-money or outbound paths on production.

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

For delivery of a new screen or flow and for release QA, smoke the affected
routes in an available built bundle, not just the dev server. Report missing
access; don't deploy to obtain it. Use an accessible hosted build or the
project's existing local production preview. A development server does not
exercise production chunks, configuration or asset hosting. Sample narrow and
wide where layout can differ:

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

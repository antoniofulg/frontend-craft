# Motion

Use the relevant section when proposing, implementing, removing or diagnosing
motion. Apply continuity to changed interactions, not to unrelated static edits.

For a naming question or a vague description of an effect, use the optional
[motion vocabulary](motion-vocabulary.md). Return the matching term without
starting implementation or an audit. For requested implementation, this guide's
purpose, behavior and accessibility rules remain authoritative.

## Establish purpose and precedent

Name what motion helps the user understand: acknowledgement, a state change,
spatial continuity, progress or a rare celebratory moment. A micro-interaction
can provide immediate, non-animated feedback; routine acknowledgements are not
automatically memorable peaks. Distinguish meaningful achievement from a hover
response. Consider frequency: frequent operational actions should not accumulate
waiting or distraction. An immediate static update is a valid result when motion
adds no useful signal.

Inspect comparable interactions and match the semantic role of existing
motion tokens, not just their numeric duration. Follow project conventions and
approved direction (including Impeccable's when adopted); suggestions here do
not override them. Tune to the task, not the page category: repeated work
needs fast recognition, while a deliberate narrative beat may benefit from
more travel or time. Prefer an existing token where it expresses the same
behavior; do not normalize distinct effects or restyle siblings unasked.

Keep expressive motion and **proportional delight** anchored to frequency and
stakes:

- **One-sentence mechanism:** state the intended effect in one sentence derived
  from the product's real mechanism before building it; if it sounds like
  generic ornament, cut it.
- **100th-repetition test:** reserve expansive celebratory beats for rare
  milestones (first publish, completed checkout, onboarding finish); frequent
  actions repeated dozens of times a day must stay crisp and non-blocking on
  the 100th use.
- **Removal test:** if deleting the flourish leaves the interaction just as
  clear and satisfying, remove it.
- **Zero playfulness in high-stakes errors:** never put jokes, witty copy or
  bouncy motion on failures involving data loss, money, privacy or account
  lockouts—lead with calm clarity and direct recovery.

On public and narrative pages, hold a strict **narrative motion budget**: use
one deliberate hero entrance plus spaced focal moments separated by calm
sections (never stamp an identical scroll fade-up onto every section), provide
an operable pause control for any ambient loop exceeding 5 seconds (per
[WCAG 2.2.2](#handle-interruption-and-alternatives)), limit the page to at most
one pointer-reactive effect, and gate hover-only effects to fine pointers
(`@media (hover: hover) and (pointer: fine)`).

## Find animation opportunities

Use this mode when asked what could benefit from animation or how a surface could
feel more responsive. Keep discovery read-only unless implementation is also
requested. Identify the page/application scope, real interaction owners, existing
effects/tokens, product tone and likely frequency of use. Distinguish unanimated
behavior from an existing effect that needs repair.

Inspect the relevant seams below. Source searches for conditional visibility,
activation handlers, disclosure controls, collection updates, gesture handlers
and success/empty states locate candidates; absent animation syntax does not
establish a usability problem. Observe the actual state/input sequence where
available and identify any source-only uncertainty.

| Seam | What might benefit; what to preserve |
| --- | --- |
| Activation feedback | Acknowledgment missing from a press or action; retain immediate response and existing keyboard/touch feedback. A scale change is one option, not a required button treatment. |
| Confirmation/progress | A consequential action or progress state is hard to understand; do not replace the approved confirmation behavior with a hold gesture merely to create an animation. |
| Appearing/disappearing content | A disclosure, route change or collection update loses context; first stabilize the layout, then add a brief [conditional transition](#reveal-conditional-content-smoothly) by default unless the pattern is intentionally static. |
| Anchoring and dismissal | A panel loses its relationship to its trigger or exits in a confusing direction; follow the real geometry, primitive and dismissal contract. |
| Group entrances | Related items arrive without a useful sequence; a small stagger may clarify grouping but must not delay interaction or repeated work. [Coordinate](motion-tuning.md#coordinate-several-moving-elements) the group as one motion. |
| Gesture boundaries | Drag/release, reorder or dismissal loses continuity; use the existing gesture owner and retain cancellation and non-drag access. |
| Scroll-triggered reveals | Reveal only when it helps introduce or relate information. Keep content readable without it and test whether repeated reveals impede scanning. |
| Rare explanatory or success moments | Motion could explain a result or acknowledge meaningful progress; preserve truthful state and avoid animation that competes with the user's next task. |

Judge each candidate by purpose, frequency, response cost and function. Name the
useful feedback, state/spatial connection or explanation; identify what currently
confuses users and what the proposed movement would clarify. Frequent, keyboard-
initiated or information-dense work needs particular restraint, but input method
or an arbitrary daily count is not a blanket ban. Rare use alone does not justify
decoration. Reject motion that delays readiness, moves data during inspection,
obscures meaning or adds distraction without a useful signal. A static outcome is
valid, including when no candidate survives.

Return a short prioritized set of source-located opportunities: current behavior,
evidence, purpose, expected frequency and a concrete proposal. Specify properties,
direction/origin, duration/easing or spring behavior through the adopted tokens;
include resolved values when established, and label unverified tuning as a proposal.
Reuse the interaction recipes below only as contextual starting points. Include
interruption, reduced-motion/static alternatives and input/focus implications.
For scoped sweeps, account for inspected, inapplicable and uninspected seam classes;
record meaningful rejected candidates and their reasons without inventing a quota.
End with the most useful next action or a no-change verdict. A proposal does not
implement code or require a separate planning skill; authorized implementation
continues through this guide and the existing project workflow.

## Implement the smallest mechanism

Climb the ladder only as far as the effect needs: a CSS transition for a state
change; `@starting-style`, with `transition-behavior: allow-discrete` when
`display` changes, for entering content without JavaScript, behind a
mounted-attribute fallback where support is missing (a `<dialog>` or `popover`
also lists `display` and `overlay` in `transition-property` so its exit stays in
the top layer; where those are unsupported the exit is instant); the View
Transition API for a swap between two states of a view or two pages, wrapped in
`prefers-reduced-motion: no-preference`; a CSS animation when the
page is busy during the motion; the Web Animations API for scripted sequences;
the installed motion library when gestures, coordinated layout or exits need it.
Adding a dependency requires a real capability gap. Isolate and lazy-load heavy
motion runtimes and assets (physics or timeline plugins, Lottie JSON, 3D scenes)
outside the initial above-the-fold bundle whenever they are not needed at first
paint. Check current library/browser behavior for the chosen mechanism; do not
assume every CSS animation runs off the main thread. See
[MDN @starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style)
and [transition-behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior);
support status and fallbacks for these features are in the
[web platform feature map](web-platform.md#feature-map).

Specify transitioned properties rather than animating every property changed by
a state update. Give one controller sole ownership of an element's animated
properties—never let CSS transitions and a JavaScript or motion-library
controller fight over the same element's `transform` or `opacity`. Build each
animation [inside the frame budget](#build-inside-the-frame-budget).

When an imperative animation engine (such as GSAP or scripted WAAPI timelines)
runs inside a component framework (React, Vue, Svelte), keep setup strictly
client-only (never during SSR) and scope selector queries to the component's
root ref/container rather than matching globally across sibling instances. Track
and **revert** inline styles, tweens and scroll triggers on unmount and
dependency changes, and register animations created later in event handlers
inside that same cleanup scope (in GSAP projects, `useGSAP` with `{ scope }`
and `contextSafe`, or `gsap.context(fn, root)` with `ctx.revert()` on cleanup).

For layout-state transitions such as reordering, filtering or expanding cards
between two layouts, prefer the **FLIP** technique (*First, Last, Invert, Play*:
measure before/after geometry once, invert with a transform and animate only
`transform`, via the View Transition API, GSAP `Flip` or Motion layout) rather
than animating layout dimensions on every frame.

When animated, keep a surface's origin understandable: an anchored popover can
use its trigger-side `transform-origin`, while a centered dialog can settle in
place. Never pop a UI surface from `scale(0)`—start near rest (e.g. 0.9–0.97
with opacity) to avoid materializing from a point; `translate()` percentages are
relative to the element's own size and can keep a travel distance tied to a
drawer's geometry. These are options, not required treatments. Hidden or exiting controls must not
retain focus or intercept input. `opacity: 0` alone still receives clicks and
focus; coordinate dismissal with `inert`, `hidden`, or `visibility: hidden`
(e.g., GSAP's `autoAlpha: 0`), according to the surface's interaction contract.

### Keep layers visible through dismissal

Check the shared primitive first. For native dialogs, define the resting closed
state on `dialog` and its backdrop, the visible state on `[open]`, and the entry
origin in `@starting-style`. An animation only on `[open]` disappears on close.
Transition `display` and `overlay` with `allow-discrete` on **both** the layer
and its backdrop so their paint survives native dismissal. For example, scoped
to a new dialog with no existing motion owner:

```css
@media (prefers-reduced-motion: no-preference) {
  dialog.review, dialog.review::backdrop {
    opacity: 0;
    transition: opacity 160ms ease-out, display 160ms allow-discrete,
                overlay 160ms allow-discrete;
  }
  dialog.review[open], dialog.review[open]::backdrop { opacity: 1; }
  @starting-style {
    dialog.review[open], dialog.review[open]::backdrop { opacity: 0; }
  }
  dialog.review:not([open]), dialog.review:not([open])::backdrop {
    pointer-events: none;
  }
}
```

Use the project's timing. Keep native `showModal()`, `close()` and Escape;
don't delay semantic dismissal with a timer. For a popover use `:popover-open`.
Check a settled open → close as well as mid-entry dismissal and immediate
reopen. A change inside an open layer needs its own [continuity](#reveal-conditional-content-smoothly).
`overlay` and `allow-discrete` are Limited Availability—see the
[web platform feature map](web-platform.md#feature-map); unsupported engines
automatically keep instant native dismissal. Gate the transition inside
`@media (prefers-reduced-motion: no-preference)` rather than relying on a global
`*, *::before, *::after` reset, because `::backdrop` is not matched by universal
element selectors and will otherwise keep animating under reduced motion.

### Build inside the frame budget

Use these five cost checks to choose or diagnose a mechanism. Profile changes
that risk frame loss; do not turn straightforward transitions into a reporting
template.

| Cost | Look for |
| --- | --- |
| **Property** | Prefer `transform` and `opacity`; limit per-frame layout (e.g. size or `grid-template-rows`) to a small region that must push neighbors. For a page or long list, lay out once and animate transforms at final widths, or overlay the panel when appropriate. |
| **Driver** | One controller owns each property. Prefer CSS, WAAPI or the library's accelerated path. For pointer tracking that needs per-frame writes, update the element or a motion value, not component state. |
| **Count** | Assess simultaneous elements and promoted layers. If staggering a long list is useful, stagger the first few items or move the group without one animation per row. |
| **Moment** | Check overlap with mount, hydration, fetch completion and route work. Use compositor-friendly motion or separate heavy work from it without delaying readiness. Keep open/close state with the surface so a toggle needn't rerender the page. |
| **Surface** | Animated gradients, shadows and blur can repaint; moving under `backdrop-filter` can re-filter every frame. Check painted area and layer memory, especially viewport-sized or larger layers. |

If an expensive choice is necessary, [measure it](motion-tuning.md#diagnose-dropped-frames)
under representative load, preferably on a phone or with CPU throttling.
Without measurement, report the cost as a risk, not proven smoothness.

### Honor a reduced-effects mode

When the change affects a product's lite, low-power or reduced-transparency
path, verify the promise with computed styles and running animations, not by
eye. In affected surfaces (or across the relevant mode if its policy changed),
check for `backdrop-filter` or `filter` values other than `none` and animations
that still run after lazy content mounts. Inspect themes that alter effects;
justify any remaining effects against the mode's purpose and budget. This is
separate from [handling `prefers-reduced-motion`](#handle-interruption-and-alternatives).

A WebGL, canvas or CSS 3D effect needs more than this list: in the mode, its
canvas is unmounted so no context survives, and a still image takes its place.
See [GPU-heavy effects](gpu-effects.md#ship-three-forms).

### Reveal conditional content smoothly

For field errors, dependent groups, disclosures, summaries, editor/preview
swaps, save docks and reorders, preserve context before choosing motion.
Prevent avoidable shifts structurally: reserve inline error/helper space
(`min-height: 1lh`) when it fits, keep changing button labels in a stacked
grid cell (`grid-area: 1 / 1` with `visibility: hidden` on inactive labels),
stabilize scrollbar gutters (`scrollbar-gutter: stable`), use `svh` for static
sections that should not resize as browser chrome changes, and size text
skeletons by `line-height`.

Default to a brief transition across a discrete change of layer, selection,
layout or step. Trace what changes together: the trigger, the affected region
and anything it displaces. An entrance fade does not cover a snapping backdrop,
an abrupt replacement inside an open dialog or a disappearing exit. Coordinate
those changes without delaying input, focus, dismissal or the underlying action.
When the same container persists, transition the changing content rather than
replaying its entrance. Keep the current value legible during rapid updates.

For a step swap, prefer a stable shell. When the variants are small, stack
them in the same grid area so both contribute to intrinsic size. Use `inert`
and `visibility: hidden` for the inactive step (with `transition-behavior: allow-discrete`
or an exit delay when crossfading so outgoing paint is not cut off early), not
opacity alone. If reserving the larger footprint wastes space, use the bounded
[frame-budget exception](#build-inside-the-frame-budget) (small region pushing
neighbors): animate `height: auto` via `interpolate-size: allow-keywords` where
supported, or transition the wrapper from its current rendered height to the
incoming height and release the explicit height cleanly (verifying no snap when
releasing to `auto`). Retarget from the current frame on interruption. Avoid
hardcoded heights, stale focus targets and clipping at narrow widths or
increased text size.

Honor explicit static contracts. Keep typing, live filtering, rapid key repeats
and other high-frequency feedback immediate. Under reduced motion, remove
displacement and scaling; preserve meaning and usability without animation.

For an animated reveal, use the existing collapsible primitive and token (or
150–200 ms `ease-out` when no project token exists), or consider a
`grid-template-rows` transition from `0fr` to `1fr`; FLIP can handle
reorders without per-frame layout. Always set `min-height: 0` on the inner grid
child of a `0fr -> 1fr` wrapper—without it, grid items keep `min-height: auto`,
leaving dead space and failing to collapse. `interpolate-size: allow-keywords` can
animate to `height: auto` behind `@supports`, with a grid transition or
instant change as the fallback. `overflow: hidden` on the grid child clips
outward rings and shadows: use `overflow: clip` with `overflow-clip-margin`
where supported, or clip only during the transition. A collapsed `0fr` row
still contains its children: use `inert` while inaccessible or `hidden` once
closed. Keep `aria-describedby`, `aria-invalid` and the
[announcement path](interaction-accessibility.md#choose-announcement-priority)
in sync with the state; never wait for motion to end before announcing it.

Use the existing field-error, collapsible or reveal owner when its contract
fits. Make reuse decisions through the
[ownership contract](shared-ui-patterns.md#ownership-contract); do not add an
app-wide transition policy for one reveal. Check the changed state in a
[live browser](build-verification.md#exercise-the-build-in-motion), including
continuity, interruption where applicable, focus/paint clipping and the instant
reduced-motion path.

## Handle interruption and alternatives

Rapid toggles, reversal and repeated notifications must start from a coherent
current state. Preserve gesture continuity, cancel obsolete work, and check that
completion callbacks cannot apply stale state after interruption or unmount.
Prefer interruptible transitions (and `@starting-style` for entry) over
`@keyframes` that restart from zero on reversal, avoid `isAnimating` click
guards that drop input, use `AnimatePresence` `"popLayout"` or `"sync"` rather
than `"wait"` when input should stay responsive, set `pointer-events: none` on
closing overlays as soon as exit begins so clicks reach what is behind them,
and do not change an element's size while it is being dragged. In imperative
animation engines, resolve overlapping property writes on the same
target (for example, property-scoped `overwrite: "auto"` in GSAP) and watch for
stacked `from()`/`fromTo()` calls whose eager initial-state write
(`immediateRender`) overwrites an earlier tween's endpoint before it runs.

Honor reduced-motion preferences by reducing/removing unnecessary displacement,
parallax and repeated movement, and resolve `stroke-dashoffset` SVG line draws
directly to their static completed state (`0`). When imperative animations vary
by viewport breakpoint or `prefers-reduced-motion`, bind setup to a match-media
scope that automatically reverts animations and triggers when conditions stop
matching (such as `gsap.matchMedia()`). Preserve the information
through stable labels, icons or gentle changes when appropriate. Reduced motion
is not permission to retain a distracting effect under a different name.
Check nonessential interaction motion separately from automatic movement or
updates: [2.3.3 (AAA)](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
and [2.2.2 (A)](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
have different scope. Follow the adopted target; a reduced-motion CSS branch
alone does not prove conformance.

Never flash any region more than three times per second:
[2.3.1 (A)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)
is a hard seizure-safety ceiling, not an optional preference. Some motion
causes discomfort even when short: slow looping oscillation near 0.2 Hz, sudden
brightness or contrast jumps, and backgrounds or large surfaces that move
across the whole viewport. Fade such surfaces instead of moving them.
Where the design uses translucency or low-contrast layering, also honor
`prefers-reduced-transparency` and `prefers-contrast: more` from the theme
owner: solid surfaces and stronger borders replace blur and tint. See
[MDN prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency)
and [prefers-contrast](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast).

Continuous decoration (a pulse, a drifting background, a status glow) runs only
while visible: pause it offscreen (`IntersectionObserver`) and in a hidden tab
(`visibilitychange`), clean up timers on unmount, and use a static state under
reduced motion. [2.2.2 (A)](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
calls for a mechanism to pause, stop or hide nonessential automatic movement,
blinking or scrolling that lasts over five seconds and runs alongside other
content. Automatic updates shown alongside other content have no five-second
exemption; allow pause, stop, hide or frequency control unless essential. For
an auto-advancing interface, use a visible operable control such as Play/Pause;
pausing on hover and `focus-within` helps people interact but does not replace
that control. Do not render a control for animation that cannot run. A loop can
spend battery and frame time as long as the page is open: prefer a pre-drawn
shimmer or glow moved with `transform` or `opacity` and check the
[frame budget](#build-inside-the-frame-budget).

Restrict hover-only motion to `@media (hover: hover) and (pointer: fine)` and
keep the action usable on touch and keyboard. Essential meaning must remain when
animation is disabled, interrupted or unavailable. Gate initial `opacity: 0`
reveal styles behind an early root `.js` class (or use `@starting-style` /
self-running CSS) so failed or disabled scripts never leave content invisible.

## Gestures and continuity

Prefer the installed primitive's gesture owner. For custom pointer handling,
track the active `pointerId`, ignore pointers that arrive after the drag starts,
and use `setPointerCapture` when the drag must continue outside the hit area. Clean up on `pointerup`, `pointercancel`, `lostpointercapture` and
unmount; cancellation must not accidentally commit a dismissal. Choose scoped
`touch-action` behavior before the gesture starts, retaining native scrolling and
zoom where possible. A press that starts on a button, link or field inside the
draggable surface belongs to that control, so the drag handler returns early for
an interactive target. Set `user-select: none` on the root element when the
drag starts and clear it on each of those end paths; this temporary suppression
is the one exception to the controls-only rule in [mobile web](mobile-web.md#mobile-web). See [MDN pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events).

Keep the initial contact offset relative to the element so it does not jump to
center under the pointer. When grabbing a moving surface, continue from its
current rendered position. Hand release velocity to the settling mechanism when
supported; preserve direction and continuity on interruption or reversal, with
deliberate bounds rather than a reset to a canned starting frame. Exercise slow
drags, fast releases, re-grabs and cancellation. Retain a non-drag action.

Start a drag only after about 10 px of travel, then commit to one axis so a
vertical scroll and a horizontal swipe do not fight; before that threshold the
contact is still a tap. On release, choose the resting target from where the
velocity would carry the element, not from where it stopped: a short fast flick
expresses the same intent as a long slow drag. Project the rest position from
the release velocity under a constant deceleration (the platform scroll decay,
about 0.998 per millisecond, is a reference), then snap to the nearest target
from there; a flick of roughly 0.1 px/ms is a common starting threshold, tuned on
the device. When a release reverses an animation in flight, seed the new spring
with the current velocity instead of cutting to zero, and run two-dimensional
motion as independent X and Y springs so each axis settles on its own. See Apple's
[Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/)
for the projection and interruption model.

A gesture has two phases. While the pointer is down, the element tracks it 1:1:
write the position to a motion value or directly to the element's `transform`,
with no easing, spring or React state per move event. Past a boundary, apply
resistance (rubber-banding) rather than a hard stop. On release, physics takes
over from that velocity. Commit a dismissal on distance **or**
velocity so a short fast flick counts. A failed threshold snaps back quickly.
Overshoot usually belongs to a released drag; the same surface closed by a button
settles without bounce. A drag that follows the finger is not decorative
motion, so it stays under reduced motion; the release loses its flourish instead
(the throw, the overshoot, any effect layered on the gesture).

Derive linked values (overlay opacity, a background scale) from the dragged
value rather than animating them separately, so they stay in step through
reversal and interruption. Actions revealed as a row is dragged appear one
threshold at a time and stay `inert` until visible, because an invisible
control is still focusable and clickable. Anything a gesture can grab uses transitions or
springs that retarget from the current state; `@keyframes` restart from their
first frame. A press-and-hold fill progresses linearly because it shows elapsed
time; releasing early reverses it quickly. In general, let time stretch while the
user is still deciding (a hold, a drag past a boundary) and snap on the system's
response (release, commit, dismissal).

For a sheet or drawer, prefer the installed primitive or an established drawer
library over a hand-rolled gesture: momentum, linked overlay, velocity dismissal,
focus containment and Escape take considerable edge-case work. Verify touch on a
real device; trackpad simulation and device emulation misrepresent it.

For dropped-frame diagnosis, multi-element choreography (staggers, scroll-driven
CSS timelines, imperative scroll triggers, split-text reveals) and optional
`transitions-dev` or GSAP companions, load
[motion tuning and choreography](motion-tuning.md).

## Recipes by interaction

Use these as starting suggestions only when the project lacks a matching token.
Each recipe still goes through the [frame budget](#build-inside-the-frame-budget).
Durations are not accessibility thresholds or universal aesthetic requirements.
Choose by distance, size, frequency and input method, then inspect the real result.

| Interaction | Suggested starting point | Required behavior |
| --- | --- | --- |
| Press/hover feedback | CSS transition, 80–140 ms, `ease-out` | Fast reversal; hover enhancement only on capable pointers |
| Popover/menu | Opacity plus small anchored transform, 120–220 ms, `ease-out` | Remain anchored; preserve primitive focus and dismissal behavior |
| Tooltip | Opacity plus a 2–4 px offset, 100–150 ms, `ease-out`, after a hover delay | Keyboard `:focus` opens immediately (`0 ms`) rather than inheriting the hover delay; once one tooltip in a group is open, neighbors open at once without delay or animation, and the delay returns when the pointer leaves the group |
| Tab indicator | One indicator element translated between tabs, 150–250 ms, `ease-out` | Update selection semantics immediately; if a color wipe is part of the design, clip a decorative copy of the active styling to the indicator rather than duplicating interactive controls |
| Dialog/drawer | Short displacement/fade, 180–300 ms, decelerating entrance | Exit can be shorter; focus and input state must match visibility |
| Expand/collapse | Content-sized transition, 150–250 ms, `ease-in-out` | Retarget when content changes; avoid clipping focused descendants |
| Form conditional reveal | Height plus optional fade, 150–200 ms, `ease-out` | [Preserve layout context](#reveal-conditional-content-smoothly) and keep validation and feedback immediate |
| Toast | Modest translate/fade, 150–220 ms | Repeated items update/reflow coherently; essential information survives dismissal |
| Drag/snap | Damped spring following gesture velocity | Constrain movement, settle predictably and provide a non-drag action |

Choose easing by what the element is doing: decelerating (`ease-out`) for
anything entering or responding to the user, because the movement is fastest at
the moment the user is watching; in/out for an element already on screen moving
to another place; `linear` only for constant progress such as a hold fill,
scroll-scrubbed progress or a marquee. Accelerating (`ease-in`) delays the visible start, so it feels slower
than `ease-out` at the same duration; reserve it for exits that leave the
viewport. The browser keywords are gentle; a steeper custom curve (an ease-out
near `cubic-bezier(0.23, 1, 0.32, 1)`, an in/out near
`cubic-bezier(0.77, 0, 0.175, 1)`) is an illustrative starting point to define
once as a token, not a value to paste per component. Perceived speed matters as
much as the clock: a 180 ms select feels faster than a 400 ms one, and a loading
indicator that turns quickly reads as faster progress at the same wait.

For a gesture that can be released mid-flight, a physical spring can preserve
velocity more naturally. In an already installed Motion project,
`{ type: "spring", stiffness: 420, damping: 38, mass: 1 }` is an illustrative
starting configuration, not a token to add everywhere. Duration-based spring
settings (a duration near 0.5 s with bounce 0.1–0.3) are easier to tune; keep
most UI critically damped, with no bounce, and let bounce appear only where a
gesture carried momentum into the release. A decorative element that follows
the pointer interpolates toward it with a spring rather than binding the value
directly; functional data never trails the pointer. Tune overshoot and settling
on the actual component; avoid mixing physical parameters with duration-based
settings without checking that library's precedence rules.
See [Motion transitions](https://motion.dev/docs/react-transitions).

For a drag-to-dismiss toast, use the existing library's gesture and dismissal
contract. Distinguish intentional horizontal drag from vertical page scrolling,
handle cancellation, and restore the item when the threshold is not met. Keep a
keyboard/touch dismiss action; swipe is an enhancement. Pause an existing timeout
while users interact where appropriate, and while the tab is hidden, so a toast
does not expire unseen; when stacked toasts expand on hover, bridge the gaps
between them so moving between toasts does not collapse the stack. Ensure
actionable information can be recovered. Announcements follow the [accessibility reference](interaction-accessibility.md),
not the animation's completion. See [Motion drag](https://motion.dev/docs/react-drag).

## Motion audit and inspection

For a requested audit, record each relevant interaction's current effect, purpose,
observed issue and recommendation: keep, adjust, remove or remain static. Include
places where adding animation would delay frequent work, distract from reading,
obscure a value or compete with another signal. An audit need not produce new
animations and remains read-only unless implementation is requested.

Judge feel before judging values—but verify the motion environment first
(`prefers-reduced-motion`, root lite/calm flags and tab visibility/throttling;
use [`ui-craft-probe.js`](../scripts/ui-craft-probe.js) `currentTime` stepping
in background/agent tabs, per
[exercise the build in motion](build-verification.md#exercise-the-build-in-motion)).
Inspect normal-speed behavior first. Slow or step the frames when continuity,
overlap or exit cleanup is unclear; slow playback does not prove real-time
performance. Use a real phone for touch, device cost or device-specific behavior
when available; report what emulation did not establish.

### Remove or reduce motion

When asked to tone motion down, or when an audit verdict is remove or adjust,
start by subtracting: delete an unnecessary effect or reduce travel, duration,
stagger or looping. Replace movement with a simpler signal (e.g. a static color
change) when it serves the same purpose. Keep meaningful feedback and repair its
mechanism if that is necessary for the requested reduction; do not expand into
unrelated motion work.

Removal is not find-and-replace. Before each deletion, check what depends on it:

- **Hidden start states.** An `initial={{ opacity: 0 }}`, keyframe start frame or
  reveal class that waits for an observer leaves the element invisible once its
  animation is gone. Remove the start state with the animation.
- **Code that waits.** `animationend`/`transitionend` listeners, `onExitComplete`
  and timeouts sized to a duration keep delaying the UI. Move the work to the
  moment the change happens.
- **Unmount and focus timing.** Without an exit, `AnimatePresence` unmounts at
  once; focus moved in an animation callback must move immediately.
- **Masked layout jumps.** A `layout` or FLIP animation may hide a shift.
  Preserve the reading position structurally rather than reintroducing unwanted
  movement to conceal it.
- **Tests** that wait for animation classes or durations: synchronize on
  observable state instead.

Then remove what the removals orphaned: unreferenced `@keyframes`, animation
utilities and tokens, `motion.*` elements without motion props, empty
`AnimatePresence` wrappers, unused variants and imports. Propose, rather than
perform, uninstalling a motion library that is no longer imported. Verify with
the type checker and tests, grep every removed name, and report removals,
reductions and the deliberately kept animations with the purpose that saved each.

Recheck the changed input sequence and final state at normal speed and with
reduced motion. Name unavailable inspection tools or untested states instead of
reporting a visual pass.

For a claimed motion benefit, name the task: detecting feedback, following an
object, interpreting change or completing repeated work. Compare an equally
informative static alternative with equivalent content and balanced order where
feasible. Inspect realistic repeated actions; record correct interpretation,
errors and task time including animation, accumulated waiting and loss of place.
Report preference separately using the
[measurement distinctions](behavioral-design.md#separate-perception-performance-and-recall).
No observed target benefit leaves the claim unestablished, with uncertainty
reported; a visually preferred effect is not automatically more usable.

### Review checklist

- Does the movement explain a useful change without delaying repeated work?
- Do entry, exit and anchoring make sense beside the real surrounding content?
- Do rapid activation, reversal, unmount and gesture cancellation leave one
  coherent state, without stale callbacks or duplicate toasts?
- Are exiting/hidden surfaces excluded from interaction at the correct time,
  with focus restored according to their primitive's contract?
- Can keyboard, touch and reduced-motion users obtain the same outcome?
- Do dynamic content and resize preserve legibility and spatial continuity?
- Does a group read as one motion, with layout and focus changing coherently and
  no choreography blocking a control the user can act on?
- Do the [frame-budget](#build-inside-the-frame-budget) checks flag costly
  properties or scenarios, and are smoothness claims backed by measurement
  rather than by the property name?
- For imperative engines, split-text reveals or JS scroll triggers: are
  selectors scoped to the component root, inline styles/triggers reverted on
  unmount and media-query exit, split text screen-reader-safe and font/resize
  resilient, and debug markers removed?

Reuse the shared review pass and stop after the requested behavior is verified.

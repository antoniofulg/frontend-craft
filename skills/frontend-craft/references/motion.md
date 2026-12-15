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
| Appearing/disappearing content | A disclosure, route change or collection update loses context; first stabilize the layout, then consider a [conditional transition](#reveal-conditional-content-smoothly) if it would help. |
| Anchoring and dismissal | A panel loses its relationship to its trigger or exits in a confusing direction; follow the real geometry, primitive and dismissal contract. |
| Group entrances | Related items arrive without a useful sequence; a small stagger may clarify grouping but must not delay interaction or repeated work. [Coordinate](#coordinate-several-moving-elements) the group as one motion. |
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
place. Near-rest scaling (e.g. 0.9–0.97 with opacity) can avoid the distraction of
materializing from a point; `translate()` percentages are relative to the
element's own size and can keep a travel distance tied to a drawer's geometry.
These are options, not required treatments. Hidden or exiting controls must not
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
Keep instant native behavior on unsupported engines and under reduced motion.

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

If an expensive choice is necessary, [measure it](#diagnose-dropped-frames)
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
and hidden visibility for the inactive step, not opacity alone. If reserving
the larger footprint wastes space, transition the wrapper from its current
rendered height to the incoming height, then release the explicit height.
Retarget from the current frame on interruption. Avoid hardcoded heights,
stale focus targets and clipping at narrow widths or increased text size.

Honor explicit static contracts. Keep typing, live filtering, rapid key repeats
and other high-frequency feedback immediate. Under reduced motion, remove
displacement and scaling; preserve meaning and usability without animation.

For an animated reveal, use the existing collapsible primitive and token, or
consider a `grid-template-rows` transition from `0fr` to `1fr`; FLIP can handle
reorders without per-frame layout. `interpolate-size: allow-keywords` can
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
is the one exception to the controls-only rule in [mobile web](interaction-accessibility.md#mobile-web). See [MDN pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events).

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

## Diagnose dropped frames

Name the cause before changing code; each fix states which cause it addresses.
Budget a frame at 16.7 ms on 60 Hz displays and 8.3 ms on 120 Hz ones, and judge
on a mid-range phone, since a fast laptop hides most of these causes. The same
list is the reference for the [frame budget](#build-inside-the-frame-budget) at
build time. Work down it in order:

1. **Property cost.** `transform` and `opacity` skip layout and paint, and they
   are the only two to rely on for it. Chrome also composites `filter`; other
   engines may repaint it, and `clip-path` and `background-color` composite
   unreliably, so measure before treating any of the three as cheap. `box-shadow`, `border-radius` and `color` repaint every frame; `width`,
   `height`, `padding`, `margin`, `top` and `left` also re-run layout, which can
   move surrounding content. Swap to an equivalent cheaper property: `scale()`
   for size changes, `translate()` for position, `opacity` for visibility and
   a pre-rendered shadow layer's `opacity` for a growing shadow.
   Expand `transition: all` to see what it actually animates.
2. **Busy main thread.** `requestAnimationFrame`-driven animation competes with
   scripts, so it drops frames while the page navigates, fetches or hydrates.
   CSS transitions/animations and the Web Animations API can run off the main
   thread for composited properties. Move motion that plays during heavy work
   there. In Motion, independent transforms such as `x` and `y` are accelerated
   from 14.2; work computed in JavaScript each frame, such as layout animations
   (`layout`, `layoutId`), `onUpdate` and motion-value derivations, runs on the
   main thread, and animated CSS variables are not accelerated. Check the
   installed version's documentation.
3. **Re-render or tween allocation per frame.** State updates inside
   `requestAnimationFrame`, pointer, scroll or drag handlers re-render the
   component every frame, and spawning a new imperative tween/animation object
   on every `pointermove` or `scroll` tick piles up work and garbage collection.
   Write to a persistent motion value, a reusable target interpolator (such as
   `gsap.quickTo()`), or the element's style through a ref.
4. **Renders around an open or close.** A drawer, sheet or dialog that renders
   several times as it opens or closes spends those frames in script. Four
   things cause it: the open flag sits high in the tree, in a context or in the
   URL, so everything that reads it renders too
   ([React context](https://react.dev/reference/react/useContext)); effects or
   a transition-end callback set more state after the first render (open, then
   mounted, then visible, then measured); the content mounts, fetches or
   measures as the motion starts; an inline object or function used as a
   context value, a `memo` prop or an effect dependency changes on each render,
   which defeats the skip or runs the effect again. Hold the flag in the
   component that owns the surface. Pass the page and the surface's content as
   `children`, which a state change in the wrapper
   [does not re-render](https://react.dev/reference/react/memo). Make one state
   change per open or close and derive the rest. Mount heavy content before the
   motion or after it ends, or keep it mounted and `inert` while closed. Count
   commits in a development build with the React Profiler, or an `onRender`
   callback on a [`<Profiler>`](https://react.dev/reference/react/Profiler)
   around a node that stays mounted. Expect about one commit for the toggle,
   plus one when the exit unmounts the element; each commit beyond that is one
   of the causes above.
5. **Layout read after a write.** Reading geometry (`offsetHeight`,
   `getBoundingClientRect()`) after changing a style makes the browser run
   layout at once, and doing it per element in a loop repeats that for each
   one. Read every value first, then write; measure once before the animation
   starts, not on each frame. See
   [web.dev on layout thrashing](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing).
6. **Scroll-linked work on the main thread.** A `scroll` listener that writes
   styles runs on the main thread while the page scrolls on another, so the
   effect lags the scroll and stutters under load. Drive progress with a CSS
   scroll-driven animation (`animation-timeline: scroll()` or `view()`), which
   [can run off the main thread](https://developer.chrome.com/docs/css-ui/scroll-driven-animations);
   follow [scroll-driven CSS choreography](#scroll-driven-css-choreography) for
   support gating and layout traps, and leave the element static where support
   is missing. When scrolling only starts an animation, use
   `IntersectionObserver` and no scroll listener.
7. **Cost that grows with content.** A CSS custom property changed on a parent
   recalculates style for every descendant that inherits it; set `transform` on
   the moving element instead. Count the elements animating at once and the
   layers they create: each promoted layer costs memory, and a phone runs out
   long before a laptop does. An object built from many faces with
   `transform-style: preserve-3d` makes every face a layer; budget them with
   [GPU-heavy effects](gpu-effects.md#budget-the-effect). See
   [web.dev on layer count](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count).
8. **Paint on every frame.** A loading shimmer moved with `background-position`,
   an animated gradient, an SVG stroke or filter and a pulsing `box-shadow` all
   repaint each frame. Draw the look once on its own element and animate that
   element's `transform` or `opacity`: a gradient strip translated across a
   clipped box, a shadow layer faded in. Paint flashing in DevTools shows what
   repaints.
9. **Expensive filters.** Animated `blur()` becomes costly quickly, especially in
   Safari; keep it small (a few pixels is enough to soften a crossfade). A
   `backdrop-filter` surface is filtered again whenever what lies behind it
   changes, so content scrolling or animating under a blurred bar, or the bar
   itself moving, pays for the blur on each frame. Keep the blurred area small
   and still, and measure it on a phone.
10. **Layer hand-off.** A one-pixel shift at the start or end of a transform can
   come from the browser promoting the element mid-animation. Only then add
   `will-change: transform` to the animating element itself; each promoted layer
   costs memory, and the hint fixes none of the causes above. Naming a
   transform property or `filter` also makes the element the containing block
   for its `position: fixed` descendants, and any promoting value creates a
   stacking context: check a fixed tooltip or dialog inside it and its `z-index`
   order against siblings. See
   [MDN will-change](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change).
11. **Heavy SVG animation.** Animating inside a large inline SVG adds DOM and
   rasterization cost on every update. Split complex artwork into a static base
   layer plus minimal animated nodes, avoid inlining huge SVGs inside
   frequently re-rendering components, and downgrade or remove heavy SVG
   filters, masks and blurs on mobile devices.

Confirm with a measurement, in this order of strength:

- **A real phone** over remote debugging, for device cost. Desktop CPU
  throttling does not model a weak GPU.
- **The Performance panel with CPU throttling.** Its Frames section marks
  dropped and partially presented frames, and its main-thread track shows the
  long tasks under them. Throttling is relative to the machine, so
  [calibrate a preset](https://developer.chrome.com/docs/devtools/performance/reference)
  or say which slowdown was used.
- **A frame sampler**, when only a scripted browser is available. Start it,
  play the animation, then read the counts:

  ```js
  const f = (window.__frames = { n: 0, slow: 0, worst: 0 });
  let last = performance.now();
  (function tick(now) {
    const d = now - last; last = now;
    f.n++; if (d > 25) f.slow++; f.worst = Math.max(f.worst, d);
    f.id = requestAnimationFrame(tick);
  })(last);
  // afterwards: cancelAnimationFrame(window.__frames.id)
  ```

  25 ms is one and a half frames at 60 Hz; halve it for 120 Hz. The sampler
  sees main-thread frames only: an animation carried by the compositor can stay
  smooth through a long task that the sampler counts as slow, so read it for
  script-driven motion and as a sign of a busy main thread otherwise. Run it
  in a visible, focused page, since a hidden tab pauses the callbacks. In
  Chromium, `long-animation-frame` entries from a `PerformanceObserver` name
  the scripts behind each frame delayed past 50 ms
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing)).

Report each finding with its location, cause, before and after, and how it was
confirmed: measured (device or slowdown, slow frames out of total), read from
code, or still needing a device recording. For page-level responsiveness, use
[performance](performance.md).

## Coordinate several moving elements

When two or more elements move in response to one event, coordinate them as one
motion. Most groups get simpler: cut moving parts first, then run the rest in
parallel. Give each element a role before choosing timing:

| Role | Treatment |
| --- | --- |
| Lead: what the user must notice | Make its timing, direction or emphasis distinct; it need not move furthest |
| Support: secondary content | Tie it to the lead without competing for attention |
| Decoration: badges, dividers, accents | Keep static unless changing it helps the group read |
| Static: everything else | Does not animate |

Two competing leads signal a hierarchy problem that motion cannot fix.

Relate each pair deliberately:

- **Together** when both belong to one object or moment, or when their order
  carries no meaning. Sub-animations of one component share a duration and easing
  family (set once through `MotionConfig` or a shared custom property).
- **Overlap** (a stagger) when order carries meaning, such as reading order or
  cause and effect. In product UI, keep steps around 30–80 ms and the whole group
  near 300 ms or less; stagger the first few items and let the rest arrive
  together. Vary distance and treatment by role; identical delays read as
  mechanical. Public first-visit moments can take longer steps. A CSS stagger
  built on `animation-delay` needs `animation-fill-mode: backwards` (or `both`):
  without it each item shows its resting style through its delay, then jumps to
  the first keyframe
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-fill-mode)).
  A virtualized list unmounts and remounts rows during scrolling, so an
  entrance tied to mount plays again each time; run the entrance on the list
  as a whole, or only for rows that are new to the data.
- **Sequence** only when showing both at once looks broken: two dense views in a
  container that resizes in both dimensions, or an element that would visibly
  pass through another. Start the second just before the first ends.
- **Carry**: when a child's motion cannot be controlled directly, move its parent.

Choreography rules:

- One entrance per container. A panel that slides in carries its content; its
  children appear with it unless their order itself carries meaning.
- Avoid giving every section of a long page the identical scroll-reveal
  direction, delay and easing: uniform per-section reveals create a
  generated-template feel ([generated defaults](review.md#check-generated-interface-defaults))
  and slow scanning. Leave routine sections static or vary treatment by role.
- When siblings should close the gap during an exit, remove the exiting element
  from layout as it fades: use `AnimatePresence mode="popLayout"` (the exiting
  child forwards its ref inside a positioned parent), or position it absolutely
  at its current place. If a collapse is meant to push neighbors, use a bounded
  [conditional reveal](#reveal-conditional-content-smoothly) instead.
- In a shared-element move (Motion's `layoutId`), each pair has its own id.
  Derive list ids from the item key and name two groups on one page
  differently, or elements never meant to pair will morph into one another.
  Leave `initial` and `exit` off the shared element: both play during the move,
  so an opacity exit makes it vanish halfway. Position and size come from each
  state's own layout; a value interpolated through the move, such as the
  radius, goes through `animate`.
- A crossfade can connect a swap within one container if half-visible layers
  do not obscure meaning. A small blur can soften the overlap but costs paint
  in some engines; measure it ([dropped frames](#diagnose-dropped-frames)).
- Direction follows the user's spatial model, including reading direction and
  the project's navigation convention. For directional exits in Motion, pass
  `custom` through `AnimatePresence` and the child; an exiting child cannot
  receive new props through the usual render path.
- Short, coordinated exits often preserve context without delaying the next
  action. Match entry and exit when that explains where the surface went.
- Secondary effects land on the event they belong to (a pulse on the click, not
  on the preceding hover). A repeated action skips the buildup.
- When a container resizes by varying amounts, scale the duration by distance
  within a clamp so small changes do not flicker. With a few states, hand-tune
  each transition.
- Every element is usable as soon as it is visible; choreography never blocks a
  control the user is reaching for.

Try the relevant interruptions: re-trigger mid-flight, click Next twice or
switch views quickly. Retarget from the current state or cancel obsolete work;
guard completion before starting an idle loop and keep keys stable so rapid
swaps do not leave stale children mounted. Under reduced motion, drop
nonessential delays and movement.
For complex sequences, sketch the timeline (element, role, start, duration
and relationship) and scrub a recording: a wave and a queue can look identical
in stills.

### Scroll-driven CSS choreography

Render the finished static layout in base CSS first, then gate scroll-linked
choreography inside `@supports (animation-timeline: view())` and
`@media (prefers-reduced-motion: no-preference)` (plus a suitable viewport-width
query when small screens should stay static). Never ship a JavaScript
scroll-scrub polyfill as a fallback—fall back to the static layout or a one-shot
`IntersectionObserver` reveal.

- **Shorthand reset trap.** The CSS `animation` shorthand resets
  `animation-timeline` and `animation-range` to their initial values; always
  declare `animation-timeline` and `animation-range` **after** `animation:`.
- **Sticky + `view()` trap.** An element inside a `position: sticky` pane does
  not move relative to the viewport while stuck, so it cannot drive its own
  `view()` timeline. Declare a named `view-timeline: --name block` on the tall
  outer scroll track and have sticky children consume `animation-timeline: --name`
  with `animation-range: contain ...`.
- **Linear scrub, never on reading copy.** Scroll-scrubbed progress maps 1:1 to
  scroll distance (`linear` easing) and belongs on structural visuals or
  progress indicators—never scrub body prose under the reader's eyes.

### Imperative scroll triggers (when a project already uses them)

Prefer native scroll and CSS scroll-driven animations where they fit; do not
add scroll-hijacking wrappers (such as `ScrollSmoother`) or JS scroll-scrub
libraries without a real capability gap. When a project already uses an
imperative scroll-trigger library (such as GSAP `ScrollTrigger`):

- **Top-level attachment only.** Attach the scroll trigger to a top-level tween
  or timeline, never to a nested child tween inside a timeline. Choose either
  continuous `scrub` or discrete `toggleActions` on a trigger, never both.
- **Linear scrub and untouched pin wrapper.** Keep scrubbed timelines and
  horizontal scroll-linked container tracks linear (`ease: "none"`) so scroll
  distance maps 1:1 to visual travel. Do not animate the pinned element itself;
  pin the outer wrapper and animate its child.
- **Document order and layout refresh.** Create triggers in top-to-bottom page
  order (or set explicit refresh priority) so upper pins do not skew lower
  trigger positions. Refresh trigger geometry (`ScrollTrigger.refresh()`) after
  async content, images or webfonts change layout, kill/revert triggers on
  unmount and strip debug `markers` before shipping.

### Split-text animations

Splitting headings or display lines into nested `<div>`/`<span>` fragments for
staggered line, word or character reveals (whether via GSAP `SplitText` or
custom DOM wrappers) carries recurring accessibility and layout traps:

- **Preserve screen-reader semantics.** Splitting words or characters causes
  assistive technology to spell letters or pause at every node. Keep the full
  text accessible (`aria-label` on the split container with `aria-hidden="true"`
  on the generated fragments, or a screen-reader-only copy when nested links or
  inline semantics must stay interactive).
- **Measure after fonts and track resize.** Wait for `document.fonts.ready`
  before computing line breaks, and revert and re-split when container width
  changes so wrapped lines never freeze stale. Avoid `text-wrap: balance` on
  split containers and check for kerning shifts when splitting individual
  characters.
- **Minimize nodes and revert.** Split only the granularity actually animated
  (lines or words rather than characters by default), and revert the DOM back to
  plain text once the reveal finishes, on unmount, or under reduced motion.

## Optional transitions-dev recipes

When a concrete transition recipe would help, consult an installed
`transitions-dev` catalog for the matching interaction, such as an anchored
dropdown, sliding tab indicator, content reveal or icon swap. Load its index and
selected recipe only. It complements Impeccable's direction and this reference's
behavior checks; it does not determine where animation belongs.

The inspected version offers `transitions reveal` for browsing, `transitions
review` for review, `transitions apply` for installation and `transitions refine`
for token suggestions. These are skill workflows, not assumed shell executables;
check the installed entrypoint for current syntax. Choose the mode matching the
request; review/browsing does not authorize application or a global token migration.

Use the current recipe's hooks and cleanup contract while integrating with the
existing component/state owner. Prefer its per-recipe variables for a single
effect; map tunable values to adopted motion tokens where supported rather than
installing a competing global scale. Preserve the recipe's reduced-motion branch
and verify actual keyboard, focus, interruption and theme behavior. A CSS recipe
does not replace an accessible dialog, menu or tabs primitive. Measure expensive
effects under representative load using [performance](performance.md).

The inspected catalog permits project use but restricts republication as a
competing library, template pack or component kit. Check its license; keep recipe
files, shared CSS and catalog outside this distributable skill. If unavailable,
use the project's existing mechanism or the independently authored suggestions
below; do not claim the catalog was consulted or recreate its library.

## Optional GSAP companion

When a project already uses GSAP—or a real capability gap justifies adding it
over CSS/WAAPI—an installed official `greensock/gsap-skills` companion (or
official GSAP documentation) supplies exact GSAP API syntax and plugin options.
Frontend Craft stays stack-neutral and owns whether to animate, the
smallest-mechanism ladder, accessibility, frame budget and verification; do not
default to GSAP where CSS or WAAPI is simpler, and do not adopt blanket
`will-change: transform` hints or scroll hijacking. If offline plugin guidance
would solve a recurring problem in a project that already uses GSAP heavily,
`npx skills add greensock/gsap-skills` is a project-local option, not a
prerequisite or a reason to install it globally. Note for dependency planning:
following Webflow's
acquisition, GSAP and all formerly Club GSAP plugins (`SplitText`, `Flip`,
`MorphSVG`, `DrawSVG`, etc.) ship free for commercial use in the public `gsap`
npm package with no private registry or `.npmrc` auth token required.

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
| Form conditional reveal, if useful | Height plus optional fade, 150–200 ms, `ease-out` | [Preserve layout context](#reveal-conditional-content-smoothly) and keep validation and feedback immediate |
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

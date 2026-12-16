# Motion tuning, choreography and companions

Read when diagnosing dropped frames or jank, coordinating several moving
elements (staggers, scroll-driven CSS choreography, imperative scroll triggers,
split-text reveals), or integrating optional `transitions-dev` / GSAP companions.
Core motion purpose, default continuity, dismissal, frame budget and reduced
motion remain in [motion](motion.md).

## Diagnose dropped frames

Name the cause before changing code; each fix states which cause it addresses.
Budget a frame at 16.7 ms on 60 Hz displays and 8.3 ms on 120 Hz ones, and judge
on a mid-range phone, since a fast laptop hides most of these causes. The same
list is the reference for the [frame budget](motion.md#build-inside-the-frame-budget) at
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
  [conditional reveal](motion.md#reveal-conditional-content-smoothly) instead.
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
in [motion](motion.md#recipes-by-interaction); do not claim the catalog was
consulted or recreate its library.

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
following Webflow's acquisition, GSAP and all formerly Club GSAP plugins
(`SplitText`, `Flip`, `MorphSVG`, `DrawSVG`, etc.) ship free for commercial use
in the public `gsap` npm package with no private registry or `.npmrc` auth token
required.

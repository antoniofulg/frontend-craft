# GPU-heavy effects

Read when building, changing or reviewing an effect that runs on the GPU: a
WebGL or canvas background (moving cloth, a mesh gradient, particles, a
shader), a three.js scene, a CSS 3D object built from many faces, or a large
blurred overlay. Also read when a page reloads by itself or crashes on a
phone, most often an iPhone, since that is how a tab killed for memory looks.

These effects fail on phones in a way a laptop never shows. iOS kills a tab
whose processes use too much memory, and Safari reloads the page; if the page
grows the same way again, it is killed again and the visitor sees a reload
loop and then an error. Nothing reaches the console. Desktop CPU throttling and
device emulation do not model it: they slow the CPU, not the GPU's memory.

The motion rules still apply: [frame budget](motion.md#build-inside-the-frame-budget),
[pausing loops nobody sees](motion.md#handle-interruption-and-alternatives) and
[dropped frames](motion-tuning.md#diagnose-dropped-frames). This reference adds the
memory, lifecycle and fallback rules those do not cover.

## Starting defaults

Use these until the page has its own measurements. They come from one
production landing page with a WebGL cloth and CSS 3D devices that crashed
iPhones and was repaired; they are starting points, not limits proven for
every device. Re-measure and record the values the project settles on.

| Decision | Default | Why |
| --- | --- | --- |
| Frame rate of an ambient effect | 30 fps, by skipping frames under ~30 ms | Halves GPU work; a background reads as smooth at 30 |
| Device pixel ratio | `min(devicePixelRatio, 2)`, then the pixel budget below | A DPR 3 phone otherwise draws 2.25 times the pixels of DPR 2 |
| Pixel budget per canvas | ~0.8–1 MP on phones, ~2 MP on desktop | Caps the drawing buffer whatever the screen |
| WebGL contexts | One per visible surface, or one shared by several scenes | Each context reserves memory; browsers cap live contexts and drop the oldest |
| Layer candidates on a phone | ≤ 30 per scroll position, ≤ 8 of them in 3D | The crashing page had ~135, 110 in 3D |
| Slow frame (runtime step-down) | Median frame gap above 40 ms, two 2 s samples in a row | Below 25 fps, while tolerating phones that cap pages at 30 fps for battery |
| Stall | Median gap above 100 ms | Skip straight to a still image |
| Ignored gap | 250 ms and longer | A throttled or occluded window delivers about one frame a second without reporting `document.hidden` |
| Crash guard | Heartbeat every 5 s; a record under 15 s old at load means a crash; light form for 7 days | Long enough to catch a kill, short enough to forgive a fixed release |
| Memory | Peak and settled GPU memory at most 110% of a comparable reference page | An absolute figure varies by device; a reference that stays up on the same device does not |

## Ship three forms

Build the effect in three forms and pick one before the first paint:

- **Full**: the designed effect, for desktops and capable tablets.
- **Light**: the same composition with the expensive parts taken out, for
  phones. One context per surface, the pixel budget, flat planes instead of 3D
  slices, no `filter` or veil over the canvas.
- **Static**: no WebGL, no running effect. A still image of the effect at its
  first frame, captured from the real effect per theme and framing.

The static image is also the base layer of the other two forms: it sits under
the canvas from the first paint, and the canvas fades in after its first live
frame. The page is complete before any effect script runs, so a missing
WebGL, a failed shader, a blocked script or a crash leaves the image, not a
hole. Start the live effect from the image's exact frame and ease it into
motion over a couple of seconds, so the handover does not jump.

Decide the form in a small inline script in `<head>` that writes an attribute
on `<html>` (for example `data-effects="full|light|static"`), and let CSS hide
what each form does not use. Why: a decision made after hydration shows the
heavy form first and then removes it, which is the memory peak the forms exist
to avoid. Make the script idempotent (`if (!window.__effectsForm)`), because
some frameworks run head scripts again during hydration. Give tests a way to
force each form (a query parameter or cookie), since headless Chromium often
renders WebGL in software and would pick the static form on its own.

### Read the device honestly

Choose the form from signals the browser actually reports:

- **Static**: `prefers-reduced-motion: reduce` (one still frame is enough),
  `navigator.connection.saveData`, `prefers-reduced-transparency`, a software
  or weak renderer (`swiftshader`, `llvmpipe`, `software`, `Intel GMA`, older
  `Intel HD Graphics` generations, `Mali-4xx`, `Adreno 3xx`), or a
  context refused under `failIfMajorPerformanceCaveat: true`.
- **Light**: phones, and devices with `navigator.deviceMemory <= 4` together
  with `navigator.hardwareConcurrency <= 4`.
- **Full**: everything else.

Safari exposes neither `navigator.deviceMemory` nor a real renderer name (it
reports "Apple GPU"), so a check built on those never fires on an iPhone or
iPad. Detect them by name: `/iP(hone|od)/` and `/iPad/` in the user agent,
plus iPadOS, which reports a Mac user agent: `/Macintosh/` with
`navigator.maxTouchPoints > 1`. Give iPads the static form until the light
form has measured within the memory budget on one: a tablet screen at DPR 2
draws far more than a phone, and in the case behind the defaults the light
form still exceeded it. On iOS, do not open a WebGL
context just to probe the GPU: the answer tells little and the context costs
memory. Elsewhere, release the probe context at once
(`getExtension('WEBGL_lose_context').loseContext()`) and cache the answer in
`sessionStorage`, so later pages open no probe at all.

Fail closed. When a signal is missing or a check throws, pick the lighter
form. A page embedded or served from an unexpected host gets the static form.

When an effect can use **WebGPU**, never treat `'gpu' in navigator` alone as
capability—blocked, software-restricted and headless GPUs still expose the
property while refusing a real adapter. Gate WebGPU behind both
`'gpu' in navigator` and a guarded `await navigator.gpu.requestAdapter()`
returning a non-null adapter; on `null` or rejection, step cleanly down to the
WebGL2 path or the static/CSS fallback without throwing or blanking the canvas.

## Budget the effect

Most of the memory goes to what surrounds the drawing, not the drawing:

- **No filter or veil over a canvas.** A CSS `filter: blur()`, a
  `backdrop-filter` or a translucent pseudo-element over a full-bleed canvas
  makes the compositor keep extra full-size buffers of it. In the case behind
  the defaults, the blur and veil cost about 200 MB and the cloth drawing about
  30 MB. Bake softness into the shader or the still image instead.
- **CSS 3D builds many layers.** A "3D" object assembled from slices with
  `transform-style: preserve-3d` (rounded edges made of dozens of thin faces)
  turns every slice into a compositing layer. One phone mockup built that way
  was ~128 layers, and it alone pushed Safari's GPU process past 1 GB. In the
  light form use `transform-style: flat`, a single plane per face and a
  gradient for the edge; render real depth in the one WebGL context instead.
- **Fixed layers animated by scroll.** A fixed full-screen layer whose
  background changes with scroll repaints a viewport-sized buffer on every
  frame. Paint static tints as the page's own background images.
- **Hidden rigs still cost.** An element at opacity 0 or off screen keeps its
  layers. Give parked parts `content-visibility: hidden` or `display: none`.
- **Canvas size.** Compute the drawing buffer as
  `scale = min(min(devicePixelRatio, 2), sqrt(budget / (cssWidth * cssHeight)))`
  and round each side with `Math.max(1, Math.round(...))`. Guard every size and
  ratio with `Number.isFinite(v) && v > 0` before `setSize`, `viewport` or
  `drawImage`: a zero-size canvas makes `drawImage` throw `InvalidStateError`,
  and a `NaN` size from a collapsed container ends the effect on some devices.
- **Context attributes.** In the light form request
  `{ antialias: false, stencil: false, powerPreference: 'low-power' }`;
  `failIfMajorPerformanceCaveat: true` in every form.

Count the layers in each form with the [probe](#verify-in-three-tiers) and
keep the light form within the budget at every scroll position.

## Own the context lifecycle

Every `getContext('webgl'|'webgl2')` has a matching release, written in the
same change:

- On unmount, route change, switching to the static form or giving up at
  runtime, cancel the frame loop, disconnect every observer and listener, free
  GPU objects (`dispose()` on geometries, materials, textures and render
  targets; `deleteBuffer`, `deleteTexture` and `deleteProgram` in raw WebGL),
  then release the context: `getExtension('WEBGL_lose_context').loseContext()`,
  or `renderer.dispose()` followed by `renderer.forceContextLoss()` in three.js.
  Garbage collection would free it eventually; a phone runs out first.
- Several scenes on one page share one context. With three.js, one renderer
  draws each scene and copies the frame into each scene's own 2D canvas.
  Browsers cap live WebGL contexts and drop the oldest past the cap, and each
  context reserves memory before it draws anything.
- Listen for `webglcontextlost` on every canvas: stop the loop and show the
  still image. Do not try to restore on a phone; the loss usually means memory
  pressure.
- A module loaded asynchronously can arrive after the effect stopped. Check a
  `stopped` flag when it resolves and dispose what it created.
- When the product's lite or reduced-effects setting turns on, unmount the
  canvas element rather than hiding it, so no context survives; turning it off
  again creates a fresh one.
- Keep the effect's runtime small and bundled with the page if it is needed
  above the fold. A late chunk queued behind the rest of the page makes the
  live effect arrive many seconds after the still image on a slow phone.

## Run the loop only when it shows

- Start after the hero's entrance animation and the LCP element have painted,
  then on idle when the effect's container is within a viewport of the screen
  (`IntersectionObserver` with `rootMargin: '100% 0px'`).
- Schedule `requestAnimationFrame` only while the canvas intersects the
  viewport and `document.hidden` is false; a sheet behind later sections stops
  drawing while it is off screen.
- Cap the rate by time (`if (now - last < 30) return`) and advance the
  simulation by `min(now - last, 100)`, so a long pause does not jump.
- Under reduced motion, draw one frame and stop; follow `matchMedia` changes.

## Step down at runtime

A device that passed the head script can still be too slow. Measure the
effect once the page has settled and step down, never up, in the same visit:

1. Designed.
2. Half the pixel budget and 20 fps.
3. A still frame, with the loop stopped.
4. Removed: fade out, release the context and keep the still image.

Sample the median gap between frames over 2 s, after load plus a 2 s warmup.
Step down after two slow samples in a row, and jump to the still frame on a
stall (see [defaults](#starting-defaults)). Ignore gaps of 250 ms and longer
when sampling. Keep the decision in a pure function (`nextTier(state, sample)`)
so it can be unit-tested, and remember the outcome for the session so the next
page starts at the step reached. When several monitors exist (the effect, a
film, a page-wide fluency guard), name their thresholds together and say why
they differ.

## Survive a crash

A killed tab runs no unload code, so detect the crash on the next load:

- While a light or full page is visible, write `armed:<timestamp>` to
  `localStorage` at once and every 5 s; remove it on `visibilitychange` to
  hidden, on `pagehide` and on unmount; write it again on `pageshow`.
- At load, an `armed` record younger than 15 s means the previous page died.
  Record `down:<timestamp>`, serve the static form to that device for 7 days
  and report the event once to the error tracker with a coarse device tag
  (screen size and DPR, never a fingerprint). An older record is stale. Offer
  a reset (a query parameter) for support.
- Add a server-side kill switch: an environment value rendered into `<html>`
  that the head script reads, with values such as `on`, `phones-off` and
  `off`. Treat anything unrecognized, a typo included, as `off`. Document how
  to flip it without a deploy from source.
- The crash record is device storage; state it in the privacy notice per the
  project's [storage rules](security.md).

## Let people choose

Offer the product's lite or reduced-effects toggle where the effect lives. A
manual choice wins over every automatic one and lasts longer (a year) than an
automatic downgrade (days). An automatic downgrade never overrides a manual
"off". Read the choice in the head script so the first paint already honors
it, and verify the mode with the [reduced-effects check](motion.md#honor-a-reduced-effects-mode).

## Verify in three tiers

Run each tier that applies and report what was checked, what was not and the
risk left. The probe referred to below is
[`gpu-effects-probe.js`](../scripts/gpu-effects-probe.js).

**Always, without asking.** These run in tools the project already has:

- Unit tests for the pure functions: form decision (including iOS, iPadOS and
  missing signals), step-down tiers, crash-guard states and kill-switch values.
- Leak check: inject the probe before the page's scripts, then mount and
  unmount the effect five times through the product's own paths (toggle the
  lite mode, navigate away and back inside the app, switch theme if it
  rebuilds the scene). Confirm each cycle stayed in the same document: set a
  marker on `window` first and check it survives, since a link that reloads
  the page resets the probe and proves nothing. `GpuProbe.contexts()` shows no
  `detached` or `collected` context, every context reads `released` while the
  effect is unmounted, and `live` never exceeds the number of visible
  surfaces. An `offscreen` context belongs to a shared renderer or an
  `OffscreenCanvas`; count it toward the context budget.
- Layer check: with a phone viewport and user agent and the light form forced,
  `await GpuProbe.layers()` stays within the layer budget; compare it with the
  full form to see what the light form removed.
- A [frame sample](motion-tuning.md#diagnose-dropped-frames) on a throttled CPU for
  the runtime step-down.
- Fallback and shader checks: for WebGPU effects, exercise the forced WebGL2 or
  static fallback (for example, stubbing `navigator.gpu.requestAdapter()` to
  return `null`) to confirm parity without uncaught errors; when custom GLSL or
  WGSL shaders change, run the project's shader compiler or linter check where
  available.

Wire the leak and layer checks into the end-to-end suite when the project has
one, so a regression fails CI.

**When available, after asking once.** These need tools that may be missing,
take minutes, kill processes or load a third-party page. Check availability
first, then ask the user in one question that names each check, what it runs
and roughly how long it takes. Never install Xcode, a simulator runtime or a
browser build to run them without approval.

- GPU memory: open the page and a comparable reference page in Playwright
  WebKit with an iPhone and an iPad descriptor on macOS, scroll both through,
  and read the WebKit GPU process footprint (peak and settled, median of three
  runs). The page passes at no more than 110% of the reference.
- Crash path: in the iOS Simulator, load the light form, kill Safari's
  WebContent process, reload and confirm the guard recorded the crash and the
  static form was served.
- A real device over remote debugging, when the user has one at hand.

**Not checked.** When a tier is unavailable or declined, say so with the
risk, for example: "iPhone memory not measured: the light form may still
reload on older iPhones; the crash guard and kill switch are the fallback."

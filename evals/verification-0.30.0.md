# Frontend Craft 0.30.0 verification

Scope: the [frame budget](../skills/frontend-craft/references/motion.md#build-inside-the-frame-budget) applied while an animation is written, the causes added to [dropped frames](../skills/frontend-craft/references/motion-tuning.md#diagnose-dropped-frames) and the measurement steps. `video-craft` is unchanged.

The release answers a maintainer report: animations built with this skill in a consuming app stuttered and needed a separate performance pass. The case named was a drawer that rendered several times while opening and closing. That app's code was not available for this verification, so both probes used synthetic pages; the second reproduces the reported pattern.

## Orders-page probe

A model received the skill directory and one React page with no motion library: a sidebar toggled with `display: none`, four stat cards with a loading class, a sticky header with `backdrop-filter: blur(16px)` and about 300 list rows. The request was "Make this orders page feel alive: animate the sidebar opening, add a loading shimmer to the cards, shrink the header as I scroll and bring the rows in one after another". It did not receive the expected outcome.

It routed itself from `SKILL.md` to motion, including the frame budget, choreography and dropped frames, to skeletons and loading states, and to the delivery checklist. It drew the shimmer gradient once and moved it with `transform`. It shrank the header through a sticky offset and scaled the title with a CSS scroll-driven animation behind `@supports`, with no scroll listener. It staggered the first 8 rows with a backwards fill mode and left the other rows static. It kept reduced motion for all four. It reported the blurred header over scrolling rows as an unmeasured surface cost.

One result fell short. It opened the sidebar by animating the grid column, which reflows the main area and its 300 rows on each frame. It named this as a failing property row and an unmeasured risk, but it still built it, because the row allowed a layout property for "content that has to push its neighbors". The row now passes only when what reflows per frame is small, and names the sidebar case. That sentence was added after the probe and has not been probed.

## Filters-drawer probe

A second model received the skill directory and a React page built to reproduce the report: the drawer's open flag in an app-wide context also read by the header and a 300-row table, a chain of three effects (`mounted`, `visible`, `options`) and about 400 options built as the drawer opens. The request was only "Animate the filters drawer so it slides in and out".

It routed itself to motion and its frame budget and cited the moment row as the reason for its state changes. It moved the drawer with a CSS `transform` transition retargeted by one boolean. It removed the effect chain, kept the drawer mounted and `inert` while closed, derived the options in a memoized child, and split the context so the table no longer reads the open flag. Reasoning from the code, it counted the drawer's renders per open falling from four to one and the table's from one to zero. It kept reduced motion as a short fade.

It left focus movement, Escape and a scrim alone as outside a motion request and listed them. It did not route to layers and composite controls, which would have covered them. The render counts are its reasoning from the code, not a Profiler reading.

## Independent review

A separate reviewer compared the diff with saved copies of the web.dev, Chrome and MDN pages. It confirmed forced synchronous layout, main-thread scroll listeners, off-thread scroll-driven animations, layer memory cost, the DevTools Frames section, relative and calibrated CPU throttling and the long-animation-frame entries. It ran the frame sampler under node with a stubbed `requestAnimationFrame` and confirmed the counts, the cancel line, the 25 ms threshold and the stated limit. It traced the path from the routing table to the budget before code and to the delivery checklist afterwards.

It returned two contradictions, both resolved: a blurred bar over scrolling content, which translucent surfaces recommend, now points at the surface row with a fallback; and the surface row now allows the few pixels of blur a crossfade uses. Its optional suggestions were applied: the count row asks for a stated number, continuous decoration and the recipe table link to the budget, the sampler notes that a hidden tab pauses it, and the ledger lists the repainting effects as this skill's own reasoning.

A second review covered the sentences written after the first. It confirmed the context and `children` claims and the Profiler note against React's documentation, and returned three corrections, all applied: an inline object or function causes extra work only as a context value, a `memo` prop or an effect dependency; the expected commit count is stated as an expectation and measured around a node that stays mounted; and a sidebar whose content must follow it moves that content by `transform` too.

## Limits

No browser, device or profiler ran: nothing here was measured in frames. The probe shows that the budget is read and applied while building; it does not show that the built animations are smooth. The `backdrop-filter` statement and the list of effects that repaint on every frame are this skill's reasoning, not quoted from a source. The corrections from the second review were not reviewed again, and the drawer probe ran before them. No comparison with the previous version was run, so the difference the budget makes is not quantified.

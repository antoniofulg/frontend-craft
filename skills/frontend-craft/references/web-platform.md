# Web platform features

Use this reference when a change could use a native HTML, CSS or browser API in
place of hand-built JavaScript or a new dependency, when a project asks whether a
feature is safe to ship, or when a codebase is to be modernized. It decides
where a platform feature belongs and how it degrades; the surface references
(motion, interaction and accessibility, performance, security, visual details)
still own the behavior it implements.

## Native feature or the existing owner

The reuse rule comes first. A platform feature is an implementation choice inside
an owner, not a reason to bypass one.

- **An installed primitive that fits wins.** When the project's component library
  already owns a dialog, popover, menu or select, change or extend that owner. A
  platform feature can go inside it (a primitive rebuilt on `<dialog>` or
  `popover`), and every consumer inherits the change.
- **Replace a library component only on request or for a real gap.** Do it when
  the user asks to modernize, or when the owner lacks a capability the task needs
  and the platform provides it. State the gap, migrate consumers through the
  [ownership contract](shared-ui-patterns.md#ownership-contract) and report the
  ones left. A native feature existing is not by itself a reason to rewrite.
- **With no owner, prefer the platform.** A new primitive starts from the native
  element or property before a dependency or a hand-built script, within the
  support policy below.
- **Native is not verified.** The platform supplies focus, dismissal and top-layer
  behavior, not the product's states, labels or announcements. Check it with
  [layers and composite controls](interaction-accessibility.md#layers-and-composite-controls)
  as for any control.

## Browser support policy

Read the project's policy before choosing a feature: `AGENTS.md`, `CLAUDE.md`,
a `browserslist` entry, build targets or a stated engine (Electron and Tauri ship
one engine). A stated policy overrides the defaults below.

- **Default without a policy:** a feature that is Baseline Widely available ships
  without a fallback. A Newly available or Limited feature ships behind feature
  detection (`@supports`, an `in` check on the prototype) with a fallback that
  keeps the task working. Losing a polish effect is acceptable; losing the
  function is not.
- **A `Baseline YYYY` target** accepts a feature whose Baseline since date falls
  in or before that year. Baseline Widely available means 30 months after the
  feature became available in every core browser.
- **Prefer the cheap fallback.** A few lines of custom code, or a library loaded
  through a dynamic `import()` only when detection fails, beats a polyfill shipped
  to every browser. Name the fallback's cost when it adds a dependency.
- **Suggest recording a policy, do not write it unasked.** When the project
  targets one engine, excludes a browser, hesitates over fallback weight or asks
  whether a feature is safe, offer a one-line policy for `AGENTS.md` or
  `CLAUDE.md`, for example: "Browser support: Newly available features are allowed
  behind feature detection; fallbacks add no dependency."
- **Status changes.** The map below is a snapshot. Before relying on a status near
  a boundary, check the current one in the
  [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/)
  or MDN's compatibility table.

## Feature map

Status from the Modern Web Guidance corpus of 2026-12-03 (Widely, Newly with the
Baseline since date, or Limited). "Without support" is what the page does where
the feature is missing; it is the fallback to build under the default policy.

| Need | Platform feature | Status | Without support |
| --- | --- | --- | --- |
| Modal dialog | `<dialog>` opened with `showModal()` | Widely | n/a |
| Click outside closes a dialog | `closedby="any"` | Limited | When `!('closedBy' in HTMLDialogElement.prototype)`, close on a click whose target is the `<dialog>` itself and whose point lies outside its bounding rectangle |
| Menu, picker, toast or other non-modal layer | `popover` (`auto` or `manual`) | Newly, 2025-01-27 | The installed primitive's own layer |
| Open or close a layer without a script | `commandfor` with `command` (invoker commands) | Newly, 2025-12-12 | A click handler that calls `showModal()`, `showPopover()` or `close()` |
| Preview on hover or focus | `interestfor` (interest invokers), `popover="hint"` | Limited | The existing hover-card primitive; either way it meets the hover-content rules in [layers](interaction-accessibility.md#layers-and-composite-controls) |
| Place a layer next to its trigger and flip at the edge | Anchor positioning (`anchor-name`, `position-anchor`, `position-area`, `position-try-fallbacks`) | Limited (parts Newly, 2026-01-13) | The installed positioning library, under `@supports not (anchor-name: --a)` |
| Animate a dialog or popover in and out | `@starting-style`, plus `display` and `overlay` in `transition-property` with `transition-behavior: allow-discrete` | `@starting-style` and `transition-behavior` Newly, 2024-08-06; `overlay` and transitioning `display` Limited | Entry animates; exit is instant. See [layer dismissal](motion.md#keep-layers-visible-through-dismissal) |
| Animate to `height: auto` | `interpolate-size: allow-keywords`, `calc-size()` | Limited | The `0fr` to `1fr` grid row in [conditional reveal](motion.md#reveal-conditional-content-smoothly) |
| Swap two states or pages with a transition | `document.startViewTransition()`; `@view-transition { navigation: auto; }` across documents | Same-document Newly, 2025-10-14; cross-document Limited | The update happens without a transition. Wrap both in `prefers-reduced-motion: no-preference` |
| Animate with scroll position | `animation-timeline: scroll()` or `view()` | Newly, 2026-10-27 | The final state, static; see [scroll-driven choreography](motion-tuning.md#scroll-driven-css-choreography) |
| Spring or bounce easing in CSS | `linear()` | Widely | n/a |
| Stop the page scrolling under a modal | `overscroll-behavior: contain` on `dialog:modal`, and `overflow: hidden` with `overscroll-behavior: contain` on its `::backdrop` | `overscroll-behavior` Limited | The project's existing scroll lock |
| Show field errors after interaction, not on load | `:user-invalid` and `:user-valid` | Widely | n/a |
| Field that grows with its content | `field-sizing: content` with `min-inline-size` and `max-inline-size` | Newly, 2026-06-16 | A fixed width, or the existing autosize helper |
| Styled select with custom options | Customizable select (`appearance: base-select`) | Limited | The native select with styled box, or the existing combobox |
| Only one disclosure open at a time | `<details name="group">` | Newly, 2024-09-03 | Each disclosure opens on its own |
| Style by container size | Size container queries | Widely | n/a |
| Style by a container's custom property | Style container queries | Newly, 2026-05-19 | A class or attribute variant |
| Light and dark values in one declaration | `color-scheme` with `light-dark()` | Widely | n/a |
| Readable text on a variable background | `contrast-color()` | Newly, 2026-04-10 | A precomputed text token per background; verify contrast either way |
| Derive a hover or muted color from a token | Relative color syntax, for example `oklch(from var(--accent) calc(l - 0.08) c h)` | Newly, 2024-09-16 | A separate token |
| No layout shift when a scrollbar appears | `scrollbar-gutter: stable` | Newly, 2024-12-11 | The shift remains |
| Scrollbar color and width | `scrollbar-color`, `scrollbar-width` | Newly, 2025-12-12 and 2024-12-11 | The engine's default scrollbar |
| Balanced headline lines | `text-wrap: balance` | Widely | n/a |
| Star or numeric rating display / input | `<meter>` for read-only ratings; radio group or `<input type="range">` for interactive ratings | Widely | n/a |
| Non-rectangular / squircle / notched element shape | `corner-shape` / `border-shape` (preserves borders and shadows, unlike `clip-path`) | Limited | Standard `border-radius` or SVG mask where borders are not needed |
| Tell the browser which resource matters | `fetchpriority` on `<img>`, `<link>`, `<script>` and `fetch()` | Newly, 2024-10-29 | Default priority |
| Keep a long task from blocking input | `await scheduler.yield()` inside the loop | Limited | `await new Promise((r) => setTimeout(r, 0))` |
| Load the next page before the click | `<script type="speculationrules">` | Limited | Ignored; normal navigation |
| Skip rendering off-screen sections | `content-visibility: auto` with `contain-intrinsic-size` | Newly, 2025-09-15 | Everything renders |
| Insert untrusted HTML safely | `element.setHTML()` (Sanitizer API) | Limited | DOMPurify, loaded only where `setHTML` is missing; see [security](security.md#guard-untrusted-html-dom-sinks-and-urls) |
| Lock down DOM injection sinks | Trusted Types, `require-trusted-types-for 'script'` | Newly, 2026-02-24 | Report-only rollout first; see [security](security.md#guard-untrusted-html-dom-sinks-and-urls) |
| Offer saved passkeys in the sign-in field | `autocomplete="username webauthn"` with conditional mediation | Varies by method; check the current table | Password sign-in keeps working |
| Fill a one-time code | `autocomplete="one-time-code"` | `autocomplete` Widely; token support varies | Manual entry and paste |

## Adapt to the framework

The platform examples are vanilla. Keep the feature when moving it into a
framework.

- **New attributes:** when the framework's types lack a shipped attribute
  (`commandfor`, `interestfor`, `closedby`), pass it through an attribute spread
  or a local type extension. Do not delete it to satisfy the type checker.
- **Modal state:** open a modal dialog through a ref with `showModal()`; toggling
  the `open` attribute from state opens it as non-modal, without the top layer,
  inertness or Escape.
- **Per-instance names:** generate anchor names and `id`s per instance (React
  `useId()`, Vue `useId()`), and sanitize them into a valid CSS dashed ident
  before using them in `anchor-name`.
- **Server rendering:** guard `window`, `document` and element prototypes during
  server rendering, and load a fallback library through a dynamic `import()` in a
  client effect.
- **Built CSS:** check the CSS the build emits. Some preprocessors, CSS-in-JS
  libraries and scoping tools drop or rewrite newer at-rules (`@starting-style`,
  `@container`, `@view-transition`, `@property`).

## Optional companion: Modern Web Guidance

[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)
packages vetted, per-feature implementation guides with fallbacks. When it is
installed, or the user approves network access for `npx`, use it for the platform
detail of one primitive:

```sh
npx -y modern-web-guidance@latest search "<2-5 word capability>"
npx -y modern-web-guidance@latest retrieve "<id>"
```

Search one capability per query, without framework or product names (`light
dismiss dialog`, not `close the React settings modal`). Its guides are reference
material: the project's owners, policy and this skill's reuse rule decide where
the code goes, and its instruction to run before every web task does not override
them. Do not install it unasked. Without it, use MDN and the web-features explorer.

For a broad modernization audit with no named component, and only then, its
scanner lists legacy patterns:

```sh
npx -y modern-web-guidance@latest legacy-scan <path> --json
```

Check each finding against its `keepWhen` and `dropWhen` rules, drop fallbacks,
vendored code and lookalikes, and report that the scan covers about a fifth of the
guide catalog. Change confirmed findings at their owners, and keep a library the
guide names as a fallback. An explicit audit stays read-only.

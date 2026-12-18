# Interaction and accessibility

Read for controls, forms, tables, layers, keyboard, navigation/drafts,
onboarding, authentication, feedback or an accessibility review. Check only
applicable interactions, using the project's accessibility target and current
authoritative standards when exact criteria matter. For UI copy restraint and
locale-sensitive formatting/messages, read
[UI copy and localization](ui-copy-and-localization.md); for phone-specific web
and PWA fixes, read [mobile web](mobile-web.md).

## Trace a complete interaction

Identify entry, action, pending state, outcome and recovery. Distinguish empty
data from no search matches, failed loading, and lack of permission. A disabled
control needs an understandable reason when that reason is not already apparent.

Keep repeated actions safe while a request is pending. Preserve user input after
failure; provide a concrete retry or correction path. Announce asynchronous
outcomes where appropriate without repeatedly interrupting assistive technology.
For request ordering, uncertain saves and optimistic rollback, use
[async recovery](components.md#async-state-and-recovery).

### Limits and unavailable states

Explain what is blocked, its verified cause and scope, what remains available
and the next supported action. Distinguish renewable quotas/rate limits, fixed
plan caps, expired sessions, permission restrictions and service outages; they
do not share a universal retry or upgrade remedy. If the cause is unknown, say so.
Show reset/restoration timing only from the authoritative policy or service,
with an unambiguous date and time zone when relevant; otherwise state that timing
is unavailable rather than inventing a reset or restoration ETA.
A server-advised wait such as `Retry-After` does not establish a business quota
reset or guarantee restoration. When the wait expires, recheck availability
through the existing owner rather than announcing recovery from elapsed time.

Keep eligible work and access available under the existing authorization and
[draft contract](#navigation-and-draft-resilience). Offer reauthentication,
waiting, correction, an eligible alternative or existing support as appropriate
to the actual cause. A recovery path must not become a forced upsell.
Keep the explanation reachable beside the affected action and announce changed
outcomes through [announcement priority](#choose-announcement-priority).

### Loading feedback

Provide one useful announcement when loading begins; delay only decorative
skeleton paint, not accessible status. Mark the affected region
`aria-busy="true"` while its update is incomplete. Keep decorative skeleton
shapes outside the accessibility tree. Place the status where it can announce
despite updates assistive technology may defer while busy; clear busy on
completion or failure. Verify the actual result with the project's
assistive-technology checks. Reuse the announcement priority below rather than
adding one live message per mask. See [WAI-ARIA busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy).

Keep pending values from appearing editable or submittable before they are
valid. Preserve authorization guards: an initial preview without known authority
must not expose an active submit workflow or protected actions. An authorized
form awaiting values can retain its form semantics and real disabled controls.
Value masks and refresh retention follow [performance](performance.md#skeletons-and-loading-states);
the actual control structure follows [components](components.md#pending-and-ready-composition).

### Choose announcement priority

| Event | Starting mechanism | Verify |
| --- | --- | --- |
| Routine saved/search/progress status | An existing stable `role="status"` region (polite) | Include enough context; batch rapid updates rather than reading every keystroke |
| Urgent failure requiring immediate attention without a focus change | `role="alert"` or an appropriate assertive live region | Use one announcement path; avoid interrupting for ordinary updates |
| Invalid field on submission | Associated error and deliberate focus on the summary/invalid field | The focused label/error is understandable without a duplicate alert |
| Dialog opened or control expanded | Its focus and semantic state contract | Do not add a live announcement for a change already conveyed |

Keep routine live regions mounted before updating their content. Verify actual
screen-reader output: adding both a live message and a focused error can announce
the same event twice. Keep essential errors available after transient feedback
disappears. For rapid interactive updates, announce settled outcomes rather than
intermediate churn: in search-as-you-type, highlight matches semantically with
`<mark>` and announce the result count only after debounce settles; in animated
number counters, announce only the final value in `aria-live="polite"`; in
command palettes, animate on initial open only and never re-animate rows on
every filter keystroke. See [WAI status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
and [alert guidance](https://www.w3.org/WAI/ARIA/apg/patterns/alert/).

Skip the toast when the triggering control already confirms the outcome in place
(for example, a copy button swapping its label briefly to "Copied")—silent
success avoids duplicate feedback. A toast that holds the only copy of an error,
or the only path to an action such as Undo, stays until dismissed. A toast may
expire when the same information and action remain reachable elsewhere;
otherwise its timer is a time limit the user cannot extend
([2.2.1 A](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)).
When a toast is missing, cut off, doubled or stuck, check three things in
order:

- **Where the toast region is mounted.** It belongs above every other layer,
  once per document. Mounted within a modal, or below an element that creates
  a containing block or clips its children, it is hidden or cropped; mounted
  in two places, each message appears in both.
- **What raises the toast.** The user's action raises it. Code that the
  framework may run more than once for one action (an effect, a render) raises
  it more than once, unless the toast has an id that replaces the earlier one.
- **How a pending toast ends.** One that reports a request in progress is
  replaced when the request succeeds, fails or is aborted; a path that skips
  the replacement leaves "Saving…" on screen for good.

## Controls and navigation

- Use native semantics or the actual library's accessible primitive. Verify
  accessible name, role, state and value, including icon-only actions.
- Follow the correct keyboard pattern for the control type. Check tab order,
  activation, arrow navigation where applicable, Escape, and focus restoration.
- Keep focus visible and unobscured by sticky regions, overlays or clipping
  ancestors: the **whole control and its entire outward focus ring** must stay
  visible at the first, middle and last positions of scrollable rows, tabs,
  menus, timelines and dialogs—forward, reverse and after restored focus once
  scrolling settles (see [scroll geometry and edges](build-verification.md#scroll-geometry-and-edges)).
  Fix clearance or scroll positioning at the owning container rather than
  shrinking, hiding or insetting an approved outward ring just to pass. Dialogs
  need appropriate initial focus, containment and return to a useful location.
- Ensure pointer-accessible actions have keyboard/touch alternatives. Hover
  reveals, dragging, click-on-preview hotspots and hover chips are shortcuts on
  top of visible, labelled controls—never the sole path to editing a property
  or performing essential operations.
- Preserve navigation expectations, link destinations, and back behavior.
  A button performs an action; a link navigates, using the stack's conventions.
  Changes to history or editable views also use [navigation resilience](#navigation-and-draft-resilience).
- For affected conditional controls, verify actual visibility, focusability and
  validation behavior in each state. Author CSS can override the default
  rendering of `hidden`; DOM presence or that attribute alone is not readiness.
  When using `hidden="until-found"`, handle `beforematch` to sync
  `aria-expanded="true"`, and prefer `aria-disabled="true"` over `disabled` on
  non-toggleable triggers so keyboard focus is not dropped.
  See [hidden semantics](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden).

### Keyboard shortcuts

A visible shortcut hint is a promise. Every keycap or shortcut label shown on a
control must be wired to that control's action. Why: a hint that does nothing
teaches users the interface lies, and they stop trying the shortcuts that work.

- **Same path as a click.** The shortcut calls the control's own handler, so
  validation, disabled and pending guards apply identically. A shortcut on a
  disabled or pending control does nothing, as the click would.
- **Works across its scope.** A form's modifier submit shortcut fires while focus is in
  any of its fields, not only on the button. Scope it to the form, step or
  dialog that owns the action, so two visible forms cannot both answer it.
- **Registered, not ad hoc.** When the app has a shortcut registry or provider,
  bind through it, so the shortcut appears in the shortcut help and conflicts
  resolve in one place; without one, keep bindings in one shared owner. A route
  rendered outside the app shell needs its own provider; check that the
  shortcut works there too.
- **Single-key shortcuts meet WCAG SC 2.1.4 (A).** Let users turn them off or
  remap them to include a modifier key, or make them active only while their
  component has focus
  ([character key shortcuts, A](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)).
  Also ignore them while focus is in a text field, so typing never triggers them.

Check: search the changed scope and its shared components for every rendered
keycap, `kbd` or shortcut label. Press each modifier shortcut from inside a text field, from the
surrounding scope and while the action is pending or disabled; the result
matches the click. When adding a hint, add the binding in the same change.

### Multi-step keyboard flow

When adding keyboard actions to a wizard or multi-step form, use these defaults
unless the project already defines others:

- **Primary action:** Mod+Enter runs the step's primary action, such as Continue
  or Save, from anywhere in the step; render its keycap per platform (⌘ on
  macOS, Ctrl elsewhere).
- **Escape is layered.** Let an open dialog, menu or popover primitive handle
  its own Escape and stop propagation; the step acts only on unhandled presses.
  Each press undoes the innermost layer only: close the
  open overlay or menu, then blur the focused text field, then close an inline
  picker. Only with nothing left to dismiss does Escape go back a step. It
  never goes back from the first step or while the step is pending. Why: an
  Escape meant to close a popover must not throw away the step.
- **Frequent step actions may get single keys**, such as adding a row or choosing
  template 1–N. They follow the single-key rule above and are shown with their keycap.

Check: open an overlay inside a step, focus a field inside it and press Escape
repeatedly. Each press removes one layer, the step stays until the last press,
and nothing happens on the first step or while submitting.

### Unavailable actions

Use native `disabled` when native exclusion from focus and form submission fits
the task. Use `aria-disabled="true"` when an unavailable control must remain
discoverable in the intended focus model: it conveys state but does not suppress
activation, change focusability, or remove form values. Implement click, keyboard
and submit guards as applicable; CSS `pointer-events` alone is insufficient.
Scope the attribute to the actual control rather than unintentionally disabling
all focusable descendants. Provide an explanation reachable without hovering a
disabled element. A press on such a control gets an answer: move focus to the
first missing field or state the reason in the existing status region, because a
press that does nothing reads as a broken control. See [MDN aria-disabled](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled).

### Layers and composite controls

Menus, popovers, hover cards, tooltips, comboboxes and steppers carry behavior
that a styled container does not. Use the installed primitive, the `popover`
attribute or `<dialog>`, and keep its dismissal, focus and pointer handling.
Newer declarative pieces (`closedby`, `commandfor`, `interestfor`, anchor
positioning) need the fallbacks in the [web platform feature map](web-platform.md#feature-map),
and a modal opens through `showModal()`, never the `open` attribute. The
rules below are what to check in a primitive and what a hand-built control has
to reproduce.

- **A committing press acts on release.** A control that submits, deletes, sends
  or navigates highlights on the down event and acts on the up event, so sliding
  off it before releasing cancels the action. Acting on the down event is for
  the cases where releasing reverses the result or the timing is essential, as
  for an on-screen keyboard key
  ([2.5.2 A](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html)).
- **Content shown on hover or focus** (a tooltip, hover card, submenu or custom
  popover) meets three conditions
  ([1.4.13 AA](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)):
  Escape or another control dismisses it without moving the pointer or focus;
  when hover opens it, the pointer can travel from the trigger onto it without
  closing it; and it stays until the trigger loses hover or focus, the user
  dismisses it or its content stops being valid, so no timer closes it sooner.
- **A tooltip is a last resort.** It names an icon-only control or adds a hint
  the task does not depend on. It holds no links or buttons, since focus stays
  on the trigger ([APG tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)),
  and touch has no hover, so text the task needs goes in the layout. The
  browser's own `title` tooltip is outside the three conditions and fails
  [keyboard and touch users](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/title#accessibility_concerns).
- **A hover card is a pointer preview.** It opens after a delay and closes after
  a shorter one, so a pointer crossing the link does not flash it and the gap
  between link and card does not close it. Radix defaults to 700 ms and 300 ms;
  the project's values win. Keyboard users
  [never reach it](https://www.radix-ui.com/primitives/docs/components/hover-card#accessibility)
  and touch has no hover, so everything in it is also at the link's destination.
- **A submenu survives the diagonal.** Moving from a parent item to its open
  submenu crosses sibling items, and the submenu stays open along that path.
  Primitives compute a safe area for it, such as Floating UI's
  [`safePolygon`](https://floating-ui.com/docs/useHover#safepolygon); keep it on
  in place of a longer close delay. A hand-built menu keeps the submenu open
  while the pointer stays inside the triangle from the point where it left the
  parent item to the two near corners of the submenu. From the keyboard, Right Arrow opens the
  submenu on its first item, Left Arrow closes it and returns to the parent
  item, and Escape closes the menu that holds focus and returns focus to what
  opened it ([APG menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)).
- **Typing finds an item.** In a menu, listbox or select, a typed character
  moves to the next item whose name starts with it, and characters typed in
  quick succession match as one string. APG recommends this for every listbox,
  most of all past seven options
  ([APG listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)). A list that
  opens with a selection starts on the selected option, the active item scrolls
  into view when the keyboard moves it, and pointer hover leaves the scroll
  position alone.
- **One dismissal closes one layer.** Escape or an outside press closes the
  topmost layer only: a tooltip inside a dialog goes first and the dialog takes
  a second press. Nested `popover="auto"` elements keep that stack
  ([MDN nested popovers](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using#nested_popovers)),
  and the [multi-step flow](#multi-step-keyboard-flow) applies the same order to
  steps. A layer rendered through a portal still belongs to its parent, so a
  press inside it is not an outside press for the parent; neither is a press on
  a toast. Decide an outside press from where the press started. A `click`
  handler on a backdrop that wraps the dialog also fires when a text selection
  starts inside the dialog and ends outside it, because `click` goes to the
  nearest element that contains both points
  ([MDN click](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event)).
- **A scrim means modal.** A layer that blocks the page dims it and makes the
  rest inert, as `showModal()` does with `::backdrop`. A panel the user works
  beside (a non-modal dialog, a popover, an inspector) leaves the page undimmed
  and operable.
- **Native `<dialog>` geometry and initial focus.** When customizing dimensions
  or positioning on a native `<dialog>`, pin explicit centering (`position:
  fixed; inset: 0; margin: auto; height: fit-content;` with a bounded
  `max-height`) so custom sizing cannot snap the dialog to a corner. Direct
  initial focus to the first meaningful interactive element (or the dialog
  container) rather than automatically focusing Close.
- **A stepper follows the spinbutton keys.** In the field, Up and Down Arrow
  step the value, Page Up and Page Down may take a larger step, and Home and End
  go to the minimum and maximum when they exist
  ([APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/)). A
  button that repeats while held stops on release, on `pointercancel`, when the
  pointer leaves it and at a limit.

Check: press a committing control, slide off it and release; nothing happens.
Open a tooltip, a hover card and a submenu: each closes on Escape, stays open
under the pointer and has no timeout. Put a menu inside a popover inside a
dialog and press Escape three times, then repeat with outside presses; each
press closes one layer. Select text inside a dialog and release outside it; the
dialog stays open. In a long list, type the first letters of an item.

### Tables and interactive grids

Prefer a native table for tabular relationships; links, checkboxes and sort
buttons can remain ordinary controls inside it. A grid is a deliberate composite
keyboard interaction with managed focus and the relevant arrow-key/editing
contract; adding `role="grid"` does not implement it. See [WAI table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)
and [grid patterns](https://www.w3.org/WAI/ARIA/apg/patterns/grid/).

Preserve header/cell associations and useful table context at responsive widths.
Use native headers with suitable scope, and explicit associations for complex
headers; any card transformation must retain each value's context. Use operable
sort controls and expose the actual sort direction on the relevant header with
`aria-sort`. Explain multi-column sort priority separately; the attribute does
not encode that sequence. Keep focus useful after sorting, paging or removing
a row. See [WAI tables](https://www.w3.org/WAI/tutorials/tables/) and the
[sortable-table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/).
Selection and query scope follow [collections](components.md#collections-sorting-and-selection).

For data-dense tables on narrow screens, decide mobile column priority before
coding: keep the primary identifier, status and primary action visible, and move
secondary metadata to expandable details or a drawer. Explicitly retain sorting,
filtering, pagination and selection at narrow widths rather than dropping table
capabilities. When horizontal scrolling is intentional, bound the scroll
container clearly (with an unmistakable scroll affordance and contained
overscroll) so inner scrolling does not fight page scroll while the document
itself stays free of horizontal overflow.

## Navigation and draft resilience

Apply when changing routes, history, multi-step forms or editable detail views.
Preserve the URL/state contract: direct entry, reload, copied links and Back/
Forward reach the intended view subject to current authorization. Put shareable
view state in the existing URL owner; keep sensitive/transient drafts out of
public URLs. Reuse the router/browser's history, scroll and focus behavior.
Check the initial history entry too; avoid duplicate entries or lost query/hash
state. Update the document title and choose a useful focus destination for a
changed view, preserving meaningful restoration on return. Background refresh
must not steal focus. See [history behavior](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)
and [page titles](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html).

Keep the editable draft distinct from confirmed server state. Define save,
discard and restoration behavior at the existing form owner; preserve recoverable
work across supported transitions without overwriting newer input when an earlier
save resolves. Persist drafts only under an established retention/privacy
contract, scoped to their user and resource.

Use leave warnings when the consequence justifies them, only while relevant
unsaved changes exist. `beforeunload` is unreliable, especially on mobile; it
cannot be the only protection against lost work. Existing autosave may use
suitable lifecycle signals without claiming shutdown delivery is guaranteed.
See [beforeunload limitations](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event).

A restored page can resume from memory without a new HTTP request. Recheck or
clear stale/sensitive state through the existing auth/data owner on restoration
when freshness or authority may have changed, including logout, expired sessions
and identity/permission changes. Cache headers alone do not establish restored
state freshness; preserve the project's cache/privacy policy. Verify return
navigation with unsaved edits and failed saves where relevant. See
[bfcache restoration](https://web.dev/articles/bfcache#update-stale-or-sensitive-data-after-bfcache-restore).

### Offline and service-worker safety

- **Decision gate:** add a Service Worker or installable PWA layer only when
  offline reading, flaky-network resilience or installability genuinely serves
  the product. Stale caches add failure modes when a standard web app is enough.
- **Never cache sensitive or mutating traffic:** route authentication, payments,
  permissions, token endpoints and user-private mutations strictly `NetworkOnly`
  so credentials or private responses are never replayed from cache.
- **Bound cache growth:** set explicit entry and age caps (`maxEntries`/
  `maxAge`) and version caches cleanly, deleting obsolete caches on activation
  so storage quotas and stale assets cannot wedge the app.
- **Safe updates without wiping drafts:** avoid silent `skipWaiting()` paired
  with forced page reloads that destroy active user input. Prompt the user to
  reload or apply the waiting worker at the next navigation boundary.
- **Honest offline experience and platform gaps:** ship a real offline fallback
  and status indicator instead of a browser error page, and verify platform
  differences separately—iOS Safari storage eviction, install flow and push
  limits behave differently from Android and desktop browsers.

## Forms and feedback

Use visible labels, instructions at the relevant point, and errors associated
with the affected field. Identify the detected error in text and give known
correction suggestions unless security or purpose would be jeopardized
([3.3.1 A](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html),
[3.3.3 AA](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)).
Choose validation timing for the task; avoid scolding untouched fields or
disrupting composition. For native constraint validation, style `:user-invalid`
rather than `:invalid`, so a field shows its error only after the user has
interacted with it or tried to submit. Keep submitted values after recoverable failure and
focus errors deliberately. Remove an error as soon as its field passes, and
recheck fields that depend on it, such as a confirmation.

Keep the submit control enabled before submission and let validation show what
is missing: a control disabled until every field passes hides the reason and
often fails contrast. Guard it only while the request is in flight, so a
repeated press creates one record. Keep unconnected forms honest: when a form
has no wired endpoint yet, still run normal validation, never display a fake
`"Sent!"` or `"Subscribed"` success state, and state clearly that nothing was
submitted.

When Enter submits from a text field (chat, search, a comment box), an Enter
that confirms an input-method composition (Japanese, Chinese, Korean) only
confirms the text: check `isComposing`, and the legacy `keyCode` 229 that some
engines report for that key, before submitting, and keep a visible submit
control. See [MDN isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing).

Use meaningful input types and autocomplete where applicable: `username` on
the sign-in identifier (even when it is an email), `current-password` or
`new-password` by purpose, `one-time-code` on a code field, and a `shipping` or
`billing` prefix when an address repeats (`shipping address-line1`). Support
paste and password managers. A field that should grow with its value can use
`field-sizing: content` with a minimum and maximum inline size, behind a fixed
width where unsupported. Use the [locale-sensitive value contract](ui-copy-and-localization.md#locale-sensitive-values-and-messages)
for localized entry and formatting. Destructive operations need protection
proportional to their consequence: use [real undo](components.md#undo-and-reversibility)
where supported, or appropriate confirmation.
For submissions covered by the adopted
[3.3.4 (AA)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)
target, provide a reversible, checked, or review/confirm/correct safeguard as
appropriate. The criterion does not require undo or confirmation on every save.

Keep field geometry stable and readable across states:

- **Dedicated >=3:1 field borders:** give text inputs, selects and textareas a
  dedicated boundary border token meeting WCAG 1.4.11 (>=3:1 against adjacent
  surfaces), distinct from faint structural hairline rules.
- **Zero-jitter focus and state transitions:** keep `border-width` constant
  across rest, hover, focus and error states so controls never jitter; reserve
  `outline: 2px solid transparent` at rest, and use a negative `outline-offset`
  (inset ring) only as an intentional design-system pattern for flush or joined
  inputs where an outer ring would collide with adjacent controls—never as an
  ad-hoc workaround to hide clipping of an approved outward ring by a scroll or
  overflow container.
- **Reserved feedback and icon space:** reserve `min-height: 1lh` for compact
  inline error/helper swaps (alongside `0fr`→`1fr` reveals for multi-line
  blocks), reserve inline-end padding for trailing clear/error/loading icons so
  typed text never jumps, and match heights on inline inputs and paired buttons.
- **Accessible radio segmented controls:** visually hide `<input type="radio">`
  in flow (`1px`, `opacity: 0`) rather than `display: none` so keyboard arrow
  navigation and `:focus-visible` remain intact on the styled label.

### Complex form mechanics

- **Server error backfill:** map field-specific server rejections (such as `422`
  validation payloads) back to the exact field path, and route non-field errors
  (permissions, network failure, outages) to a distinct form-level region. Never
  clear valid user input when a submission fails.
- **Async field validation:** trigger uniqueness or availability checks on
  debounce or blur/commit rather than every keystroke, and guard against
  out-of-order completions so a slower earlier response cannot overwrite newer
  input validity; follow [async recovery](components.md#async-state-and-recovery).
- **File uploads in forms:** check file count, size and MIME type on the client
  strictly for fast feedback, never as a security boundary (see
  [upload hardening](security.md#harden-csp-csrf-uploads-and-third-party-scripts)).
  Submit files via `FormData` or direct/multipart upload rather than
  JSON-serializing `File` objects, and expose progress, cancellation, failure
  and retry states.
- **Dynamic field arrays:** key repeatable rows by a stable item ID, never by
  array index, so deletions and reordering never scramble field values,
  validation errors or keyboard focus.
- **Large-form latency and state-shape stability:** subscribe and re-render at
  field or section granularity instead of watching the entire form on every
  keystroke. Keep default, reset and server-hydration value shapes identical to
  prevent controlled/uncontrolled drift, and separate per-step validation from
  final submission validation in multi-step flows.

## Onboarding and authentication

When the task concerns reaching first value or onboarding conversion, also
consult `gtm-craft`'s activation reference. A focused authentication or
accessibility repair does not require a commercial diagnosis.

Check the complete process, including back navigation, recovery and repeated
authentication. Use the project's conformance target. These WCAG 2.2 criteria
are conditional requirements, distinct from additional ergonomic recommendations:

- **3.2.6 Consistent Help (A):** when covered help mechanisms repeat across a set
  of pages, keep their relative order unless the user initiates a change. This
  does not require adding a help mechanism to every page. See
  [consistent help](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html).
- **3.3.7 Redundant Entry (A):** information already supplied by or to the user
  that is needed again in the same process should be auto-populated or selectable.
  Exceptions cover essential repetition, security and information no longer valid.
  Preserve valid entries between steps. See
  [redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).
- **3.3.8 Accessible Authentication (Minimum, AA):** avoid requiring a cognitive
  function test such as memorizing a password or transcribing a code without a
  permitted alternative, assistance mechanism or exception. Support password
  managers and paste, including codes pasted into segmented inputs. Object
  recognition and personal-content identification are AA exceptions, not blanket
  proof of an accessible flow; the enhanced AAA criterion is stricter. Verify the
  actual login, MFA and recovery paths. Passkeys involve no cognitive function
  test; when the product offers them, let the sign-in field suggest saved ones
  with `autocomplete="username webauthn"` and conditional mediation, and keep
  the password path working. See
  [accessible authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html).

### Target sizes: requirement versus recommendation

For WCAG 2.2 **2.5.8 (AA)**, pointer targets are at least **24 × 24 CSS px** unless
an exception applies. For the spacing exception, 24 CSS px diameter circles
centered on undersized targets must not intersect another target or the circle
around another undersized target. Other exceptions cover equivalent controls,
inline targets, unmodified user-agent controls and essential presentations. Check
the actual hit area and neighboring controls, not just the icon's visible size.
See [target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).

**2.5.5 (AAA)** uses **44 × 44 CSS px**, with its own exceptions; it is not the AA
minimum. Larger touch targets can still be appropriate ergonomic recommendations
or project requirements. Label the basis of each finding: applicable criterion,
project contract or recommendation. Avoid converting platform points/dp directly
into a universal CSS-pixel rule. See
[target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html).

## Layout, typography and color

Verify long labels/names, localization, text scaling, zoom and narrow containers.
A visitor who raises the browser's default font size gets larger text only
where sizes are relative: give container heights, gaps and breakpoints around
text `rem` or `em` values, or a pixel-high box clips the taller lines. Browser
zoom scales pixels as well, so check the font-size setting separately.
Decide truncation per field: wrap text that identifies the record; end-truncate
secondary metadata; middle-truncate values that differ at the end, such as file
names, emails on one domain, paths and hashes; clamp card previews to a line
count; never truncate numbers, amounts or dates. Every truncated value keeps a
way to read the whole value that works on touch and keyboard. For the layout
causes behind clipped or squished content, use the
[failure signatures](review.md#failure-signatures). For dense data that
needs horizontal scrolling, keep the scroll affordance and essential controls
discoverable rather than silently clipping content.

Use **viewport breakpoints** for page shells and outer grid transitions, and
**CSS container queries (`container-type: inline-size`)** for reusable
components placed inside unknown parent widths (sidebars, modals, split panes
and cards) so each component adapts to its actual slot rather than the full
viewport.

Prevent common CSS layout and overflow breaks at the structural level:

- **Contain horizontal bleed with `overflow-x: clip`, not `hidden`:**
  `overflow-x: hidden` turns the vertical axis into `auto` and silently breaks
  `position: sticky` on descendants.
- **Size full-width blocks with `width: 100%`, not `100vw`:** `100vw` includes
  non-overlay vertical scrollbars (Windows and Linux) and causes horizontal
  overflow.
- **Coordinate sticky headers and panes:** pair sticky headers with matching
  `scroll-padding-block-start` (`scroll-padding-top`) on the scroller OR
  `scroll-margin-block-start` on targets—never set both for the same sticky
  header, because they add up—and use `scroll-padding-block-end` for sticky
  footers or bottom bars; offset nested sticky panes by the header height and
  unstick them when stacked on narrow screens.
- **Separate section and container padding ownership:** let the outer section
  own background and vertical padding while the inner container owns `max-width`
  and `padding-inline`, preventing shorthand `padding` from collapsing vertical
  rhythm.
- **Clickable control wrapping order:** when buttons or primary nav links wrap
  into awkward multi-line boxes at intermediate widths, fix in order: (1)
  tighten verbose labels, (2) apply `white-space: nowrap` and let the parent
  row wrap or reflow, and (3) collapse overflow nav items into a menu or
  disclosure at the layout breakpoint.

Trace heading/body styles to their existing tokens. Check semantic heading
structure separately from visual size. Retain readable wrapping and hierarchy
without adding decorative labels or descriptions to fill space.

Measure contrast against the actual rendered background and applicable state;
variable backgrounds require more than sampling one convenient pixel. Preserve
semantic color meaning and pair color with text, shape or another cue for status.
For charts, retain labels/units and an accessible way to obtain essential values.
Theme changes must preserve relationships, not merely invert raw colors.
For resolved color pairs without a project check, the read-only
[check-contrast.mjs](../scripts/check-contrast.mjs) is an optional helper (`--fg`,
`--bg`, `--large` for large text and UI components, or `--json`). It composites a
translucent foreground over an opaque background and does not replace sampling the
rendered result.

### Forced colors and translated content

In `forced-colors: active`, check borders, focus, selection, icons and charts
when author colors/shadows are replaced. Prefer system colors such as `Canvas`,
`CanvasText`, `ButtonText` and `Highlight` in targeted repairs; native semantics
help the browser choose appropriate colors. Do not disable adjustments globally
with `forced-color-adjust: none`. Any narrow exception must remain legible under
the user's palette. See [MDN forced colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors).

Exercise a long translation or pseudolocalized string, a long unbroken identifier,
and mixed-direction names where supported. Combine a narrow layout with zoom or
text enlargement and keyboard navigation: confirm labels, errors, focus and
actions remain reachable. Do not shorten translated copy merely to hide clipping.
For isolation of embedded names, read [visual details](visual-details.md). For
phone-specific web and PWA checks, read [mobile web](mobile-web.md).

Classify **RTL readiness** explicitly at the component or pattern level rather
than assuming flipping `dir="rtl"` finishes the job:

- **Full:** mirrors automatically via CSS logical properties (`inline-start`,
  `margin-inline`, `inset-inline`, logical border radii) with no directional
  assumptions in markup or scripts.
- **Partial:** structure flips logically, but specific elements require manual
  audit and mirroring or exception handling—directional icons (back/forward
  arrows, chevrons, progress cues), horizontal carousels, animation translate
  paths and chart axes.
- **Caveats:** layouts that inherently encode reading direction (such as
  time-axis diagrams, code/diff viewers or fixed physical-space maps) require an
  explicit `dir="ltr"` isolation boundary or an intentional mirrored layout
  variant, documented alongside the component.

## Verification

Use keyboard interaction, the accessibility tree, relevant screen-reader checks
when available, and the existing automated audit. Each proves different things;
an automated pass is not complete accessibility certification.

Record the actual state, environment and result. When runtime is unavailable,
identify source-level defects without claiming interactive behavior passed.
For broader component stress scenarios, use the stress section in
[review](review.md). For movement, also load [motion](motion.md).

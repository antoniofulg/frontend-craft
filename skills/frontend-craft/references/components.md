# Component ownership and composition

Read when creating/extending a component API, moving UI state, or reviewing
component boundaries, async recovery or collection state. Apply framework details
only after detecting the stack.

## Preserve the domain interaction

Trace the component's consumers, public props/slots, value model, event contract,
and state transitions. The owner selector may include search, avatars, team
membership, current-value display, permissions and clear behavior. Replacing it
with a primitive can lose these even when saving the selected ID still works.

Use the existing domain owner over a generic control when the responsibility
matches. Extend its documented variation point instead of copying its internals.
Inspect the component library actually installed; do not assume its underlying
primitive library from its visual style or a familiar file name.

## Model the real domain

Shape controls after the real object, not after the form that happens to be easy
to build. Why: a control that allows states the real world cannot have produces
invalid records and forces users to work around the interface.

- **Cardinality decides the control.** When the real object has exactly one value
  (a seat belongs to one section), use a single choice; when it has several, use
  multi-select. One list uses one kind of control; a mix of checkboxes and radios
  in the same group hides which rule applies.
- **Type first, then its options.** When a choice changes what else is valid,
  ask for it first and show only the options that type allows. Preserve
  user-entered draft values per branch in UI draft memory so switching modes or
  sources and switching back restores prior input instead of silently discarding
  it, while validating and submitting only the active branch's domain-valid
  payload. Enforce the same rule on the server; the interface is not the only
  writer.
- **Defaults match the common real case.** Preselect what most real instances
  have, such as every activity a multi-purpose room supports, keeping it visible and
  editable under [smart defaults](behavioral-design.md#user-behavior-and-decision-making).
- **Edit directly instead of through exceptions.** When the base value can express
  a case (closed on Sunday is Sunday unchecked), let users change it there rather
  than adding an exception plus a toggle. An exception means only "different from
  the default"; remove toggles that duplicate the base. Keep at least one valid
  option selected when the domain requires one.

- **Derive business concepts from the real domain model.** Before adding
  limits, quotas, plan wording or groupings, confirm them in the actual data
  and billing model. Group by the domain's own entity rather than a nearby
  proxy (for example, a court or resource type, not a loosely related sport or
  category).
- **Prefer dedicated input primitives over columns of generic text inputs.**
  Choose controls that mirror the domain shape—steppers for bounded counts,
  segmented controls for short exclusive modes, sliders paired with exact inputs
  for continuous ranges, and dedicated date or duration pickers—instead of
  stacking uniform text boxes. Keep related configuration on one scannable
  screen with sensible defaults and quiet disclosure for advanced fields,
  reserving multi-step wizards for genuinely dependent stages.
- **Hold secondary and settings screens to equal craft parity.** Do not spend
  all visual and interaction care on the primary workspace while leaving
  settings, permissions and admin views raw. Structure settings lists along
  consistent column keylines with clear label-to-control alignment and scannable
  grouping—fixing recurring density, alignment or table defects across the
  whole class of surfaces rather than patching only one screen.

Check: for each choice, name the real object's cardinality, quotas and
dependencies, and confirm the control, draft preservation, active-branch
validation and server rules agree.

## Summaries and live previews

A preview or overview beside a form shows the whole entity being built: grouped
inventory, the full week, every step's status. One slice (only Monday) hides
whether the rest is right. Group repeated items so its height grows with the
number of categories, not of items. In dense summaries, show short localized
display labels ("Room 1"), keep any name the user set explicitly, and leave
stored names unchanged; the shortening is display only.

When a preview mirrors another surface in the product, render that surface's
[real component tree](reuse-consistency.md#reuse-the-real-render-path-for-previews-and-helpers)
via props and keep its layout behavior unchanged: scroll strips, edge fades,
truncation, density and selection. Do not "fix" clipping at the edge of a
horizontal scroll strip by wrapping it into a grid—a partially visible item at
the edge is the scroll affordance. If the preview needs extra context (such as
a before-and-after price), pass it into the real component via an opt-in prop.
Click-on-preview hotspots and hover chips are shortcuts on top of visible,
labelled controls, never the only way to edit a property.

Check: fill the form with realistic maximum content and confirm the preview
reuses the real surface component, preserves scroll strips and fades, exposes
every editable property through a visible control, and shows every part of the
entity without growing per item.

## Keep the smallest useful API

- Keep state with the narrowest owner that coordinates its real consumers.
  Derive display values where possible; avoid a second copy that can diverge.
- Use explicit variants when modes have distinct contracts. A few independent
  flags can be appropriate; replace combinations that allow contradictory states.
- Compose content through the project's normal children/slots mechanism. Use
  compound components or context only when consumers need coordinated parts.
- Keep data access and domain enforcement with their established owners.
  A presentational component should not secretly acquire persistence authority.
- Preserve stable item identity, selection, focus and pending state across
  filtering, sorting, rerenders and responsive layout changes.
- Respect controlled/uncontrolled usage already supported. Define reset,
  cancellation and submission behavior before adding another state source.

Classify state by ownership before choosing a mechanism:

| Kind | Examples | Owner and boundary |
| --- | --- | --- |
| Local UI state | Open/closed, hover, active tab, local selection | Keep in the owning component |
| Form state | In-progress edits, dirty/touched flags, inline validation | Isolate in the form owner; do not push keystrokes into global stores |
| Server cache / remote data | Fetched entities, lists, query metadata | Keep in the server-data/query owner; include every result-shaping parameter in the cache key; never copy server cache wholesale into a global client store |
| URL / navigation state | Filters, sort, page, deep-linked view or selection | Own in the URL/router so shared links and Back/Forward stay truthful |
| Global client state | Session summary, theme, workspace context, cross-surface notifications | Keep minimal and stable; never place high-frequency values in a wide context that re-renders unrelated subtrees |
| Browser persistence | Preferences, scoped drafts, offline cache | Choose by sensitivity and size per [browser storage](security.md#choose-browser-storage-by-sensitivity-and-scope) |

In server-rendered apps, never store user-specific or request-scoped state in a
module-level singleton; create per-request state instances to prevent cross-user
data leaks.

For React, consult current version-specific documentation only for API choices
actually needed. Do not introduce providers, memoization, framework migrations
or server/client boundary changes as an automatic consequence of this skill.

## Pending and ready composition

Reuse the real domain composition and shared controls in both states. Prefer a
narrow loading prop or pending value slot at the existing owner over a separate
skeleton layout that approximates its internals. Loading policy and geometry
belong in [performance](performance.md#skeletons-and-loading-states).

Keep disabled inputs/selects in their actual labelled frame with an accessible
name and the normal affordances. Telephone fields retain their country selector
and number-input structure. Fixed buttons retain their label and dimensions;
disable them only while their existing prerequisites require it. Do not replace
a domain control with a generic box to represent pending data. Keep authority,
submission and pending-value protection with the existing state owner; follow
[loading feedback](interaction-accessibility.md#loading-feedback) for semantics.

## Async state and recovery

Apply to overlapping reads, writes or save recovery. Keep request lifecycle and
commit authority with the existing data/form owner; a pending prop does not
establish a second persistence owner.

Associate reads and mutation feedback with their resource, query and authorization
context. Only a completion that still belongs to the current view/request may
update its values, errors or pending state. Keep confirmed outcomes with their
actual resource owner. An older read's cleanup must not clear a newer request's busy
state. Cancel obsolete work where supported and reject obsolete completions;
debouncing alone does not establish response ordering. Refresh retention follows
[performance](performance.md#reserve-now-paint-deliberately).

Distinguish transport failure, validation/conflict rejection, confirmed success
and an unknown mutation outcome. Aborting or losing a response is not proof that
the server did not commit; client cancellation is not server undo. Check the
transport's response contract: Fetch can resolve normally for HTTP errors.
See [Fetch handling](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
Keep the last authoritative result distinct from the current draft and provisional
operation. Label an older confirmed result as last confirmed, not necessarily
current. An accepted asynchronous request is not proof of completed business work.

Guard repeated activation and keyboard submission at the existing action owner.
A disabled button alone cannot provide server duplicate protection. Retry a
potentially applied mutation through its documented idempotency or reconciliation
contract, rather than inventing a header or assuming resending POST is safe.
An uncertain save can require checking the authoritative result before another
attempt. See [HTTP retry semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2).
Verify duplicate protection through operation identity, unchanged retry payload
and authoritative effects; raw network-request counts alone do not prove that
the same logical action was committed twice.

For a one-time commitment such as a booking, pending and confirmed are distinct.
After confirmation, another Enter or click must not replay the same intent.
Keep the confirmation until an explicit new action starts another booking.
On confirmed rejection, preserve input and restore retry. Keep keyboard focus
usable when controls become unavailable; don't steal it back after navigation.

Keep optimistic changes provisional. Reverse only the failed operation's change,
preserving newer edits and successful operations; otherwise reconcile with the
authoritative state and expose the conflict. Honor existing version/conditional
write checks. Preserve recoverable input; explanations and announcements follow
[interaction feedback](interaction-accessibility.md#trace-a-complete-interaction).
Add durable queues or automatic retries only when the product requires them.

### Request boundary and error layering

- **Separate render crashes from request failures.** Contain unexpected rendering
  or runtime exceptions in module- or route-level Error Boundaries with local
  degradation and a retry or return path, so one broken widget never white-screens
  the app. Handle expected API and network failures in recoverable UI states
  (`loading`, `empty`, `error`, `data`); never throw ordinary API errors into
  Error Boundaries and never swallow failures in empty `catch` blocks. Surface a
  support-friendly `requestId` or `traceId` when available, and never expose stack
  traces, SQL, service names or raw backend exceptions.
- **Centralize the API boundary and validate at runtime.** Keep transport concerns
  (base URLs, auth headers, timeouts, `204`/empty-body responses and non-JSON
  error payloads) out of leaf UI components. TypeScript type parameters such as
  `requestJson<T>` are compile-time assertions, not runtime validation; validate
  untrusted or external response boundaries before trusting their shape.
- **Map HTTP status classes to concrete user actions.**
  - `401`: coalesce concurrent refreshes through a single-flight queue to prevent
    refresh storms; if refresh fails, clear user state and route cleanly to
    re-authentication while respecting
    [draft protection](interaction-accessibility.md#navigation-and-draft-resilience).
  - `403`: show an honest permission-denied state; never auto-retry.
  - `404`: show a clear missing or removed state with a valid way back.
  - `409`: expose the conflict and reconcile against authoritative state.
  - `422`: map field errors back to their owning inputs without wiping valid entries.
  - `429`, `5xx`, timeout/offline: allow bounded retry on safe reads, and
    reconcile uncertain writes before retrying (per above).
- **Choose upload and real-time transports deliberately.** Use direct multipart
  form uploads for small files and pre-signed direct or chunked uploads for large
  files rather than proxying huge payloads through the app API server unless
  compliance or inspection requires it. Choose **polling** (with an explicit stop
  and backoff condition), **SSE** (server-to-client streams or push) or
  **WebSocket** (bidirectional collaboration or presence) by directionality, and
  require explicit progress, timeout, cancellation, reconnection and failure UI
  for whichever transport is chosen.

## Undo and reversibility

Offer undo only when the existing domain contract can reverse an operation's
effect or reliably prevent its deferred commitment. Make its scope and any
supported deadline clear at the action. Restore through the existing state/
persistence authority and [async recovery contract](#async-state-and-recovery),
preserving newer edits and successful actions rather than a whole stale snapshot.
Consume undo once used so it cannot repeat, and keep status labels and counts
truthful after undo and retry (never `"0 of 0"`). Switching a mode, source or
option never discards user data: retain inactive branch values in draft memory
so switching back restores them. When a save destroys or removes items, name
every removal in the save summary—never collapse deletions behind `"+N more"`.
Toast dismissal and client request abort alone are not authoritative undo.

Acknowledge reversal only after it is confirmed; expose pending, failed or unknown
outcomes accurately. If undo expires or fails, explain the last confirmed state,
what remains unresolved and any supported recovery through
[interaction feedback](interaction-accessibility.md#trace-a-complete-interaction).
Retain a safe retry only while the contract permits it; remove or disable an
expired action without implying restoration. Disclose irreversible consequences
before commitment and use suitable protection rather than offering false undo.
Do not add persistence merely to manufacture reversibility.

## Collections, sorting and selection

Trace the existing query, URL and collection owner. Establish whether sorting
and filtering cover all matching records or only the loaded subset; sorting one
server page must not be presented as sorting the whole dataset. Define when
filter, ordering or page-size changes reset/revalidate the page or cursor, and
recover when deletion leaves the final page empty.

Use stable record identity for selection and row actions, not positions that
change after sorting or paging. Make selection scope explicit: visible rows,
current page, explicit records or all matching results. Show its count and a
clear path to deselect. Define persistence across page/query changes; selection
of all matches remains bound to its intended query and authority rather
than silently including new results. Bulk actions retain existing authorization
and recovery. These are product contracts, not a universal selection policy.

Request ordering and uncertain saves follow [async recovery](#async-state-and-recovery).
Use [table semantics](interaction-accessibility.md#tables-and-interactive-grids)
for accessible behavior, and [large collections](performance.md#large-collections)
when rendering cost warrants investigation. When the server contract for
idempotence, conflict handling, reversal or collection query scope does not yet
exist, capture the required UI guarantees in a
[backend handoff](backend-handoff.md) before freezing the API.

## Choice surfaces and decision support

Use for filters, search refinement, configurators and other surfaces where people
weigh trade-offs. Start from the decision: what they are choosing, which constraints
trade against each other and what they need to know before committing. Treat each
aid below as a hypothesis for that decision; fewer controls and more data are both
unproven until the person can choose with less backtracking. Add context that could
change a choice and remove what only reports that data exists.

- **Keep trade-offs comparable.** Place constraints people weigh together on one
  surface, and reserve separate pages for independent or lengthy tasks. Back-and-forth
  between steps to compare values is the signal to look for. Use an inline panel when
  results stay visible, and a sheet or dialog when space requires one; it follows the
  existing [overlay and focus contracts](interaction-accessibility.md#controls-and-navigation)
  and keeps filter state with the [collection owner](#collections-sorting-and-selection).
- **Preview the outcome.** Apply changes immediately when results are visible and the
  query is affordable. When results are hidden or batched, state the consequence on
  the commit action, such as "Show 41 homes". The count comes from the same query,
  scope and authorization as the results it promises. While a count resolves, mark
  the previous value pending and discard [out-of-order responses](#async-state-and-recovery);
  label an estimate as one. Announce settled counts through the existing
  [announcement contract](interaction-accessibility.md#choose-announcement-priority).
- **Recover from dead ends.** On zero results, name the active constraints and offer
  the relaxation that restores results. Option counts use the preview's query scope.
  When a facet's options combine as alternatives, count them with the other active
  filters applied and that facet's own selection excluded.
- **Match the control to the value.** Use visible options for short known sets, a
  range with exact-value inputs for continuous values, and a stepper for small
  adjustments from a sensible default. Keep every option reachable by keyboard and
  touch, and use [locale-aware values](ui-copy-and-localization.md#locale-sensitive-values-and-messages).
- **Show the distribution when it changes the choice.** A histogram on a price range
  helps when values cluster or trade off against the range; a short option list with
  counts usually says enough. Follow [truthful encoding](charts.md), state what the
  bars count, and expose the same information in text. The control stays fully
  usable when the distribution is loading, sparse or unavailable.
- **Connect decision aids to real rules.** A calculator earns its place when the
  input maps to a documented calculation and its result narrows the choice, such as
  a budget mapped onto the price range. State assumptions, label estimates, let
  people browse without completing it and let them override its result. Treat
  financial or personal inputs as sensitive, retained or tracked only under the
  product's existing data policy.

Other products' patterns are precedents to test against this audience and decision;
their prevalence is not evidence, and project contracts stay authoritative. Verify
with the task: compare backtracking, zero-result rate, completion and whether people
can explain why they chose. Check real, sparse and slow data at narrow and wide widths.

## React recipes, only for matching needs

### Coordinated parts: one state/action contract

When distant parts of an existing interaction need shared state, expose a small
contract from the narrowest shared owner. For a single parent and child, ordinary
props are usually sufficient. This illustrative controlled scope does not create
another state store or perform persistence:

```tsx
import { createContext, useContext, type ReactNode } from "react";

type Assignment = {
  state: { ownerId: string | null; pending: boolean };
  actions: { requestOwner: (ownerId: string | null) => void };
};

const AssignmentContext = createContext<Assignment | null>(null);

export function AssignmentScope({ value, children }: {
  value: Assignment;
  children: ReactNode;
}) {
  return (
    <AssignmentContext.Provider value={value}>
      {children}
    </AssignmentContext.Provider>
  );
}

export function useAssignment() {
  const value = useContext(AssignmentContext);
  if (value === null) throw new Error("AssignmentScope is required");
  return value;
}
```

Feed it from the existing form/route owner; children compose the actual project
picker, summary and actions. `requestOwner` expresses intent, not proof of a saved
assignment. The owner retains authorization, pending protection, persistence and
failure/retry handling. Extend this example only for states real consumers need.
Keep context construction outside render, and distinguish a required provider
from a meaningful default. React 19 also supports `<AssignmentContext value={...}>`;
follow the installed version and project style. See [React context](https://react.dev/reference/react/createContext).

### Controlled values and modes

For a controlled picker, pair `ownerId` with a change/intent callback and derive
display from that value. Specify who commits changes and who resets a draft on
cancel. An uncontrolled component initializes from its default once; do not
silently switch ownership when a prop becomes undefined.

Use a discriminated mode when combinations can contradict each other, such as
`{ mode: "assign"; onAssign: ... }` versus `{ mode: "filter"; onFilter: ... }`.
Separate semantic variants can also work. Independent `disabled` or `required`
booleans do not need replacement merely to reduce their count. Prefer children
or existing slots for custom content before adding more mutually dependent flags.

### Ref boundary

Forward a ref to the actual focusable target when a consumer needs focus or
measurement. In React 19, a wrapper can accept `ref` as a prop:

```tsx
import type { ComponentPropsWithRef } from "react";

function FocusInput({ ref, ...props }: ComponentPropsWithRef<"input">) {
  return <input {...props} ref={ref} />;
}
```

React 18 wrappers use `forwardRef`; select the recipe for the installed version
instead of migrating the project. When the public contract should expose only
`focus()`, use `useImperativeHandle` around an internal DOM ref with correct
dependencies. Keep values/open state declarative rather than adding imperative
setters. Check ref ownership when composing library triggers so its ref is not
lost. See [React imperative handles](https://react.dev/reference/react/useImperativeHandle).

## Shared changes

Trace direct consumers and expand where composition or shared tokens propagate
the change. Compare relevant variants and affected states, including existing
callers that omit newly optional props. Keep adapters only where the consuming
project's policy allows them; follow its compatibility policy.

Use existing primitive semantics and focus management for dialogs, menus,
comboboxes and popovers. Styling a container like a control does not supply its
interaction contract. Prefer native elements where they satisfy the established
product behavior, without downgrading a working domain interaction.

Use the existing component stories, browser scenarios and owning tests to check
public behavior. Validate the capability changed, not exact internal markup or
an arbitrary abstraction count. A new component must have an actual caller and
a responsibility that existing owners could not appropriately fulfill.

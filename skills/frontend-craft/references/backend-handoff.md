# Backend handoff

Read when turning a UI design, prototype, or planned flow into a requirements
handoff for backend engineers before an API contract is frozen. The handoff
explains what users must see, do, and recover from in domain terms, leaving
storage, transport, and service design to the backend owners.

Deliver chat-ready Markdown when no file was requested. When a file output is
requested, place it in the consuming repository's existing docs or specs
directory rather than inventing a new convention.

## Describe UI needs without dictating backend design

State product behavior, not backend architecture. Prescribing endpoints or
schemas prematurely locks backend engineers into the UI's first mental model and
hides the underlying business rule.

| Write the UI need | Do not prescribe the backend shape |
| --- | --- |
| "Show an invoice's current status, total due, and line items" | "`GET /v2/invoices/:id` returning `total_cents` and `items[]`" |
| "Let an admin revoke an active invite and reflect removal immediately" | "`DELETE /invites/:id` that invalidates the Redis cache" |
| "Prevent duplicate orders when a user retries after a timeout" | "Accept an `X-Idempotency-Key` header stored in Postgres" |
| "Filter tasks by assignee and status across all matching workspace records" | "Add a composite index on `(workspace_id, assignee_id, status)`" |

Do not invent URL paths, HTTP verbs, DTO or field names, database tables,
caching layers, queue topologies, or service boundaries. Reference exact paths,
types, or payloads only when an existing contract is already established and
cited as the source of truth.

## Functional context and sources of truth

Open with enough context for a backend engineer to understand the workflow
without opening five other documents:

- **Surface and goal:** name the screen, flow, or journey and the user's
  concrete completion outcome.
- **Actors and authority:** list the roles or personas that reach this surface
  and how their capabilities differ (viewer, editor, workspace admin, billing
  owner).
- **Grounded sources:** trace every requirement to what actually exists first:
  approved designs, live routes, existing domain models, adjacent flows, or a
  [component prototype](reuse-consistency.md#prototype-with-production-components).
  Cite the source path, route, or screen so reviewers can verify where each
  requirement originated instead of treating it as invented scope.

## Display and query needs

Organize read requirements by screen or UI region rather than by imagined
endpoints. For each region, specify:

- **Domain facts and relationships:** the entities shown, which parent or
  related records must appear alongside them (such as an order's customer,
  assigned owner, and approval trail), and any derived summaries the user relies
  on to decide.
- **Query and collection semantics:** default order, user-controlled sorting,
  filtering, search scope, pagination style, and whether totals or facet counts
  must be exact or may be approximate. State whether sorting and filtering cover
  all matching records or a bounded window; see
  [collections, sorting and selection](components.md#collections-sorting-and-selection).
- **Visibility rules:** fields hidden, masked, or redacted by role, ownership,
  or record state, and sections that only appear when a condition holds.
- **Freshness tolerance:** where immediate read-after-write consistency is
  required (after creating, editing, or revoking a record), where live updates
  matter, and where slightly stale data is acceptable if labeled with its
  freshness time.

## User actions and behavioral contracts

List each user action by its business intent rather than its button label alone:

- **Expected outcome and feedback:** what changes in the domain when the action
  succeeds, what confirmation the user needs to see, and what happens to
  related views or counts.
- **Confirmation timing:** whether the UI may show an optimistic update before
  confirmation or must wait for an authoritative server result (for example,
  billing charges, permission grants, or external notifications).
- **Idempotence and duplicate protection:** actions where a double-submit or
  timeout retry must produce at most one domain effect, without prescribing the
  mechanism.
- **Guardrails and reversibility:** destructive or high-consequence actions that
  require confirmation, and where real undo or a reversal window is expected.
  State the reversal scope and deadline; see
  [async state and recovery](components.md#async-state-and-recovery) and
  [undo and reversibility](components.md#undo-and-reversibility).
- **Bulk and long-running work:** for bulk actions, define the selection scope
  (selected items vs all matching query results) and whether partial success is
  acceptable and must report per-item outcomes. For slow operations, state
  whether the user expects progress feedback, safe navigation away with later
  status visibility, or real cancellation of server work versus merely stopping
  the UI from waiting.

## UI states and domain rules

A handoff that covers only the populated happy path forces backend and frontend
to discover failure modes during integration. Specify the non-happy states the
surface must distinguish and recover from:

- **Loading and partial data:** initial load versus background refresh, and
  which regions can degrade independently without blocking the whole screen.
- **Empty states:** distinguish genuinely no records yet from zero matches under
  active filters or search.
- **Errors and retry:** distinguish validation failures the user can fix,
  transient failures safe to retry, and unknown mutation outcomes where the UI
  must recheck authoritative state before retrying.
- **Access, limits and session expiry:** distinguish permission denied, plan or
  quota limits, rate limits, and expired sessions, including whether an expired
  session must preserve the user's unsaved work across reauthentication; see
  [limits and unavailable states](interaction-accessibility.md#limits-and-unavailable-states).
- **Edit conflicts and offline behavior:** what happens when another actor
  updates the same record concurrently (reject and prompt to reconcile, or last
  write wins) and whether offline viewing or queued edits are required.

Call out the domain rules server and UI must enforce consistently:

- **Permissions and lifecycle:** who may perform each transition, which status
  transitions are valid, and when a record or field becomes read-only.
- **Money and precision:** authoritative currency code, minor-unit precision,
  rounding policy, and whether values are fixed in a transaction currency or
  converted; never assume two decimal places.
- **Dates, instants and time zones:** distinguish calendar dates (birth date,
  invoice date), exact instants (audit timestamps), and scheduled local wall
  times with named time zones; see
  [locale-sensitive values and messages](interaction-accessibility.md#locale-sensitive-values-and-messages).
- **Enumerations and validation:** closed versus extensible value sets (and how
  unknown future values should render), cross-field constraints, uniqueness
  rules, and character or numeric bounds.

## Uncertainties, questions and decision log

Never promote a frontend guess, wireframe label, or prototype fixture into a
stated backend requirement. Separate verified requirements from assumptions.

- **Open questions:** collect unresolved product or backend questions in one
  section, naming the specific UI behavior or state blocked by each answer.
- **Decision log:** record agreed answers separately with their date or source
  once resolved, so later readers see what was decided rather than re-litigating
  stale assumptions.
- **Safe failure boundaries:** never ask the backend to expose stack traces,
  raw database errors, query internals, or authorization internals for UI
  display. Describe the user-actionable failure categories the interface needs
  to explain and recover from instead.

## Boundary with API integration

This handoff captures product and UI requirements before contract freeze. It is
not an API specification and does not replace backend design review.

Client transport code, request/response typing, serialization, cache keys, and
mapping agreed error codes into UI feedback happen later during implementation
against the finalized contract. Once the contract exists, reconcile any
differences against the decision log rather than letting silent workarounds
drift into frontend code.

Check: every requirement traces to a source or is marked open; no uncontracted
URLs, HTTP verbs, field names, or tables are prescribed; read semantics, action
recovery, non-happy states, and domain rules (permissions, money, time,
editability) are explicit; and open questions stay separate from agreed
decisions.

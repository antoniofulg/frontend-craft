# Frontend verification and testing

Read when writing or reviewing frontend tests, stabilizing flaky suites or
visual baselines, or repairing lint, typecheck, build or test failures. Use the
repository's existing runners, harnesses and CI workflow; this reference adds no
release gates, mandatory report files or arbitrary coverage targets.

## Layer tests by risk, not ceremony

Match test depth to what can actually break so feedback stays fast and failures
point directly to the cause. Do not duplicate the same assertion across every
layer just to inflate counts.

- **Unit tests for pure logic.** Cover domain rules, formatters, parsers,
  validation schemas, date or currency helpers, and state reducers or selectors.
  Keep them free of DOM rendering and network mocks so boundary cases run in
  milliseconds.
- **Component and light integration tests for rendered behavior.** Verify
  reachable UI states (default, loading, empty, error, disabled and
  permission-limited), emitted callbacks, keyboard and pointer interactions, and
  mocked network boundaries. Query through accessible handles—semantic role,
  associated label or visible text—rather than brittle CSS selectors or DOM
  structure; reach for `data-testid` only when no meaningful accessible handle
  exists (such as a chart canvas or structural wrapper). Accessible queries
  catch missing labels and broken semantics alongside functional regressions;
  see [controls and navigation](interaction-accessibility.md#controls-and-navigation).
  Assert user-visible outcomes and contract behavior rather than private
  component internals or hook call counts so refactoring does not break tests.
- **End-to-end browser tests for critical cross-page journeys.** Reserve full
  browser runs for flows that cross routing, session, layout and real API
  boundaries: sign-in, checkout and billing, permission enforcement and core
  create/edit/delete paths. Keep fine-grained field or helper assertions in
  lower layers rather than slow browser specs, and exercise failure recovery
  per [recovery verification](build-verification.md#verify-a-recovery-path)
  where mutations can fail. When fixing a real focus-clipping, scroll-edge or
  text-overhang bug in a repository that already runs browser layout tests, add
  a scoped regression test at that real-browser layer (unit/jsdom tests lack
  real layout and font geometry) and prove it fails before the fix and passes
  afterward.
- **Never run destructive or real-money suites against production.** Execute
  mutating, billing or outbound-notification end-to-end tests only against
  isolated local, preview or staging environments with synthetic accounts and
  test payment instruments.

Check: each new or changed test sits at the lowest layer that actually catches
its target failure, queries user-facing semantics where possible, and avoids
mutating live production state.

## Prevent flaky tests and false visual diffs

A test that passes sometimes and fails other times trains teams to ignore real
regressions. Remove nondeterminism at its source instead of masking timing races
or widening diff thresholds.

- **Synchronize on observable state, never fixed delays.** Wait for visible UI
  transitions, accessible state changes or awaited network responses instead of
  fixed `sleep` or `setTimeout` pauses. Hardcoded delays either waste time when
  the machine is fast or break under CI contention. Ensure async flows expose
  clear pending and settled states per
  [async state and recovery](components.md#async-state-and-recovery).
- **Isolate state completely between tests.** Reset shared stores, module
  caches, fake timers, clocks, browser storage, cookies and seeded test records
  after every case. Scope persisted fixtures with unique prefixes or tenant IDs
  and run teardown even when assertions fail; never rely on test execution order
  or state left behind by an earlier spec.
- **Pin nondeterministic inputs.** Fix clocks, locales, time zones and seeded
  random values in tests that assert formatted dates, relative times or
  scheduled ranges so suites do not drift across month boundaries, daylight
  saving changes or CI regions; see
  [locale-sensitive values](interaction-accessibility.md#locale-sensitive-values-and-messages).
- **Treat retries as evidence collection, not flake resolution.** Re-running a
  failing case can capture traces, console errors, failed requests, DOM
  snapshots or screenshots, but a green retry does not close the issue. Inspect
  the failure artifacts before editing test code, and never dismiss a genuine
  product race, unhandled rejection or regression as flaky.
- **Stabilize visual baselines deliberately.** For component or cross-page
  visual comparisons, mask dynamic timestamps, relative times, generated IDs,
  avatars and live metrics, and disable or freeze non-essential CSS animations
  and blinking carets in line with
  [reduced motion](motion.md#handle-interruption-and-alternatives). Account for
  OS, browser and font-rendering differences between developer machines and CI
  by generating and comparing baselines in one consistent environment rather
  than relaxing diff tolerances globally.

Check: re-running affected tests in a different order or on a slower runner
produces the same result without fixed timers, shared leftover records or
unmasked volatile UI.

## Fix validation failures without thrashing

Automated checks fail in chains: one broken export or type mismatch can trigger
dozens of downstream test and build errors. Diagnose from the earliest cause
outward instead of editing files reactively.

- **Run existing checks in dependency order.** Execute the repository's
  configured checks from earliest and cheapest to broadest as applicable:
  `lint → typecheck → unit/component tests → build → E2E`. Remember that fast
  transpilers and bundlers often strip type annotations without running a full
  typecheck, so a green build or unit suite does not replace the dedicated
  typecheck command.
- **Fix the earliest cascading root cause first.** Form one hypothesis, change
  one variable at a time and re-run the narrowest affected check to confirm
  before widening to the full suite. Reading the first error completely avoids
  chasing secondary stack traces.
- **Never silence checks to make CI green.** Do not disable lint rules, weaken
  types with `any`, `@ts-ignore` or broad casts, delete or soften meaningful
  assertions, skip failing specs, or raise visual-diff tolerances to hide a
  failure. When a check genuinely flags an intentional exception, document the
  narrow reason using the project's established convention and verify the
  underlying behavior remains intact.
- **Keep validation repairs scoped.** Never mix unrelated dependency upgrades,
  lockfile rewrites, config changes or broad formatting sweeps into a bug fix or
  repair; unrelated churn hides the real change and complicates rollback.
- **Stop after three failed attempts on the same root cause.** If three targeted
  hypotheses fail to resolve the same underlying error, stop patching blindly.
  Report the exact failing command and relevant output, each hypothesis tested,
  what has been ruled out, and the decision, specification detail or missing
  environment fact needed to move forward.

Check: every repair targets a named root cause, preserves type and assertion
strength, leaves unrelated files untouched and re-runs the affected checks in
order after the fix.

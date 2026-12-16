# Frontend verification and testing

Use for writing or reviewing tests, stabilizing flaky suites or visual baselines,
or diagnosing validation failures. Follow the project's runners, harnesses and
CI requirements; this reference adds no release gates or coverage targets.
For rendered interaction and design evidence, see [build verification](build-verification.md).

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
- **Browser tests for real integration or layout.** Use end-to-end tests for
  critical paths crossing routing, session or API boundaries: sign-in,
  checkout, permission enforcement and core create/edit/delete paths. Cover
  [recovery](build-verification.md#verify-a-recovery-path) for consequential
  failures. Test focus clipping, scroll edges or text overhang in the project's
  real-browser layout harness when available; unit/jsdom tests lack layout and
  font geometry. Keep field and helper assertions at lower layers. For a
  regression test, establish that it catches the original failure when that
  state is reproducible safely.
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
  [locale-sensitive values](ui-copy-and-localization.md#locale-sensitive-values-and-messages).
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

When diagnosing an order- or load-sensitive failure, vary test order or runner
speed to verify the suspected cause. A screenshot baseline does not replace
live interaction checks; freezing animation for a baseline does not verify
timing or interruption.

## Fix validation failures without thrashing

Automated checks fail in chains: one broken export or type mismatch can trigger
dozens of downstream test and build errors. Diagnose from the earliest cause
outward instead of editing files reactively.

- **Start with the narrowest existing check that can distinguish the cause.**
  Respect actual prerequisites and required CI checks, not a fixed sequence.
  Fast transpilers and bundlers often strip annotations without checking them,
  so a green build or unit test does not substitute for typechecking.
- **Fix the earliest cascading root cause first.** Read the full diagnostic and
  isolate the smallest relevant case. Change the responsible code or test,
  then rerun the affected check before widening only where dependencies or risk
  justify it.
- **Never silence checks to make CI green.** Do not disable lint rules, weaken
  types with `any`, `@ts-ignore` or broad casts, delete or soften meaningful
  assertions, skip failing specs, or raise visual-diff tolerances to hide a
  failure. When a check genuinely flags an intentional exception, document the
  narrow reason using the project's established convention and verify the
  underlying behavior remains intact.
- **Keep validation repairs scoped.** Never mix unrelated dependency upgrades,
  lockfile rewrites, config changes or broad formatting sweeps into a bug fix or
  repair; unrelated churn hides the real change and complicates rollback.
- **Change approach when a hypothesis fails, and stop blind patching.** If a
  fix fails to change the symptom or narrow the failure, do not attempt another
  edit until new diagnostic evidence—a trace, inspected inputs, isolated repro
  or known-good comparison—supports a revised root-cause hypothesis. After two
  consecutive hypotheses on the same root cause fail without new evidence, stop
  patching and report the failing command, relevant output, what was ruled out
  and what dependency, permission or decision would unblock verification.
  Continue only while concrete evidence points to an actionable path within
  scope.

Report the checks actually run and any relevant gaps. A repair preserves type
and assertion strength and leaves unrelated files untouched.

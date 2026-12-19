# Dashboards that guide decisions

Read when creating or reviewing an operational dashboard, report, KPI overview
or analytics home. Apply objective, audience and source terms from the
[offer brief](offer-brief.md) (or `gtm-craft`'s commercial strategy reference).
Read [charts](charts.md) when choosing or changing data encodings; this
reference owns the decisions the screen supports, while charts owns faithful
representation.

For commercial pipeline, revenue, attribution or data-health definitions, use
`gtm-craft`'s GTM measurement reference; for revenue-operation queues and
workflow monitors, also consult `gtm-craft`'s GTM automation reference.
Keep the role and interaction guidance here as the interface owner.

## Choose the role and recurring task

Identify who opens the screen, their important problems, decisions and available
actions, and the value the product can deliver for each. A founder's financial
review and an operator's next task need different defaults. Recover actual
usage and role requirements before adding personalization; permissions still
bound every role's data and actions.

Select the smallest indicator set that supports those decisions. Candidate
families include commerce conversion, order value, cart abandonment and
acquisition return; SaaS revenue, retention, acquisition cost and revenue per
account; or app activity, retention, acquisition cost and user feedback. These
are options, not a checklist to render in full. Metric definitions, denominators,
periods and data availability determine whether comparisons are meaningful.

For each component, answer: what decision changes because this is here? Move
rarely needed detail to a reachable drilldown. Keep audit, diagnostic and expert
workflows accessible even when the overview becomes simpler.

For dense operational surfaces (internal tools, admin consoles, back-office
queues and monitoring views), enforce an **app shell barrier**: pair structural
navigation, a filter/search and action toolbar, and a focused work area on
opaque, high-contrast surfaces separated cleanly by spacing or crisp rules.
Exclude decorative `backdrop-blur`/glassmorphism and marketing hero or
promotional blocks unless the governing contract explicitly requires them;
follow `Operate` mode in
[design a new interface](reuse-consistency.md#design-a-new-interface).

## Turn data into context and action

Pair the relevant number with a meaningful baseline: target, prior comparable
period or a valid peer group. Label time range, freshness and incomplete data.
A percentile needs a defined comparison population; an increase is not always
positive. Distinguish a measured change from a proposed explanation. Never label
a channel the cause of growth solely because both rose together.

Where a problem is actionable, place a relevant next step nearby: inspect overdue
invoices, review failing deliveries or resolve a setup problem. Show enough
reason and consequence for the user to judge the action. A recommendation based
on uncertain data should expose that uncertainty. If a needed capability is
paid, coordinate with `gtm-craft`'s monetization guidance for a contextual upgrade rather than
turning every warning into an offer.

Group by business context, such as sales or support, rather than by chart type.
Give the task's principal signal prominence through size, position, contrast and
space; choose placement from reading direction, device and workflow. Top-left
and F-pattern prescriptions are layout hypotheses, not universal coordinates.
Remove redundant decoration, nested tabs and competing emphasis when they obscure
the signal. Make the selected period and active filters obvious.

Break the default *"KPI card row + generic table"* reflex by matching the visual
encoding to the shape of the information and the decision it supports:

| Information shape | Preferred visual encoding |
| --- | --- |
| Count or usage against a quota | Threshold gauge or meter with a visible limit line |
| Parts of a whole | Proportional distribution bar with explicit totals |
| Chronological events or audit history | Daily/period-grouped timeline with progressive loading |
| Nested ownership or parent-child items | Indented tree with structural guide lines |
| Request trace, latency or cost breakdown | Waterfall on a shared time/cost axis highlighting the bottleneck |
| Operational queue filtered by status | Interactive filter-tiles bound directly to the work list, not dead KPI tiles |

Use precision appropriate to the decision. Compact numbers can help scanning,
but retain units, currency and sign, and provide exact values where reconciliation,
financial decisions or export require them. **Round once from available raw
counts** rather than rounding already-rounded derived figures, and leave
secondary figures in the chart or table instead of repeating every value in
prose. When a user filters or excludes a group across comparable periods,
reconcile totals cleanly and confirm that restoring the group restores the
original totals. When counts and rates move in opposite directions, state the
main finding and explain the denominator shift explicitly; audit causal
connectives (`as`, `so`, `because`) in dashboard commentary so correlation is
never phrased as a verified cause. Rounding must not hide a material threshold
crossing or make two different values appear equal. Display `—` (or an explicit
unavailable label) when a value is unknown, missing or not yet computed—never
render `0` as a stand-in for missing data.

## Give every data state a useful path

Distinguish no activity, no results under a filter, loading, unavailable data and
an error. Explain how to obtain a useful result or recover, with one relevant
next action. Label sample data so it cannot be mistaken for account performance;
use `gtm-craft`'s activation guidance for first-value setup.

Acknowledge achieved goals accurately and show the next useful action. Use humane
recovery language when a task fails; celebrations and humor must fit the user's
stakes and the product's voice. Apply [motion](motion.md) if feedback animates.

## Verify usefulness

Ask a representative user what changed, why it matters and what they would do
next. Compare time and accuracy for the intended task, successful follow-through,
and recurring value. A return visit or a new card alone does not demonstrate
retention improvement; evaluate commercial effects with
`gtm-craft`'s experimentation guidance when that evidence is available.

Check realistic extremes, sparse data, permission differences, mobile order,
filters, drilldowns and action destinations. Use
[commercial findings](review.md#commercial-findings) to distinguish visible
hierarchy problems, verified interaction failures and untested retention claims.

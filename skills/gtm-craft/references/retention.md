# Retention, renewal and cancellation

Read for churn diagnosis, ongoing value communication, renewal and cancellation
flows. Apply [commercial strategy](commercial-strategy.md), including its source
terms; use [activation](activation.md) when users never reached first value.

## Diagnose the departure

Separate users who never activated from users who received value and later left.
Inspect available cohort behavior, reasons, support evidence and the promise
that brought them in. Early cancellation is a clue, not proof of one cause.

| Evidence to investigate | Candidate response |
| --- | --- |
| Users stall before their first useful result | Repair the activation barrier |
| Advertised result or effort differs from delivery | Correct the promise or the actual delivery gap |
| Users obtained a result but cannot see recurring value | Explain relevant ongoing value, or reassess whether the job is recurring |
| Errors, inaccessible controls or repeated support questions impede use | Repair the owning interaction and recovery path |
| Budget, seasonality or team needs changed | Assess a fitting downgrade, pause or different offer |
| Failed payments or entitlement mistakes caused departure | Diagnose billing/recovery separately from voluntary churn |

A completed one-time job can justify leaving. Repeated notifications or artificial
tasks do not create a recurring need. Retention proposals should explain the
continuing user benefit, not merely increase the inconvenience of leaving.

Inspect the adjacent funnel before assigning a cause: weak visit-to-signup can
reflect audience/source or promise; weak trial-to-paid can reflect activation,
paywall timing or plan value. Match the intervention to the observed stage and
use [monetization](monetization.md) for commercial boundaries. Compare advertised
results, setup effort and team size with actual delivery; positive feedback from
survivors can coexist with expectation-driven early departures.

## Connect retention to acquisition payback

Compare cohort survival with the time needed to recover acquisition cost from
contribution after service costs. Count customers who leave before payback; an
activation improvement can help both retention and acquisition economics, while
price, channel quality and service cost remain separate possible causes. Use
[pricing economics](pricing-economics.md) when the offer's economics need modeling.

To size a retention hypothesis with stable inputs: monthly lost accounts =
eligible base × monthly account churn; avoided losses = lost accounts × assumed
relative reduction; preserved MRR = avoided losses × monthly revenue per retained
account. Label the reduction as an assumption until measured. MRR × 12 is an
annualized run-rate, not twelve months of guaranteed cash or profit. Model future
survival, margin and expansion separately for cohort value; use actual account
revenue when a single average would distort the estimate.

## Make continuing value visible

Use actual results, relevant history, useful personalization and working
integrations to explain what the product contributes. Distinguish real customer
outcomes from activity counts and estimated savings. Announce relevant new
capabilities or migration options where they address a known need, following
the user's communication preferences and the task's authorization.

Recommend reminders when they help complete a chosen task; use honest timing
and consequences. Preserve data access/export contracts. A proposed reminder
does not authorize sending messages or installing new tracking.

## Build useful habits and organizational continuity

Identify an existing recurring job or life event that justifies return. A seasonal
product may fit an annual occasion; a completed one-time task may require a
different offer rather than more notifications. Match reminders and goals to the
job's cadence, with an action that produces a visible useful result. Test sustained
outcomes and notification fatigue, not login frequency alone. Relevant new insights
can motivate return; manufacture neither scarcity nor unpredictable rewards merely
to keep attention.

Preserve familiar shortcuts and mental models where they support efficient work.
Let personalization, searchable history and working integrations increase useful
value over time. Explain that value while retaining export and access contracts;
retention obtained through obstructed exit is different from voluntary preference.

For team products, identify the risk of one champion owning all knowledge, access
or setup. Support shared ownership, appropriate roles, handover and collaboration
where the real workflow benefits. Measure adoption across relevant roles and
whether work continues when a champion leaves. Shared approvals or cross-team
reports should serve an actual dependency rather than inventing one to prevent exit.
A useful customer community can support learning and belonging when the audience
has that need; evaluate participation and outcomes before investing in it.

## Repair communication and support causes

Check whether target users understand labels, setup instructions and the promised
outcome. Replace internal jargon with their vocabulary and test comprehension with
less experienced users; assumed familiarity can masquerade as a feature gap.

Cluster support contacts by confusion, defect, missing capability and buyer-fit
problem. Add contextual answers or fix the owning interaction for repeated issues;
keep escalation for real exceptions. Lower ticket volume is useful only alongside
successful resolution, satisfaction and continued use. Cheap or impulse offers may
change support needs; verify this with the product's audience and costs.

When shipping a relevant capability or replacement product, identify affected
active customers and offer a clear discovery or migration path before they ask
to cancel. Explain changed value, effort and terms. Measure qualified awareness,
adoption and successful migration; release-email delivery alone is insufficient.
Proposing outreach does not authorize sending it.

## Support a clear cancellation decision

Show what changes, when it changes, final charges where applicable, and the
actual policy for stored data and access. Distinguish subscription cancellation,
account deletion and loss of a paid capability. Preserve approved terms.

Offer a relevant pause, downgrade or recovery option when it fits the stated
reason. Keep the cancellation path discoverable and operable without accepting
the alternative. A reason question may help diagnosis, but should not become
an unrelated obstacle to completing the requested exit. Offer optional free-text
feedback when preset reasons miss the real issue. A temporary credit or extension
can be tested when economically justified; check whether it restores useful use
or only postpones the same cancellation.

Confirm the outcome and effective date. Inspect keyboard navigation, pending
state, retries and confirmation with interaction and accessibility (`frontend-craft`'s `interaction-accessibility.md`).
Loss framing must describe a real consequence; do not invent deletion, urgency
or charges to discourage departure.

### Structure the cancel flow and reason-matched saves

Follow a bounded, predictable sequence:
`Trigger → 1-question exit survey (5–8 clear options + optional free text) → at most 1 primary + 1 fallback reason-matched offer → clear confirmation (exact access end date + data retention/export) → post-cancel reactivation path`.

Match any save offer to the stated reason and customer tenure rather than showing
the same discount to every departing account:

| Stated reason or tenure | Candidate response |
| --- | --- |
| Too expensive | Bounded temporary discount (avoid deep discounts that train cancel-for-deal behavior) or downgrade explicitly showing what stays versus what goes |
| Not using / seasonal | Bounded pause (1–3 months max, advance auto-reactivation notice before billing resumes, cap repeat pauses) |
| Missing feature | Verified workaround or honest roadmap status without invented delivery dates |
| Technical issues | Immediate support escalation with approved non-secret context |
| Business closed / no longer needed | Skip save offers and confirm cancellation gracefully |
| New customer (<30 days) | Onboarding help or guided setup rather than a price discount |

Enforce **repeat-save suppression** so accounts cannot cycle through repeated
discounts or pauses, and measure **post-save retention** after the offer expires:
an account that accepts a discount or pause and cancels once full price resumes
was deferred, not saved. Keep "continue cancelling" clear, visible and operable
at every step—avoid forced phone-only cancellation walls, buried exit links or
fake countdown urgency.

## Prevent and recover involuntary churn

Diagnose payment failures separately from voluntary cancellation and address them
across pre-dunning, decline-specific handling and progressive recovery:

- **Pre-dunning:** send proactive card-expiry alerts before renewal, enable
  network card updaters where supported by the payment provider, prompt for a
  backup payment method *after* the first successful payment or a recovered
  failure (rather than adding checkout friction) and send advance pre-billing
  notice ahead of annual renewals.
- **Decline-type branching:** route failures by processor decline class rather
  than applying one blanket retry loop:
  - *Soft / temporary declines* (insufficient funds, transient processor error,
    velocity limit): run automated smart retries timed to likely recovery windows.
  - *Hard / permanent declines* (lost/stolen card, closed account, invalid card):
    stop futile retries and request a new payment method immediately.
  - *SCA / 3DS authentication-required declines:* deliver a direct authenticated
    payment link so the cardholder can complete verification.
- **Progressive recovery and grace-period policy:** run a calm, plain-text,
  no-blame notice sequence (for example, Day 0, Day 3, Day 7 and Day 10–14) with
  one low-friction payment-update CTA, paired with a non-blocking in-app banner
  that escalates clearly to a final notice before suspension. Set a deliberate
  grace-period access policy—preserving full access during initial retries and
  stepping down to read-only before suspension—rather than an immediate lockout
  that disrupts active work and turns a billing error into voluntary churn.

Payment-provider retry rules, grace-period entitlements and dunning messages
require explicit implementation scope and approved customer terms.

## Score account health without missing-data distortion

When building or reviewing a customer health score, normalize each input signal
to a common `0–100` scale before weighting. Treat missing or stale signals as
unavailable—never impute them as `0` (false risk) or `100` (false healthy).

Compute the composite over observed signals only by redistributing weights:
`sum(weight × score) / sum(observed weights)`, and report **coverage %**
(share of total weight backed by fresh observed signals) alongside the score.
Gate automated outreach or escalation on a minimum coverage floor so sparsely
instrumented accounts trigger data review rather than noisy alerts, and validate
the score empirically against observed renewals and churn rather than treating
heuristic weights as predictive.

## Gate lifecycle outreach and win-back

Match automated post-trial, usage and win-back messages to observed behavior and
confirmed eligibility; proposing outreach does not authorize sending it.

- **Expired-trial follow-up by engagement:** segment accounts before messaging—
  *high engagement* (reached core workflows, stalled at purchase) needs buying or
  procurement friction removed; *low engagement* (started setup, stalled early)
  needs a guided fresh start on the uncompleted step; *zero engagement* needs a
  lightweight feedback question rather than repeated discount offers.
- **Reason-gated cancelled win-back:** contact former customers only when consent
  permits and their stated cancellation reason was actually resolved (such as a
  shipped capability, packaging change or returning seasonal need), rather than
  sending generic win-back blasts.
- **Empty-usage-report gate:** never send an empty usage digest or zero-activity
  summary email. An empty report highlights non-use and prompts cancellation;
  suppress empty digests and handle inactive accounts through explicit,
  authorized re-engagement rules instead.

## Measure retention after the intervention

Use comparable cohorts and a defined observation window. Track continued useful
use and retained revenue alongside completed cancellations, support complaints
and refunds. Distinguish a temporary pause or delayed cancellation from a retained
customer. Define whether churn counts accounts, users or revenue; expansion can
mask customer losses in a net revenue metric. Read
[experimentation](experimentation.md) for validation and causal limits.

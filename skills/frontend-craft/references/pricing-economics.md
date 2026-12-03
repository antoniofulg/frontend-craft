# Pricing economics and free access

Read when proposing prices, increases, freemium or willingness-to-pay research.
Apply [commercial strategy](commercial-strategy.md), including source terms;
use [monetization](monetization.md) for the offer's interface and trial funnel.
Treat calculations as scenarios until the product supplies their inputs.

## Establish economic and customer-value bounds

Estimate service cost per account and period: infrastructure, third-party tools,
AI usage, support and other variable delivery costs. Include usage distribution
and expensive segments; an average alone can hide unprofitable heavy users.
For cost `C` and target gross-margin fraction `g`, required revenue for that margin
is `C / (1 - g)`, using a consistently defined cost basis. This is a target-margin
floor, not a complete profitability model; acquisition and fixed costs remain.

Estimate the buyer's alternative: current spend, labor, missed business or risk.
Separate revenue recovered from profit recovered, time saved from cash actually
saved, and demonstrated outcomes from projections. The resulting value estimate
is a reference for research, not proof of willingness to pay or a universal price
ceiling. Competition, credibility, switching effort and budget constrain capture.
For a specific deal, the buyer's own numbers go into a
[business case](growth-sales.md#build-a-buyer-business-case), not into the list price.

A low price may signal weak value or attract a different segment, but price alone
does not identify poor customers. Compare fit, support cost and retention by cohort.
When price-only differentiation is weak, investigate underserved jobs and complaints
about existing alternatives to find a specific value advantage.

## Evaluate free access as an acquisition investment

Compare freemium, paid entry and trials using the same acquisition budget or
eligible visitor base and observation window. Show every denominator: visitors,
signups, activation, paying accounts and retained contribution. A signup-rate win
can lose once nonpayer costs, conversion delay and churn are included.

Estimate free-user stock over time, usage limits, token or compute costs, storage,
support, abuse and the funding horizon. Measure whether referrals, collaboration
or organic distribution from free users offset that cost; do not assume virality.
Short time-to-value and low service cost can make free access attractive. Expensive
usage or slow activation may favor a capped demo, usage trial or paid start.
A free plan can still be strategic when its explicit budget and benefits justify it.

Include acquisition payback and sensitivity to conversion, usage and retention.
For stable monthly contribution, a rough payback is acquisition cost per paying
account divided by monthly contribution per payer; label this an approximation.
For changing margins, delayed payment or high churn, use cohort cash flows instead.
Keep currencies, periods and the treatment of free-user costs consistent; count
those costs once. Read [retention](retention.md#connect-retention-to-acquisition-payback)
when departures occur before payback.

Payback units follow the contribution interval. If using annual revenue per
account `A` and gross-margin fraction `g`, the constant-contribution approximation
in months is `12 × CAC / (A × g)`. A zero or negative contribution has no finite
payback under that approximation. This is not observed cash recovery; use the
actual cohort cash flows when timing or retention makes the approximation unsuitable.

### Account for payback edge cases

- **Per-plan versus blended ARPU distortion:** dividing acquisition cost by a
  blended ARPU or blended gross margin hides wide differences across tiers. The
  same CAC produces radically different payback on an entry tier versus an
  enterprise tier and can conceal an entry plan that never recovers CAC while
  higher plans carry the blended average. Calculate payback per plan or segment
  using segment-matched acquisition and service costs.
- **Identical year-end retention hiding different payback:** two cohorts with the
  same Month-12 retention can have meaningfully different gross-margin payback
  depending on when departures occur. Front-loaded early churn (steep drop in
  Months 1–3 followed by a flat tail) removes contribution during the recovery
  window and extends payback relative to late-loss churn (gradual decline near
  Month 12). Track cumulative monthly cohort gross margin rather than a single
  year-end retention snapshot when departure timing shifts cash recovery.

## Research and change prices deliberately

Segment interviews by job, buying authority, alternatives and budget. Probe recent
purchases and tradeoffs, present concrete packages and prices, and distinguish
stated willingness from actual purchasing behavior. Use paid pilots or observed
new-customer offers where authorized; hypothetical survey answers are uncertain.

### Structured pricing research methods

Choose a research method that matches the pricing question, then verify candidate
prices against real buying behavior:

- **Van Westendorp Price Sensitivity Meter (PSM):** present a concrete, well-defined
  offer and ask four standard questions—at what price is it **too cheap** (you
  would question quality), a **bargain / cheap** (good value), **expensive / high**
  (still worth considering) and **too expensive** (would not buy). Follow the
  **curve-direction rule**: plot the two "cheap" curves (*too cheap* and
  *bargain/cheap*) as **decreasing** cumulative shares (proportion of respondents
  at or above each price who still consider it too cheap or a bargain, falling
  from 100% toward 0% as price rises) and the two "expensive" curves (*expensive*
  and *too expensive*) as **increasing** cumulative shares (rising from 0% to
  100%). Plotting all four as increasing CDFs reverses the intersections and
  invalidates the outputs. Read the four intersections:
  - **PMC (Point of Marginal Cheapness):** *too cheap* intersects *expensive*
    (lower acceptable bound).
  - **PME (Point of Marginal Expensiveness):** *too expensive* intersects
    *bargain/cheap* (upper acceptable bound).
  - **OPP (Optimal Price Point):** *too cheap* intersects *too expensive*.
  - **IDP (Indifference Price Point):** *bargain/cheap* intersects *expensive*.
  Treat Van Westendorp outputs as perceptual candidate prices, not profit optima
  or true demand curves (the method omits competitive alternatives, purchase
  volume and delivery costs). Pair it with purchase-intent follow-ups (the
  Newton-Miller-Smith extension), discrete choice experiments or real price tests.
- **MaxDiff (best-worst scaling):** show respondents repeated small sets of
  capabilities and ask for the most and least valuable item in each set. Use the
  resulting preference separation to distinguish table-stakes features (baseline
  tier) from true tier differentiators and add-ons without rating-scale inflation.
- **Gabor-Granger:** step respondents up or down a direct purchase-intent price
  ladder for one defined offer to estimate stated purchase probability across
  discrete price points; account for stated-preference bias before extrapolating.
- **Usage-value correlation:** compare candidate value metrics (seats, workspaces,
  processed volume, active projects) against observed customer outcomes and
  retention to select a billing unit that scales with realized value rather than
  penalizing adoption.

Consider price review when value, costs or the served segment materially change.
Explain what improved and why the offer fits. A new-customer pilot can preserve
existing contracts while providing evidence; record channel, season and cohort
differences before attributing results to price. Use randomized tests only when
volume and commercial constraints support a credible comparison. For staged
existing-customer rollout mechanics once new prices are approved, see
[monetization](monetization.md#roll-out-price-increases-in-stages).

Evaluate purchase incidence, revenue and contribution per eligible account,
plan mix, sales-cycle length, support, refunds and later retention. A higher price
can offset fewer purchases; it can also increase delivery expectations and churn.
Report sensitivity and an observation window, not a guaranteed profit lift.
Any change to existing prices, entitlements or billing needs that implementation
scope and approved customer terms; a page audit remains a recommendation.

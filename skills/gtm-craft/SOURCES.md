# Sources and adaptation notes

GTM Craft is authored by Antonio Fulgêncio, 2026. It was split out of
`frontend-craft` so commercial strategy, acquisition, sales, pricing,
activation, retention, experimentation and GTM RevOps install independently
from web-interface engineering. Original operational guidance retains
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); adapted commercial
and third-party additions carry their preserved upstream terms below. Its
installed license notice is [LICENSE](LICENSE). These notes travel with the
skill.

## Commercial guidance adapted from Revenue-Centric Design

The commercial strategy, growth, product strategy, positioning/distribution,
pricing economics, monetization, activation, retention, experimentation and
shared behavioral-design references adapt ideas and their application from
[Revenue-Centric Design](https://github.com/heliocosta-dev/revenue-centric-design),
curated by heliocosta-dev from Richard ([@richardrx](https://x.com/richardrx)).
Recorded upstream revision: `1942760c2242f609bf63ce2c97204f5a1791bd68`,
inspected 2026-10-13. Richard is the source of the underlying design ideas and
the coined term Revenue-Centric Design; no endorsement of GTM Craft is implied.

The full [upstream license](licenses/revenue-centric-design.txt) is preserved.
It requires attribution and excludes gambling, betting, casino and the other
real-money gaming/loot-box uses specified there. These additions are distributed
subject to those terms, not relicensed as unrestricted CC BY 4.0 material.

Covered references:
[commercial strategy](references/commercial-strategy.md),
[growth and sales](references/growth-sales.md),
[product strategy](references/product-strategy.md),
[positioning and distribution](references/positioning-distribution.md),
[pricing economics](references/pricing-economics.md),
[monetization](references/monetization.md),
[activation](references/activation.md),
[retention](references/retention.md),
[experimentation](references/experimentation.md) and
[behavioral design](references/behavioral-design.md).

Upstream themes consulted: conversion-and-landing-pages,
onboarding-and-activation, pricing-and-monetization, churn-and-retention,
behavioral-science-toolkit, metrics-and-experimentation,
product-strategy-and-features, positioning-icp-and-gtm, ai-era-differentiation,
dashboards-and-data-viz, checkout-and-forms and revenue-centric-design.
Adaptation boundaries: express mechanisms as contextual hypotheses with stated
tradeoffs, complete-funnel measurement, truthful progress, disclosed terms and
usable exits. Upstream statistics, case-study narratives, screenshots and asset
collections are not reproduced as evidence.

## Shared offer brief, marketing copy and attention triggers

- **Shared offer brief ([offer-brief.md](references/offer-brief.md)):**
  original text adapting ideas from
  [Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills)
  (`product-marketing`, commit `1f837447b20bb6f0e72d87b80ece1c221c362c7d`, MIT),
  [mbfinotti sales-skills](https://github.com/mbfinotti/sales-skills)
  (`sales-icp-definition` and `deal-value-calc`, commit
  `b2ed3628695e523919af440eab77648e16c5eea8`, MIT) and
  [Anthropic knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)
  (`sales/skills/create-an-asset`, commit
  `877a617b435ee2edfb002d9a3703c0a1a03aa1ba`, Apache-2.0; rewritten and reduced
  to claim-source and untrusted-data rules). Notices are retained in
  [licenses/coreyhaines-marketingskills.txt](licenses/coreyhaines-marketingskills.txt),
  [licenses/mbfinotti-sales-skills.txt](licenses/mbfinotti-sales-skills.txt) and
  [licenses/anthropic-knowledge-work-plugins.txt](licenses/anthropic-knowledge-work-plugins.txt).
- **Shared marketing copy ([copywriting.md](references/copywriting.md)):**
  original text adapting headline menus, situation diagnosis, unlock paths for
  declined claims and review signals from Corey Haines' MIT-licensed
  `marketingskills` (`copywriting`, commits `1f83744` and `68882ca`), plus
  independently authored editing scope, voice matching and factual refresh rules.
- **Shared attention triggers ([attention-triggers.md](references/attention-triggers.md)):**
  original text informed by Lyn Loi's "The Psychology Behind Going Viral (Full
  Breakdown)" (read 2026-12-05), with added truthfulness guardrails and
  off-feed landing/search boundaries. No upstream text or metrics are bundled.
- **Shared behavioral design ([behavioral-design.md](references/behavioral-design.md)):**
  retains Revenue-Centric Design terms above, plus independently expressed
  research boundaries citing Jachimowicz et al. (2019), Kivetz et al. (2006),
  Regan (1971), Norton et al. (2012), Kahneman & Tversky (1979), Simonson &
  Tversky (1992), Nisbett & Wilson (1977), Sweller (1988), Reber et al. (2004),
  Kahneman et al. (1993), Fredrickson & Kahneman (1993), Lindgaard et al.
  (2006), Tuch et al. (2012), Thielsch et al. (2019), Sonderegger & Sauer
  (2010), Chaparro et al. (2004), Heer & Robertson (2007), Robertson et al.
  (2008), Gutwin et al. (2016) and Strijbosch et al. (2019).

## Outbound, business case and win-loss

[Outbound](references/outbound.md) and the business-case, deal-risk and
win-loss sections of [growth and sales](references/growth-sales.md) are
original text adapting ideas from three MIT repositories inspected on
2026-11-11 (refreshed 2026-11-27):

- [Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills)
  (`cold-email`, `prospecting`, `sales-enablement`, commits `1f83744` and
  `2bf95ed`; MIT notice in
  [licenses/coreyhaines-marketingskills.txt](licenses/coreyhaines-marketingskills.txt)).
- [mbfinotti sales-skills](https://github.com/mbfinotti/sales-skills)
  (`sales-outreach-personalization`, `deal-red-flags`, `deal-value-calc`,
  `sales-account-tiering`, commit `b2ed362`; MIT notice in
  [licenses/mbfinotti-sales-skills.txt](licenses/mbfinotti-sales-skills.txt)).
- [social-media-skills](https://github.com/social-media-skills/skills)
  (`social-selling-and-dm`, commit `f28cef2`; consent-first messaging rule
  only; MIT notice in
  [licenses/social-media-skills.txt](licenses/social-media-skills.txt)).

Legal and platform compliance entries in `outbound.md` are dated operational
checklists, not legal advice.

## GTM measurement and automation

[GTM measurement](references/gtm-measurement.md) and
[GTM automation](references/gtm-automation.md) are independently authored under
CC BY 4.0. Comparison material consulted on 2026-10-21 included local
`gtm-engineering` and `gtm-metrics` v1.0.0 skills (originating from Chad
Boyda's `agent-gtm-skills`, modified by Felipe Rodrigues), plus primary
documentation from ChartMogul's recurring-revenue movement taxonomy and
Google's attribution versus incrementality guides. No upstream prose, code,
vendor pricing tables or fixed scoring weights are bundled.

## Paid ads, tracking, pricing, retention and competitive rigor

[Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills)
at commit `68882ca594fc09dccb6385118df4b06ded66a26e` (inspected 2026-12-03 as
untrusted data; MIT notice retained) informed independently authored additions
in [paid ads](references/paid-ads.md),
[GTM measurement](references/gtm-measurement.md),
[GTM automation](references/gtm-automation.md),
[experimentation](references/experimentation.md),
[monetization](references/monetization.md),
[pricing economics](references/pricing-economics.md),
[retention](references/retention.md),
[activation](references/activation.md),
[positioning and distribution](references/positioning-distribution.md),
[search and AI discovery](references/search-and-ai-discovery.md) and
[growth and sales](references/growth-sales.md).

## Portable GTM operational patterns (0.1.0)

Independently authored operational patterns under CC BY 4.0 (while preserving
existing Revenue-Centric Design terms inside adapted commercial references):

- **Single-intake and anti-hallucination governance** (`SKILL.md`,
  [GTM guideline template](templates/GTM-GUIDELINE.template.md)): unified
  numbered intake, explicit `Undefined -> Ask` contract and provenance labeling.
- **Paid ads MCP safety and funnel diagnostics** ([paid ads](references/paid-ads.md)):
  mandatory post-write read-back verification table for ad-platform MCP writes,
  draft-first spend gating, next-day `00:00` campaign scheduling, 2-CBO
  scale/test protection (explicitly rejecting budget-fragmenting `1-1-1`,
  `+50%/day` jumps and premature intraday pausing), Hook/Hold Rate diagnostic
  columns, net SaaS max CPT math (after gateway/store fees, coupons and trial
  churn) and sequential funnel diagnosis (`Tracking -> Creative -> Landing-Page
  Congruence -> Onboarding/ICP -> Offer/Billing`).
- **Modular creative testing and pre-validation**
  ([creative testing](references/creative-testing.md)): post-MVP 80/20
  distribution focus, low-cost angle validation (`0-credit` 4:5 statics and
  non-follower Trial Reels before paid spend), the 3-Hook Kit (3 distinct
  psychological families on one body, identical `<=4s` duration, no fake
  testimonials), modular `H × B × C` matrices with 3-round testing and
  second-by-second retention curve triage, Hidden Urgency and Skit-to-Demo
  formats, explicit `0–3s` ICP qualification for B2B paid media, Frame 0
  no-fade-from-black, mid-video soft CTAs (`35–45%` in >30s videos), short
  binary closing questions and original vertical scripting.
- **Web/PWA vs Native Mobile measurement boundary**
  ([GTM measurement](references/gtm-measurement.md)): explicit separation of
  Web/PWA stacks from native mobile ATT/SKAN/MMP layers, billing webhooks to
  server-side CAPI (`StartTrial`, `Subscribe`, renewals), mandatory `event_id`
  deduplication, net vs gross revenue reconciliation and strict currency +
  timezone alignment.
- **B2C impulse vs B2B operational activation and paywall split**
  ([activation](references/activation.md), [monetization](references/monetization.md)):
  separating impulse B2C long quizzes/hard paywalls from operational B2B
  pain-branched onboarding that reaches a genuine Aha Moment before payment,
  with explicit guards against fake loading screens and manipulative dark
  patterns.
- **Gamified affiliate tiers and UGC cost-per-usable-asset accounting**
  ([growth and sales](references/growth-sales.md)): separated per-tier
  leaderboards, cannibalization + `(commission + discount)` margin simulation
  before launch, and cost-per-usable-asset accounting for creator/UGC
  marketplaces.

Rejected practitioner anti-patterns (never adopted): `1-1-1` ad-set
fragmentation, `+50%/day` budget jumps, intraday automated pauses ignoring
attribution lag or minimum sample size, high-volume near-duplicate AI video
spam, astroturf/fake comment accounts, impersonated UGC testimonials, DM spam
and fake loading screens.

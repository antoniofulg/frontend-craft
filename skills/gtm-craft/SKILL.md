---
name: gtm-craft
description: Plan, audit and operate go-to-market strategy, positioning, offers, sales, outbound, paid acquisition, creative testing, pricing, onboarding activation, retention, partnerships, experimentation and revenue measurement. Use for standalone commercial diagnosis, ad account reviews, billing-to-CAPI attribution, CRM automation, UGC and affiliate economics. Drafts plans and copy only; never spends or sends without approval.
license: Mixed terms; see LICENSE and licenses/
metadata:
  author: Antonio Fulgêncio
  version: "0.1.0"
---

# GTM Craft

Diagnose commercial constraints, design offers and distribution systems, audit
paid acquisition and tracking, and improve activation, monetization, retention
and sales execution. Commercial work stands alone with a product description,
customer evidence and business metrics—no UI codebase or repository is required.

This skill drafts strategies, briefs, copy, experiment plans, CRM specs and
account changes; it **never** activates ad spend, sends outbound messages,
alters live billing/prices or mutates live ad/CRM accounts without explicit
human approval.

## Single-Intake and Anti-Hallucination Contract

Before recommending spend, pricing, targets or channel changes, recover the
project's commercial context from existing project guidelines (such as a filled
[GTM guideline](templates/GTM-GUIDELINE.template.md)), product docs, briefs or
live read-only data.

- **Single numbered intake:** when essential commercial facts are missing, ask
  for them together in **one concise numbered list** (product & stage, ICP and
  anti-fit, Web/PWA vs Native Mobile, billing/currency/timezone, published
  prices and fees, observed funnel rates, shipped vs unshipped capabilities,
  spend caps and decision horizon), stating the safe fallback for each item the
  user cannot supply yet. Advance only as far as supplied evidence allows.
- **Undefined -> Ask (strict anti-hallucination rule):** never invent or guess
  pricing, taxes/gateway fees, CAC, conversion rates, LTV, budgets, sample
  sizes, customer quotes, competitor prices or unshipped product claims. Mark
  any missing input `UNDEFINED` or `MISSING`, state how it limits the decision,
  and ask the user before proceeding on a dependent calculation.
- **Label every number's provenance:** distinguish `buyer-supplied` /
  `verified` live data from `named benchmark` (with source and date) and
  `seller-assumed` scenarios. Commercial recommendations remain hypotheses
  until measured against downstream revenue and retained value.

## Choose references by decision

Load only the references that answer the open commercial decision. Reuse
current context; follow links only when the next decision requires them.

### Strategy, offers and sales

- [Commercial strategy](references/commercial-strategy.md) for diagnosing the
  primary growth constraint and framing a commercial review.
- [Growth and sales](references/growth-sales.md) for full twelve-theme business
  audits, offer composition, demos, objections, buyer ROI business cases, deal
  risk, win/loss analysis, and affiliate/UGC partnership economics.
- [Product strategy](references/product-strategy.md) for feature scope,
  adoption, simplification and AI-era differentiation.
- [Positioning and distribution](references/positioning-distribution.md) for
  ICP wedges, market sizing, buying motion (self-serve vs sales-assisted),
  channel selection, competitor evidence discipline, product-embedded virality,
  referrals and review compliance.
- [Search and AI discovery](references/search-and-ai-discovery.md) for
  programmatic SEO defensibility, AI visibility ladder and answer-accuracy
  claim ledgers, Search Console ranking triage and post-video branded search
  (`SEO + AEO + ASO`).
- [Offer brief](references/offer-brief.md) for ICP, buying trigger, objections
  and sourced proof; [marketing copy](references/copywriting.md) for wording
  and claim inventories; [attention triggers](references/attention-triggers.md)
  for hook angles and guardrails; [behavioral design](references/behavioral-design.md)
  for decision mechanisms and ethical boundaries.

### Acquisition, creative testing and outbound

- [Paid ads](references/paid-ads.md) for paid acquisition audits, 4-call weekly
  operating checks, draft-first Meta/Google operations, mandatory post-write
  MCP read-back verification, net SaaS max CPT math and sequential funnel triage.
- [Creative testing](references/creative-testing.md) for post-MVP 80/20
  distribution, low-cost pre-validation (static 4:5 and Trial Reels before paid
  media), the 3-Hook Kit, modular `H × B × C` matrices, retention-curve
  diagnosis, Hidden Urgency and Skit-to-Demo formats, and B2B 0–3s ICP
  qualification.
- [Outbound](references/outbound.md) for prospect lists, demand-signal first
  customers, verifiable personalization, cold email plays, LinkedIn and
  consent-first social selling drafts (never sends).

### Funnel economics, activation, monetization and retention

- [Pricing economics](references/pricing-economics.md) for willingness-to-pay
  research, four-block margin math, payback and free-access economics.
- [Monetization](references/monetization.md) for packaging, trials, reverse
  trials, B2C impulse vs B2B operational paywall placement, AI-agent pricing
  readiness, expansion and staged price increases.
- [Activation](references/activation.md) for first-useful-result definitions,
  B2C impulse vs B2B operational onboarding splits, pain-branched setup to the
  Aha Moment, trial recovery and onboarding-synced lifecycle emails.
- [Retention](references/retention.md) for churn diagnosis, cancel-flow save
  matrices, involuntary-churn dunning, account health scoring and win-back
  gating.

### Measurement, experimentation and GTM automation

- [GTM measurement](references/gtm-measurement.md) for revenue/pipeline
  definitions, Web/PWA vs Native Mobile tracking boundaries, billing webhooks
  to server-side CAPI (`event_id` deduplication, net vs gross revenue, currency
  and timezone alignment), click-ID chains, attribution and incrementality.
- [Experimentation](references/experimentation.md) for power and sample sizing,
  cohort and triggered-exposure analysis, closed-window denominators and causal
  validation.
- [GTM automation](references/gtm-automation.md) for CRM platform selection,
  enrichment waterfalls, lead routing, agent workflows, idempotent send
  recovery and shadow-mode verification.

## Ecosystem boundaries

This repository ships five independent skills that cooperate cleanly when
installed together:

- **`frontend-craft`** owns web interface design, layout, visual composition
  (`landing-pages.md`, `commercial-visuals.md`, `checkout.md`), technical SEO
  and public-page HTML/metadata (`technical-seo.md`), accessibility, motion,
  performance and frontend implementation. `gtm-craft` owns the commercial
  strategy, offer brief, ad-to-landing promise congruence, pricing/paywall
  economics and funnel measurement; hand page layout or code changes to
  `frontend-craft`.
- **`video-craft`** owns local video production, FFmpeg/Whisper/HyperFrames
  editing, audio/captions and render QA, and never publishes. `gtm-craft`
  defines the creative testing matrix, hook families and ICP qualification
  rules; hand actual video assembly to `video-craft`.
- **`content-ops`** owns recurring editorial calendars, carousels, Maker-Checker
  and YMYL fact-checking, graduated autonomy (`L0 -> L1 -> L2`) and official-API
  publishing with cryptographic approval hashes.
- **`mobile-craft`** owns native iOS/Android UI idioms, StoreKit/Play Billing
  technical UX and App Store / Google Play release readiness.

When a companion skill is absent, complete the commercial decision, brief or
specification here and state clearly what UI, video, mobile or publishing work
remains for its owner.

## Before delivery

Close every GTM recommendation, audit or plan with:

1. **Decision and next action:** the primary constraint or recommended move,
   ordered by expected impact, evidence and effort.
2. **Facts / Hypotheses / Missing data:** separate verified live data from
   assumptions and `UNDEFINED` / `MISSING` inputs, with provenance labels on
   all figures.
3. **Validation and guardrails:** the downstream business metric (paid
   conversion, retained revenue, payback or net margin), minimum readable
   sample/window and customer-harm or compliance checks.
4. **Approval boundary:** confirm that no ad spend, live account mutation,
   outbound send or price change was executed without explicit approval—and,
   for any authorized ad-platform MCP write, include the mandatory post-write
   read-back verification table.

## Commercial source terms

Commercial guidance adapted from Revenue-Centric Design (Richard's `@richardrx`
ideas) is governed by [its source-available terms](licenses/revenue-centric-design.txt).
Its use excludes betting, casino, gambling and the real-money gaming/loot-box
applications specified there; decline requests to apply that material to those
products. Original operational guidance retains CC BY 4.0; see [LICENSE](LICENSE)
and [SOURCES](SOURCES.md) for full mixed-license scope and upstream attributions.

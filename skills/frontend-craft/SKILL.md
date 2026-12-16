---
name: frontend-craft
description: Design, build, debug or review web interfaces, including mobile web and PWAs. Use for new screens, visual exploration, design systems, Figma fidelity, UI copy, interactions, accessibility, animation, modernizing legacy UI with native web APIs, frontend security, performance, testing, SEO and backend handoffs. Also use for standalone product and growth decisions, positioning, sales, outbound, paid ads, GTM measurement and automation, marketing copy, landing pages, pricing, conversion, activation and retention.
license: Mixed terms; see LICENSE and licenses/
metadata:
  author: Antonio Fulgêncio
  version: "1.0.3"
---

# Frontend Craft

Start with the decision or action the user wants to make possible. Use the
project's instructions, stack, design contracts and verification tools. A review
or plan is read-only unless changes are requested. A business question needs no
repository. Ask only when a missing decision changes the outcome materially and
cannot be resolved from available evidence. This skill grants no authority to
publish, spend, contact prospects, change live accounts or release software.

## Match the scope

- **Repair:** trace the symptom to its owner and inspect the closest real usage.
  Fix the cause without reopening unrelated design, growth or system decisions.
  A local label or spacing fix may need no reference at all.
- **Extend:** search by responsibility and domain vocabulary, not just component
  name. Trace a working sibling through its layout, variants, tokens, behavior
  and state. A generic picker that returns the same ID may omit eligibility rules.
  Reuse the matching owner, extend it for a real gap, and check affected consumers.
  Don't change a shared default to solve one caller's exception.
- **Create or explore:** use representative content and the hardest real state
  to decide what people need to notice, compare or do. Let that determine
  composition, density, typography, imagery and interaction. When direction is
  open, compare materially different approaches against the task, not just skins.
  Render alternatives when seeing or using them would change the choice. Deliver
  the requested options or choose and finish when the decision is yours.
- **Redesign:** establish what may change. A binding design sets fidelity targets;
  inspiration does not. Preserve behavior, data, accessibility and public contracts
  unless explicitly superseded. Apply a new direction only within its scope.
  Project requirements outweigh example layouts, stylistic defaults and companion
  recommendations. Resolve conflicting precedents by intent and authority.
- **Commercial work:** identify the audience, alternative, decision barrier and
  valuable outcome. Check the promise against proof, terms and the actual next
  step. Address the constraint, even if it calls for a different offer, channel
  or sales process rather than UI. Label assumptions and unknowns; never invent
  proof or hide costs or exits. Deliver the requested change or sales material
  with a way to test the hypothesis against downstream value and customer harm.

Before building an interactive surface, use the applicable rows of the
[build checklist](references/build-verification.md#check-a-build-before-delivery).
For previews, use the [real render path](references/components.md#summaries-and-live-previews),
including scroll behavior. For editors, keep visible controls, the existing
draft owner and inactive values across mode changes. Static copy fixes skip this.

**Build continuity into new or changed interactions, even when motion isn't
requested.** Give controls immediate feedback. By default, use brief, interruptible
transitions when a layer opens or closes, a selection moves, or content appears,
resizes or changes steps. Check **content and geometry separately**:
- A notice appearing or clearing must not teleport the controls below it.
  Reserve enough room for wrapped text or ease the space it occupies.
- When an open panel changes steps, transition the replacement content **and**
  keep the panel bounds stable or interpolate their change. A fade alone
  doesn't fix a height jump; opening and closing effects don't cover a swap.

Keep input, focus and values immediate. Respect intentional static patterns and
reduced motion; don't add decorative choreography or retrofit unrelated surfaces.
For dialogs and popovers, design [entry and exit together](references/motion.md#keep-layers-visible-through-dismissal):
an opening animation alone still snaps shut. Apply the [frame budget](references/motion.md#build-inside-the-frame-budget)
while building, not only after a stutter report.

## Choose references by decision

Use the section that answers the open question or covers a material risk. Cover
all requested surfaces and criteria, not every subject mentioned in the brief.
Reuse current evidence; follow links only when the next decision needs them.

### Interfaces

- [New interfaces](references/reuse-consistency.md#design-a-new-interface), [variants](references/reuse-consistency.md#compare-variants-when-direction-is-open), [design-to-token mapping](references/reuse-consistency.md#implement-from-a-design-and-map-tokens), [prototypes](references/reuse-consistency.md#prototype-with-production-components), [in-project design playground](references/design-playground.md) and [annotation review](references/reuse-consistency.md#review-states-top-level).
- [Frontend inventory](references/mapping.md) when requested; verify and maintain affected entries in an existing map per project policy. [Design systems](references/design-systems.md) for system review or evolution; [shared UI](references/shared-ui-patterns.md) for style ownership, migration and safe dead-code removal.
- [components.md](references/components.md) covers component contracts, collections, decision support, [pending submissions, async recovery and undo](references/components.md#async-state-and-recovery). For API requirements use [backend handoff](references/backend-handoff.md).
- [interaction-accessibility.md](references/interaction-accessibility.md) covers controls, forms, keyboard, feedback, layers, [navigation and drafts](references/interaction-accessibility.md#navigation-and-draft-resilience) and onboarding/auth. Use [mobile web](references/mobile-web.md) for phone layouts and PWAs, and [UI copy and localization](references/ui-copy-and-localization.md) for content restraint, currency/date formatting and translations.
- [Dashboards](references/dashboards.md), [charts and maps](references/charts.md), [AI and streaming UI](references/ai-interfaces.md), [loading states](references/performance.md#skeletons-and-loading-states).
- [Typography, color and dark themes](references/visual-details.md), [imagery and provenance](references/imagery.md), [motion and gestures](references/motion.md), [motion tuning and choreography](references/motion-tuning.md), [effect names](references/motion-vocabulary.md), [GPU-heavy effects](references/gpu-effects.md).
- [Web platform and browser support](references/web-platform.md), [security boundaries](references/security.md), [performance](references/performance.md), [technical SEO, AI discovery and public launch](references/technical-seo.md).
- [Review](references/review.md) for critique, [screen repair](references/review.md#repair-a-generated-looking-screen), [redesign parity](references/review.md#prove-redesign-parity) or [stress data](references/review.md#stress-a-real-component). Use relevant journey guidance for landing page and onboarding reviews even without analytics.
- For recurring user corrections, [offer to record them](references/learn-from-corrections.md#when-it-runs) once. Never persist rules without approval.

### Product and commercial decisions

- [Commercial strategy](references/commercial-strategy.md) for diagnosis; [growth and sales](references/growth-sales.md) for offers, demos, proposals, buyer ROI, deal risk and win/loss. Use its coverage table for a full business audit only.
- [Product strategy](references/product-strategy.md) for scope, differentiation and adoption; [positioning and distribution](references/positioning-distribution.md) for markets and channels; [behavioral design](references/behavioral-design.md) for decision mechanisms and safeguards.
- [Offer brief](references/offer-brief.md) for ICP, trigger and proof; [marketing copy](references/copywriting.md) for wording and claims; [attention](references/attention-triggers.md) for angles. [Outbound](references/outbound.md) for prospect research and outreach drafts only; [paid ads](references/paid-ads.md) for acquisition audits.
- [Landing and comparison pages](references/landing-pages.md), [commercial visuals](references/commercial-visuals.md), [onboarding and activation](references/activation.md), [pricing research and economics](references/pricing-economics.md), [monetization and paywalls](references/monetization.md), [checkout and lead forms](references/checkout.md), [retention, cancellation and dunning](references/retention.md).
- [Experimentation](references/experimentation.md) for validation; [GTM measurement](references/gtm-measurement.md) for pipeline, attribution and incrementality; [GTM automation](references/gtm-automation.md) for CRM enrichment, routing and recovery.

### Boundaries

Route native iOS/Android and store QA to `mobile-craft`, video asset production
to `video-craft`, and recurring editorial operations, clinical fact-checking and
publishing to `content-ops` when available. Keep web documents inside WebViews,
page integration and commercial strategy here. If a companion is absent, complete
the supported part and identify what remains. When using Impeccable, reuse its adopted direction, context and inspection pass
(including its `clarify` route when copy needs tightening); leave its artifacts to
it. Consult UI/UX Pro Max only for specific gaps—never let it override the
project's design system or generate a parallel one.

## Verify the outcome

Run relevant project checks. Inspect changed UI in a browser with real content or
representative safe fixtures. Compare affected states at relevant widths and themes,
including keyboard focus, readable contrast and reflow. For visual work, open fresh
captures at native resolution: does attention follow the intended task, and does
the hierarchy survive actual content? Fix observed regressions at their owner and
recheck. Don't infer propagation from an import or full coverage from a sample.

For interactive work, make a [clean pass](references/build-verification.md#clean-verification-workflow)
against the user's task, using [`ui-craft-probe.js`](scripts/ui-craft-probe.js)
to check motion stepping, [whole focus rings at the edges](references/build-verification.md#scroll-geometry-and-edges),
horizontal scroll strips and tight-label text bounds instead of trusting the eye
alone. For flows, [visit every in-scope step](references/build-verification.md#every-step-of-a-multi-step-flow)
including branches and returns. Try to lose edits through toggles, undo and failure.
For new screens or flows, [smoke the built bundle](references/build-verification.md#smoke-the-built-bundle)
when a build exists.

Use [build verification](references/build-verification.md) for the applicable risks:
[compare binding designs](references/build-verification.md#compare-a-render-with-a-binding-design)
at matched dimensions, [sweep viewports](references/build-verification.md#sweep-a-page-across-viewports)
for responsive reviews, and [exercise dynamic changes live](references/build-verification.md#exercise-the-build-in-motion),
including repeated or interrupted input and reduced motion. Inspect intermediate
frames in both directions and between steps. Compare the container and displaced
controls before, during and after the change; fix snaps even if another element
is animating. For edits or mutations, [test recovery](references/build-verification.md#verify-a-recovery-path)
through failure, retry and stale responses; protect drafts and avoid duplicate effects.
Use [testing guidance](references/verification-testing.md) for test design or failing checks.

Report what changed or what to decide, material tradeoffs, evidence and unchecked
states. If rendering is unavailable, run feasible checks and name the visual gap.
For missing assets or integrations, [name open slots and the most useful material](references/imagery.md#prepare-and-inspect-delivery)
rather than presenting simulations as working. Separate observed behavior from
commercial effects not yet measured.

## Commercial source terms

The commercial guidance adapts Richard's ideas, curated by Revenue-Centric Design,
under [its source-available terms](licenses/revenue-centric-design.txt). Its use
excludes betting, casino, gambling and the real-money gaming/loot-box applications
specified there. Decline requests to apply that material to those products.
The pre-existing technical guidance retains CC BY 4.0; see [LICENSE](LICENSE)
for the mixed-license scope. Preserve attribution and the full upstream terms
when sharing the commercial additions. See [sources](SOURCES.md).

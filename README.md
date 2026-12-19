# Product Craft

**Product Craft** (`antoniofulg/product-craft`, formerly `antoniofulg/frontend-craft`)
ships five independent agent skills covering the full digital product lifecycle.
They install separately and cooperate when present together.

| Skill | Version | Purpose | Release tag |
| --- | --- | --- | --- |
| [`frontend-craft`](skills/frontend-craft/SKILL.md) | **1.1.0** | Web interface design, implementation and review: design systems, components, accessibility, motion, landing/checkout UI, performance, frontend security, testing and technical SEO | `vX.Y.Z` (for example `v1.1.0`) |
| [`gtm-craft`](skills/gtm-craft/SKILL.md) | **0.1.0** | Go-to-market strategy, positioning, offers, sales, outbound, paid acquisition & MCP safety, modular creative testing, pricing, onboarding activation, retention, partnerships/UGC, experimentation and GTM measurement/automation | `gtm-craft-vX.Y.Z` (for example `gtm-craft-v0.1.0`) |
| [`mobile-craft`](skills/mobile-craft/SKILL.md) | **0.2.0** | Stack-neutral native iOS and Android craft: Apple HIG vs Material 3 parity, gestures/haptics, IME avoidance, VoiceOver/TalkBack, Dynamic Type/`fontScale`, offline & process-death resilience, simulator/emulator QA and dual-store release preflight (including Brazil store ops) | `mobile-craft-vX.Y.Z` (for example `mobile-craft-v0.2.0`) |
| [`video-craft`](skills/video-craft/SKILL.md) | **0.6.0** | Social videos, 16:9 YouTube & archival documentaries, landing loops, scripted Playwright & DOM-snapshot demos, opt-in AI/I2V directing, quantitative `mimic` rhythm matching, pre-TTS pronunciation guards, HDR→SDR editing, frame-by-frame analysis and captions | `video-craft-vX.Y.Z` (for example `video-craft-v0.6.0`) |
| [`content-ops`](skills/content-ops/SKILL.md) | **0.3.0** | Supervised-to-autonomous content operations: 4-role pipelines with context-isolated Maker-Checker & YMYL fact-checking, carousels, social/newsletter/WhatsApp distribution, atomic schedule swaps, tool-less reply isolation, graduated autonomy (`L0→L1→L2`), cryptographic approval binding and live `T+24h/T+7d` learning ledgers | `content-ops-vX.Y.Z` (for example `content-ops-v0.3.0`) |

See the [release notes](CHANGELOG.md); each entry is headed by the skill name and
its version. Tags are per skill: `frontend-craft` keeps the plain `vX.Y.Z` tags it
has always used, `gtm-craft` uses the `gtm-craft-` prefix, `mobile-craft` uses
the `mobile-craft-` prefix, `video-craft` uses the `video-craft-` prefix, and
`content-ops` uses the `content-ops-` prefix.

## Frontend Craft and GTM Craft

**Frontend Craft** owns web interface design, implementation and review—including
mobile web, PWAs, design systems, accessibility, motion, landing-page and
checkout UI, frontend security, performance, testing and technical SEO.

**GTM Craft** owns standalone product and commercial strategy—positioning,
offers, sales, outbound, paid acquisition (with draft-first MCP safety and
mandatory post-write read-back tables), modular creative testing (`3-Hook Kit`
and `H × B × C` matrices), pricing and monetization, B2C vs B2B activation,
retention, affiliate/UGC partnership economics, experimentation, Web/PWA vs
Native Mobile tracking (billing webhooks to Server-Side CAPI) and GTM
automation. Strategy can stand alone with a product description, customer
evidence and business metrics; no UI change or repository is required. Projects
can copy [`GTM-GUIDELINE.template.md`](skills/gtm-craft/templates/GTM-GUIDELINE.template.md)
so GTM agents follow a single-intake, `Undefined -> Ask` anti-hallucination
contract.

For interface work, it addresses two recurring failures: replacing a domain
interaction with a generic control, and inventing a new header, subtitle, or
typography treatment for another page in the same dashboard. It checks actual
usages and rendered behavior, not just whether the same component was imported.

For commercial work, the outcome guides what should change and why: the offer,
channel, sales motion, price, roadmap, service or interface. Implementation
precedents guide interface work. Commercial recommendations remain hypotheses
until measured.

For public-page creation and redesign, the skill connects visual identity to
the subject's own material, compares compositions when direction is open, selects
traceable imagery and considers useful product demonstrations. Rendered critique
checks the result through the existing browser/Impeccable pass. Approved brand
direction and operational UI conventions remain authoritative within their scope.

## Install

From your consuming project's directory, install through the
[skills CLI](https://github.com/vercel-labs/skills). Install one or more skills:

```bash
npx skills add antoniofulg/product-craft
```

Choose the skills and agents interactively, or name them. For Codex and Claude Code:

```bash
npx skills add antoniofulg/product-craft --skill frontend-craft --agent codex claude-code
npx skills add antoniofulg/product-craft --skill gtm-craft --agent codex claude-code
npx skills add antoniofulg/product-craft --skill mobile-craft --agent codex claude-code
npx skills add antoniofulg/product-craft --skill video-craft --agent codex claude-code
npx skills add antoniofulg/product-craft --skill content-ops --agent codex claude-code
```

For a local development checkout, replace `antoniofulg/product-craft` with its
directory, such as `~/Projects/product-craft`. Each skill uses the standard
`skills/<name>/SKILL.md` layout and installs as an independent folder. No npm
publication or custom installer is required.
Impeccable, UI/UX Pro Max, transitions-dev and `greensock/gsap-skills` are
optional companions of Frontend Craft; FFmpeg, Whisper and HyperFrames are
optional tools of Video Craft; Content Ops requires no external packages (its
optional [`content_ledger.py`](skills/content-ops/scripts/content_ledger.py)
helper uses Python stdlib only). None is bundled or installed automatically.

To update only one skill in each consuming project for Codex and Claude Code,
run its explicit install command again, for example:

```bash
npx skills@latest add antoniofulg/product-craft --skill frontend-craft --agent codex claude-code --yes
npx skills@latest add antoniofulg/product-craft --skill gtm-craft --agent codex claude-code --yes
npx skills@latest add antoniofulg/product-craft --skill mobile-craft --agent codex claude-code --yes
npx skills@latest add antoniofulg/product-craft --skill video-craft --agent codex claude-code --yes
npx skills@latest add antoniofulg/product-craft --skill content-ops --agent codex claude-code --yes
```

Retain `--copy` if that project uses independent copies instead of symlinks.

### Optional companions (Frontend Craft)

Frontend Craft works standalone with zero extra skill installs. Add a companion
only when its specialty fits your project:

| Companion | Best for | Recommended scope | Install |
| --- | --- | --- | --- |
| [Impeccable](https://github.com/pbakaus/impeccable) | Visual design direction, design-context files and UI copy `clarify` | Global or per-project | `npx skills add pbakaus/impeccable` |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Selective reference lookups (chart types, unfamiliar interaction patterns) | Global or per-project | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill` |
| [transitions-dev](https://transitions.dev/terms.html) | Concrete CSS/UI transition recipes (dropdowns, sliding tabs, reveals) | Per-project when needed | Follow `transitions.dev` catalog terms (not bundled) |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Deep GSAP plugin API syntax (`MorphSVG`, `DrawSVG`, `MotionPath`, `gsap.utils`, framework composables) | **Per-project only** in GSAP-heavy repos (avoid installing globally so its GSAP-by-default triggers do not conflict with Frontend Craft's CSS-first ladder) | `npx skills add greensock/gsap-skills` |

## Use

Examples use Codex syntax; other hosts may expose a slash command, a skill picker,
or natural-language invocation.

```text
$gtm-craft Help me sell more. Diagnose the constraint from our product, audience, offer, sales and retention evidence; give me concrete next actions.
$gtm-craft Audit the full product strategy across all twelve Revenue-Centric Design themes, including acquisition, economics and AI-era differentiation.
$gtm-craft Shape an offer for this segment and draft its positioning, proof and next buying commitment.
$gtm-craft Review our demo-to-proposal pipeline. Draft objection responses and a buyer-specific demo outline.
$gtm-craft Compare our acquisition channels and propose a bounded test with cost assumptions and a continue/stop rule.
$gtm-craft Assess our pricing, free-user costs and contribution; propose sustainable packages and a validation plan.
$gtm-craft Review onboarding from signup to the first useful result.
$gtm-craft Assess this pricing page, trial and upgrade path against paid conversion and retained revenue.
$gtm-craft Review cancellation reasons and propose changes that support continued value.
$gtm-craft Assess feature adoption and identify what to simplify for our target customers.
$gtm-craft Compare self-serve and demo-led entry paths using our audience and acquisition economics.
```

```text
$frontend-craft Map the dashboard's page families and assignment workflows.
$frontend-craft Build the projects list using the existing dashboard patterns.
$frontend-craft Review our design system for agent usability. Prioritize gaps in semantic roles, component selection, states, documentation and adoption; keep the review read-only.
$frontend-craft Propose a design system for these workspace screens using our approved identity and installed stack. Define needed foundations, component/block contracts and owner documentation; do not implement yet.
$frontend-craft Audit shared components and styles across the application. Report duplicated patterns, competing owners and coverage; keep the audit read-only.
$frontend-craft Audit and consolidate duplicated components and style recipes across the application. Migrate matching consumers to shared owners, preserve explicit variants and report remaining gaps.
$frontend-craft Remove the standard card border and update its radius across the application through its shared owner. Preserve form controls and explicit variants, find bypasses and verify propagation.
$frontend-craft Implement this feature using established shared components, tokens and style recipes. Extend their supported variants when needed and verify affected consumers.
$frontend-craft Break the members table with worst-case data: one-letter and emoji names, a plus-addressed email, 1,000,000 items, every status at once. Report what broke, why, and the truncation decisions I need to make.
$frontend-craft Build three working variants of the notification settings panel that differ in layout and interaction model, one at a time at full size, with a when-it-wins table.
$frontend-craft Review the task editor for reuse and consistency with sibling pages.
$frontend-craft Repair this generated-looking screen using our existing brand and shared owners. Preserve content and behavior; inspect before/after layouts and exercise the changed interactions.
$frontend-craft Check the owner picker with long names, no results, and save failures.
$frontend-craft Match these skeletons to the actual loaded components. Keep known labels and controls visible; verify pending and ready geometry.
$frontend-craft Audit public-page SEO and discovery: initial HTML, canonical URLs, publication states and HTTP policies. Separate local proof from deployment and search acceptance.
$frontend-craft Review this landing page for conversion. Prioritize concrete improvements by commercial impact, evidence and effort.
$frontend-craft Create a landing-page concept from our product's actual output and assets. Compare suitable compositions within the approved brand.
$frontend-craft Select and prepare imagery for this page. Verify representation, source terms, credits and mobile crops.
$frontend-craft Assess whether an interactive demonstration would explain this offer better than a static example.
$frontend-craft Make this dashboard help account managers decide what to do next.
$frontend-craft Choose a chart for this dataset and provide accessible value lookup.
```

Mapping creates or extends the project's frontend map, normally in its existing
documentation directory. Ordinary changes discover only the relevant precedents;
they do not require a complete repository inventory first. A map points to real
owners, usages and evidence, and distinguishes adopted patterns from observations,
variants and unresolved conflicts.

For example, the map can connect “assign a task owner” to the existing searchable
member picker and its state owner, while connecting “dashboard list header” to
the shared heading composition and its policy for descriptions. Component names
and paths come from the consuming project, not from a fixed starter template.

The [shared UI patterns guide](skills/frontend-craft/references/shared-ui-patterns.md)
covers application-wide audits, authorized consolidation and reuse in future work.
Audits remain read-only; a request to audit and consolidate authorizes migration
within the requested scope. Its [style coverage](skills/frontend-craft/references/shared-ui-patterns.md#style-coverage)
includes foundations, layout, controls/forms, navigation, surfaces/content,
feedback, overlays/layering, icons/data visuals and motion. Reports account for
coverage per family, including inspected, sampled and uninspected areas and
families that do not apply.

Reusable values belong in tokens, structure and behavior in components, and
recurring appearance in components or semantic style recipes. Reuse existing
owners before adding another layer; use explicit variants for intentional
differences. [Shared style changes](skills/frontend-craft/references/shared-ui-patterns.md#change-a-shared-style)
update the appropriate owner and its intended consumers, verify propagation and
preserve unrelated families. Reports identify migrated consumers, remaining
duplicates and overrides that could block propagation. Future work consumes
these owners within the relevant application, family or domain scope.

The [design-system workflow](skills/frontend-craft/references/design-systems.md)
adds explicit review and creation/evolution branches within the same skill.
Reviews assess whether an agent can select real supported components and roles,
and prioritize improvements without editing files. Creation/evolution grounds
foundations, semantic roles and reusable compositions in concrete product tasks,
then documents selection rules, reasons and real examples. Proposals remain
proposals; authorized implementation includes adoption and verification.
Existing visual direction stays authoritative. Ordinary UI work consumes the
system instead of generating another one.

## Pair with Impeccable

GTM Craft defines the commercial objective, offer strategy and proposed journey
changes for growth work. Impeccable supplies visual direction and maintains its
own product, design and surface context. Frontend Craft finds implementation
precedents, builds or reviews the web interface, preserves domain behavior, and
checks consistency and interaction quality.

For an explicit joint request:

```text
Use Impeccable with frontend-craft to build this page. Find the matching page
family and existing implementations of its user actions before editing.
```

For recurring work, add this instruction to the consuming project's existing
agent guidance when appropriate:

> For frontend creation, changes, and reviews, use `frontend-craft` to identify
> and verify applicable page-family and domain-component precedents. For commercial
> strategy, sales, outbound, paid ads, pricing and growth work, use `gtm-craft`
> to diagnose the business constraint and propose concrete offer, acquisition,
> sales, pricing or product actions. Interface implementation is conditional on
> the chosen intervention. When using Impeccable, keep its design direction and
> context files authoritative for the approved visual scope, and apply
> `frontend-craft`'s reuse and consistency checks.

Installation alone does not guarantee automatic co-invocation. The skill does not
edit agent instructions or Impeccable's files as an installation side effect.
An explicit redesign follows the approved new direction rather than freezing an
old appearance. Existing behavior and compatible components still inform the work.

## Consult UI/UX Pro Max selectively

Use Frontend Craft to establish existing owners and contracts, Impeccable for
visual direction, and UI/UX Pro Max when a specific design question remains open.
A new chart can justify a chart-domain lookup; another page in an established
dashboard does not justify regenerating its fonts, palette or design system.

UI/UX Pro Max recommendations are options, not overrides of the project's adopted
contracts. Load the relevant domain only, and retain Impeccable's existing context
as the visual source of truth. Without either companion, Frontend Craft remains
usable with the project's contracts and its bundled references.

## What loads when

Discovery uses each skill's name and description. Once selected, Frontend Craft
starts with the requested outcome, not a reading list. A local fix can go straight
to the owning component and its checks. For new interfaces, use realistic content
and compare approaches when the choice matters; examples aren't house styles.
Open reference sections for unresolved decisions and risks.

Reviews cover named surfaces and requested criteria; the generic
review guide is not a substitute for the relevant journey guidance. The
[review preflight](skills/frontend-craft/references/review.md#apply-only-relevant-lenses)
owns those combinations. Landing-page and onboarding reviews use their respective
surface owners, even without analytics or a known abandonment problem. A combined
visual and commercial review applies both lenses to both named surfaces and
recovers relevant project guidance, including an existing onboarding philosophy.
Delegated reviewers receive that same context; spawning agents does not establish
coverage. Narrow copy, control and motion repairs remain scoped.

Whole-screen repair uses the [agentic repair workflow](skills/frontend-craft/references/review.md#repair-a-generated-looking-screen):
observe a comparable before state, measure relevant rhythm/shape, recover a short
product-specific brief, repair by user consequence, preserve contracts and verify
the result through the existing browser/Impeccable loop. It adds no design
checker, hooks, generator, issue-count targets or separate skill installation.
Review-only requests remain read-only; narrow edits do not start a screen redesign.

For questions such as “what is the effect called when these items enter one
after another?”, the optional [motion vocabulary](skills/frontend-craft/references/motion-vocabulary.md)
provides reverse lookup and distinctions between close terms. Naming alone does
not start implementation; the existing motion guide owns behavior and accessibility.

The same guide's [opportunity discovery](skills/frontend-craft/references/motion.md#find-animation-opportunities)
finds unanimated interactions that could benefit from motion and records where
static behavior is preferable. It produces scoped proposals, not automatic edits.

GTM operations now live in sibling skill [`gtm-craft`](skills/gtm-craft/SKILL.md).
Its [measurement guide](skills/gtm-craft/references/gtm-measurement.md) covers
revenue/pipeline definitions, Web/PWA vs Native Mobile boundaries, billing
webhooks to Server-Side CAPI, data reconciliation, attribution, qualification,
AI/usage economics and commercial reviews. Its
[automation guide](skills/gtm-craft/references/gtm-automation.md) covers
platform selection, enrichment, routing, agents, reliable integrations, monitoring,
costs and internal tools. Platform/API details are verified against current
official documentation when needed, rather than frozen into vendor tables.

Reaching buyers is covered by `gtm-craft`'s [outbound guide](skills/gtm-craft/references/outbound.md):
a prospect list built from the ICP with account fit, persona and buying trigger kept
separate, signals and tiers, a first-customer method that starts from public demand
signals, a five-part reason to reach out whose claims are all verifiable, cold email
plays, cadence, stop rules and reply handling, LinkedIn outreach with its automation
risk, deliverability, a compliance checklist (not legal advice), consent-first social
selling, measures by segment and play, and when an outreach video belongs, which it
hands to `video-craft`. [Growth and sales](skills/gtm-craft/references/growth-sales.md)
adds a [buyer business case](skills/gtm-craft/references/growth-sales.md#build-a-buyer-business-case)
with every number labeled, a [deal-risk review](skills/gtm-craft/references/growth-sales.md#review-a-deal-for-risk)
graded by severity and confidence, a [win-loss method](skills/gtm-craft/references/growth-sales.md#learn-from-won-lost-and-no-decision-outcomes),
and affiliate/UGC partnership economics. Outbound work drafts messages; it never sends them.

```text
$gtm-craft Build a prospect list from our ICP for mid-size logistics firms. Show account fit, persona and trigger separately, tier it, and cite a source and date for each contact.
$gtm-craft We have no customers yet. Find people showing the pain in public, with evidence for each, and draft a seven-day manual outreach plan.
$gtm-craft Plan a cold email play for this segment with cadence, stop rules and reply handling, and list the deliverability and compliance items to check first.
$gtm-craft Build a business case for this deal from the numbers the buyer gave us. Label every figure and lead with the conservative scenario.
$gtm-craft Review these call notes for deal risk. Quote the evidence for each flag and ask one question per gap.
$gtm-craft Code our last 20 closed deals by reason, plan the loss interviews and turn the findings into offer and positioning changes.
```

```text
$gtm-craft Reconcile our CRM and billing scorecard. Define pipeline, payback and attribution rules, then identify decisions we can support with this data.
$gtm-craft Design our lead enrichment and sales handoff workflow. Include qualification, ownership, failure recovery, costs and a safe verification plan.
$gtm-craft Implement the approved CRM workflow using our existing stack. Verify duplicate events, uncertain sends, opt-outs and owner changes before rollout.
```

Corrections you make during a session can become rules the next session follows.
Ask for it, or accept the agent's one-line offer at the end of a task; the
[learn-from-corrections reference](skills/frontend-craft/references/learn-from-corrections.md)
proposes each rule with your words and its reason, and writes only what you approve.

```text
$frontend-craft Turn the corrections I made this session into rules for next time.
$frontend-craft Prune our DESIGN.md: merge duplicates and tighten vague rules.
```

The [`frontend-craft` entrypoint](skills/frontend-craft/SKILL.md) routes to
focused web-interface references: mapping; design systems; reuse and
consistency; shared UI patterns; components; interaction and accessibility;
mobile web; UI copy and localization; motion and motion tuning/vocabulary;
GPU effects; design playground; landing pages; commercial visuals; checkout;
imagery; dashboards; behavioral design; learning from corrections; performance
and loading states; technical SEO, AI search and discovery; visual details
(including dark themes); AI and agent interfaces; charts; verification testing;
build verification; and reviews. Commercial strategy, sales, outbound,
[paid acquisition audits (`paid-ads.md`)](skills/gtm-craft/references/paid-ads.md),
[creative testing (`creative-testing.md`)](skills/gtm-craft/references/creative-testing.md),
activation, monetization, retention, pricing economics, experimentation, and
GTM measurement/automation route through [`gtm-craft`](skills/gtm-craft/SKILL.md).
Typical work reads the core and the relevant references, not a catalog of every
rule. The core remains stack-neutral; React recipes and the shared UI patterns
guide's Tailwind v4 guidance apply only to matching projects. Consult current
documentation for framework and Tailwind APIs needed by the implementation.

The [user behavior and decision-making section](skills/frontend-craft/references/behavioral-design.md#user-behavior-and-decision-making)
covers smart defaults, goal gradient, reciprocity, the IKEA effect, loss aversion,
contrast, halo effects, cognitive load and processing fluency, peak-end judgments
and service recovery. Each principle includes a contextual application, a trust boundary
and validation criteria. Load it for those decisions, not every frontend change.
Perceived polish is not evidence of product quality; progress, pricing and access
consequences must reflect the actual product.

Operational quality includes actionable [limit and unavailable-state feedback](skills/frontend-craft/references/interaction-accessibility.md#limits-and-unavailable-states),
authoritative [undo](skills/frontend-craft/references/components.md#undo-and-reversibility)
and outcome-aware [payment recovery](skills/frontend-craft/references/checkout.md#recover-the-payment-outcome).
Scoped reviews check journey handoffs, returns and actual recovery effects, not
only error-screen appearance. Service-recovery claims remain contextual
hypotheses, not promises that failure increases trust or revenue.

Research-backed checks separate visual appeal, perceived ease, task performance,
remembered experience and commercial outcomes rather than treating them as one
quality score. [Sources](skills/frontend-craft/SOURCES.md#premium-web-psychology)
record empirical findings, standards, heuristics and preprints with their access
and transfer limits. More instruction text is not assumed to improve agent work;
selected routes and freshness must still be exercised.

The expanded references cover forced colors and announcement priorities, disabled
control semantics, state/action composition and refs, interaction-specific motion,
commercial claims and messaging alternatives, font/bidi/color details, and chart
selection with accessible alternatives. Suggested timing and visual values yield
to the actual project tokens and requirements.

Public redesigns also check URL/anchor, metadata/SEO, analytics, form and legal
contracts. Onboarding and authentication guidance distinguishes WCAG requirements
from ergonomic recommendations. A separate performance reference covers field
versus local evidence, trace-based diagnosis and comparable before/after runs.
Its optional [audit procedure](skills/frontend-craft/references/performance-audits.md)
covers capability discovery, trace insights, request delivery and production bundles.
Its [loading-state guidance](skills/frontend-craft/references/performance.md#skeletons-and-loading-states)
connects value masks to real component composition, accessibility and browser geometry.
The [technical SEO reference](skills/frontend-craft/references/technical-seo.md)
owns public-route discovery, initial HTML, response policies and truthful metadata;
publication and access control remain with their existing project owners.

The existing component owner also covers overlapping requests, uncertain save
outcomes, optimistic recovery, and collection query/selection scope. Interaction
guidance covers native tables versus grids, history and draft restoration, and
locale-sensitive amounts, messages and dates. Large-collection optimization stays
with performance. These sections reuse project contracts and apply only to the
affected behavior; they add no required library, offline queue or broad audit.

Interface wording can use Impeccable's `clarify` when helpful. Motion work
can consult an installed `transitions-dev` for a selected recipe, or
`greensock/gsap-skills` when a project already uses GSAP; Frontend Craft keeps
direction, the smallest-mechanism ladder, component ownership, accessibility
and verification in scope. Neither companion is redistributed here. Gesture
guidance covers pointer capture, contact/velocity continuity and cancellation;
motion audits also record where the interface should remain static.

Reviews report evidence and limitations; fixes require a request to implement them.
Source-only inspection is not a claim that visual or keyboard behavior passed.
No background scanner, runtime dependency, or project-wide refactor is installed.

Public-page identity work uses verified subject details and a competitor-specificity
check; it does not reopen direction for a narrow repair. The
[imagery reference](skills/frontend-craft/references/imagery.md) covers existing,
found and generated material, product captures, provenance/credits, responsive
crops, footage and failure states. Composition alternatives use available material
and actual content rather than invented proof. Interactive demonstrations are
optional and must use honest data, relevant product behavior and accessible
fallbacks. No image, motion or aesthetic quota applies.

The [rendered critique](skills/frontend-craft/references/review.md#critique-the-rendered-composition)
connects screenshots to located defects and concrete corrections. It reuses the
existing inspection loop, checks the relevant viewports and scroll positions,
and distinguishes functional/contract failures from preferences. It does not
convert a screenshot judgment into a measured sales result.
When the user supplies a binding design rather than inspiration, the
[binding-design comparison](skills/frontend-craft/references/build-verification.md#compare-a-render-with-a-binding-design)
checks matched-size captures against the design and approved departures.
An independent reviewer can help but isn't a prerequisite. Live build
verification, the pre-delivery checklist and the clean verifier workflow live in
[build verification](skills/frontend-craft/references/build-verification.md).

The [AI and agent interfaces reference](skills/frontend-craft/references/ai-interfaces.md)
covers expectations, correction, every streaming and failure state, sources,
honest uncertainty, memory and off controls and accessible streamed output. The
[dark theme section](skills/frontend-craft/references/visual-details.md#design-a-dark-theme)
covers per-theme semantic roles, elevation, accents, assets, contrast and
flash-free theme choice. Both route to existing owners instead of duplicating them.

Three optional Node helpers (no dependencies, read-only) ship in
[`skills/frontend-craft/scripts/`](skills/frontend-craft/scripts):
`check-contrast.mjs` reports the WCAG 2.2 ratio and APCA Lc for hex, `rgb()` and
`oklch()` pairs, `detect-token-drift.mjs` lists raw color literals outside
token files, and `check-redesign-parity.mjs` diffs routes, anchors, metadata,
forms and interactive contracts across a redesign. They are referenced from the
dark-theme, accessibility, shared UI patterns and redesign-parity guidance as
aids, never gates; a project's own lint wins. A fourth file,
`review-dock.js`, is a browser script rather than a Node helper: a floating,
draggable review control a prototype can load so its states, story steps,
theme and real viewport size are one click away without a frame or a pinned
bar; the [top-level review guidance](skills/frontend-craft/references/reuse-consistency.md#review-states-top-level)
explains how to wire it. Two injectable browser probes also ship with zero
dependencies: `gpu-effects-probe.js` counts unreleased WebGL contexts and
compositor-layer candidates, and `ui-craft-probe.js` inspects the motion
environment, steps `document.getAnimations()` through `currentTime` to separate
smooth transitions from layout jumps in throttled tabs, checks full outward
focus rings against clipping ancestors and overlays, audits horizontal scroll
strips and silent `overflow-x: hidden` clipping, and flags tight-label text
`Range` overhang candidates. Check all six scripts with
`node --test scripts/test_skill_scripts.mjs`.

## Commercial reviews

The [commercial visuals reference](skills/frontend-craft/references/commercial-visuals.md)
turns the sales objective into hierarchy, relative contrast, whitespace, CTA
placement, proof imagery, comparable pricing cards, visible onboarding progress
and meaningful success feedback. It includes mobile inspection and contextual
visual experiments, such as promotional price typography, with comprehension
and accessibility checks. Impeccable is optional; existing brand tokens and
approved direction still guide the visual expression.

Opening-view guidance prioritizes one dominant message, supporting context, a
clear next action and a relevant product or outcome presentation. Explanation
depends on audience familiarity, not an Apple-style layout formula. Content
restraint considers total task effort, not just visible element count; useful
feedback and clear journey endings need not be animated.

A landing-page review examines audience and decision stage, promise and proof,
objections, offer, CTA and the requested path to a useful commercial action.
The report locates each problem, explains its possible commercial consequence,
proposes a concrete change, ranks priority and effort, and states how to validate
it. Observed defects and conversion hypotheses are labeled separately.

Without analytics, the agent can still identify clarity and usability issues and
propose research or experiments. With comparable funnel data, it can better
prioritize opportunities. A screenshot does not establish working forms, and
passing interface checks does not establish increased sales.

The commercial references cover behavioral choices such as defaults, progress,
anchoring and gain/loss framing as contextual options. They do not prescribe a
fixed landing-page formula or plan count. Narrow interface repairs and mapping
tasks retain their original scope without a mandatory commercial workshop.

## GTM Craft and commercial coverage

Standalone strategy, sales, paid acquisition, creative testing and GTM RevOps
now install independently via [`gtm-craft`](skills/gtm-craft/SKILL.md). The
[growth and sales guide](skills/gtm-craft/references/growth-sales.md) connects
all twelve source themes to business decisions and supplies offer, discovery,
demo, objection, proposal, sales-pipeline and affiliate/UGC partnership
guidance. A full strategic audit assesses every theme; a focused request loads
only the relevant specialties. The result can be a commercial decision and
usable sales material without any component work, browser check or redesign.

| Task | Reference |
| --- | --- |
| Establish product context, commercial objective and stage | [Commercial strategy](skills/gtm-craft/references/commercial-strategy.md) |
| Diagnose stalled growth, shape offers, improve sales and model affiliates/UGC | [Growth and sales](skills/gtm-craft/references/growth-sales.md) |
| Audit paid ads, MCP read-back safety, net SaaS CPT and sequential funnel triage | [Paid ads](skills/gtm-craft/references/paid-ads.md) |
| Plan 3-Hook Kits, `H × B × C` matrices, Trial Reels pre-tests and retention curves | [Creative testing](skills/gtm-craft/references/creative-testing.md) |
| Review persuasion, proof and public-page anatomy (`frontend-craft`) | [Landing pages](skills/frontend-craft/references/landing-pages.md) |
| Compose hierarchy, images, pricing emphasis and success feedback (`frontend-craft`) | [Commercial visuals](skills/frontend-craft/references/commercial-visuals.md) |
| Improve completion, perceived effort, trust and payment recovery (`frontend-craft`) | [Checkout and forms](skills/frontend-craft/references/checkout.md) |
| Choose B2C vs B2B onboarding patterns and reach first value | [Activation](skills/gtm-craft/references/activation.md) |
| Compare offers, trials, paywall timing and expansion | [Monetization](skills/gtm-craft/references/monetization.md) |
| Research willingness to pay, margins and free-access economics | [Pricing economics](skills/gtm-craft/references/pricing-economics.md) |
| Diagnose departures, cancel flows and dunning | [Retention](skills/gtm-craft/references/retention.md) |
| Choose contextual behavioral mechanisms (shared) | [Behavioral design](skills/gtm-craft/references/behavioral-design.md) |
| Turn relevant dashboard data into decisions (`frontend-craft`) | [Dashboards](skills/frontend-craft/references/dashboards.md) |
| Prioritize features, adoption and differentiation | [Product strategy](skills/gtm-craft/references/product-strategy.md) |
| Assess audience, sales motion, channels, competitor evidence and referrals | [Positioning and distribution](skills/gtm-craft/references/positioning-distribution.md) |
| Plan programmatic SEO defensibility, AI visibility/claim ledgers and Search Console triage | [Search and AI discovery](skills/gtm-craft/references/search-and-ai-discovery.md) |
| Evaluate commercial evidence and experiments | [Experimentation](skills/gtm-craft/references/experimentation.md) |
| Measure revenue, Web/PWA vs Mobile tracking and billing-to-CAPI attribution | [GTM measurement](skills/gtm-craft/references/gtm-measurement.md) |
| Design CRM enrichment, routing, agents and reliable integrations | [GTM automation](skills/gtm-craft/references/gtm-automation.md) |

The entrypoint routes by task; links do not require recursive loading of the
whole catalog. Product context is recovered from applicable project instructions,
briefs, actual behavior and available research. A focused page review uses the
relevant journey and visual guidance; market sizing or roadmap work loads only
when that decision is requested or needed. Mapping and narrow technical repairs
continue to use their existing implementation references.

## Video Craft

Plan, edit and prepare video for a named destination: Instagram Reels, TikTok and
YouTube Shorts, 16:9 YouTube and archival documentaries, landing-page background
and hero loops, scripted Playwright and DOM-snapshot product demos, recordable
web presentations and prospecting clips. The agent works from the user's own
footage and message, with local FFmpeg, Whisper and (for motion graphics)
HyperFrames, plus the local [`analyze_video.py`](skills/video-craft/scripts/analyze_video.py)
helper for frame-by-frame reference analysis, side-by-side comparison and
closed-loop visual QA. Version `0.4.0` adds opt-in generative AI/I2V directing
([`ai-video.md`](skills/video-craft/references/ai-video.md)), HDR→SDR
tone-mapping and color-tag discipline, scripted Playwright and DOM-snapshot
demos, 16:9 YouTube packaging locks and chapter validation, field shooting and
semantic B-roll pipelines, and `.otio`/FCPXML NLE interchange. It produces files
and draft text; it never logs in, uploads or posts, installs nothing without a
yes, requires explicit cost consent before any paid generation API, and runs
HyperFrames with telemetry off.

A full job follows nine phases, each with an approval gate before the next:
preflight, brief, style guide, ingest and transcribe, storyboard, rough cut,
motion and captions, audio, then render and QA. A small request, such as one
caption fix, loads only the reference it needs. The
[skill entrypoint](skills/video-craft/SKILL.md) holds the workflow and routing;
the references are workspace, style guide, style catalog, storyboard, editing,
captions, audio, motion, AI video directing, social, web, web presentations,
long-form 16:9, demo, hooks and scripts, social channel, rights and disclosure,
and a publish checklist.

```text
$video-craft Turn this raw talking-head recording into a 30-second Reel with burned-in captions. Propose any installs first and show a preview before the final render.
$video-craft Study these three Reels for rhythm, framing and captions, and write a style guide for our channel. Do not download them without asking.
$video-craft Make a 10-second background loop for our landing page, with an AV1 and H.264 ladder, a poster and a delivery manifest for the page owner.
$video-craft Write ten hook options for a prospecting video to B2B finance teams, each with its visual, spoken line and caption, from this offer brief.
$video-craft Fix the misspelled product name in these captions and re-burn them inside the safe band.
```

Video Craft produces the files and never publishes. When `gtm-craft` is
installed, it supplies commercial strategy, creative testing matrices and ICP
qualification rules; when `frontend-craft` is installed, it decides whether a
page needs video and owns the markup, loading and controls; when `content-ops`
is installed, it consumes Video Craft's exports and delivery manifests for
verification, approval binding and scheduling. The shared
[offer brief](skills/video-craft/references/offer-brief.md) and
[copywriting guide](skills/video-craft/references/copywriting.md) are the common
contract for audience, offer and claims across all four cooperating skills
(`gtm-craft`, `frontend-craft`, `video-craft` and `content-ops`), and the shared
[attention triggers](skills/video-craft/references/attention-triggers.md) guide
is the common menu of angles; none of the five repository skills requires the
others to work.

## Content Ops

Plan, verify, stage and distribute recurring content across multi-slide
carousels, social feeds, newsletters and opt-in WhatsApp or SMS channels without
trading away accuracy, consent or editorial control. The cooperating skills keep
clear ownership boundaries (alongside `mobile-craft` for native iOS/Android
apps): `gtm-craft` owns product/offer strategy, positioning, paid acquisition
and GTM measurement; `frontend-craft` owns web pages, design systems,
landing/checkout UI and technical SEO; `video-craft` owns video production,
captions, audio and render QA (and never publishes); `content-ops` owns
editorial cadence, carousels and static visual assets, context-isolated
adversarial Maker-Checker and refute-first YMYL scientific/clinical
fact-checking, durable recurring loops, graduated autonomy (`L0→L1→L2`) with a
permanent Hard Human Gate for YMYL/pricing/legal/crisis/bulk/deletion actions,
and crash-safe official-API publishing backed by cryptographic `approval_hash`
binding, idempotency keys and a fail-closed global `KILL_SWITCH`.

The [skill entrypoint](skills/content-ops/SKILL.md) routes across five focused
references — [autonomy and governance](skills/content-ops/references/autonomy-and-governance.md),
[Maker-Checker and fact-checking](skills/content-ops/references/maker-checker-and-fact-check.md),
[carousels and visual assets](skills/content-ops/references/carousels-and-visual-assets.md),
[channels and distribution](skills/content-ops/references/channels-and-distribution.md),
and [loops and state](skills/content-ops/references/loops-and-state.md) — plus the
shared [offer brief](skills/content-ops/references/offer-brief.md),
[copywriting guide](skills/content-ops/references/copywriting.md) and
[attention triggers](skills/content-ops/references/attention-triggers.md), which
names five angles that make people stop, share or reply, with the guardrail for
each and which of them carry over to landing pages and search.

An optional zero-dependency Python stdlib helper ships in
[`skills/content-ops/scripts/content_ledger.py`](skills/content-ops/scripts/content_ledger.py)
with `hash`, `verify`, `ledger` and `loop-check` subcommands for canonical
approval hashing, send-time mismatch checks, transactional publishing ledgers
and fail-closed loop/kill-switch guards. Test it with
`python3 -I scripts/test_content_ops_scripts.py`.

```text
$content-ops Decide whether our clinical nutrition newsletter and LinkedIn channel are safe to automate, set an L0/L1/L2 policy contract, and list permanent human gates.
$content-ops Run a context-isolated Maker-Checker and refute-first YMYL fact-check on this health thread, verify every DOI/PMID for retractions, and write provenance-ledger.json.
$content-ops Build a 7-slide LinkedIn carousel from our latest release notes with card_script.json, a local review.html sheet and multimodal visual QA before staging.
$content-ops Design a weekly claim-drift and T+24h/T+7d performance loop with sanitized state, cryptographic approval hashing, crash-safe idempotency and a global KILL_SWITCH.
```

## Development and validation

```bash
python3 scripts/validate_package.py
npx skills add . --list
```

The package validator checks every `skills/*/` directory for metadata shape, local
links, reference reachability, required distribution files, hidden-content
security hazards (`check_hidden_content`, such as hidden Unicode/bidi controls
and suspicious concealed markup) and whether each installed skill is
self-contained. It also checks that shared copies are current (see below). The
skills CLI independently checks discovery. To exercise installation without
altering a real project:

```bash
skill_source="$PWD"
install_probe="$(mktemp -d)"
cd "$install_probe"
npx skills add "$skill_source" --skill frontend-craft --agent codex claude-code --copy --yes
```

Repeat with `--skill gtm-craft`, `--skill mobile-craft`, `--skill video-craft` and `--skill content-ops` to probe the other
skills. Inspect the installed skill and references, then remove only that
temporary directory.

### Shared references

Guidance that more than one skill needs lives once in [`shared/`](shared) at the
repository root, which is the source of truth and is not distributed. Skills
install as independent folders, so `scripts/sync_shared.py` copies each
`shared/*.md` file into `skills/<skill>/references/` for every consuming skill
listed in [`shared/manifest.json`](shared/manifest.json) (file name to skill
names). Each copy begins with a comment saying it is generated. To change shared
guidance, edit the file in `shared/` and run:

```bash
python3 scripts/sync_shared.py
python3 -I scripts/validate_package.py
```

Never edit a generated copy. The validator fails with
`run python3 scripts/sync_shared.py` when a copy differs from its source plus the
generated header, rejects a shared file that links to anything except another
shared file or an external URL so every copy stays valid in any skill, and runs
the hidden-content security scan (`check_hidden_content`) across skill text. To
add a consumer, add the skill to the manifest and re-run the sync. Four skills (`frontend-craft`, `gtm-craft`, `video-craft` and `content-ops`) consume
[`copywriting.md`](skills/frontend-craft/references/copywriting.md) and
[`offer-brief.md`](skills/frontend-craft/references/offer-brief.md);
`gtm-craft`, `video-craft` and `content-ops` share
[`attention-triggers.md`](skills/gtm-craft/references/attention-triggers.md);
`frontend-craft` and `gtm-craft` also share
[`behavioral-design.md`](skills/frontend-craft/references/behavioral-design.md). Behavioral evaluation tasks and their distinct failure criteria live in
[evals/scenarios.md](evals/scenarios.md). Static checks and successful installation
do not prove better agent decisions; report behavioral evidence separately.
Before relaxing a rule learned from a production failure, use the
[handoff regression check](evals/scenarios.md#handoff-regression-check).
It separates improvements in the model from the effect of removing guidance.

The [review-routing and recovery evaluation](evals/review-routing-validation.md)
records fresh-context landing/onboarding/recovery probes and their actual
reference reads, separately from package checks and supplied-context probes.

The [design-system workflow record](evals/design-system-validation.md) records
fresh-context review, creation-proposal and narrow-label probes, including actual
reference reads and the distinction between file-level routing and section-only
loading. These source-only probes do not establish rendered system quality.

The [agentic repair record](evals/agentic-repair-validation.md) covers a rendered
whole-screen repair and a narrow-label boundary probe, including preserved
interactions and source/tool limitations. No design checker was integrated.

For 0.5.0, see the [upstream coverage map](evals/upstream-coverage.md) and
[independent verification record](evals/verification-0.5.0.md). These are
maintainer artifacts and are not loaded by the installed skill.
They describe the 0.5.0 evaluation; the 0.6.0 strategy and sales changes have
package and authoring checks, without new behavioral or commercial results.

The [0.7.0 verification record](evals/verification-0.7.0.md) covers the Taste v2
source comparison, independent authoring rechecks, four fresh-context task probes
(including actual synthetic-page screenshots), package checks and intentional
remaining differences. These are bounded examples of decision behavior, not a
comparative benchmark or evidence of commercial improvement.

The [0.8.0 verification record](evals/verification-0.8.0.md) covers shared UI
ownership, application-wide audit and consolidation, and reuse during later
feature work. It records package checks and isolated workflow probes, including
shared-border propagation, with their inspection limits.

The [0.8.1 verification record](evals/verification-0.8.1.md) covers the nine-family
style matrix, state/theme accounting and scoped style updates. It records a broad
source audit and an isolated typography update that preserved unrelated roles;
these probes do not establish rendered appearance or universal agent reliability.

The [interaction resilience and localization record](evals/resilience-validation.md)
covers the current four-area expansion, official-source research, independent
authoring review, two source-only task probes and package/installation checks.
It separates those results from pending browser and service verification.

The [0.9.0 verification record](evals/verification-0.9.0.md) adds isolated browser
exercises for async recovery, navigation, tables and localized submissions, with
retained baseline/results and mobile/desktop screenshots. It records the
conditional-field correction and distinguishes simulated restoration from
native bfcache acceptance. Consumer-project and field/search outcomes remain
outside those checks.

The [0.10.0 verification record](evals/verification-0.10.0.md) covers the GTM
replacement map, 91-term motion vocabulary, performance audits, content restraint
and marketing-copy additions. It records package, discovery, installation and
calculation checks separately from unrun agent scenarios and live integrations.

The [0.11.0 verification record](evals/verification-0.11.0.md) covers the six
user-behavior principles, package/discovery checks, isolated installations and
three supplied-context model probes. It distinguishes those decisions from
autonomous reference routing, live usability and commercial outcome evidence.

The [0.12.0 verification record](evals/verification-0.12.0.md) covers cumulative
surface/lens routing, evidence-bounded design psychology, operational recovery
and the broader research additions. It separates authoring and model-probe
evidence from release package checks and unmeasured live/commercial outcomes.

The [0.13.0 verification record](evals/verification-0.13.0.md) covers the
generated-interface and marketing defaults, region classification and measurement
validity. It records package checks only; no agent scenarios or rendered pages
were exercised for this release.

The [0.14.0 verification record](evals/verification-0.14.0.md) covers the
subscription-paywall additions to monetization and the activation route. It
records package checks only; no agent scenarios or rendered paywalls were
exercised for this release.

The [0.15.0 verification record](evals/verification-0.15.0.md) covers the
design-system and agentic screen-repair release, isolated Codex/Claude Code copy
installation and the retained source-only/browser evidence with its limits.

The [0.16.0 verification record](evals/verification-0.16.0.md) covers the
choice-surface additions to components, routing and review. It records package and
installation checks only; the new scenarios were not exercised for this release.

The [0.17.0 verification record](evals/verification-0.17.0.md) covers the build
checklist and its rules for reveals, shortcuts, controls, domain modeling, time
ranges, summaries and redesign parity, with four independent review rounds.

The [0.18.0 verification record](evals/verification-0.18.0.md) covers motion
choreography, dropped-frame diagnosis, motion removal, gesture phases and mobile
web fixes.

The [0.18.1 verification record](evals/verification-0.18.1.md) covers the rule that
rendered screenshots are review evidence, not automated tests or gate steps.

The [0.19.0 verification record](evals/verification-0.19.0.md) covers worst-case
data stress, failure signatures, truncation, motion craft heuristics, translucent
surfaces and variant comparison. It records package and installation checks only;
the new scenarios were not exercised for this release.

The [0.20.0 verification record](evals/verification-0.20.0.md) covers comparing a
render with a binding design: size-faithful captures, a judge without the code,
the same/differs inventory and the two-round limit. It records package and
installation checks only; the new scenarios were not exercised for this release.

The [0.21.0 verification record](evals/verification-0.21.0.md) covers prototyping
with production components, the visual-language-only reach of a binding design and
the transcription baseline for redesigns. It records package and installation
checks only; the new scenarios were not exercised for this release.

The [0.22.0 verification record](evals/verification-0.22.0.md) covers the AI and
agent interfaces reference and the dark theme section. It records package checks
only; the new scenarios were not exercised for this release.

The [0.23.0 verification record](evals/verification-0.23.0.md) covers the two
helper scripts. It records the script tests and package checks; the new scenarios
were not exercised for this release.

The [0.24.0 verification record](evals/verification-0.24.0.md) covers the shared
reference mechanism and the marketing-copy guide. It records the package checks
and the drift-check proof; the new scenarios were not exercised for this release.

The [0.25.0 verification record](evals/verification-0.25.0.md) covers both skills:
the new `video-craft` 0.1.0, the shared offer brief and the two-skill package
validation. It records package, script and anchor checks; the new scenarios were
not exercised for this release.

The [0.26.0 verification record](evals/verification-0.26.0.md) covers the outbound
guide and the business-case, deal-risk and win-loss sections. It records package,
script and anchor checks and both skill-tree digests; the new scenarios were not
exercised for this release.

The [0.27.0 verification record](evals/verification-0.27.0.md) covers the
learn-from-corrections reference and its routing. It records package, script and
anchor checks and both skill-tree digests; the new scenarios were not exercised.

The [0.27.1 verification record](evals/verification-0.27.1.md) covers the narrower
learn-from-corrections filter, the report caps and the read-side pointer.

The [0.27.2 verification record](evals/verification-0.27.2.md) covers the viewport
sweep method in the review reference and its routing; the new scenario was not
exercised.

The [0.27.3 verification record](evals/verification-0.27.3.md) covers the
preload-on-intent check in the performance audit procedure and its React source
pins.

The [0.27.4 verification record](evals/verification-0.27.4.md) covers the
top-level review mode for prototypes and the batched-annotation loop; the new
scenario was not exercised.

The [0.27.5 verification record](evals/verification-0.27.5.md) covers a copy-only
dashboard cleanup and a second pass on the cleaned result.

The [0.27.6 verification record](evals/verification-0.27.6.md) covers the
keyboard, input and Back rows of the mobile web reference on a login screen.

The [0.28.0 verification record](evals/verification-0.28.0.md) covers the
additions taken from a refresh of the recorded upstream sources.

The [0.29.0 verification record](evals/verification-0.29.0.md) covers layers and
composite controls, toast behavior and the motion and stress-test additions.

The [0.30.0 verification record](evals/verification-0.30.0.md) covers the frame
budget applied while building animations.

The [0.31.0 verification record](evals/verification-0.31.0.md) covers
`frontend-craft` 0.31.0 (client security, backend handoff, verification and
testing, design intake and token mapping, review modes, safe dead-code cleanup
and overlapping reference refinements) and `video-craft` 0.2.0 (recordable 16:9
web presentations).

The [0.32.0 verification record](evals/verification-0.32.0.md) covers real-brand
truth, visitor-job anatomy, redesign depth and parity (`check-redesign-parity.mjs`),
tiered visual review, CSS/Tailwind v4/scroll-driven craft and typography,
imagery, dark-mode and chart upgrades.

The [0.33.0 verification record](evals/verification-0.33.0.md) covers imperative
animation scoping and teardown, FLIP layout-state transitions, split-text
accessibility and font/resize resilience, per-event tween reuse, conditional
JS scroll-trigger traps and optional GSAP companion boundaries.

The [video-craft 0.3.0 verification record](evals/verification-video-craft-0.3.0.md)
covers curated reference discovery, two-pass frame-by-frame analysis and
reference-versus-output comparison (`analyze_video.py`), the 10-style visual
catalog, studio motion and HyperFrames production craft, word-anchored A/B
hooks and 3-file dubbing, lookahead ducking and procedural SFX, 3-tier
closed-loop visual QA, WhatsApp `< 10 MB` delivery and chaptered long-form 16:9
production.

The [0.34.0 verification record](evals/verification-0.34.0.md) covers the new
paid acquisition audits reference (`paid-ads.md`), AI search and programmatic
SEO upgrades, conversion tracking and identity stitching, pricing research and
rollout discipline, churn/cancel-flow and research-bias guardrails, shared
`copywriting.md` voice/claim-drift updates, and the `check_hidden_content`
package-security check.

The [0.35.0 verification record](evals/verification-0.35.0.md) covers the
bundled `review-dock.js` prototype review control: its unit-tested URL, story
and docking logic, the browser checks run against a sample prototype, and what
was not verified (pointer dragging by hand and element annotation).

The [video-craft 0.4.0 verification record](evals/verification-video-craft-0.4.0.md)
covers opt-in generative AI/I2V directing (`ai-video.md`), HDR→SDR tone-mapping,
field shooting and semantic B-roll, `.otio`/FCPXML interchange, scripted
Playwright and DOM-snapshot demos, 16:9 YouTube packaging and chapter
validation, hardened HTML review sheets, HTML/CSS caption invariants and audio
ear-check guardrails.

The [content-ops 0.1.0 verification record](evals/verification-content-ops-0.1.0.md)
covers the initial release of `content-ops`: graduated autonomy (`L0→L1→L2`) and
permanent human gates, context-isolated Maker-Checker and YMYL fact-checking,
carousels and official-API channel distribution, durable loops, the zero-dep
`content_ledger.py` helper and its test suite (`test_content_ops_scripts.py`),
and 3-skill shared reference synchronization.

The [0.36.0](evals/verification-0.36.0.md),
[video-craft 0.5.0](evals/verification-video-craft-0.5.0.md) and
[content-ops 0.2.0](evals/verification-content-ops-0.2.0.md) verification
records cover the shared `attention-triggers.md` guide: its sync into all three
skills, the routes that reach it, its new eval scenarios and what was not run
(no fresh-context agent benchmark and no re-reading of the cited papers).

The [0.37.0 verification record](evals/verification-0.37.0.md) covers the
interaction pass added to the build checklist (motion, scroll geometry, labels
in narrow containers, state-aware copy, parity across surfaces and one editor on
every surface), its new eval scenarios and what was not run (no fresh-context
agent benchmark).

The [0.38.0 verification record](evals/verification-0.38.0.md) covers the
scroll-driven state checks, the reduced-effects mode rule and the viewport
sweep's extra axes, and what was not run (no fresh-context agent benchmark and
no page measured with the new checks).

The [0.39.0 verification record](evals/verification-0.39.0.md) covers the
GPU-heavy effects reference, the `gpu-effects-probe.js` helper run in Chromium
and WebKit on a test page, and what was not run (no production page measured
with the probe, no iOS device or Simulator, no fresh-context agent benchmark).

The [0.39.1 verification record](evals/verification-0.39.1.md) covers the
probe's new `offscreen` context state and its stack traces, and a run of the
probe on a production landing page's full and phone forms.

The [0.40.0 verification record](evals/verification-0.40.0.md) covers the web
platform features reference adapted from Modern Web Guidance, the facts checked
at their source, and what was not run (no MDN compatibility cross-check, no code
built with the guidance, no fresh-context agent benchmark).

The [0.40.1 verification record](evals/verification-0.40.1.md) covers the
description change that names modernizing to native web APIs and the phrases
shortened to keep it inside the soft budget; no trigger benchmark was run.

The [0.41.0 verification record](evals/verification-0.41.0.md) covers the QA
additions to the review reference drawn from a wizard review, and what was not
run (no QA round repeated with the new rules, no fresh-context agent benchmark).

The [0.42.0 verification record](evals/verification-0.42.0.md) covers the
`build-verification.md` split, `ui-craft-probe.js` (unit-tested and run in a
real headless browser against synthetic clipping/motion fixtures), the four
internal contradiction fixes, and the merged handoff and upstream updates.

## Mobile Craft

[`mobile-craft`](skills/mobile-craft/SKILL.md) (`0.2.0`) is a stack-neutral
companion to `frontend-craft` focused on native iOS and Android apps regardless
of framework or UI library (deferring framework/library API manuals to official
docs or a stack companion skill). Its seven references cover
[platform idioms](skills/mobile-craft/references/platform-idioms.md) (Apple HIG
vs Material 3 parity, safe areas, API 35+ edge-to-edge, WebView/OAuth
boundaries), [interaction and gestures](skills/mobile-craft/references/interaction-and-gestures.md)
(touch targets, IME keyboard avoidance, 1:1 gesture physics, haptics),
[accessibility and typography](skills/mobile-craft/references/accessibility-and-typography.md)
(VoiceOver/TalkBack, Dynamic Type AX5 / Android `fontScale` 200%),
[architecture and resilience](skills/mobile-craft/references/architecture-and-resilience.md)
(offline queues, OS process-death recovery, permissions, deep links,
Keychain/Keystore), [performance and device tiers](skills/mobile-craft/references/performance-and-device-tiers.md),
[verification and QA](skills/mobile-craft/references/verification-and-qa.md) and
[store release readiness](skills/mobile-craft/references/store-release-readiness.md).

Two zero-dependency Python helpers ship in
[`skills/mobile-craft/scripts/`](skills/mobile-craft/scripts):
`mobile_preflight.py` (`store-check` + `hygiene-scan`) audits native iOS/Android
manifests, Gradle configs and source hygiene, and `mobile_device_qa.py` (`env`,
`audit-tree`, `capture`, `report`) runs deterministic px-to-dp accessibility-tree
checks, manages clean simulator/emulator captures with automatic restoration,
and generates a zero-CDN local `review.html` matrix. Check both offline with
`python3 -I scripts/test_mobile_scripts.py`. See the
[Mobile Craft 0.1.0 verification record](evals/verification-mobile-craft-0.1.0.md).

## License and sources

Copyright 2026 Antonio Fulgêncio. This package has [mixed license terms](LICENSE).
The pre-existing technical guidance retains CC BY 4.0. Commercial guidance added
in 0.4.0 adapts Richard's (@richardrx) ideas from Revenue-Centric Design and is
subject to its [full source-available terms](skills/frontend-craft/licenses/revenue-centric-design.txt),
including attribution and the restriction on betting, casino, gambling and the
real-money gaming/loot-box applications specified there.

The agentic screen-repair additions adapt Enmera's MIT-licensed instructions,
with the [full upstream notice](skills/frontend-craft/licenses/enmera-ai-design-check.txt)
retained and the [adaptation boundary](skills/frontend-craft/SOURCES.md#agentic-screen-repair)
recorded. The upstream checker, generator, hooks and example code are not bundled.

The prototype guidance adapts MIT-licensed Compozy design notes, with the
[full upstream notice](skills/frontend-craft/licenses/compozy.txt) retained and the
[adaptation boundary](skills/frontend-craft/SOURCES.md#prototype-doctrine) recorded.
No Compozy package, CLI or code is bundled.

The AI-interface and dark-theme guidance adapts MIT-licensed material from Pedro
Nauck's ui-craft skill, with the
[full upstream notice](skills/frontend-craft/licenses/pedronauck-skills.txt)
retained and the [adaptation boundary](skills/frontend-craft/SOURCES.md#ai-interfaces-and-dark-theme)
recorded. The two helper scripts added in 0.23.0 are covered by
[their own record](skills/frontend-craft/SOURCES.md#bundled-helper-scripts); no
other upstream script, asset or tool is bundled.

The marketing-copy guide adapts MIT-licensed material from Corey Haines'
marketingskills copywriting skill, with the
[full upstream notice](skills/frontend-craft/licenses/coreyhaines-marketingskills.txt)
retained and the [adaptation boundary](skills/frontend-craft/SOURCES.md#shared-marketing-copy-guidance)
recorded. No upstream code or tool is bundled.

The outbound, business-case and win-loss guidance in `gtm-craft` adapts MIT-licensed material from
Corey Haines' marketingskills (cold-email, prospecting and sales-enablement),
mbfinotti's sales-skills and the social-media-skills `social-selling-and-dm` skill,
with the [upstream notices](skills/gtm-craft/licenses/social-media-skills.txt)
retained (see also the
[Corey Haines](skills/gtm-craft/licenses/coreyhaines-marketingskills.txt) and
[mbfinotti](skills/gtm-craft/licenses/mbfinotti-sales-skills.txt) notices) and the
[adaptation boundary](skills/gtm-craft/SOURCES.md#outbound-business-case-and-win-loss)
recorded. No upstream code, tool or data is bundled.

The learn-from-corrections guidance adapts Emil Kowalski's MIT-licensed
`learn-taste` skill, with the [upstream notice](skills/frontend-craft/licenses/emilkowalski-skills.txt)
retained and the [adaptation boundary](skills/frontend-craft/SOURCES.md#learn-from-corrections)
recorded.

The web platform guidance adapts Apache-2.0 material from Google Chrome's
Modern Web Guidance, with the
[upstream notice](skills/frontend-craft/licenses/google-modern-web-guidance.txt)
retained and the [adaptation boundary](skills/frontend-craft/SOURCES.md#web-platform-features)
recorded. No upstream guide, script or CLI is bundled; the CLI is an optional
companion run with `npx` only when installed or approved.

[Source notes](skills/frontend-craft/SOURCES.md) identify the adaptation scope,
upstream revision and changes. No third-party skill bundle, recipe library,
case-study asset or searchable dataset is redistributed.

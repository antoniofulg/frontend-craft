# Changelog

**Product Craft** (`antoniofulg/product-craft`, formerly `antoniofulg/frontend-craft`)
ships five skills. Entries from 0.25.0 are headed by the skill
name and version. Entries without a skill name (0.24.0 and earlier) belong to
`frontend-craft`. Tags are per skill: `frontend-craft` uses `vX.Y.Z`,
`gtm-craft` uses `gtm-craft-vX.Y.Z`, `mobile-craft` uses `mobile-craft-vX.Y.Z`,
`video-craft` uses `video-craft-vX.Y.Z`, and `content-ops` uses
`content-ops-vX.Y.Z`.

## frontend-craft 1.2.0 — 2026-12-19

- **Typography reflow and control-occlusion probes (`scripts/ui-craft-probe.js`, `references/build-verification.md`, `references/visual-details.md`):**
  added `UiProbe.typographyReflow()` (candidate detection for mid-digit wraps,
  trailing-unit splits, unhyphenated mid-word heading breaks and collapsed
  display word gaps under negative `letter-spacing`) and
  `UiProbe.controlOcclusion()` (`visualViewport` clipping plus strict
  transparent own-label radio/checkbox handling), alongside 320 px larger
  browser font-size reflow (`16 -> 20 -> 32 px` / 200%), mid-scroll overflow and
  sticky hand-over checks (`nav-cut`, `edge-scrap`), post-mutation contrast/
  overflow re-checks and fresh-tab storage-isolation verification.
- **UI microcopy, marketing copy and dashboard math (`references/ui-copy-and-localization.md`, `references/dashboards.md`, `shared/copywriting.md`):**
  added standalone button/retry/copied-output checks, hero picture-gap and
  two-object verb checks, causal-connective (`as`/`so`/`because`) audits,
  filtered total reconciliation, count-versus-rate denominator explanations and
  single-pass rounding from raw counts.
- **Narrative continuity, anti-monotony and media finish (`references/landing-pages.md`, `references/imagery.md`):**
  added the join test, travelling thread and hero bookend to headings scans,
  repeated split-row diagnosis, "no toys" form controls for simple booking
  counts, real visual-choice previews, the proof-photo swap test, soft-photo
  full-bleed restrictions and drawn-illustration finish cues.
- **Boundary cleanup & maintainer guardrails (`shared/manifest.json`, `AGENTS.md`):**
  removed social-feed `attention-triggers.md` from `frontend-craft` (keeping it
  in `gtm-craft`, `video-craft` and `content-ops` and preserving the off-feed
  framing rule inline in `landing-pages.md`), and recorded the `1.0.0 -> 1.0.2`
  anti-regression rules in `AGENTS.md`.

## gtm-craft 0.1.0 — 2026-12-18

Initial standalone release of [`gtm-craft`](skills/gtm-craft/SKILL.md), split
out of `frontend-craft` and upgraded with portable GTM operational patterns.

- **Independent GTM & commercial skill package (19 references total):** moved 13 pure GTM/commercial
  references (`product-strategy.md`, `commercial-strategy.md`,
  `positioning-distribution.md`, `pricing-economics.md`, `monetization.md`,
  `activation.md`, `retention.md`, `paid-ads.md`, `outbound.md`,
  `growth-sales.md`, `gtm-measurement.md`, `gtm-automation.md`,
  `experimentation.md`) into `skills/gtm-craft/references/` alongside new
  `creative-testing.md` and `search-and-ai-discovery.md` (owning programmatic
  SEO defensibility, AI visibility ladder/claim ledgers, Search Console triage
  and post-video branded search), local commercial-findings and strategic
  ad-to-LP congruence/competitor-evidence ownership, preserved
  Revenue-Centric Design, MIT and Apache-2.0 notices (`LICENSE`, `licenses/`,
  `SOURCES.md`), and shared `offer-brief.md`, `copywriting.md`,
  `attention-triggers.md` and `behavioral-design.md` via `shared/manifest.json`.
- **Single-intake & `Undefined -> Ask` contract:** added
  [`templates/GTM-GUIDELINE.template.md`](skills/gtm-craft/templates/GTM-GUIDELINE.template.md)
  and strict anti-hallucination intake rules in `SKILL.md`.
- **Paid ads MCP safety & funnel triage (`paid-ads.md`):** mandatory post-write
  MCP read-back verification table, draft-first spend gate, next-day `00:00`
  scheduling, 2-CBO (80/20) consolidation (explicitly rejecting `1-1-1`,
  `+50%/day` jumps and premature intraday pausing), Hook/Hold Rate diagnostic
  columns, net SaaS max CPT math and 5-step sequential funnel diagnostic tree.
- **Modular creative testing (`creative-testing.md`):** post-MVP 80/20
  distribution focus, low-cost angle validation (`0-credit` static 4:5 and
  Trial Reels -> Paid Ads), 3-Hook Kit (3 distinct psychological families,
  identical `<=4s` duration, no fake testimonials), `H × B × C` 3-round matrix
  (12 variants from 7 recordings), retention-curve diagnosis, Hidden Urgency &
  Skit-to-Demo formats, explicit `0–3s` B2B ICP qualification, Frame 0 no-fade,
  mid-video soft CTAs (`35–45%`), binary closing questions and original
  vertical scripting.
- **Web/PWA vs Native Mobile measurement (`gtm-measurement.md`):** explicit
  exclusion of ATT/SKAN/MMP on Web/PWA stacks, billing webhooks -> Server-Side
  CAPI (`StartTrial`, `Subscribe`, renewals), browser+server `event_id`
  deduplication, net vs gross revenue reconciliation and currency + timezone
  alignment.
- **B2C impulse vs B2B operational activation & paywalls (`activation.md`,
  `monetization.md`):** separated consumer impulse quizzes/hard paywalls from
  operational B2B short pain-branched onboarding reaching the real Aha Moment
  before payment (explicitly refusing fake loading screens and dark patterns).
- **Affiliates & UGC economics (`growth-sales.md`):** gamified affiliate tiers
  with separated per-tier leaderboards, pre-launch cannibalization +
  `(commission + discount)` margin simulation, and cost-per-usable-asset UGC
  accounting.

## frontend-craft 1.1.0 — 2026-12-18

Focused [`frontend-craft`](skills/frontend-craft/SKILL.md) strictly on web
interface craft, landing/checkout UI and technical SEO after splitting
standalone GTM/commercial references into `gtm-craft`.

- Narrowed `SKILL.md` description and routing to web UI, mobile web/PWAs,
  design systems, interactions, accessibility, motion, landing-page/checkout UI,
  performance, frontend security, testing and technical SEO, adding a direct
  boundary pointer to `gtm-craft`.
- Promoted `behavioral-design.md` into `shared/` (shared by `frontend-craft`
  and `gtm-craft`) while keeping single ownership of `landing-pages.md`,
  `commercial-visuals.md`, `checkout.md` and `technical-seo.md` inside
  `frontend-craft`.
- Updated internal cross-references, `SOURCES.md`, `LICENSE`, `validate_package.py`
  and `evals/trigger-queries.json` for clean cross-skill routing.

## video-craft 0.6.0 — 2026-12-18

Defensive production engineering and quantitative rhythm matching for
[`video-craft`](skills/video-craft/SKILL.md).

- Formalized the quantitative `mimic` rhythm-reverse-engineering workflow
  (`changes_per_10s`, 6-frame transition strips, numeric tolerances and stacked
  8-frame comparison without copying copyrighted assets) in `style-guide.md`.
- Added [`templates/pronunciation-guard.template.json`](skills/video-craft/templates/pronunciation-guard.template.json)
  pre-TTS blocker contract and post-mix final-MP4 Whisper auditing in `audio.md`
  and `publish-checklist.md`.
- Added 1-at-a-time global render queue, reusable `$0` soundtrack library,
  Frame 0 no-fade-from-black, mandatory visual inspection after static
  `hyperframes check`, and multi-scene AI consistency (`FIXED:` verbatim block,
  Face Rule separating frontal identity from scene attachment, and
  `defect -> corrective phrase` catalog with a 2-retry ceiling) in `motion.md`,
  `audio.md` and `ai-video.md`.

## content-ops 0.3.0 — 2026-12-18

Hardened multi-role content operations and prompt-injection isolation for
[`content-ops`](skills/content-ops/SKILL.md).

- Added explicit 4-role pipeline separation (Orchestrator/Brief, Hook/Script
  Writer, Scene/Asset Producer, Context-Isolated Reviewer returning
  `timestamp_or_slide | defect | owner: fix`) in `maker-checker-and-fact-check.md`.
- Added atomic schedule swap (`schedule v2 -> cancel v1` only after confirmed
  API success) and isolated tool-less/MCP-less reply drafting for untrusted
  external comments/DMs in `autonomy-and-governance.md`.
- Added the structured live `T+24h/T+7d` learning ledger feeding back into
  future briefs in `loops-and-state.md`.

## mobile-craft 0.2.0 — 2026-12-18

Added the Brazil store operations appendix to
[`mobile-craft`](skills/mobile-craft/SKILL.md).

- Added Brazil Apple & Google Play operations guidance to
  `references/store-release-readiness.md` covering Apple BRL/FX payout
  onboarding (irreversible CNPJ Tax Forms and designated FX bank approval such
  as StoneX Bank), the 45–60 day Apple payout cashflow cycle, Small Business
  Program lead time, D-U-N-S organization accounts bypassing Google Play's
  12-tester/14-day closed test gate, Brazil's `2026-09-30` Android developer
  verification deadline, and Apple Expedited Review / appeal criteria.
- Updated ecosystem boundary references to distinguish `gtm-craft` (commercial
  strategy and paywall economics) from `frontend-craft` (web/PWA and WebView
  documents).

## frontend-craft 1.0.3 — 2026-12-16

Audit hardening, probe alignment, oversized-reference splits and dual-mode
in-project design playground for [`frontend-craft`](skills/frontend-craft/SKILL.md).

- **Align [`scripts/ui-craft-probe.js`](skills/frontend-craft/scripts/ui-craft-probe.js)
  with 1.0.2 continuity and eliminate 3 false positives:** remove blanket
  ancestor/descendant animation exemptions, separate per-axis geometric
  continuity from paint-only fades (`layout-snap`), detect post-`finish()`
  cleanup jumps (`cleanup-snap`), classify stable-bounds content swaps cleanly
  (`content-transition`), and stop false positives on `.sr-only` utilities,
  external overlays behind top-layer `<dialog>:modal` / `[popover]:popover-open`,
  and non-interactive `tabindex="-1"` anchors. Restore direct link to
  `scripts/ui-craft-probe.js` in [`SKILL.md`](skills/frontend-craft/SKILL.md).
- **Restore visual craft, anti-AI-slop and QA guardrails from 0.42.0 while
  respecting approved project contracts:** restore concise anti-AI-slop cliché
  checks, category-native non-SaaS proof, copy falsifiability and no-memory
  brand rules in [`landing-pages.md`](skills/frontend-craft/references/landing-pages.md);
  surface ladder, mass/squint check, CTA baseline alignment and eyebrow
  alternatives in [`commercial-visuals.md`](skills/frontend-craft/references/commercial-visuals.md);
  dark-theme lightness elevation in [`visual-details.md`](skills/frontend-craft/references/visual-details.md);
  photo-less grid fallbacks and repeated-icon veto in [`imagery.md`](skills/frontend-craft/references/imagery.md);
  the 7 technical anti-patterns and `Seen before / Clean / Carried` tracking in
  [`review.md`](skills/frontend-craft/references/review.md); concrete Tailwind v4
  `@theme` collisions in [`shared-ui-patterns.md`](skills/frontend-craft/references/shared-ui-patterns.md);
  cross-cutting contract placement in [`learn-from-corrections.md`](skills/frontend-craft/references/learn-from-corrections.md);
  and a diagnostic circuit breaker in [`verification-testing.md`](skills/frontend-craft/references/verification-testing.md).
- **Resolve internal contradictions and add bake-off traps:** reconcile
  [`motion.md`](skills/frontend-craft/references/motion.md),
  [`build-verification.md`](skills/frontend-craft/references/build-verification.md),
  [`web-platform.md`](skills/frontend-craft/references/web-platform.md) and
  [`evals/scenarios.md`](evals/scenarios.md) with the restored default continuity
  and built-bundle smoke rules; document the `0fr -> 1fr` inner `min-height: 0`
  collapse trap and the `dialog::backdrop` `prefers-reduced-motion` leak.
- **Keep every reference under the 46 KB reader budget (0 audit warnings):**
  split dropped-frame diagnosis, multi-element choreography and optional
  `transitions-dev`/GSAP companions into
  [`references/motion-tuning.md`](skills/frontend-craft/references/motion-tuning.md),
  and split phone/PWA fixes and UI copy/localization into
  [`references/mobile-web.md`](skills/frontend-craft/references/mobile-web.md) and
  [`references/ui-copy-and-localization.md`](skills/frontend-craft/references/ui-copy-and-localization.md).
- **Dual-mode in-project design playground:** add
  [`references/design-playground.md`](skills/frontend-craft/references/design-playground.md)
  standardizing one canonical dev-only playground per repo over real production
  components and deterministic offline `<PlaygroundProviders>`—bridging a
  sidebar/viewport **Workbench** shell (`/__playground`) and an unframed
  **Fullscreen Top-Level Canvas** (`/__playground/canvas`) where
  [`scripts/review-dock.js`](skills/frontend-craft/scripts/review-dock.js)
  auto-activates (now supporting optional `locales` and `workbenchUrl` return
  links).
- **Upstream anti-convergence, art-direction and craft synthesis:** integrate
  independently expressed principles for surface-mode expression budgets
  (`Persuade`/`Operate`/`Read`/`Experience`) and dense app-shell boundaries,
  anti-convergence pre-code framing with anti-hybridization break conditions,
  2026 visual and copy anti-slop checks, non-redesign intensity calibration and
  unanchored critique/verdict passes, micro-optical CSS/OKLCH color precision,
  operational information-shape encoding and proportional `DESIGN.md`/token
  ergonomics (see
  [`SOURCES.md`](skills/frontend-craft/SOURCES.md#103-upstream-anti-slop-art-direction-and-focus-probe-refresh)).
- **Harden `sweepFocus` focus reception in [`scripts/ui-craft-probe.js`](skills/frontend-craft/scripts/ui-craft-probe.js):**
  skip descendants of closed `<dialog>` (`dialog:not([open])`) and disabled
  `<fieldset>` (preserving controls inside the first `<legend>` child per HTML
  spec) and verify `document.activeElement === el` immediately after
  `el.focus({ preventScroll: true })` so inert or focus-refusing elements are
  counted in `skippedUnfocusable` instead of producing false focus-ring
  failures.

## frontend-craft 1.0.2 — 2026-12-15

- Check changes inside open panels and controls displaced by notices. A fade
  on one element no longer counts as evidence that the layout moved smoothly.

## frontend-craft 1.0.1 — 2026-12-15

- Restore smooth transitions by default for discrete interaction changes,
  including dialog dismissal and in-place steps. Keep reduced motion and
  intentional instant responses.
- Bring preview fidelity, draft preservation, focus and text clipping back
  into interactive build checks. Verify late flow steps in a second supported
  locale and smoke available builds before delivering new screens or flows.
- Restore explicit skill discovery for modernizing legacy UI with native web APIs.
- Require evidence of fewer model errors and no loss of coverage before
  maintainers relax protections learned from production handoffs.

## frontend-craft 1.0.0 — 2026-12-15

First stable release of [Frontend Craft](skills/frontend-craft/SKILL.md).
The skill name, installation path and bundled helpers are unchanged.

- Choose references by the decision at hand. Narrow repairs need no design
  audit or mandatory reading list.
- Ground new designs and alternatives in the task, content and project contracts.
  Verify changed behavior and fidelity without prescribing motion, a separate
  reviewer or a fixed number of repair attempts.
- Distinguish pending, confirmed and failed one-time actions. Check repeat
  submissions after success, safe retries and late responses after navigation.
- Clarify the boundaries between web work, native apps, video production and
  editorial operations. Companion skills remain independently versioned.

## mobile-craft 0.1.1 — 2026-12-14

Frontmatter YAML fix for [`mobile-craft`](skills/mobile-craft/SKILL.md) so the
`skills` CLI discovers it cleanly.

- Replaced `idioms: navigation stacks` with `idioms including navigation stacks`
  in `SKILL.md` `description` (an unquoted `: ` inside a plain YAML scalar
  causes a nested-mapping parse error in `skills@1.11.0`).
- Added an unquoted `: ` frontmatter guard to `scripts/validate_package.py` and
  a unit test in `scripts/test_validate_package.py` so future releases cannot
  ship the same YAML parse error.

## mobile-craft 0.1.0 — 2026-12-14

Initial release of [`mobile-craft`](skills/mobile-craft/SKILL.md), a
stack-neutral native iOS and Android companion to `frontend-craft`.

- **Stack-neutral native craft (7 references, all `< 10 KB`):**
  [platform idioms](skills/mobile-craft/references/platform-idioms.md) (Apple
  HIG vs Material 3 parity, safe areas, API 35+ edge-to-edge `WindowInsets`,
  Predictive Back, native-vs-WebView/OAuth boundaries),
  [interaction and gestures](skills/mobile-craft/references/interaction-and-gestures.md)
  (44pt/48dp targets, thumb reach, IME keyboard avoidance, edge-swipe
  arbitration, 1:1 60/120Hz springs, haptics),
  [accessibility and typography](skills/mobile-craft/references/accessibility-and-typography.md)
  (VoiceOver/TalkBack, Dynamic Type AX5 & Android `fontScale` 200%, Reduce
  Motion, RTL),
  [architecture and resilience](skills/mobile-craft/references/architecture-and-resilience.md)
  (offline queues, OS process-death restoration, interruption survival,
  permissions/Photo Picker, cold-start Universal/App Links, Keychain/Keystore,
  web-to-mobile token parity),
  [performance and device tiers](skills/mobile-craft/references/performance-and-device-tiers.md)
  (60/120Hz budgets, virtualized lists, downsampled images, cold-start TTI,
  release-mode profiling, ANR proof, 16KB `.so` alignment, low-end Android &
  OEM battery killers),
  [verification and QA](skills/mobile-craft/references/verification-and-qa.md)
  (clean verifier workflow, `testID` + fixture deep links, simulator vs
  real-device `not checked` boundary) and
  [store release readiness](skills/mobile-craft/references/store-release-readiness.md)
  (app-type-scoped App Store + Google Play preflight, Play 12-tester/14-day
  closed-test gate, staged rollouts & OTA boundaries).
- **Two zero-dependency Python helpers** (tested offline in
  `scripts/test_mobile_scripts.py`):
  [`scripts/mobile_preflight.py`](skills/mobile-craft/scripts/mobile_preflight.py)
  (`store-check` + `hygiene-scan`) and
  [`scripts/mobile_device_qa.py`](skills/mobile-craft/scripts/mobile_device_qa.py)
  (`env`, `audit-tree` with Android px-to-dp density conversion, subtree
  accessible names and large-text content-loss diff, `capture` with automatic
  restoration and honest iOS hierarchy reporting, and zero-CDN `report` HTML
  matrix).
- Added native-mobile handoff row in [`frontend-craft/SKILL.md`](skills/frontend-craft/SKILL.md)
  (description untouched at `979/1024`) and pointer in
  [`interaction-accessibility.md`](skills/frontend-craft/references/interaction-accessibility.md#mobile-principles-that-carry-to-native-apps).
- See [SOURCES](skills/mobile-craft/SOURCES.md) and the
  [verification record](evals/verification-mobile-craft-0.1.0.md).

## frontend-craft 0.42.0 — 2026-12-14

Clean verification, deterministic browser probe, reactive transitions and
upstream refresh release for [`frontend-craft`](skills/frontend-craft/SKILL.md).

- **Split `review.md` to eliminate truncation:** extracted the build checklist
  (condensed to 24 rows at the top), clean verification workflow, motion pass,
  scroll-driven state checks, scroll geometry and edges, narrow-container
  labels, state-aware copy, sibling parity, viewport sweep, multi-step flow,
  binding-design comparison, recovery checks and built-bundle smoke into
  [`references/build-verification.md`](skills/frontend-craft/references/build-verification.md)
  so both `review.md` and `build-verification.md` stay below the 46 KB reader
  limit. Added a soft `46,080`-byte reference-size warning in
  `scripts/validate_package.py --audit`.
- **New zero-dependency browser probe [`scripts/ui-craft-probe.js`](skills/frontend-craft/scripts/ui-craft-probe.js):**
  inspects the motion environment (`prefers-reduced-motion`, root lite/calm
  flags, background-tab throttling), steps `document.getAnimations()` via
  `animation.currentTime` while diffing `getBoundingClientRect()` to separate
  smooth transitions from unanimated snaps even in 3 fps background tabs, checks
  whole outward focus indicators (`outline` and non-inset `box-shadow` rings)
  against the viewport, clipping ancestors and sticky/fixed overlays, audits
  horizontal scroll strips and silent `overflow-x: hidden` clipping, and flags
  tight-label text `Range` overhang candidates for native-zoom pixel review.
- **Fixed four internal contradictions:** removed the stale "(motion rules do
  not matter for a settings form)" example in
  [`learn-from-corrections.md`](skills/frontend-craft/references/learn-from-corrections.md),
  replaced bare `overflow: hidden` in the `0fr -> 1fr` reveal recipe with
  `overflow: clip` + `overflow-clip-margin` or animating-only clipping in
  [`motion.md`](skills/frontend-craft/references/motion.md), bounded inset focus
  rings in [`interaction-accessibility.md`](skills/frontend-craft/references/interaction-accessibility.md)
  to intentional input-group patterns rather than clipping workarounds, and
  reconciled type-change option resets with inactive branch draft preservation
  in [`components.md`](skills/frontend-craft/references/components.md).
- **Merged handoff and upstream upgrades (`emilkowalski/skills` `8660ace`,
  `jakubkrehel/skills` `f8457b0`, `pbakaus/impeccable` `22ed02b`,
  `antoniofulg/my-workflow` `daee523`, `GoogleChrome/modern-web-guidance`
  `f86bda7`):** default smooth transitions for discrete reactive changes paired
  with explicit instant-response exemptions and structural stability-before-motion;
  mid-flight interruption testing (~30%/70%, rapid toggles, closing-overlay
  `pointer-events: none`); real render-path reuse and faithful scroll strips for
  live previews; visible labelled controls above preview hotspots; "try to lose
  data" pass with complete removal summaries and single-use undo; domain-model
  truth for quotas/groupings; sibling-matched formatters, `&nbsp;` count+noun
  phrases and no positive `letter-spacing` on Arabic script; whole focus-ring
  checks across first/middle/last controls and scoped browser layout regression
  tests in [`verification-testing.md`](skills/frontend-craft/references/verification-testing.md);
  capture freshness, native-resolution gallery inspection and interactive-review
  `Floor`/`Default` tiers in [`review.md`](skills/frontend-craft/references/review.md);
  and `beforematch`/`hidden="until-found"`, drag sizing and two feature-map rows
  (`rating`, `element-shape`) in [`web-platform.md`](skills/frontend-craft/references/web-platform.md).
- See [SOURCES](skills/frontend-craft/SOURCES.md#clean-build-verification-reactive-transitions-and-upstream-refresh)
  and the [verification record](evals/verification-0.42.0.md).

## frontend-craft 0.41.0 — 2026-12-09

QA coverage release for [`frontend-craft`](skills/frontend-craft/SKILL.md),
from two QA rounds on a production onboarding wizard where the first round
missed defects the second found.

- [Every step of a multi-step flow](skills/frontend-craft/references/build-verification.md#every-step-of-a-multi-step-flow):
  list steps `1..N` from the flow's source, render each at the narrowest and the
  widest width (and in a second locale when the product ships one), read each
  step's accessible text, and compare the step state across summary, stepper,
  sticky bar and review. An unrendered step is not checked.
- [Exercise the build in motion](skills/frontend-craft/references/build-verification.md#exercise-the-build-in-motion)
  adds two passes: leave every layer by each exit with focus landing where the
  person continues, and measure scrolled-to headings against fixed or floating
  bars, with no ring on containers focused by script.
- [Verify a recovery path](skills/frontend-craft/references/build-verification.md#verify-a-recovery-path)
  injects one real failure in the browser for a changed resource fallback and
  captures the error and the restored state.
- New [smoke the built bundle](skills/frontend-craft/references/build-verification.md#smoke-the-built-bundle):
  console, failed chunks and assets, keyed resources, one language and theme,
  and horizontal scroll on the hosted or locally built bundle, with missing
  access reported.
- [Consolidate findings](skills/frontend-craft/references/review.md#consolidate-findings)
  keeps QA captures in a gitignored directory and offers a self-contained
  before and after index with tier badges.
- Two build-checklist rows and one review-lens route point to the new passes.
  See [SOURCES](skills/frontend-craft/SOURCES.md#qa-coverage-from-a-wizard-review)
  and the [verification record](evals/verification-0.41.0.md).

## frontend-craft 0.40.1 — 2026-12-09

Description fix for [`frontend-craft`](skills/frontend-craft/SKILL.md).

- The skill description now names modernizing to native web APIs, so a request
  that only asks to modernize can load the
  [web platform features](skills/frontend-craft/references/web-platform.md)
  route added in 0.40.0. Eight phrases were shortened to stay inside the
  description's soft budget (`979/1024`) with every trigger term kept.
- A modernization request joins the skill's trigger queries. See the
  [verification record](evals/verification-0.40.1.md).

## frontend-craft 0.40.0 — 2026-12-09

Web platform release for [`frontend-craft`](skills/frontend-craft/SKILL.md),
adapting Google Chrome's Apache-2.0
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance).

- New reference [web platform features](skills/frontend-craft/references/web-platform.md):
  an installed owner that fits is extended before any native rewrite; a default
  browser support policy (Baseline Widely available without a fallback, feature
  detection and a working fallback otherwise, `Baseline YYYY` targets, a policy
  line offered for `AGENTS.md`); a feature map of 32 needs with the native
  feature, its Baseline status from the 2026-12-03 corpus and what the page does
  without it; framework adaptation (new attributes, `showModal()` through a ref,
  per-instance anchor names, server rendering, built CSS).
- Modern Web Guidance is an optional companion: `search` and `retrieve` for one
  primitive when installed or approved, and `legacy-scan` only for an explicit
  broad modernization audit, with findings verified and the audit read-only.
- Platform notes in the existing references:
  [motion](skills/frontend-craft/references/motion.md#implement-the-smallest-mechanism)
  (`overlay` and `display` in top-layer exits, view transitions,
  `interpolate-size` behind `@supports`),
  [interaction and accessibility](skills/frontend-craft/references/interaction-accessibility.md#forms-and-feedback)
  (`showModal()` over `open`, `:user-invalid`, autofill tokens, `field-sizing`,
  passkey autofill), [performance](skills/frontend-craft/references/performance.md#diagnose-the-affected-metric)
  (`fetchpriority`, `scheduler.yield()`, speculation rules),
  [security](skills/frontend-craft/references/security.md#guard-untrusted-html-dom-sinks-and-urls)
  (`setHTML()` with DOMPurify on demand, Trusted Types rollout) and
  [visual details](skills/frontend-craft/references/visual-details.md#design-a-dark-theme)
  (`color-scheme`, `light-dark()`).
- The [build checklist](skills/frontend-craft/references/build-verification.md#check-a-build-before-delivery)
  asks whether a feature outside the support policy sits behind detection with
  a working fallback, inside its owner.
- The upstream notice is bundled in
  [`licenses/google-modern-web-guidance.txt`](skills/frontend-craft/licenses/google-modern-web-guidance.txt);
  see [SOURCES](skills/frontend-craft/SOURCES.md#web-platform-features) and the
  [verification record](evals/verification-0.40.0.md).

## frontend-craft 0.39.1 — 2026-12-08

Probe fix for [`frontend-craft`](skills/frontend-craft/SKILL.md), found by
running it on the production landing page behind 0.39.0.

- [`gpu-effects-probe.js`](skills/frontend-craft/scripts/gpu-effects-probe.js)
  reported a shared three.js renderer, whose canvas never enters the document
  by design, as a `detached` leak. A context whose canvas was never in the
  document now reads `offscreen`; `detached` is kept for a canvas that was in
  the document and left it without a release. An explicit `live` budget
  counts both.
- Context stack traces now start at the page's own code instead of the
  probe's wrapper, in Chromium and WebKit.
- The [leak check](skills/frontend-craft/references/gpu-effects.md#verify-in-three-tiers)
  cycles through the product's own unmount paths and confirms each cycle
  stayed in the same document, since a link that reloads the page resets the
  probe and proves nothing.

## frontend-craft 0.39.0 — 2026-12-08

GPU-effects release for [`frontend-craft`](skills/frontend-craft/SKILL.md).
It turns the repair of one production landing page, whose WebGL cloth and CSS
3D device mockups made iPhones reload in a loop, into guardrails for any
WebGL, canvas, three.js or CSS 3D effect.

- New reference [GPU-heavy effects](skills/frontend-craft/references/gpu-effects.md):
  full, light and static forms chosen in a head script before first paint,
  with a still image of the effect as the base layer; device detection that
  works on iPhone and iPadOS, where Safari reports no device memory or real
  GPU name; pixel, layer and context budgets; no blur or veil over a canvas
  and no `preserve-3d` slices in the phone form; a release for every context;
  a loop that runs only while visible; a runtime step-down that never steps
  back up; a crash guard and a server-side kill switch; and starting defaults
  labeled as one project's values.
- Verification in three tiers: checks that always run (unit tests, leak and
  layer probes, a frame sample), checks that run only when available and
  after asking once (WebKit GPU memory against a reference page, the iOS
  Simulator crash path, a real device), and an explicit "not checked" with
  the risk.
- New helper [`gpu-effects-probe.js`](skills/frontend-craft/scripts/gpu-effects-probe.js),
  injected before the page's scripts: it counts WebGL contexts that were
  never released and the compositor-layer candidates at each scroll step, and
  checks them against a budget. Tested in Node and run in Chromium and WebKit.
- New routing row in `SKILL.md`, links from performance (a page that reloads
  by itself on a phone), motion (`preserve-3d` layers, reduced-effects mode),
  landing pages (WebGL heroes) and a new [build checklist](skills/frontend-craft/references/build-verification.md#check-a-build-before-delivery)
  row; three new cases in [scenarios](evals/scenarios.md#gpu-heavy-effect-cases)
  and an internal route in the trigger queries.

## frontend-craft 0.38.0 — 2026-12-07

Scroll-glitch release for [`frontend-craft`](skills/frontend-craft/SKILL.md).
It adapts a second round of visual-QA suggestions from one project, keeping
what generalizes and leaving out a fixed nine-width matrix and open-ended
review rounds.

- New subsection [scroll-driven state changes](skills/frontend-craft/references/build-verification.md#scroll-driven-state-changes),
  for pages whose scroll position changes what they draw: capture
  mid-transition frames, scroll in small steps and jitter around each
  threshold while recording document height, state flips and layout shift,
  keep the scrim on the element that carries the text, and ease
  scroll-triggered state changes. One fix round and one confirming round;
  the report separates seen, measured and not checked.
- New rule [honor a reduced-effects mode](skills/frontend-craft/references/motion.md#honor-a-reduced-effects-mode):
  when the product has such a mode, the list of elements with a computed
  `backdrop-filter`, blur filter or running animation is empty or justified.
- The [viewport sweep](skills/frontend-craft/references/build-verification.md#sweep-a-page-across-viewports)
  adds extra axes (signed in or out, reduced effects) only when they change
  the page, at the narrowest and widest width, and distinguishes an
  accidental mid-transition capture from a deliberate one.
- Two new rows in the [build checklist](skills/frontend-craft/references/build-verification.md#check-a-build-before-delivery)
  and two new cases in [scenarios](evals/scenarios.md#interaction-pass-cases).

## frontend-craft 0.37.0 — 2026-12-07

Interaction-pass release for [`frontend-craft`](skills/frontend-craft/SKILL.md).
It records six patterns that accounted for nearly all of an owner's review
corrections on an assistant-plus-form onboarding screen, so the build checklist
catches them before delivery.

- New section [exercise the build in motion](skills/frontend-craft/references/build-verification.md#exercise-the-build-in-motion):
  after the static checks, drive the changed surface in a live browser (open and
  close, add and remove, act mid-scroll, reach both scroll ends, each grid
  arrangement, each theme). An interaction that was not driven is reported as
  not checked.
- [Scroll geometry and edges](skills/frontend-craft/references/build-verification.md#scroll-geometry-and-edges):
  no dead space at either end, a "scroll to end" control that disappears at the
  true end, and no shadow or focus ring cut by `overflow`, `content-visibility`
  or `contain`.
- [Labels survive a narrow container](skills/frontend-craft/references/build-verification.md#labels-survive-a-narrow-container):
  when a container query hides column headers, each control shows its own label
  and unit; an open wide control spans the full grid row.
- [Copy follows the flow state](skills/frontend-craft/references/build-verification.md#copy-follows-the-flow-state):
  titles, step counters, placeholders, banners and exit links are checked in
  empty, filled, reopened and review states.
- [Parity across modes and surfaces](skills/frontend-craft/references/build-verification.md#parity-across-modes-and-surfaces):
  a polish applied to one sibling surface or grid arrangement reaches the
  others, and older controls on the screen match the new finish.
- [One editor on every surface](skills/frontend-craft/references/reuse-consistency.md#one-editor-on-every-surface):
  an assistant, side panel or wizard renders the product's full editor for the
  data it edits instead of a reduced picker; AI interfaces point to it.
- Six new rows in the [build checklist](skills/frontend-craft/references/build-verification.md#check-a-build-before-delivery),
  three failure signatures, a weekday-badge worst case, and a pointer in the
  skill's "Before delivery" section.
- Five new cases in [scenarios](evals/scenarios.md#interaction-pass-cases).

## frontend-craft 0.36.0, video-craft 0.5.0 and content-ops 0.2.0 — 2026-12-05

Shared attention-triggers release for all three skills. A new shared guide,
[`attention-triggers.md`](shared/attention-triggers.md), is synced into each
skill by `scripts/sync_shared.py`, so a team that installs only one of them
still gets it.

- The guide names five angles that make people stop, share or reply: it is
  already on their mind, it is familiar with one surprise, it breaks a rule but
  nobody gets hurt, it protects someone they love, and it makes them want to
  correct you. Each has its mechanism in one line, what to do and a guardrail:
  verify news before riding it and never newsjack a tragedy; hold the rights to
  reused clips; jokes about real people or companies must be obvious on their
  face and an invented number is never presented as fact; safety, health and
  money warnings need evidence; never plant a false fact to bait corrections.
- A section on reading a breakout (reach relative to audience size, early
  checks at about 24 hours and a week, the trigger recorded next to the result)
  and a table of which triggers carry over to landing pages and search results.
- The structure is informed by an article on X by a growth marketer whose
  company sells a viral-content tool; [SOURCES](skills/content-ops/SOURCES.md)
  in each skill records it, the research it cites (named as cited, not re-read)
  and what was left out: platform ranking weights, view-share figures and the
  product pitch.
- **content-ops 0.2.0:** a routing row for choosing the angle of a post,
  carousel, thread or newsletter, or explaining why one broke out; the guide is
  also read during listening and ideation.
- **frontend-craft 0.36.0:** the copy route and
  [landing pages](skills/frontend-craft/references/landing-pages.md#match-the-argument-to-the-decision)
  point to the page and search table: a familiar layout with one distinctive
  element, or a real documented loss; no provocation near price or terms.
- **video-craft 0.5.0:** [hooks and scripts](skills/video-craft/references/hooks-and-scripts.md#generate-from-segment-motivation-and-format)
  adds a trigger step before writing the hook and a Trigger column in the hook
  matrix.
- Three new cases in [scenarios](evals/scenarios.md#shared-attention-trigger-cases).

## frontend-craft 0.35.0 — 2026-12-04

Prototype review release for [`frontend-craft`](skills/frontend-craft/SKILL.md):
the skill now ships the review control instead of only describing one.

- New browser script [`review-dock.js`](skills/frontend-craft/scripts/review-dock.js)
  (no dependencies): a floating review dock for prototypes that stay the
  top-level page. Collapsed it is a small bubble showing the position (n/N)
  that reserves no space; it drags to either side and remembers the place.
  Expanded it shows the story step with what to evaluate, previous/next,
  the story and state pickers, theme, and the real viewport size with the
  layout it maps to. Left/Right move, Escape collapses and `.` hides it. Real
  controls in the prototype can call `ReviewDock.goTo()` so clicking the actual
  button advances or rewinds the story. It does nothing inside a frame.
- [Review states top-level](skills/frontend-craft/references/reuse-consistency.md#review-states-top-level)
  now directs agents to wire the bundled dock from the declared states rather
  than write an overlay per prototype, explains why a bar pinned to the top or
  bottom is not acceptable (it covers the screen's own header or actions, or
  changes full-height, sticky and fixed layout), records that a `showModal()`
  dialog makes the dock inert, and moves viewport changes outside the page:
  resize, responsive mode or browser-tool device emulation
  (`orca set device`), with the size read back because emulation can reset on
  reload.
- The prototype gallery eval scenario and the routing row expect the bundled
  dock. `scripts/validate_package.py` requires the new file and
  `scripts/test_skill_scripts.mjs` gains five tests for its pure core.

## content-ops 0.1.0 — 2026-12-03

Initial release of [`content-ops`](skills/content-ops/SKILL.md), a standalone
skill for supervised-to-autonomous content operations that interoperates cleanly
with `frontend-craft` (commercial brief/pages) and `video-craft` (video exports,
never publishing). Also updates [`shared/manifest.json`](shared/manifest.json)
so all three skills sync shared [`copywriting.md`](shared/copywriting.md) and
[`offer-brief.md`](shared/offer-brief.md).

- [Autonomy and governance](skills/content-ops/references/autonomy-and-governance.md):
  niche/channel automation risk assessment, graduated autonomy state machine
  (`L0 -> L1 -> L2`) with written L2 allowlist contracts, quantitative promotion
  criteria, automatic instant demotion and a permanent Hard Human Gate (never
  `L2` for YMYL/clinical/financial/legal claims, pricing/terms, crisis
  statements, negative replies, paid spend, bulk sends or deletions),
  cryptographic `approval_hash` binding, deterministic `idempotency_key` with
  crash-recovery reconciliation, immutable `provenance-ledger.json`, fail-closed
  global `KILL_SWITCH`, 4-tier cross-channel crisis freeze and untrusted-data /
  prompt-injection hygiene.
- [Maker-Checker and fact-checking](skills/content-ops/references/maker-checker-and-fact-check.md):
  context-isolated adversarial Maker-Checker ("flags, never edits",
  `max_iterations = 2` human escalation), atomic claim decomposition,
  refute-first verification, quote-to-source fidelity audits, YMYL scientific
  and clinical protocol (CEBM/GRADE linguistic ceiling, DOI/PMID citation and
  retraction verification, eight AI misinformation trap-blockers, mandatory
  credentialed-reviewer sign-off gate) and structured provenance ledgers.
- [Carousels and visual assets](skills/content-ops/references/carousels-and-visual-assets.md):
  five multi-slide carousel narrative architectures, `card_script.json`
  structured slide specs, deterministic rendering with hardened local
  `review.html` staging, automated and multimodal visual QA, anti-homogeneity
  diversity gate (`~60%` concept-distinctness and `Concept × Angle × Awareness`
  matrix), and language-evidence vs. claim-evidence discipline.
- [Channels and distribution](skills/content-ops/references/channels-and-distribution.md):
  Information-Gain Gate, ORB funnel and platform half-lives, commit-to-social
  (`ship-post`) protocol, public no-auth social listening with weighted
  5-dimension triage and author-median outlier scoring, official-API-only
  publishing and channel compliance (newsletters, WhatsApp Business and SMS
  opt-in/quiet-hours guardrails), VOC quote banks and T+24h/T+7d telemetry with
  cross-skill handoffs.
- [Recurring loops and durable state](skills/content-ops/references/loops-and-state.md):
  9-part loop specification, 4-layer architecture and rollout discipline,
  sanitized zero-PII durable state and append-only run logs with circuit
  breakers, one-screen weekly operator digest, session-end learning promotion
  gate and five core loops (`claim-drift`, `content-decay-refresh`,
  `listening-and-outliers`, `weekly-repurposing`, `t24h-t7d-postmortem`).
- New zero-dependency Python stdlib helper
  [`skills/content-ops/scripts/content_ledger.py`](skills/content-ops/scripts/content_ledger.py)
  (`hash`, `verify`, `ledger`, `loop-check`) with unit tests in
  [`scripts/test_content_ops_scripts.py`](scripts/test_content_ops_scripts.py),
  plus shared [copywriting](skills/content-ops/references/copywriting.md) and
  [offer brief](skills/content-ops/references/offer-brief.md) references,
  [sources](skills/content-ops/SOURCES.md) and [LICENSE](skills/content-ops/LICENSE).

## video-craft 0.4.0 — 2026-12-03

Production-craft, opt-in AI/I2V directing, HDR→SDR editing, scripted/DOM-snapshot
demo and 16:9 YouTube packaging release for
[`video-craft`](skills/video-craft/SKILL.md). Video Craft continues to produce
local files and drafts only and never publishes for the user.

- New reference [AI video directing](skills/video-craft/references/ai-video.md):
  strictly opt-in generative video and image-to-video directing with upfront
  cost/budget consent and disclosure gates, "animated poster" still-first
  approval, brand-slots and accent scarcity contracts, shot tables with frame
  pinning, I2V failure-mode QC gates, and deterministic Manim/MapLibre
  alternatives.
- [Editing](skills/video-craft/references/editing.md): HDR to SDR tone-mapping
  and color-tag discipline, optional grading/stabilization/multicam, cut and
  transition invariants, `.otio` and FCPXML NLE interchange, three-capture field
  shooting rule, semantic B-roll pipeline, and active-speaker reframing for
  2-speaker podcasts.
- [Product demos](skills/video-craft/references/demo.md): live Playwright
  scripted recording with step-sync, and DOM-snapshot product films with
  legibility invariants.
- [Long-form 16:9](skills/video-craft/references/long-form.md): 16:9 YouTube
  packaging lock, spoken and text-layer extractability, chapter validator, and
  retention CSV forensics and upload handoff.
- [Captions](skills/video-craft/references/captions.md),
  [motion](skills/video-craft/references/motion.md),
  [audio](skills/video-craft/references/audio.md),
  [web](skills/video-craft/references/web.md),
  [publish checklist](skills/video-craft/references/publish-checklist.md) and
  [rights and disclosure](skills/video-craft/references/rights-and-disclosure.md):
  HTML/CSS caption rendering invariants; `display: none` scene isolation,
  `?t=<seconds>` seek preview, peak-zoom edge-crop checks and shared-machine PID
  hygiene; local open-weight opt-in TTS notes and mandatory human audio
  ear-check rules; hero video measurement invariant; hardened local HTML review
  sheet; API-key chat-paste safety rule; and synced shared
  [copywriting](skills/video-craft/references/copywriting.md) voice and
  claim-drift updates.

## frontend-craft 0.34.0 — 2026-12-03

Commercial operations, paid acquisition auditing, AI-era SEO/discovery,
conversion tracking, pricing/churn rigor and repo security validation release
for [`frontend-craft`](skills/frontend-craft/SKILL.md).

- New reference [paid ads](skills/gtm-craft/references/paid-ads.md):
  separating audit health from evidence coverage (`>=80%` graded / `60–79%`
  provisional / `<60%` decline to score), hard stops and reversible-change
  protocol (no cross-window summing, no invented negatives, no mechanical CPA
  pause rules), search/paid data reading without false conclusions, weekly
  operating check with 4-call decision protocol, and channel mechanics /
  paid-to-landing alignment.
- [Technical SEO](skills/frontend-craft/references/technical-seo.md):
  programmatic SEO defensibility and anti-thinness, AI visibility ladder and
  source-mix classification, answer accuracy audit and claim ledger, agent
  readiness (*Find, Read and Act*), multi-engine indexing and docs audits,
  ranking/title-rewrite triage, and three-pass launch and migration cutover.
- [GTM measurement](skills/gtm-craft/references/gtm-measurement.md),
  [GTM automation](skills/gtm-craft/references/gtm-automation.md) and
  [experimentation](skills/gtm-craft/references/experimentation.md):
  conversion tracking audit, click-ID chain and discrepancy triage, measurement
  paradigms and first-party identity stitching; RevOps collision, recycling and
  pipeline hygiene; triggered-exposure denominators, power/duration math,
  closed-window pending cohorts and ASA-grounded p-value / no-extension rules.
- [Positioning and distribution](skills/gtm-craft/references/positioning-distribution.md),
  [landing pages](skills/frontend-craft/references/landing-pages.md),
  [growth and sales](skills/gtm-craft/references/growth-sales.md) and
  [imagery](skills/frontend-craft/references/imagery.md): strategic portfolio
  gates, competitive asset audits and review mining, slow AI-era repositioning,
  product-embedded virality/affiliate economics, engineering-as-marketing gates
  and FTC/review-platform compliance; competitor/alternative pages with public
  claim evidence discipline; guarantee taxonomy and customer-research bias
  guardrails; and concise raster prompt / style-reference batching and mobile
  feed legibility checks.
- [Monetization](skills/gtm-craft/references/monetization.md),
  [pricing economics](skills/gtm-craft/references/pricing-economics.md),
  [activation](skills/gtm-craft/references/activation.md),
  [checkout](skills/frontend-craft/references/checkout.md) and
  [retention](skills/gtm-craft/references/retention.md): two-axis pricing
  page audits and staged price-increase rollouts; payback edge cases and
  structured pricing research methods; onboarding-coordinated lifecycle emails;
  phone/SMS/WhatsApp opt-in contract; and cancel-flow structure, involuntary
  churn recovery, missing-data-safe account health scoring and win-back gates.
- Shared [copywriting](shared/copywriting.md) (synced across all three skills):
  evidence-derived brand voice constraint tables (`Means` / `Doesn't mean`),
  situation-specific tone modulation, brand word lists with reasons, winning-copy
  override rule, structural anti-synthetic signals, and translating shipped
  changes while catching claim drift.
- Repo validation ([`scripts/validate_package.py`](scripts/validate_package.py)):
  adds `check_hidden_content` to scan skill files for hidden/concealed content
  hazards alongside existing metadata, link, reachability and shared-sync
  checks.

## frontend-craft 0.33.0 — 2026-12-03

Adds imperative animation lifecycle and scoping rules, FLIP layout-state
transitions, split-text animation accessibility and reflow hygiene, per-event
tween reuse, conditional JS scroll-trigger traps, and optional GSAP companion
notes to [motion](skills/frontend-craft/references/motion.md), informed by a
review of [`greensock/gsap-skills`](skills/frontend-craft/SOURCES.md#imperative-animation-lifecycle-split-text-and-scroll-triggers).
No changes to `video-craft`.

- [Implement the smallest mechanism](skills/frontend-craft/references/motion.md#implement-the-smallest-mechanism):
  client-only imperative setup (never during SSR), root-scoped selectors rather
  than global queries across sibling instances, reverting inline styles and
  triggers on unmount/dependency updates with event-handler animations bound to
  the same cleanup scope (`useGSAP` / `gsap.context` + `ctx.revert()` +
  `contextSafe`), FLIP (*First, Last, Invert, Play*) for layout-state
  transitions, and pairing fade-out with `visibility: hidden` (`autoAlpha: 0`),
  `inert` or `hidden` so invisible controls never stay clickable or focusable.
- [Handle interruption and alternatives](skills/frontend-craft/references/motion.md#handle-interruption-and-alternatives)
  and [diagnose dropped frames](skills/frontend-craft/references/motion.md#diagnose-dropped-frames):
  property-scoped overwrite handling and stacked `from()`/`fromTo()` eager
  initial-state pitfalls (`immediateRender`), auto-reverting responsive and
  `prefers-reduced-motion` match-media scopes (`gsap.matchMedia()`), and
  reusing a single updatable interpolator (`gsap.quickTo()` or a persistent
  motion value) instead of spawning a new tween on every `pointermove` or
  `scroll` tick.
- [Imperative scroll triggers](skills/frontend-craft/references/motion.md#imperative-scroll-triggers-when-a-project-already-uses-them),
  [split-text animations](skills/frontend-craft/references/motion.md#split-text-animations)
  and [optional GSAP companion](skills/frontend-craft/references/motion.md#optional-gsap-companion):
  top-level-only trigger attachment, never mixing `scrub` and `toggleActions`,
  linear (`ease: "none"`) scrubbed/horizontal container tracks, animating a
  child rather than the pinned wrapper, top-to-bottom ordering/refresh priority,
  post-layout-shift refreshes and stripping debug markers; screen-reader-safe
  split text (`aria-label` + `aria-hidden="true"` or SR-only copy for nested
  interactive nodes), `document.fonts.ready` + resize re-splitting, avoiding
  `text-wrap: balance`/kerning drift and reverting DOM nodes; and stack-neutral
  companion delegation (with a per-project suggestion only when heavy GSAP
  plugin usage is detected, an Optional Companions table in `README.md`, and a
  note that GSAP and all plugins ship free in the public `gsap` npm package).

## video-craft 0.3.0 — 2026-12-03

Major production, visual-craft, frame-by-frame reference analysis and closed-loop
QA upgrade for `video-craft`, combining maintainer production lessons from
`plaaay` with independently authored 2025–2026 AI video workflows. No changes to
`frontend-craft`.

- New reference [visual style catalog](skills/video-craft/references/style-catalog.md):
  ten engine-agnostic, pickable video styles (*Studio 3D Cinema*, *2.5D UI Glass
  SaaS Reveal*, *Editorial Collage*, *Chalk & Blackboard*, *Kinetic Typography*,
  *Flat Vector*, *Archival Documentary*, *Stop-Motion 12 fps*, *Terminal &
  Dev-Tool Diagram*, *Editorial Talking-Head + Cutaway*) with a quick chooser,
  7-field specs, style-frame approval gate and custom `styles/<name>.md`
  extension schema.
- New reference [long-form 16:9](skills/video-craft/references/long-form.md):
  five YouTube/long-form formats, retention visual grammar, chapter-by-chapter
  production with lossless `ffmpeg -f concat -c copy` stitching, Public Domain /
  CC0 archival `CREDITS.txt` provenance and 9:16 vertical spin-offs.
- New local helper script
  [`skills/video-craft/scripts/analyze_video.py`](skills/video-craft/scripts/analyze_video.py)
  (zero pip dependencies, local `ffmpeg`/`ffprobe` only, never fetches URLs):
  `analyze` (rotation-aware `ffprobe`, flash-debounced cuts, `blackdetect`/
  `freezedetect`/`silencedetect`/`ebur128`, labeled overview contact sheet,
  6-frame cut-straddle strips, 12 fps micro-windows, deterministic 8x8 hex
  sampler, optional Whisper speech-pause inference), `compare` (stacked 8-frame
  proportional `compare.jpg` + rhythm tolerance gates) and `qa` (full-stream
  decode, VTT secret/OTP leak scan, duration drift, multi-timestamp `qa_sheet.jpg`
  with optional 9:16 safe-zone guides and 0.2 s `motion-delta.jpg`).
- [Style guide](skills/video-craft/references/style-guide.md) and
  [workspace](skills/video-craft/references/workspace.md): curated browser-only
  reference galleries, two-pass Triage -> Micro-Slice frame analysis, structured
  Motion Spec, disable-defaults checklist, honest limits, closed-loop
  reference-vs-output comparison, reusable Style Pack schema, optional
  `CHANNEL_BIBLE.md`, character/series continuity sheet and shipped-feature
  truthfulness audit ("Only what is live").
- [Motion](skills/video-craft/references/motion.md),
  [product demos](skills/video-craft/references/demo.md) and
  [storyboard](skills/video-craft/references/storyboard.md): studio craft rules
  ("zero HTML look" Pause Test, damped springs, reading-hold math, 60–80 ms
  early kinetic type, lighting-world continuity, style-frame + single-draft
  approval gates), five visual grammar archetypes, optional deterministic
  Three.js WebGL craft, battle-tested HyperFrames/SVG production gotchas, 3x DPR
  scripted UI capture, 2.5D staging and curved human cursors, color-matched
  2–4 s B-roll cutaways, compact 30 s 7-act and 10–15 s 3-act formats,
  word-anchored timing, A/B hook compilation and 3-file multi-language dubbing.
- [Audio](skills/video-craft/references/audio.md),
  [captions](skills/video-craft/references/captions.md),
  [hooks and scripts](skills/video-craft/references/hooks-and-scripts.md) and
  [rights and disclosure](skills/video-craft/references/rights-and-disclosure.md):
  lookahead sidechain ducking, multi-section music crossfading, calibrated
  micro-SFX (`-12` to `-18 dB` clicks, 2–4 frame pre-cut whooshes, `adelay` +
  `amix=normalize=0`, local pure-FFmpeg procedural SFX), optional beat/onset
  cue sheets, opt-in synthetic audio workflow (consent, budget gate, Keychain
  hygiene, by-ear brand pronunciation + STT caveat), pre-narration spoken-script
  linter and post-narration script-vs-audio Whisper diff, quantitative script
  sizing and skeptic-character objection structure.
- [Editing](skills/video-craft/references/editing.md) and
  [publish checklist](skills/video-craft/references/publish-checklist.md):
  presenter rough-cut heuristics (last retake wins, alternating 100%/110%
  punch-ins, post-cut duplicate-phrase check), Messaging/WhatsApp `< 10 MB`
  preset (`720p` + light `hqdn3d` + 2-pass), and 3-tier closed-loop visual QA
  (full-stream decode, VTT leak scan, event-anchored stills, 0.2 s motion-delta
  pair, device-mask corner check, independent read-only reviewer pass,
  stale-approval invalidation and side-by-side HTML review sheet).

## frontend-craft 0.32.0 — 2026-12-03

Adds real-brand truth and SSRF-safe extraction, visitor-job page anatomy,
redesign depth granularity with an optional zero-dependency parity helper,
tiered review and hero-first/fresh-context critique protocols, Material Ask
handoffs, and targeted CSS, scroll-driven motion, font-loading, Tailwind v4,
imagery, dark-mode and chart craft upgrades, informed by a review of
[`Hallmark`](skills/frontend-craft/SOURCES.md#real-brand-truth-redesign-parity-and-craft-upgrades).

- [Landing pages](skills/frontend-craft/references/landing-pages.md) and
  [commercial visuals](skills/frontend-craft/references/commercial-visuals.md):
  real-brand truth protocol (never theme a real brand from memory; shallow
  SSRF-safe extraction treating fetched bytes as untrusted data), visitor-job
  page anatomy (closing on the job rather than default email capture, base vs
  material-gated sections), three-question line test, content-stating headings,
  the four-rung surface ladder, section mass/squint checks, grid orphan/pricing
  alignment and positive alternatives to reflexive eyebrows.
- [Review](skills/frontend-craft/references/review.md),
  [learn from corrections](skills/frontend-craft/references/learn-from-corrections.md)
  and optional helper
  [`scripts/check-redesign-parity.mjs`](skills/frontend-craft/scripts/check-redesign-parity.mjs):
  declared redesign depth (`polish` / `restyle` / `full`), hard vs soft parity
  inventory and snapshot/compare script, mandatory "What did the old page do
  better?" check, `Floor` / `Default` / `Finish` finding tiers with
  repeated-waiver house-rule escalation, optional hero-first checkpoint and
  expanded fresh-context visual review (`recapture` / `rebuild` / `fix` / `ship`,
  blind comprehension and anti-dilution closing line), plus concrete browser/DOM
  checks (focus/control/pixel-behind contrast, occlusion, mobile content loss,
  control wrapping, HTTP `>= 400` font/CSS capture validity).
- [Interaction and accessibility](skills/frontend-craft/references/interaction-accessibility.md),
  [shared UI patterns](skills/frontend-craft/references/shared-ui-patterns.md),
  [reuse and consistency](skills/frontend-craft/references/reuse-consistency.md)
  and [security](skills/frontend-craft/references/security.md):
  `overflow-x: clip` vs `hidden`, `width: 100%` vs `100vw`, sticky
  `scroll-padding-top`, clickable-control wrap degradation order, >=3:1 WCAG
  1.4.11 input borders, constant `border-width` and inset focus rings,
  unconnected-form honesty (no fake success), native `<dialog>` centering,
  silent success and settled search/counter/command-palette feedback, Tailwind
  v4 `@theme` and shadcn/ui token footguns, preview-only forced-state classes,
  and untrusted external design-doc / SSRF hygiene.
- [Motion](skills/frontend-craft/references/motion.md),
  [imagery](skills/frontend-craft/references/imagery.md),
  [visual details](skills/frontend-craft/references/visual-details.md),
  [performance](skills/frontend-craft/references/performance.md) and
  [charts](skills/frontend-craft/references/charts.md):
  CSS scroll-driven animation pitfalls (static-first, shorthand reset, sticky +
  `view-timeline`, linear scrub), WCAG 2.2.2 >5s loop controls, no-JS `.js`
  reveal safety, `0 ms` tooltip keyboard focus, no memory-guessed image URLs
  and stock-site ToS limits, CDP local desktop capture, inset-hairline capture
  framing, medium-lock anti-downgrade, anti-placeholder-wall and Material Ask
  handoff, directional scrims and pale-subject duotone checks, `font-synthesis:
  none` and metric-matched font fallbacks, display tracking/icon-grid craft,
  dark-mode cascade/photo-well/texture hygiene, small multiples and "text never
  wears the data colour".

No changes to `video-craft`.

## frontend-craft 0.31.0 — 2026-12-03

Adds frontend security boundaries, behavior-first backend handoffs, risk-layered
testing and validation-fix discipline, pre-implementation design intake and
token mapping, explicit review modes, safe dead-code cleanup and targeted craft
refinements across existing references, informed by a review of
[`bovinphang/frontend-craft`](skills/frontend-craft/SOURCES.md#engineering-boundaries-security-handoff-verification-and-craft-refinements).

- New reference [frontend security and client boundaries](skills/frontend-craft/references/security.md):
  server-owned authorization, untrusted HTML/URL/open-redirect guards,
  browser-storage selection (`httpOnly` cookies vs `localStorage`/`sessionStorage`/`IndexedDB`),
  CSP/CSRF/upload/ReDoS/third-party script hardening, runtime-path dependency
  triage and static-versus-live evidence limits.
- New reference [backend handoff](skills/frontend-craft/references/backend-handoff.md):
  domain-level UI display, action, non-happy state, rule and open-question
  handoffs without prescribing uncontracted endpoints, DTOs or database schemas.
- New reference [frontend verification and testing](skills/frontend-craft/references/verification-testing.md):
  risk-layered unit/component/E2E testing, accessible queries before `data-testid`,
  anti-flake and visual-baseline hygiene, no production real-money E2E,
  dependency-ordered validation fixes (`lint → typecheck → tests → build → E2E`),
  anti-silencing rules and a three-strike stop rule.
- [Reuse and consistency](skills/frontend-craft/references/reuse-consistency.md#implement-from-a-design-and-map-tokens):
  pre-implementation design source hierarchy, rejection of lossy mockup
  artifacts, `Matched`/`Unmatched`/`Proposed new token` mapping and pre-edit
  implementation plans paired with post-build binding comparison.
- [Review](skills/frontend-craft/references/review.md) and
  [shared UI patterns](skills/frontend-craft/references/shared-ui-patterns.md#remove-dead-components-and-styles-safely):
  explicit Change, Targeted and Broader review modes, root-cause deduplication,
  mode-matched verdicts, the legacy migration rule (never change architecture,
  UI behavior and APIs simultaneously), and `Safe`/`Caution`/`Danger` dead
  component/style cleanup in verified batches.
- Targeted refinements across existing guides:
  - [Interaction and accessibility](skills/frontend-craft/references/interaction-accessibility.md):
    complex form mechanics (`422` backfill, debounced async validation,
    `FormData` uploads, stable row IDs, large-form granularity), container
    queries vs viewport breakpoints, mobile data-dense retention, portrait/landscape
    orientation checks, i18n catalog hygiene and offline/service-worker safety.
  - [Components](skills/frontend-craft/references/components.md): six-bucket
    state ownership matrix, SSR per-request isolation, render-crash vs API error
    layering, centralized runtime response validation, HTTP status action mapping
    (including `401` single-flight refresh) and upload/real-time transport choices.
  - [Performance](skills/frontend-craft/references/performance.md) and
    [performance audits](skills/frontend-craft/references/performance-audits.md):
    symmetrical resource and Canvas/WebGL cleanup, Web Worker offloading,
    virtualization mechanics, bundler-versus-typecheck note and SSR hydration /
    server-client boundary hygiene.
  - [Motion](skills/frontend-craft/references/motion.md),
    [imagery](skills/frontend-craft/references/imagery.md) and
    [design systems](skills/frontend-craft/references/design-systems.md):
    WCAG 2.3.1 three-flash ceiling, single motion owner per element, heavy
    runtime lazy-loading, reveal-rhythm restraint and SVG animation craft;
    four-mode asset routing (including Hybrid) and non-destructive edit
    invariants; Storybook/preview decorator and variant-matrix hygiene.
- Maintainer tooling: `evals/trigger-queries.json` trigger/route boundary
  evals and `python3 scripts/validate_package.py --audit` budget and overlap
  reporting.

## video-craft 0.2.0 — 2026-12-03

- New reference [recordable 16:9 web presentations](skills/video-craft/references/web-presentation.md):
  input triage (article, ready script, topic-only), beat-to-step visual
  relationships, fixed 16:9 overflow-hidden stage, chapter-one style-anchor
  approval gate, hidden recording chrome, manual and auto-timed modes,
  provider-neutral audio and ~10-second sample-capture verification.
- Routed in [video-craft `SKILL.md`](skills/video-craft/SKILL.md) with
  provenance recorded in [video-craft `SOURCES.md`](skills/video-craft/SOURCES.md).

## frontend-craft 0.30.0 — 2026-11-28

Animation performance moves from a diagnosis read after a stutter to a budget
applied while the animation is written.

- New section [build inside the frame budget](skills/frontend-craft/references/motion.md#build-inside-the-frame-budget):
  five decisions before writing an animation (property, driver, count, moment,
  surface). A row that cannot pass is measured or reported as a risk. The
  [delivery checklist](skills/frontend-craft/references/build-verification.md#check-a-build-before-delivery)
  and the motion row of the routing table point at it.
- [Dropped frames](skills/frontend-craft/references/motion.md#diagnose-dropped-frames)
  gains four causes: renders around an open or close (a drawer that renders
  several times as it moves), layout read after a write, scroll-linked work on
  the main thread and paint on every frame. A `backdrop-filter` surface over or
  under moving content joins expensive filters, and layer count joins the cost
  that grows with content.
- The same section names three ways to confirm, strongest first: a real phone,
  the Performance panel with CPU throttling, and a frame sampler for a scripted
  browser, with its limit stated. Reports say how each finding was confirmed.
- [Translucent surfaces](skills/frontend-craft/references/visual-details.md#translucent-surfaces),
  continuous decoration and the recipe table point at the budget.

No changes to `video-craft`.

## frontend-craft 0.29.0 — 2026-11-28

Behavior of layered and composite controls, written from WCAG, the WAI-ARIA
Authoring Practices and primitive documentation, plus a second pass over
[recorded sources](skills/frontend-craft/SOURCES.md#layered-controls-and-interaction-details).

- New section [layers and composite controls](skills/frontend-craft/references/interaction-accessibility.md#layers-and-composite-controls):
  a committing press acts on release; content shown on hover or focus is
  dismissible, hoverable and persistent; a tooltip is a last resort; hover-card
  delays; the pointer path into a submenu and its arrow keys; typeahead and the
  active item in view; one dismissal closes one layer, decided from where the
  press started; a scrim only on a modal layer; spinbutton keys on a stepper.
- [Announcement priority](skills/frontend-craft/references/interaction-accessibility.md#choose-announcement-priority):
  a toast holding the only copy of an error or the only path to an action stays
  until dismissed, and three causes of missing or duplicate toasts are named.
- [Unavailable actions](skills/frontend-craft/references/interaction-accessibility.md#unavailable-actions):
  a press on an `aria-disabled` control gets an answer.
- [Layout](skills/frontend-craft/references/interaction-accessibility.md#layout-typography-and-color):
  sizes that hold text use `rem` or `em`.
  [Mobile web](skills/frontend-craft/references/interaction-accessibility.md#mobile-web):
  `overscroll-behavior-x` on horizontal scrollers, and an installed web app
  supplies its own way back.
- [Motion](skills/frontend-craft/references/motion.md): a CSS stagger needs a
  backwards fill mode; no mount entrance on rows of a virtualized list; a press
  on a control inside a draggable surface belongs to the control; text selection
  is suppressed during a drag; a drag still tracks the pointer under reduced
  motion.
- [Worst-case value shapes](skills/frontend-craft/references/review.md#worst-case-value-shapes):
  name suffixes and particles, an empty title, a long compound word, a longer
  translation, a negative amount, compact counts, a dozen tags, a raw error
  message and right-to-left mirroring.

No changes to `video-craft`.

## frontend-craft 0.28.0 — 2026-11-27

A refresh against the upstream sources recorded in
[SOURCES.md](skills/frontend-craft/SOURCES.md#upstream-refresh).

- [Generated-interface defaults](skills/frontend-craft/references/review.md#check-generated-interface-defaults)
  gain two rows: a colored stripe on one edge of a card, row, quote or alert,
  and an arrow after the text of every link or button. Both keep the cases that
  carry meaning. The CTA row of
  [generated marketing defaults](skills/frontend-craft/references/landing-pages.md#question-generated-marketing-defaults)
  points at the arrow rule.
- [Screen repair](skills/frontend-craft/references/review.md#repair-a-generated-looking-screen)
  repairs proof and announcement elements instead of removing them quietly: an
  unverifiable claim goes to the owner, and invented content comes out with the
  report asking for the real input.
- [Forms and feedback](skills/frontend-craft/references/interaction-accessibility.md#forms-and-feedback):
  the submit control stays enabled before submission, an error clears when its
  field passes, and Enter does not submit during an input-method composition.
  [AI interfaces](skills/frontend-craft/references/ai-interfaces.md) points at
  the Enter rule.
- New section [interactive maps](skills/frontend-craft/references/charts.md#interactive-maps):
  attribution, a text alternative, keyboard and drag-free navigation, encoding,
  safe popup content, clustering and camera motion.
- [Motion](skills/frontend-craft/references/motion.md): continuous decoration
  pauses off screen and in a hidden tab; each pair in a shared-element move
  has its own id, with no `initial` or `exit`; actions revealed by a drag
  stay `inert` until visible; `will-change` changes the containing block and
  stacking of the element.
- Corrected in motion: only `transform` and `opacity` are relied on to skip
  layout and paint (`filter`, `clip-path` and `background-color` are measured
  first), and the sentence that let the velocity's sign alone decide between
  commit and return is removed; the projected rest position decides.
- [Outbound](skills/gtm-craft/references/outbound.md): Austria and Italy
  join Germany as consent-required for cold business email, from a secondary
  source; subprocessor and DPA pages, team-shape gaps and podcast appearances
  join the signals, each with its own rules.

## frontend-craft 0.27.6 — 2026-11-20

- [Mobile web](skills/frontend-craft/references/interaction-accessibility.md#mobile-web)
  gains rows for the software keyboard covering the primary action: free space
  shrinks first, then only the content scrolls, and the action stays visible
  without the screen sliding up (`interactive-widget=resizes-content` with
  `100dvh` on Android, a column tracking `visualViewport` on iOS, which ignores
  that value). Further rows cover the right phone keyboard per
  field (`type`, `inputmode`, `enterkeyhint`, `autocomplete`), `autofocus` on load,
  scroll behind sheets, Back closing the top layer, edge gestures, landscape text
  inflation and native pickers. Safe areas now cover landscape sides.
- New subsection [mobile principles that carry to native apps](skills/frontend-craft/references/interaction-accessibility.md#mobile-principles-that-carry-to-native-apps):
  keyboard as layout, input keyboards and autofill, Back order, system edges,
  thumb reach, press feedback, interruptions and target sizes. Native platform
  APIs stay out of scope.
- The [viewport sweep](skills/frontend-craft/references/build-verification.md#sweep-a-page-across-viewports)
  checks bottom actions against the keyboard in code and lists the open keyboard
  as not checked, since emulation never opens it.

## frontend-craft 0.27.5 — 2026-11-19

- Copy-only cleanup now traces status cues to their data and distinguishes decorative
  labels from scope or sequence. Chart cleanup preserves comparison periods and
  interactive legends. See [content restraint](skills/frontend-craft/references/interaction-accessibility.md#content-restraint).

## frontend-craft 0.27.4 — 2026-11-16

- New subsection in [prototype with production components](skills/frontend-craft/references/reuse-consistency.md#review-states-top-level):
  review states top-level. Element-level annotation tools (browser annotators,
  DevTools pickers, Orca's Annotate) cannot reach elements inside an iframe, so
  every prototype state now opens on its own at a stable URL (prototype, state,
  theme, density, story step); the iframe gallery stays for size comparison.
- Top-level review overlay: a small collapsible pill with position, title and
  previous/next through story steps or states (also ←/→ outside text fields),
  expanding to the step's story, what to evaluate, a state picker and theme and
  input toggles; hidden inside the gallery frame. It shows the current width, its
  layout and the preset widths and asks the reviewer to resize, since the viewport
  cannot be emulated without a frame.
- Feedback loop: read the batch (`orca tab annotations --page <id> --json` or a
  pasted list with selector, intent, text and note), answer every item, apply the
  changes and re-inspect each state top-level; the agent cannot run the
  reviewer's annotation UI, so it does not claim annotation works unconfirmed.
- One routing row in `SKILL.md` and one new scenario.

## frontend-craft 0.27.3 — 2026-11-13

- [Performance audits](skills/frontend-craft/references/performance-audits.md#inspect-production-bundles)
  gain a preload-on-intent check: start a deferred view's chunk on hover, focus or
  touch start (router preload first), then confirm no fallback flashes on the warm
  path.
- React note for projects that render `React.lazy` themselves: an earlier preload
  still suspends once on first render, and React can hold the reveal up to 300 ms
  after a fallback. Render the loaded module directly or open the view in a
  transition. Pinned to React's source; provenance in `SOURCES.md`.

## frontend-craft 0.27.2 — 2026-11-13

- New routed method in [review](skills/frontend-craft/references/build-verification.md#sweep-a-page-across-viewports):
  a viewport sweep for "review this page on every screen size", small viewports and
  overlapping or cut elements. Widths come from the page's own breakpoints plus the
  edges; a visitor-style scroll mounts lazy content; one in-page script measures
  overflow, clipped or overlapping text, small text and touch targets in every
  same-origin frame; captures are read by a reviewer.
- Triage into fix, record or dismiss, and prove a suspicious finding at the state a
  visitor sees before fixing it (sticky header, mid-transition and nav-highlight
  artefacts). One sweep, one fix batch, one confirming round; the report lists
  fixed, recorded, dismissed and not checked, naming the engine.
- One new routing row in `SKILL.md` and one new scenario.

## frontend-craft 0.27.1 — 2026-11-13

- [Learn from corrections](skills/frontend-craft/references/learn-from-corrections.md)
  now targets the product's UI standard, read before creating a new page,
  component or concept. A long landing-page run had proposed 14 rules and 6
  questions, 6 of them decisions about that page.
- Filter: skips corrections about the content, structure or story of the surface
  under work, even when they repeat across its sections, and keeps only rules that
  would change an unrelated screen (a settings form, a dashboard tile). Copy counts
  only as a recurring UI wording pattern.
- Scope: when the user names the kind of learning wanted, it collects at that
  level first and lists other categories in one Skipped line.
- Report: leads with repeated corrections, soft cap of about eight rules, at most
  three questions with inferred reasons batched into one yes/no.
- Read side: proposes the pointer for design and build agents to read the rules
  before designing a page, component or concept and stay within them.
- One new scenario.

## frontend-craft 0.27.0 — 2026-11-12

- New reference, [learn from corrections](skills/frontend-craft/references/learn-from-corrections.md):
  turns the corrections a user made in a session (explicit corrections, silent
  edits to files the agent wrote, repeated nudges, reverts and confirmed
  non-obvious choices) into rules with their reasons. It filters one-offs, picks
  the class level, never invents a reason, prefers a lint or token check over a
  sentence, writes to the project's existing owner docs before a root
  `DESIGN.md`, and writes nothing until the user approves. A prune mode cleans up
  existing rules. Copy and tone corrections are in scope.
- Invocation: a routing row for explicit requests ("learn from my corrections",
  "record my taste", prune), and one line in "Before delivery" that lets the agent
  offer it once per session when worthwhile corrections exist; it never runs
  unasked. The description adds "turn corrections into rules" and stays under the
  limit (1,016 to 1,018 characters).
- Adapted from Emil Kowalski's `learn-taste` skill (MIT); notice in
  `licenses/emilkowalski-skills.txt`, required by the package validator.

## frontend-craft 0.26.0 — 2026-11-11

- New reference, [outbound](skills/gtm-craft/references/outbound.md), closing
  the gap before "reached prospects". It covers building a prospect list from the
  ICP (account fit, persona and buying trigger kept separate, sourced and dated
  signals with freshness windows, tiering by effort, small samples treated as a
  hypothesis), a first-customer method from public demand signals, a five-part
  reason to reach out in which every claim about the prospect is verifiable, cold
  email plays, structure, cadence, stop rules and reply handling, LinkedIn outreach
  and its automation-ban risk, deliverability (domains, SPF, DKIM, DMARC, warm-up,
  volume, bounce hygiene, with provider requirements dated 2026-11-11),
  compliance (CAN-SPAM, GDPR and LGPD legitimate interest, opt-out and data
  sourcing, stated as not legal advice with what to verify), consent-first social
  selling, measures by segment and play linked to GTM measurement, and when an
  outreach video belongs, handed to `video-craft` in plain text. Vendor
  benchmarks are labeled as vendor data and there are no tool tables.
- [Growth and sales](skills/gtm-craft/references/growth-sales.md) gains three
  sections: a [buyer business case](skills/gtm-craft/references/growth-sales.md#build-a-buyer-business-case)
  sized to the deal, with every number labeled with the offer brief's labels
  (buyer-supplied, named benchmark, seller-assumed); a
  [deal-risk review](skills/gtm-craft/references/growth-sales.md#review-a-deal-for-risk)
  with flags graded by severity and confidence and an honest "unknown"; and a
  [win-loss method](skills/gtm-craft/references/growth-sales.md#learn-from-won-lost-and-no-decision-outcomes)
  with a six-code scheme, interview questions and a finding-to-action map.
  Pricing economics, positioning and distribution and GTM automation link to them.
- Routing: three new rows (prospecting and outbound, business case, deal risk and
  win-loss); the video row names prospecting clips and points to the outbound
  video section. The description keeps its triggers, adds "prospecting and
  outbound" and stays under the 1,024-character limit (1,017 to 1,015).
- Adapted from Corey Haines' marketingskills (`cold-email`, `prospecting`,
  `sales-enablement`), mbfinotti's sales-skills (`sales-outreach-personalization`,
  `deal-red-flags`, `deal-value-calc`, `sales-account-tiering`) and the
  social-media-skills `social-selling-and-dm` skill (all MIT). The last has a new
  notice in `licenses/`, which `scripts/validate_package.py` now requires.
- `shared/` is unchanged, so `video-craft` is byte-for-byte identical to 0.1.0 and
  needs no release.

## video-craft 0.1.0 — 2026-11-11

- New skill, [video-craft](skills/video-craft/SKILL.md): plan, edit and prepare
  video for Instagram Reels, TikTok and YouTube Shorts, landing-page background
  and hero loops, product demos and prospecting clips. It produces files and draft
  text; the user approves each stage and does all publishing.
- Guided nine-phase workflow (preflight, brief, style guide, ingest and
  transcribe, storyboard, rough cut, motion and captions, audio, render and QA),
  each phase with its tool, reference and approval gate. Installs, the style
  guide, the storyboard, previews and the final render each wait for a yes.
- Fourteen references: [workspace](skills/video-craft/references/workspace.md),
  [style guide](skills/video-craft/references/style-guide.md),
  [storyboard](skills/video-craft/references/storyboard.md),
  [editing](skills/video-craft/references/editing.md),
  [captions](skills/video-craft/references/captions.md),
  [audio](skills/video-craft/references/audio.md),
  [motion](skills/video-craft/references/motion.md),
  [social](skills/video-craft/references/social.md),
  [web](skills/video-craft/references/web.md),
  [demo](skills/video-craft/references/demo.md),
  [hooks and scripts](skills/video-craft/references/hooks-and-scripts.md),
  [social channel](skills/video-craft/references/social-channel.md),
  [rights and disclosure](skills/video-craft/references/rights-and-disclosure.md)
  and [publish checklist](skills/video-craft/references/publish-checklist.md), plus
  the two shared references below.
- Local tools only: FFmpeg, Whisper (mlx-whisper or whisper.cpp) and, for motion
  graphics, HyperFrames. Nothing is installed without consent per item;
  HyperFrames runs with telemetry off, no usage beacon, no runtime install and no
  account. Composition and rendering go to HyperFrames' own skills when installed.
- Platform figures (specs, safe zones, music, labels) carry a check date of
  2026-11-11 and the source; the skill says to re-verify before a delivery.
- Adapted material and its notices: Corey Haines' marketingskills (MIT), Pedro
  Nauck's insta-master (MIT, with its unsourced or outdated claims corrected and
  listed), HyperFrames (Apache-2.0) and the offer-brief sources below. See
  [SOURCES](skills/video-craft/SOURCES.md) and
  [LICENSE](skills/video-craft/LICENSE).
- The skill reads the shared offer brief and copywriting guide; see the
  frontend-craft entry. Without frontend-craft it works on its own.

## frontend-craft 0.25.0 — 2026-11-11

- New shared reference, [offer brief](skills/frontend-craft/references/offer-brief.md),
  consumed by both skills. It recovers the offer, the ICP (account fit), the
  persona (buyer, user, approver), the buying trigger, the current alternative,
  the objections, a proof inventory and the call to action with its destination,
  and keeps ICP, persona and trigger as separate fields. Below roughly 50 closed
  deals the ICP is a hypothesis with an anti-fit list, not a scoring rubric. Every
  number in the proof inventory is labeled buyer-supplied, named benchmark or
  seller-assumed. Rules: claims only from approved sources, internal content kept
  out of customer-facing assets, no invented metrics. Adapted from Corey Haines'
  product-marketing skill (MIT), mbfinotti's sales-icp-definition and
  deal-value-calc (MIT) and Anthropic's create-an-asset (Apache-2.0); notices in
  `licenses/`.
- The marketing-copy guide's brief section now points to the offer brief for
  audience and offer and keeps the claim-inventory table, with provenance labels
  carried over; commercial strategy links the brief from its audience facts. The
  `copywriting.md#commercial-brief-and-claim-inventory` anchor is unchanged.
- Routing: a row for the offer brief, and a row that hands production of video
  assets (social video, landing-page loops, product demos) to the `video-craft`
  skill when installed, while page-integration decisions stay in imagery and
  performance. The imagery guide names video-craft for producing the file.
- `shared/manifest.json` now sends `copywriting.md` and `offer-brief.md` to both
  skills; `scripts/sync_shared.py` writes all four copies.
- `scripts/validate_package.py` also requires each skill's bundled license
  notices (video-craft: five files; frontend-craft: seven).
- The README presents the repository as two skills with an install command for
  each. The skill description is unchanged.

## 0.24.0 — 2026-11-11

- Marketing copy now has its own reference,
  [copywriting](skills/frontend-craft/references/copywriting.md). The "Commercial
  brief and claim inventory" and "Write, edit and refresh marketing copy" sections
  moved out of landing pages into it, with page-specific links turned into
  plain-text pointers so the text stands alone. Landing pages keep a short stub
  that links to it, still own the public redesign contracts and interface checks,
  and every inbound link was retargeted.
- New in that guide, adapted from Corey Haines' marketingskills (MIT): a
  headline menu (outcome, problem, audience, differentiation, proof) for
  generating alternatives rather than filling templates; diagnosing the
  situation first (blank or generic, real voice present, point edit); declined
  claims that name the evidence that would unlock them; and nine structural
  patterns of generated-sounding copy (contrast reveal, negation list, trailing
  pile-on, question then answer, colon reveal, reflexive threes, uniform rhythm,
  abstract subjects, false ranges) as review signals that ask whether the sentence
  carries a supported claim. They are cues, not bans or caps; upstream's
  punctuation bans, frequency caps and word blacklists were left out. Notice in
  `licenses/coreyhaines-marketingskills.txt`.
- Repository mechanism for references that more than one skill needs: `shared/`
  holds the source of truth (not distributed) and `shared/manifest.json` lists the
  consuming skills. `scripts/sync_shared.py` copies each file into
  `skills/<skill>/references/` under a generated-file comment, so each skill still
  installs as an independent folder. Today the only consumer is `frontend-craft`.
- `scripts/validate_package.py` now checks every `skills/*/` directory with the
  same rules, requires each skill's license and sources files (and the helper
  scripts for `frontend-craft`), keeps shared files linking only to other shared
  files, and fails with `run python3 scripts/sync_shared.py` when a copy drifts.
- The skill description is unchanged.

## 0.23.0 — 2026-11-11

- Two optional, read-only Node helpers (no dependencies) now ship in
  `skills/frontend-craft/scripts/`, adapted from Pedro Nauck's ui-craft (MIT,
  notice already bundled): `check-contrast.mjs` reports the WCAG 2.2 ratio with AA
  and AAA verdicts and APCA Lc (APCA-W3 0.0.98G-4g) for hex, `rgb()` and `oklch()`
  pairs, singly or from JSON; `detect-token-drift.mjs` lists raw color literals
  outside token files. Exit 0 pass, 1 failure or drift, 2 bad input.
- Fixed in the adaptation: the APCA low clip (small contrasts reported a positive
  Lc), dropped alpha (a translucent foreground is now composited, a translucent
  background rejected), per-channel `oklch()` gamut clipping (now chroma
  reduction), and drift false positives for comments, URL fragments, id
  selectors and `hsl(var(--x))`-style token use.
- Referenced as optional helpers, never gates, from the dark-theme contrast
  paragraph in visual details, the color and contrast paragraph in interaction
  and accessibility, and the shared UI patterns audit. A project's own lint or
  codegen rule wins.
- `scripts/test_skill_scripts.mjs` (`node --test`) checks both helpers against
  WCAG and published APCA values and a token-drift fixture set. The package
  validator now requires the two scripts.

## 0.22.0 — 2026-11-11

- New [AI and agent interfaces](skills/frontend-craft/references/ai-interfaces.md)
  reference for chat, streaming, autocomplete, generated actions, copilots,
  recommendations and agents: set expectations of capability and limits, make
  invocation, dismissal and correction cheap, design every streaming state
  (pending, partial, stopped, interrupted, failed) without losing input or
  partial output, show sources and reasons, show uncertainty only where it is
  real, give feedback, memory and off controls, and keep streamed content
  accessible without flooding screen readers. It cites Microsoft's Guidelines for
  Human-AI Interaction as the public origin and links the existing async,
  announcement, motion, loading and behavioral-guardrail owners.
- [Design a dark theme](skills/frontend-craft/references/visual-details.md#design-a-dark-theme):
  semantic roles remapped per theme at the token owner, elevation by surface
  lightness, no pure black or white, retuned accents with the hue kept, failing
  color pairs, per-theme focus and disabled tokens, theme-aware assets,
  `prefers-color-scheme` with a persisted choice applied before paint and
  contrast measured per theme.
- Two routing rows. The `SKILL.md` description now names AI interfaces and dark
  themes and stays under 1,024 characters (1,017), trimming "and feedback",
  "or codebase", and shortening "production bundles" to "bundles".
- MIT notice for the adapted ui-craft material from Pedro Nauck's skills, and
  four behavioral scenarios.

Release package checks and remaining limits are recorded in
[the 0.22.0 verification record](evals/verification-0.22.0.md).

## 0.21.0 — 2026-11-11

- [Prototype with production components](skills/frontend-craft/references/reuse-consistency.md#prototype-with-production-components):
  when a project has a component library, concepts render real views from
  shared typed fixtures with declared states. Component prototypes use no raw
  markup; exploratory drafts may, and graduate to component prototypes on
  approval and are deleted. A data-bound container is split into a pure view
  first, prototypes make no network calls, the production build excludes them,
  journeys name edges by the real control text, regions carry stable ids, people
  approve and illustrative data is labeled. It uses the project's own preview
  tool; the package ships no server or script.
- The [binding comparison](skills/frontend-craft/references/build-verification.md#compare-a-render-with-a-binding-design)
  now says a design binds visual language only: content, data, copy, brand marks
  and which controls exist stay with their owners, and a mockup's placeholder or
  omission is never an instruction.
- [Redesign parity](skills/frontend-craft/references/review.md#prove-redesign-parity):
  a redesign of an implemented surface starts as a transcription of current
  anatomy plus labeled deltas, scaled to the change.
- One routing row, MIT notice for the adapted Compozy material and four
  behavioral scenarios.

Release package checks and remaining limits are recorded in
[the 0.21.0 verification record](evals/verification-0.21.0.md).

## 0.20.0 — 2026-11-11

- [Compare a render with a binding design](skills/frontend-craft/references/build-verification.md#compare-a-render-with-a-binding-design):
  a design supplied with the request binds unless the user called it
  inspiration, and approved departures are listed before judging; each state
  the design draws is captured at its pixel size over its scale, never resized;
  a fresh judge sees the design, pictures and departures but not code, diff or
  builder notes; an inventory of `same`/`differs` rows by kind (controls,
  arrangement, copy, drawing, render) is the judgement; undrawn states are
  proven by tests or interaction; the verdict names its commit, with one
  regression-aware second round before what still differs goes to the user.
- Complements, rather than replaces, rendered critique; pictures remain review
  evidence, not automated tests or gate steps.
- One routing row, a link from the changed-interface delivery check, a review
  lens row and six behavioral scenarios.

Release package checks and remaining limits are recorded in
[the 0.20.0 verification record](evals/verification-0.20.0.md).

## 0.19.0 — 2026-11-09

- Break a real component with worst-case data: list every rendered value with
  its source and limit, cover worst-case shapes for people, identifiers,
  numbers, time, media and collections, grade breaks by consequence, and map
  each to a [failure signature](skills/frontend-craft/references/review.md#failure-signatures)
  with its owner-level CSS fix.
- Decide truncation per field (wrap, end, middle, clamp, never for numbers and
  dates) with a way to read the full value; show absolute dates past about a
  week; extend touch hit areas and cancel taps that drift.
- Motion craft: a mechanism ladder with `@starting-style`, entrances from near
  full size with popovers anchored to their trigger and dialogs centered,
  tooltip warm-up and tab-indicator rows, easing chosen by what the element
  does with illustrative custom curves, spring bounce limits, product
  personality and token consolidation, toast timers paused in hidden tabs,
  drag start threshold, momentum projection and velocity-seeded reversal,
  discomfort triggers, `prefers-reduced-transparency` and `prefers-contrast`
  branches, and a slow-motion feel check.
- Visual details: translucent surfaces, line height by size and eased
  overflow fades.
- Reuse: do not hand-roll solved problems, and
  [compare variants](skills/frontend-craft/references/reuse-consistency.md#compare-variants-when-direction-is-open)
  on a named axis, one at a time at full size, when direction is open.
- Two routing rows and six behavioral scenarios.

Release package checks and remaining limits are recorded in
[the 0.19.0 verification record](evals/verification-0.19.0.md).

## 0.18.1 — 2026-11-08

- State once, in [rendered critique](skills/frontend-craft/references/review.md#critique-the-rendered-composition),
  that rendered screenshots are review-time inspection evidence: take them with
  the browser workflow, don't encode them as automated tests or gate steps, and
  follow the project's test contract for automated proof.
- Point the other screenshot and capture instructions in `SKILL.md`, review
  repair, performance, mapping and design systems to that rule.

Release package checks and remaining limits are recorded in
[the 0.18.1 verification record](evals/verification-0.18.1.md).

## 0.18.0 — 2026-11-08

- Coordinate several moving elements as one motion: lead/support/decoration
  roles, together/overlap/sequence/carry relationships, one entrance per
  container, exits removed from layout at once, direction-aware exits and
  interruption checks.
- Diagnose dropped frames by named cause: property cost tiers and cheaper swaps,
  busy-main-thread drivers, per-frame re-renders, inherited custom properties,
  blur cost and `will-change` as the last step, confirmed on a device recording.
- Remove or reduce motion by subtraction, checking hidden start states, code
  that waits on animations, unmount and focus timing and masked layout jumps,
  then cleaning up orphans.
- Split gestures into a 1:1 tracking phase and a velocity-seeded release, with
  distance-or-velocity dismissal, rubber-banding, linked values and linear holds.
- Add mobile web fixes: capability-gated hover, tap highlight, `dvh`/`svh`,
  16 px inputs without disabling zoom, safe areas, overscroll, `touch-action`
  and per-scheme `theme-color`, verified on real hardware.
- Add a public launch-readiness pass: HTTPS canonical origin, a real 404 page,
  per-page titles, descriptions and social previews, the project's own icons,
  placeholder residue, real contact details, owner-supplied legal pages, consent
  only where required, verified conversion events and links to the existing
  form, imagery and mobile owners. Placeholder residue is also a
  generated-interface default.
- Add routing rows and eight behavioral scenarios.

Release package checks and remaining limits are recorded in
[the 0.18.0 verification record](evals/verification-0.18.0.md).

## 0.17.0 — 2026-11-06

- Add a build checklist that runs before building and before delivery: yes/no
  checks for what a change adds or alters, fixed at the shared owner while
  building and reported as findings in reviews; existing problems are reported
  as gaps.
- Animate form conditional reveals (field errors, dependent fields, collapsible
  sections) through the shared primitive, with collapsed content made inert and
  reduced motion instant.
- Require every visible keycap to work through the control's own path and scope,
  registered where a shortcut registry exists; single-key shortcuts follow
  WCAG SC 2.1.4. Add layered Escape and primary-action defaults for multi-step flows.
- Reuse one control for a setting wherever it is edited, with "no limit" and
  off-preset values; give interactive elements hover, active and focus-visible
  states from the design-system control.
- Model the real domain: control by cardinality, type before dependent options,
  server-side enforcement, realistic defaults and direct edits over exceptions.
  Handle next-day and overnight time ranges with one locale clock helper, and
  show whole-entity summaries.
- Add a redesign parity gate: code-derived inventory, side-by-side render and a
  parity table listing removals first.
- Add nine build-time scenarios, including one where a narrow fix must stay narrow.

Release package checks and remaining limits are recorded in
[the 0.17.0 verification record](evals/verification-0.17.0.md).

## 0.16.0 — 2026-11-04

- Add choice-surface guidance for filters, configurators and other surfaces where
  people weigh trade-offs: comparable constraints, outcome previews, zero-result
  recovery, control selection, distributions and decision aids based on real rules.
- Require counts to share the query, scope and authorization of the results they
  promise; treat other products' patterns as precedents to test, not evidence.
- Add a routing row, a review lens and three behavioral scenarios, including one
  where a proposed histogram should be rejected.

Release package checks and remaining limits are recorded in
[the 0.16.0 verification record](evals/verification-0.16.0.md).

## 0.15.0 — 2026-11-02

- Add an on-demand design-system review and creation/evolution workflow within
  the existing `frontend-craft` skill. Ground foundations, semantic roles,
  component/block selection and rules with reasons in real product tasks.
- Reuse existing ownership, audit, mapping and propagation guidance; distinguish
  proposals from implemented contracts and keep ordinary UI edits scoped.
- Add design-system behavioral scenarios and fresh-context routing probes.
- Add an agent-guided screen-repair sequence within the existing review owner:
  preserve a before state, measure role-level drift, state the product brief,
  repair by consequence and verify preserved content and interactions.
- Adapt Enmera's MIT-licensed agent instructions with attribution and the full
  notice; do not integrate its checker, hooks, generator or issue-count targets.

Release package checks and remaining limits are recorded in
[the 0.15.0 verification record](evals/verification-0.15.0.md). Detailed workflow
evidence is in [the design-system validation](evals/design-system-validation.md)
and [the agentic repair validation](evals/agentic-repair-validation.md).

## 0.14.0 — 2026-10-30

- Add subscription-paywall guidance: review the paywall within its surrounding
  flow, restate the user's stated outcome before the price, compare a
  single-action trial paywall against multi-plan choice, show an honest trial
  timeline and per-period price equivalents beside the charged amount, and route
  paywall proof to the landing-page proof rules.
- Treat published paywall case studies as patterns to test rather than expected
  lift; route onboarding paywalls from activation.

Release checks and remaining limits are recorded in
[the 0.14.0 verification record](evals/verification-0.14.0.md).

## 0.13.0 — 2026-10-29

- Add a review table of generated-interface defaults with consequences,
  preferred replacements and justified exceptions, plus a public-page table of
  generated marketing defaults to avoid unless the brief justifies them.
- Classify reviewed regions as acquisition, repeated work, reading or trust, and
  ask each element and screen to justify its existence.
- Verify document-level overflow after fonts load, every supported theme, best and
  worst real records, failing requests and the validity of the measurement
  itself; rank shared owners before page fixes.
- Add a removal test and accumulation count to content restraint, and body
  measure, wrapping and tracking notes to display typography.

Release checks and remaining limits are recorded in
[the 0.13.0 verification record](evals/verification-0.13.0.md).

## 0.12.0 — 2026-10-28

- Add contextual halo-effect, cognitive-load/processing-fluency and peak-end
  guidance, with trust boundaries, validation criteria and research provenance.
- Refine opening-view composition, total task effort, first-impression observation,
  micro-interaction feedback and useful journey endings without prescribing a
  premium aesthetic or mandatory animation.
- Combine review routes by named surface and requested lens. Onboarding reviews
  consult activation guidance and available project philosophy even without
  analytics; delegated reviewers inherit the relevant context and evidence limits.
- Extend behavioral evaluation cases and exercise reference loading separately
  from package validity; consumer installations remain maintainer-controlled.
- Add actionable blocked/limit states, authoritative undo and outcome-aware
  payment recovery within existing owners; preserve real reset policies,
  recoverable work, safe payment reconciliation and private support handoffs.
- Extend scoped journey consistency and end-to-end recovery verification, and
  add evidence-bounded service-recovery guidance without guaranteed trust or
  commercial-lift claims.
- Deepen the visual, motion, memory, recovery and instruction-loading guidance
  with primary research and standards. Separate perception from task performance
  and delayed recall, qualify repeated-failure and baseline comparisons, and
  retain selective loading with source-freshness and host-aware handoffs.

Release checks and remaining limits are recorded in
[the 0.12.0 verification record](evals/verification-0.12.0.md). Detailed authoring,
research and behavioral evidence is in
[the review-routing evaluation](evals/review-routing-validation.md).

## 0.11.0 — 2026-10-27

This release expands optional user-behavior guidance within the existing
behavioral-design owner. Selective loading and existing product contracts remain
authoritative.

- Expand the existing behavioral-design reference with a user behavior and
  decision-making section covering smart defaults, goal gradient, reciprocity,
  the IKEA effect, loss aversion and contrast. Add contextual applications,
  trust boundaries, validation criteria, research provenance and focused routing;
  retain truthful progress, explicit consent, comparable prices and usable exits.

Validation and remaining evidence limits are recorded in
[the 0.11.0 verification record](evals/verification-0.11.0.md). Supplied-context
model probes are not an autonomous-routing benchmark or evidence of usability,
conversion or retention gains.

## 0.10.0 — 2026-10-21

This release expands standalone commercial operations and optional frontend
references. Existing project owners and selective loading remain authoritative.

- Add optional reverse lookup for 91 motion terms, with explicit distinctions
  between visual effects, interaction patterns and rendering/performance concepts.
- Add read-only animation-opportunity discovery with seam coverage, contextual
  proposals and explicit reasons to keep interactions static.
- Cover GTM measurement and engineering through optional bundled references:
  revenue/pipeline metrics, attribution and data quality; enrichment, qualification,
  handoffs, platform selection, agents, integration reliability, cost and internal tools.
- Extend operational routing and correct annual-to-monthly payback units while
  retaining existing commercial evidence, interface and authorization owners.
- Add focused marketing-copy routing and guidance for editing scope, brand voice,
  naturalness and factual refresh, reusing existing claim and public-page owners.
- Add content restraint for redundant copy, duplicated feedback, excessive
  explanation and unnecessary controls, with focused wording and review routes.
- Add an optional performance audit procedure for capability discovery, trace and
  request inspection, delivery policies and production-bundle analysis.
- Extend performance routing without changing field/lab evidence standards,
  accessibility ownership or comparable before/after measurement requirements.

Validation and remaining evidence limits are recorded in
[the 0.10.0 verification record](evals/verification-0.10.0.md). Live CRM/provider
workflows, field performance and fresh-agent evaluations of the new GTM/naming
cases remain untested; no commercial or runtime improvement is claimed.

## 0.9.0 — 2026-10-20

This release expands reusable frontend guidance. Consuming projects update
their installed skill explicitly using the commands in the README.

- Loading states now preserve invariant UI and real control structure, mask
  unresolved values, reserve layout before decorative paint, and verify actual
  pending/ready geometry and readiness.
- Technical SEO and discovery guidance covers initial public HTML, publication
  and canonical contracts, HTTP indexing/cache/error policies, truthful metadata,
  crawlable collections, mobile rendering and search/AI evidence limits.
- Core Web Vitals guidance adds current field targets and metric-specific
  LCP, INP and CLS diagnosis in the existing performance owner.
- Async and collection guidance covers obsolete responses, uncertain mutation
  outcomes, optimistic recovery, sorting scope and explicit bulk selection.
- Interaction guidance adds accessible tables/grids, history and draft recovery,
  and locale-sensitive currency, message, calendar and scheduling contracts.
- Routing, source provenance and evaluation cases extend existing owners.
  The update introduces no runtime dependency or mandatory small-fix workflow.

Validation and evidence limits are recorded in
[the resilience evaluation](evals/resilience-validation.md) and
[the 0.9.0 verification record](evals/verification-0.9.0.md).
Existing reported product tile, price and reservation-alternative mismatches
remain open until their actual fixes are verified.

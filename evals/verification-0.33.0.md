# Frontend Craft 0.33.0 verification

Scope: imperative animation scoping and teardown, FLIP layout-state transitions,
visibility and hit-testing coherence, interruption overlap and match-media
auto-revert, per-event tween reuse, conditional JS scroll-trigger traps,
split-text accessibility and font/resize hygiene, and optional GSAP companion
routing in [motion](../skills/frontend-craft/references/motion.md), with
provenance and exclusions in
[SOURCES.md](../skills/frontend-craft/SOURCES.md#imperative-animation-lifecycle-split-text-and-scroll-triggers).
`video-craft` is unchanged.

## Source review and scope boundary

All eight skills in `greensock/gsap-skills` (`aed9cfd3277740755f6bfc1155c7aa645403b760`,
MIT) were inspected on 2026-12-03 (`gsap-core`, `gsap-timeline`,
`gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`,
`gsap-performance`, `gsap-frameworks`). Only library-agnostic craft concepts
and high-frequency imperative-engine failure modes were independently expressed
in `motion.md`.

Deliberately excluded to preserve Frontend Craft's contracts:

- Defaulting to GSAP when no library is specified (conflicts with the
  [smallest-mechanism ladder](../skills/frontend-craft/references/motion.md#implement-the-smallest-mechanism)).
- Proactive `will-change: transform` on animating elements (conflicts with the
  diagnosed [layer hand-off](../skills/frontend-craft/references/motion-tuning.md#diagnose-dropped-frames)
  rule).
- Scroll hijacking (`ScrollSmoother` / `scrollerProxy`) as a general pattern.
- GSAP API syntax tables, `gsap.utils.*` catalogs, plugin option tables and
  framework boilerplate (left to an optional `greensock/gsap-skills` companion
  or official documentation).

## Automated package checks

- `python3 -I scripts/validate_package.py --audit`: validates frontmatter,
  description length, SKILL.md line budget, internal relative links and heading
  anchors, shared-file sync, trigger-query integrity and required notices.
- `node scripts/test_skill_scripts.mjs`: verifies existing `frontend-craft`
  helper scripts remain unaffected.

## Limits

This verification checks package integrity, anchor validity and alignment with
the inspected upstream source and existing Frontend Craft rules. No live
browser, screen-reader or device-frame probe was run against the new scenario
in [scenarios.md](scenarios.md), and no comparative benchmark against 0.32.0
was executed.

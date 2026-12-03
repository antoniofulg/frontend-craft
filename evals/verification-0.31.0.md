# Release 0.31.0 verification: frontend-craft 0.31.0 and video-craft 0.2.0

Date: 2026-12-03. Scope: `frontend-craft` 0.31.0 (client security boundaries,
backend handoff, frontend verification and testing, pre-implementation design
intake and token mapping, review modes, safe dead-code cleanup and targeted
refinements to existing references), `video-craft` 0.2.0 (recordable 16:9 web
presentations), trigger-boundary eval data (`evals/trigger-queries.json`) and
`scripts/validate_package.py --audit`. Tags: `v0.31.0` for `frontend-craft` and
`video-craft-v0.2.0` for `video-craft`.

## Included coverage

- `skills/frontend-craft/references/security.md`: server-enforced authority,
  HTML/URL/open-redirect guards, browser-storage selection and lifecycle,
  CSP/CSRF/upload/ReDoS/third-party script hardening, runtime-path dependency
  triage and static-versus-live evidence boundaries.
- `skills/frontend-craft/references/backend-handoff.md`: behavior-first UI
  requirements in domain language covering display/query needs, user actions,
  non-happy states, domain rules and separate open questions/decision log
  without prescribing uncontracted endpoints or schemas.
- `skills/frontend-craft/references/verification-testing.md`: risk-based test
  layering, accessible queries before `data-testid`, anti-flake and
  visual-baseline stabilization, no production real-money E2E, dependency-ordered
  validation repairs, anti-silencing rules and a three-strike stop rule.
- `skills/frontend-craft/references/reuse-consistency.md`: pre-implementation
  design intake and `Matched`/`Unmatched`/`Proposed new token` mapping paired
  with post-build binding comparison.
- `skills/frontend-craft/references/review.md` and `shared-ui-patterns.md`:
  explicit Change, Targeted and Broader review modes, root-cause deduplication,
  mode-matched closing verdicts, the legacy migration rule and
  `Safe`/`Caution`/`Danger` dead-code/style cleanup.
- Targeted refinements in `interaction-accessibility.md` (complex form
  mechanics, container queries, mobile data-dense retention, portrait/landscape
  orientation checks, i18n catalog hygiene, offline/service-worker safety),
  `components.md` (six-bucket state ownership, SSR isolation, render-crash vs
  API error layering, runtime response validation, HTTP status action mapping,
  upload/real-time transports), `performance.md` and `performance-audits.md`
  (resource/GPU cleanup, Web Workers, virtualization mechanics, bundler vs
  typecheck, SSR hydration/client boundaries), `motion.md` (WCAG 2.3.1
  three-flash ceiling, single motion owner, lazy-loaded runtimes, reveal-rhythm
  restraint, SVG animation), `imagery.md` (four-mode asset routing including
  Hybrid, non-destructive edit invariants) and `design-systems.md`
  (Storybook/preview hygiene).
- `skills/video-craft/references/web-presentation.md`: step-driven 16:9
  browser-recordable web presentation workflow with input triage, chapter-one
  style-anchor gate, hidden recording chrome, manual/auto progression,
  provider-neutral audio and sample-capture verification.
- `evals/trigger-queries.json`, `scripts/validate_package.py --audit`, nine new
  behavioral scenarios in [scenarios](scenarios.md) and provenance entries in
  both `SOURCES.md` files referencing `bovinphang/frontend-craft` (MIT) at
  `54a7f70673b19804b319782edc8c105503495046`.

## Package and script checks

- `python3 -I scripts/validate_package.py --audit`: PASS, zero soft warnings.
  - `frontend-craft`: 271 lines, `963/1024` description characters (61 left),
    `39/39` reachable references, 12 `should_trigger` / 9 `should_not_trigger`
    queries and 11 internal route boundaries (33 `should_route` / 22
    `should_not_route`).
  - `video-craft`: 162 lines, `554/1024` description characters (470 left),
    `17/17` reachable references, 10 `should_trigger` / 9 `should_not_trigger`
    queries.
  - Pairwise description Jaccard token overlap (stopwords filtered): `0.027`
    (4/149 shared tokens).
- `mise x node@26.13.0 -- node scripts/test_skill_scripts.mjs`: 8/8 tests passed.
- Internal `#fragment` heading check across every Markdown file under `skills/`:
  0 unresolved anchors.

Final distributed skill-tree SHA-256 (sorted relative POSIX paths, NUL, file
bytes, NUL, per skill directory):

| Skill | Files | SHA-256 |
| --- | --- | --- |
| frontend-craft | 53 | `be1719c1959f80a124b4974c4083e53d0b1f53eebf6dd469c075ea4234a29a6f` |
| video-craft | 25 | `e06408b8800598375fe88ae63e865d50e334fbd015f0dcce8cde3dc9cb0b2ec0` |

## Limits

Package validation, trigger-query schema checks, fragment resolution and helper
script tests passed, and an independent comparative audit checked overlapping
references against the upstream repository. The nine new behavioral scenarios in
[scenarios](scenarios.md) were written and have not yet been exercised against a
live application, browser, Playwright suite, live HTTP security headers or
screen capture. No consumer installation was modified.

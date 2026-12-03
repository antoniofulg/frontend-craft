# Release 0.32.0 verification: frontend-craft 0.32.0

Date: 2026-12-03. Scope: `frontend-craft` 0.32.0 (real-brand truth and SSRF-safe
extraction, visitor-job page anatomy, redesign depth granularity and optional
`check-redesign-parity.mjs` helper, `Floor`/`Default`/`Finish` finding tiers,
optional hero-first and expanded fresh-context visual review, Material Ask
handoff, concrete browser/DOM checks, and CSS/Tailwind v4/scroll-driven motion,
font-loading, imagery, dark-mode and chart upgrades). `video-craft` is unchanged
at 0.2.0. Tag: `v0.32.0`.

## Included coverage

- `skills/frontend-craft/references/landing-pages.md` and
  `commercial-visuals.md`: real-brand truth protocol (never theme a real brand
  from memory, shallow SSRF-safe extraction treating fetched bytes as untrusted
  data), visitor-job anatomy and job-aligned close, base vs material-gated
  sections, three-question line test, content-stating headings, four-rung
  surface ladder, section mass/squint checks, grid orphan/pricing alignment and
  positive alternatives to reflexive eyebrows.
- `skills/frontend-craft/references/review.md`, `learn-from-corrections.md` and
  `skills/frontend-craft/scripts/check-redesign-parity.mjs`: `polish` /
  `restyle` / `full` redesign depths, hard vs soft parity inventory and
  snapshot/compare CLI, mandatory "What did the old page do better?" check,
  `Floor` / `Default` / `Finish` finding tiers with repeated-waiver house-rule
  escalation, optional hero-first checkpoint and expanded fresh-context visual
  review (`recapture` / `rebuild` / `fix` / `ship`, blind comprehension and
  anti-dilution line), and concrete browser/DOM verification checks.
- `skills/frontend-craft/references/interaction-accessibility.md`,
  `shared-ui-patterns.md`, `reuse-consistency.md` and `security.md`:
  `overflow-x: clip`, `width: 100%` over `100vw`, sticky `scroll-padding-top`,
  clickable-control wrapping order, >=3:1 WCAG 1.4.11 input borders, constant
  `border-width` and inset focus rings, unconnected-form honesty, native
  `<dialog>` centering, silent success and settled search/counter/command-palette
  feedback, Tailwind v4 `@theme` and shadcn/ui token collisions, preview-only
  forced-state classes, and untrusted external design-doc / SSRF hygiene.
- `skills/frontend-craft/references/motion.md`, `imagery.md`,
  `visual-details.md`, `performance.md` and `charts.md`: CSS scroll-driven
  animation pitfalls, WCAG 2.2.2 >5s loop pause controls, no-JS `.js` reveal
  safety, `0 ms` tooltip keyboard focus, no memory-guessed image URLs and
  stock-site ToS limits, CDP local desktop capture, inset-hairline capture
  framing, medium-lock anti-downgrade, anti-placeholder-wall and Material Ask
  handoff, directional scrims and pale-subject duotone checks, `font-synthesis:
  none` and metric-matched font fallbacks, display tracking/icon-grid craft,
  dark-mode cascade/photo-well/texture checks, small multiples and "text never
  wears the data colour".
- `scripts/test_skill_scripts.mjs` (5 new suites for `check-redesign-parity.mjs`),
  `scripts/validate_package.py` (`scripts/check-redesign-parity.mjs` added to
  required distribution scripts), three new behavioral scenarios in
  [scenarios](scenarios.md) and provenance in
  [SOURCES.md](../skills/frontend-craft/SOURCES.md#real-brand-truth-redesign-parity-and-craft-upgrades)
  recording `Nutlope/hallmark` (MIT) at
  `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`.

## Package and script checks

- `python3 -I scripts/validate_package.py --audit`: PASS, zero soft warnings.
  - `frontend-craft`: 274 lines, `963/1024` description characters (61 left),
    `39/39` reachable references, 3 bundled helper scripts verified.
  - `video-craft`: 162 lines, `554/1024` description characters (470 left),
    `17/17` reachable references (unchanged).
  - Pairwise description Jaccard token overlap (stopwords filtered): `0.027`.
- `mise x node@26.13.0 -- node scripts/test_skill_scripts.mjs`: 13/13 tests
  passed (8 existing contrast/drift suites + 5 new redesign-parity suites
  covering clean restyled pass, symlink/`node_modules` skipping, hard-parity
  failures, soft-parity default vs `--strict-soft`, `hiddenToggleRisk` with and
  without `[hidden] { display: none }`, JSX/RHF `register()`, `--help` and
  exit-2 bad-input paths).
- Repository-wide Markdown `#fragment` heading check: 0 unresolved anchors.

Final distributed skill-tree SHA-256 (sorted relative POSIX paths, NUL, file
bytes, NUL, per skill directory):

| Skill | Files | SHA-256 |
| --- | --- | --- |
| frontend-craft | 54 | `51562bac5d358ade924bd0de30cb2a3ac2c68fb7dfbbf00ad35603f2a36af67e` |
| video-craft | 25 | `e06408b8800598375fe88ae63e865d50e334fbd015f0dcce8cde3dc9cb0b2ec0` |

## Limits

Package validation, script unit/CLI tests and repository-wide fragment checks
passed. `check-redesign-parity.mjs` is a heuristic scanner tested on synthetic
HTML/JSX/CSS fixtures, not a full AST parser. The three new behavioral
scenarios in [scenarios](scenarios.md) were written and have not yet been
exercised against a live browser, real brand fetch or consumer repository. No
consumer installation was modified.

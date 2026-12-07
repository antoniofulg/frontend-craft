# Frontend Craft 0.38.0 verification

Date: 2026-12-07
Scope: `skills/frontend-craft/` (`0.38.0`): the new "Scroll-driven state changes" subsection, two build-checklist rows and the viewport-sweep changes (extra axes, deliberate mid-transition captures) in `references/review.md`; the new "Honor a reduced-effects mode" rule in `references/motion.md`; and the pointer in the "Before delivery" section of `SKILL.md`. The source is a list of visual-QA suggestions produced by another agent on one project. Left out on purpose: its fixed nine-width matrix multiplied by theme, mode and session, and its instruction to repeat rounds until nothing new is found.

## Skill-tree digest

- `skills/frontend-craft/` (57 files): `24c012dfaaefcfa1fc34ad4e4d99dda1acd415813067da6c33c30669423c05b3`

The digest is SHA-256 over the files sorted by path relative to the skill directory, each as path, NUL, file bytes, NUL. The method was confirmed by reproducing the recorded 0.36.0 digest of `skills/frontend-craft/` from commit `8e7b4fc`.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS (`content-ops`: 140 lines, `787/1024` description chars, `8/8` reachable references; `frontend-craft`: 281 lines, `963/1024`, `41/41`; `video-craft`: 171 lines, `796/1024`, `21/21`).
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- `python3 -I scripts/test_video_scripts.py`: `25` run, `22` passed, `3` skipped (the FFmpeg integration tests).
- `node --test scripts/test_skill_scripts.mjs` (Node 26.14.0): `18/18` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `940/940` checked, `0` broken. A first run found 4 broken links to `#scroll-geometry-and-edges`, whose heading an edit had removed; the heading was restored before this result.

## Limits

No script changed in this release; the suites above confirm nothing regressed. The guidance was reviewed by reading, not by a fresh-context agent benchmark: the two new cases in [scenarios](scenarios.md#interaction-pass-cases) were not run. No page was measured with the new checks, so the jitter distance (about 10 px) and the three recorded numbers are untested as thresholds. The suggestions come from one project; the reduced-effects rule generalizes that project's "lite mode" and was not checked against a second product.

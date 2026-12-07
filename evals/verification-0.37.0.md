# Frontend Craft 0.37.0 verification

Date: 2026-12-07
Scope: `skills/frontend-craft/` (`0.37.0`): the new "Exercise the build in motion" section of `references/review.md` with its four subsections (scroll geometry and edges, labels in a narrow container, copy that follows the flow state, parity across modes and surfaces), six new build-checklist rows, three failure signatures and one worst-case shape in the same file; the new "One editor on every surface" rule in `references/reuse-consistency.md`; the pointer from `references/ai-interfaces.md`; and the "Before delivery" pointer in `SKILL.md`. The source is the owner's handoff of review corrections from an assistant-plus-form onboarding screen; project-specific token and component names were generalized.

## Skill-tree digest

- `skills/frontend-craft/` (57 files): `ea25c0e9b0efc49643bb55d74e71e69f339a4aa05fec1d7e239688839bdc08d3`

The digest is SHA-256 over the files sorted by path relative to the skill directory, each as path, NUL, file bytes, NUL. The method was confirmed by reproducing the recorded 0.36.0 digest of `skills/frontend-craft/` from commit `8e7b4fc`.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS (`content-ops`: 140 lines, `787/1024` description chars, `8/8` reachable references; `frontend-craft`: 279 lines, `963/1024`, `41/41`; `video-craft`: 171 lines, `796/1024`, `21/21`).
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- `python3 -I scripts/test_video_scripts.py`: `25` run, `22` passed, `3` skipped (the FFmpeg integration tests).
- `node --test scripts/test_skill_scripts.mjs` (Node 26.14.0): `18/18` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `928/928` checked, `0` broken.

## Limits

No script changed in this release; the suites above confirm nothing regressed. The guidance was reviewed by reading, not by a fresh-context agent benchmark: the five new cases in [scenarios](scenarios.md#interaction-pass-cases) were not run. The rules come from one owner's corrections on one screen; they were not checked against a second product. No interface was built with the new checklist rows to measure whether they prevent the corrections they record.

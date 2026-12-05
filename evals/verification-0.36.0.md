# Frontend Craft 0.36.0 verification

Date: 2026-12-05
Scope: `skills/frontend-craft/` (`0.36.0`): the synced shared reference `references/attention-triggers.md`, the attention-triggers link in the marketing-copy routing row of `SKILL.md`, the paragraph added under "Match the argument to the decision" in `references/landing-pages.md`, and the source note in `SOURCES.md`. The same guide ships in all three skills from `shared/attention-triggers.md`, registered in `shared/manifest.json`.

## Skill-tree digest

- `skills/frontend-craft/` (57 files): `48f3dbbe1daf5f103224d4b04eaf25d7679ea13bdbdd95efa4cfe8f2f305e8df`

The digest is SHA-256 over the files sorted by path relative to the skill directory, each as path, NUL, file bytes, NUL. The method was confirmed by reproducing the recorded 0.35.0 digest of `skills/frontend-craft/` from commit `93dede5`.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS once these records exist (`content-ops`: 140 lines, `787/1024` description chars, `8/8` reachable references; `frontend-craft`: 276 lines, `963/1024`, `41/41`; `video-craft`: 171 lines, `796/1024`, `21/21`). Shared copies of `attention-triggers.md`, `copywriting.md` and `offer-brief.md` match their sources.
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- `python3 -I scripts/test_video_scripts.py`: `25` run, `22` passed, `3` skipped (the FFmpeg integration tests; `ffmpeg` and `ffprobe` are not installed on this machine).
- `node --test scripts/test_skill_scripts.mjs` (Node 26.14.0): `18/18` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `903/903` checked, `0` broken.

## Limits

No script changed in this release; the suites above confirm nothing regressed. The guide's guidance was reviewed by reading, not by a fresh-context agent benchmark: the three new cases in [scenarios](scenarios.md#shared-attention-trigger-cases) were not run. The research the guide names is recorded as the source article cites it; the primary papers were not re-read. No post, page or video was produced with the guide to measure an effect, and the guide itself says no trigger guarantees reach.

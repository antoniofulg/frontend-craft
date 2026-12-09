# Frontend Craft 0.40.0 verification

Date: 2026-12-09
Scope: `skills/frontend-craft/` (`0.40.0`): the new `references/web-platform.md`, the routing row in `SKILL.md`, platform notes in `references/motion.md`, `references/interaction-accessibility.md`, `references/performance.md`, `references/security.md` and `references/visual-details.md`, a build-checklist row in `references/review.md`, and the new notice `licenses/google-modern-web-guidance.txt`. The source is Google Chrome's Modern Web Guidance at commit `583b65a` (guide corpus `2026_12_03-43a3eefc`), read from a local clone: its skill instructions, the Baseline status lines of its guides and the guides behind each technique named in `SOURCES.md`.

## Skill-tree digest

- `skills/frontend-craft/` (61 files): `3ca71b1469dd0f149871e86c0a980407b69279650fdd3c01b061d3a39d0cf586`

Same method as [0.39.0](verification-0.39.0.md); the recorded 0.39.1 digest was reproduced from commit `3f48a4f` first.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS with no warnings (`frontend-craft`: 283 lines, `978/1024` description chars, `43/43` reachable references, 14 internal routes).
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- `python3 -I scripts/test_video_scripts.py`: `25` run, `22` passed, `3` skipped (the FFmpeg integration tests).
- `node --test scripts/test_skill_scripts.mjs`: `22/22` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `976/976` checked, `0` broken.

## Facts checked at the source

- Every status in the feature map was read from the guide corpus's own "Baseline status" or "Browser support" lines; the map labels them as a snapshot.
- The `closedby` click fallback, the dialog and backdrop scroll lock, the `scheduler.yield()` fallback, speculation-rule eagerness and exclusions, `setHTML()` with DOMPurify loaded on demand, the Trusted Types report-only rollout, `field-sizing` bounds and the autofill tokens were each read in their guide.
- The 30-month rule for Baseline Widely available was read in the web-features Baseline definition, and the non-modal result of a dialog's `open` attribute on MDN's `<dialog>` page.

## Limits

- Statuses were not cross-checked against MDN's compatibility tables. The corpus lists anchor positioning both as Limited and with parts Newly available since 2026-01-13; the map shows both.
- The description was not changed (it sits at `978/1024`, near the soft budget), so a request that only says "modernize to native web APIs" relies on the existing interface triggers to load the skill.
- No code was built with the new guidance, no browser ran its fallbacks and the companion CLI was not executed.
- The guidance was reviewed by reading, not by a fresh-context agent benchmark: the three new cases in [scenarios](scenarios.md#web-platform-feature-cases) were not run.

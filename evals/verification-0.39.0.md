# Frontend Craft 0.39.0 verification

Date: 2026-12-08
Scope: `skills/frontend-craft/` (`0.39.0`): the new `references/gpu-effects.md`, the new `scripts/gpu-effects-probe.js`, the routing row and description in `SKILL.md`, and links from `references/performance.md`, `references/motion.md`, `references/landing-pages.md` and the build checklist in `references/review.md`. The source is one production landing page's repair of a WebGL cloth and CSS 3D devices that made iPhones and iPads reload in a loop, read from its commit history, code and recorded measurements. Left out on purpose: its product names, code, host allowlist, device-specific screen-size lists and the name of the site it compared memory against.

## Skill-tree digest

- `skills/frontend-craft/` (59 files): `7fe19f44a24e2a50f97d5ebaf44ecac7ef86cc20ed9a3a397758518d354229c9`

The digest is SHA-256 over the files sorted by path relative to the skill directory, each as path, NUL, file bytes, NUL. The method was confirmed by reproducing the recorded 0.38.0 digest of `skills/frontend-craft/` from commit `7770cfb`.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS with no warnings (`frontend-craft`: 282 lines, `978/1024` description chars, `42/42` reachable references, 13 internal routes). A first run warned that the description was at `1011/1024`, over the soft budget of 980; the added phrase was shortened before this result.
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- `python3 -I scripts/test_video_scripts.py`: `25` run, `22` passed, `3` skipped (the FFmpeg integration tests).
- `node --test scripts/test_skill_scripts.mjs`: `22/22` passed, including four new probe tests (layer reasons, context states and the default budget, the worst scroll step, loading without a DOM).
- Repository-wide Markdown `#fragment` heading anchor check: `951/951` checked, `0` broken.

## Probe run in real browsers

`gpu-effects-probe.js` was injected with Playwright 1.65.1 `addInitScript` into a test page at a 390 × 844 viewport, in Chromium and in WebKit. The page creates three WebGL contexts (one kept, one whose canvas is removed without a release, one released through `WEBGL_lose_context` before removal) and a `preserve-3d` box with three `translateZ` faces. Both engines reported `created 3, live 1, detached 1, released 1, collected 0`, a worst step of 5 layer candidates with 4 in 3D, and a failed check naming only the unreleased context.

## Limits

- No production page was measured with the probe, so its layer count was not compared with the source project's own budget helper, which reads candidates differently (it counted whole-element area across the page; the probe counts within one viewport of the screen).
- The `collected` state depends on garbage-collection timing and was not exercised.
- No iOS device, iOS Simulator or WebKit GPU-memory comparison was run for this release; the starting defaults are the source project's measurements, labeled as such, not limits checked on other devices.
- MDN confirmed `loseContext()`, the `failIfMajorPerformanceCaveat` and `powerPreference` attributes, the `webglcontextlost` event and `content-visibility`. Safari's missing `navigator.deviceMemory` and generic renderer name come from the source project; the browser cap on live WebGL contexts is stated without a number.
- The guidance was reviewed by reading, not by a fresh-context agent benchmark: the three new cases in [scenarios](scenarios.md#gpu-heavy-effect-cases) were not run.

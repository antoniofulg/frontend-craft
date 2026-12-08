# Frontend Craft 0.39.1 verification

Date: 2026-12-08
Scope: `skills/frontend-craft/` (`0.39.1`): the `offscreen` context state and page-only stack traces in `scripts/gpu-effects-probe.js`, and the leak-check wording in `references/gpu-effects.md`. The fix came from running the 0.39.0 probe on the production landing page that 0.39.0 generalizes.

## Skill-tree digest

- `skills/frontend-craft/` (59 files): `59b9a9d118927c0eaa21fa7d285566ebafdc8be9857cb8617aa818c1cb9a48bc`

Same method as [0.39.0](verification-0.39.0.md).

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS with no warnings (`frontend-craft`: 282 lines, `978/1024` description chars, `42/42` reachable references).
- `node --test scripts/test_skill_scripts.mjs`: `22/22` passed; the context test now covers `offscreen` and an explicit `live` budget that counts it.
- Repository-wide Markdown `#fragment` heading anchor check: `952/952` checked, `0` broken.

## Probe runs

Test page, Chromium and WebKit (Playwright 1.65.1), injected by absolute and by relative path: four contexts read `live`, `offscreen` (never attached), `detached` (attached, removed, not released) and `released`; each stack starts at the page's own line in both engines.

Production landing page on its local development server, probe injected before load, five lite-mode on/off cycles in one document each:

| Engine and form | Layers at the worst step | Contexts at start | Each cycle | Result |
| --- | --- | --- | --- | --- |
| WebKit, iPhone 15 Pro descriptor, phone form | 18 candidates, 2 in 3D, 1.6 MP of canvas | 3 live (one per cloth) | all released with lite on; 1 live with lite off (the others start on scroll) | pass |
| Chromium with Metal GPU, 1440 × 900, full form | 187 candidates, 173 in 3D, 13.9 MP of canvas | 2 live, 2 offscreen (shared device renderer), 1 released (the page's own GPU probe) | all released with lite on; 1 live and 2 offscreen with lite off | pass |

Before this fix, the full form's renderer context read `detached` and failed the check. The full form is far over the phone layer budget by design; the page applies that budget to its phone form only.

## Limits

- The production page was a local development build, not the deployed one.
- The full form creates two offscreen WebGL2 contexts from the same source line on each mount; whether both are intended was not investigated.
- No iOS device, Simulator or GPU-memory comparison was run; the `collected` state was not exercised.

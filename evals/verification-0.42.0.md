# Frontend Craft 0.42.0 verification

Date: 2026-12-14
Scope: `skills/frontend-craft/` (`0.42.0`): new `references/build-verification.md` split from `references/review.md`, new zero-dependency browser probe `scripts/ui-craft-probe.js`, four internal contradiction fixes (`learn-from-corrections.md`, `motion.md`, `interaction-accessibility.md`, `components.md`), merged updates from three owner handoffs (reactive motion, owner-review lessons, focus-ring and tight-text clipping) and five updated upstream repositories (`emilkowalski/skills` `8660ace`, `jakubkrehel/skills` `f8457b0`, `pbakaus/impeccable` `22ed02b`, `antoniofulg/my-workflow` `daee523`, `GoogleChrome/modern-web-guidance` `f86bda7`), plus soft reference-size audit warnings in `scripts/validate_package.py`. Product names, routes, local paths and project-specific art direction or numeric score rubrics are omitted on purpose.

## Skill-tree digest

- `skills/frontend-craft/` (63 files): `fe57440b7d6de037e9cd4d40ad3642a06ee2b1c88a0586c3aca8bdabd59089b0`

Same method as [0.39.0](verification-0.39.0.md).

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS (`frontend-craft`: 293 lines, `979/1024` description chars, `44/44` reachable references, 15 internal routes). Both `references/review.md` (`45,051` bytes) and `references/build-verification.md` (`42,032` bytes) sit below the `46,080`-byte soft reader budget; the new reference-size audit surfaces pre-existing oversize warnings on `references/motion.md` and `references/interaction-accessibility.md`.
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `node --test scripts/test_skill_scripts.mjs`: `28/28` passed, including six new `ui-craft-probe.js` unit test suites (motion environment warnings, 4 px outward focus ring clipped inside 3 px padding and Tailwind box-shadow rings, off-screen/overlay focus, horizontal scroll strip stray y-scroll and silent `overflow-x: hidden` clipping, 17 px tight-label `Range` overhang vs clean multi-line text, stepped animation vs unanimated snap including sibling-pushed newly appeared nodes, and zero global leak under Node).
- `python3 -I scripts/test_video_scripts.py`: `25/25` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `1004/1004` checked, `0` broken.

## Probe run in a real browser

`ui-craft-probe.js` was injected via CDP `Page.addScriptToEvaluateOnNewDocument` into headless Google Chrome at a `390 × 844` mobile viewport (DPR 2, focus emulation enabled) on a synthetic fixture reproducing defects from all three handoffs:
- `UiProbe.environment()` detected `.lite-mode` on `<html>` and marked `motionReliable: false`.
- `UiProbe.focusRing()` detected a `1 px` clip on a `4 px` outward outline (`2 px` width + `2 px` offset) inside a `3 px`-padded bordered scroll container (`haloPx: 4`, `ancestorClips: 1`). Running in real Chrome also caught and fixed a padding-box vs border-box clipping edge bug before shipping.
- `UiProbe.scrollContainers()` flagged both `silent-horizontal-clip` (`overflow-x: hidden`) and `stray-vertical-scroll` on a horizontal strip.
- `UiProbe.textOverhang()` flagged `"até 07:59"` inside a `16 px` clipped line (`span#tight`).
- `UiProbe.stepAnimations()` used `paused-currentTime-stepping` on `document.getAnimations()` and separated the smoothly transitioning `#dock` and riding `#after-block` from the popped-in `#jumped-note` (catching and fixing a sibling-displacement false negative on newly appeared nodes during the browser run).

## Limits

- `ui-craft-probe.js` was tested in headless Google Chrome only (not WebKit/Safari or Firefox) and on a synthetic fixture rather than a live production app.
- The three new cases in [scenarios](scenarios.md#clean-build-verification-and-probe-cases) were not executed by a fresh-context agent benchmark.
- Pre-existing `references/motion.md` and `references/interaction-accessibility.md` remain above the new `46,080`-byte soft audit threshold and are left for a future split if needed.

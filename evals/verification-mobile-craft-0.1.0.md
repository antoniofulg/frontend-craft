# Mobile Craft 0.1.0 verification

Date: 2026-12-14
Scope: `skills/mobile-craft/` (`0.1.0`): new stack-neutral native iOS and Android companion skill (`SKILL.md`, `LICENSE`, `SOURCES.md`, 7 upstream notices in `licenses/`, 7 focused references all under 7 KB, and 2 zero-dependency Python helpers `scripts/mobile_preflight.py` and `scripts/mobile_device_qa.py`), plus offline unit tests in `scripts/test_mobile_scripts.py`, package validation wiring in `scripts/validate_package.py`, native-mobile handoff routing in `skills/frontend-craft/SKILL.md` and `interaction-accessibility.md`, trigger evals and scenarios, and `README.md`/`CHANGELOG.md` updates.

## Skill-tree digest

- `skills/mobile-craft/` (19 files): `3d421a433695dbfec383dce0afe45bfdbcb2f523b36a59fe1eb72c50c95fb831`

Same method as [0.39.0](verification-0.39.0.md).

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS (`mobile-craft`: `113/300` lines, `845/1024` description chars, `7/7` reachable references, `12 / 9` trigger queries, Jaccard overlap `<= 0.031` with all three sibling skills; `frontend-craft`: `294/300` lines, `979/1024` description chars unchanged).
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `python3 -I scripts/test_mobile_scripts.py`: `7/7` passed (synthetic iOS/Android/RN manifest & Gradle store checks, source hygiene scan with deterministic `FAIL` vs heuristic `WARN` separation, Android `uiautomator` XML px-to-dp density conversion at 3.0×, composite clickable-row subtree text inheritance, `com.android.systemui` safe-area inference, iOS/Maestro JSON overlap/clipping and large-text content-loss diff, PNG header verification, zero-CDN HTML-escaped report generation with traversal guard, and read-only `env` detection).
- `node --test scripts/test_skill_scripts.mjs`: `28/28` passed.
- `python3 -I scripts/test_video_scripts.py`: `25/25` passed.
- `python3 -I scripts/test_content_ops_scripts.py`: `23/23` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `1007/1007` checked, `0` broken.

## Limits

- `mobile_device_qa.py env` ran live on macOS and detected booted iOS Simulators via `xcrun simctl`, while `capture` was not executed against a running mobile app or Android Emulator (no Android SDK/Emulator or Maestro installed on this host).
- `mobile_preflight.py` was tested on synthetic iOS/Android project fixtures rather than a live production mobile repository.
- The five new cases in [scenarios](scenarios.md#mobile-craft-010-cases) were not executed by a fresh-context agent benchmark.

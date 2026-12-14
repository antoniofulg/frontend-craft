# Clean verification and simulator/emulator QA

Screenshots of one happy-path iPhone screen in light mode miss almost every bug
users report on day one: clipped labels at large text, sub-48dp targets on
Android, keyboards hiding the submit button, broken dark mode and crashes after
process death. Pair deterministic hierarchy auditing with clean, unbiased review.

## Clean verification workflow

Match verification depth to risk without adding ceremony to one-line edits:

- **Trivial static or copy change:** run `mobile_preflight.py hygiene-scan` and
  capture the touched screen in one simulator/emulator.
- **New screen, form with IME keyboard, gesture/sheet, multi-step flow or
  navigation change:** run a **clean verifier pass** (a fresh subagent or clean
  reviewer that did not write the code) with zero trust in the builder's
  summary. Supply only the build/deep-link routes, target states and project
  contracts.
- **Visual direction, redesign or binding mockup:** pair the live device pass
  with a **blind visual critic** seeing only native-resolution captures and the
  design/contract—never code or builder justifications. Static screenshots clear
  visual composition only, never keyboard, gesture, accessibility or lifecycle
  readiness.

## Instrument testability from Screen #1

Before building a second screen, standardize two low-cost habits that cut QA
time dramatically:

1. **Stable test identifiers:** apply one consistent naming scheme for `testID`
   / `accessibilityIdentifier` / `testTag` on every screen root, primary CTA,
   input, list row and error banner so Maestro, XCUITest, Compose UI tests and
   hierarchy audits locate elements deterministically without brittle text
   matching.
2. **Dev-only fixture deep links:** expose debug-only routes (compiled out of
   release builds) that jump straight into seeded states (`empty`, `populated`,
   `loading`, `error`, `long-text`, `max-items`) so `mobile_device_qa.py` and
   E2E flows inspect every state in seconds without manual login or click-through.

## Deterministic QA with `mobile_device_qa.py`

Use the zero-dependency helper [`mobile_device_qa.py`](../scripts/mobile_device_qa.py)
to remove manual visual guesswork and assemble one clean review artifact:

1. **Check local tooling first (read-only):**
   `python3 scripts/mobile_device_qa.py env`
   Lists booted/available iOS Simulators (`xcrun simctl`), connected Android
   Emulators/devices (`adb`), and optional `maestro` or `agent-device`. Never
   installs CLIs or boots simulators silently.
2. **Capture fresh states with automatic cleanup and restoration:**
   `python3 scripts/mobile_device_qa.py capture --platform ios|android --out <dir> --name <screen> --appearance light|dark --font-scale <val> --clean`
   - `--clean` purges stale screenshots before capturing so every verified image
     is guaranteed newer than the last edit.
   - Optionally overrides status bars (`simctl status_bar` / Android demo mode)
     and toggles appearance and Dynamic Type / `font_scale`, restoring prior
     device settings inside a `finally` block (documenting that iOS
     `content_size` resets to system `large` when no prior size is readable).
   - Validates PNG headers so zero-byte or corrupt captures fail immediately.
3. **Audit the accessibility/view hierarchy deterministically (`audit-tree`):**
   - **Hierarchy provider honesty:** `xcrun simctl` cannot dump iOS view trees
     natively. `capture` auto-detects installed `maestro` (`maestro hierarchy`,
     which works on both iOS and Android) or `agent-device`; otherwise it uses
     `adb uiautomator dump` on Android and marks iOS `tree_audit` as
     `not_checked (no iOS hierarchy provider; install maestro or pass --tree-input)`
     —never faking iOS tree coverage.
   - **Real px-to-dp density conversion:** `adb uiautomator dump` emits physical
     pixels. `audit-tree` converts via actual device density (`adb shell wm density`
     / `160`) before checking `< 48 dp` Android targets (and `< 44 pt` on iOS).
   - **Real-world noise filtering:** excludes `com.android.systemui` when
     auditing app labels/targets (using system bar bounds only for safe-area
     intrusion checks) and inspects **subtree accessible text** on composite
     clickable rows so a card wrapping an icon and text label is not falsely
     flagged as unlabeled.
   - **Checks run:** sub-minimum tap targets (`< 44 pt` iOS / `< 48 dp`
     Android), unlabeled interactive controls, out-of-bounds/clipped visible
     nodes, overlapping non-ancestor sibling text/controls (`>= 25%` overlap —
     catches AX5/200% collisions), interactive controls intruding into top or
     bottom safe-area insets, and **default-vs-large-text content-loss diff**
     (`--compare-default`) catching labels or CTAs dropped at large text.
4. **Assemble one self-contained review matrix (`report`):**
   `python3 scripts/mobile_device_qa.py report --dir <captures-dir> --out <dir>/review.html`
   Generates a zero-CDN, HTML-escaped local `review.html` showing
   `screen × platform × light/dark × default/large-text` side by side with
   native-resolution click-to-zoom, `audit-tree` badges and explicit
   `not checked` slots. Fix all deterministic and visible defects before handing
   the matrix to the owner.

## Core QA matrix per feature

| Axis | Minimum coverage | What it catches |
| --- | --- | --- |
| **Platform** | iOS Simulator + Android Emulator (when both are targeted) | Divergent safe areas, back gestures, sheets, fonts and insets |
| **Appearance** | Light + Dark mode | Broken surface contrast, unreadable status-bar icons, dark-on-dark dividers |
| **Text scaling** | Default + Large (`AX5` on iOS / `font_scale=2.0` on Android) | Truncated prices, overlapping labels, fixed-height button clips, dropped CTAs |
| **Android nav bars** | Gesture nav + 3-button nav (at least once per shell/footer change) | Sticky bottom CTAs or FABs hidden behind 3-button bar |
| **IME keyboard** | Open keyboard on every form screen | Input or submit CTA obscured; numeric pad missing dismiss path |
| **Lifecycle** | Background + `adb shell am kill` (Android) / airplane mode toggle | Lost drafts, null-state crashes on process death, broken offline fallback |

## Explicit simulator versus physical-device boundary

Simulators and emulators prove layout, insets, scaling, semantics, navigation
and basic flows—they do **not** prove physical hardware behavior. Always list
untested physical-device axes under **`not checked`**:

- Real 120Hz ProMotion / LTPO frame pacing and GPU thermal throttling;
- Physical Taptic Engine versus Android OEM vibration motor feel;
- Low-end 3–4 GB RAM out-of-memory kills and OEM battery killers (Samsung,
  Xiaomi, Oppo);
- Real Face ID / Touch ID / fingerprint prompts, camera/Bluetooth/NFC, cellular
  handoffs and real-world push delivery.

Never mark an unvisited state, platform or device tier as passed.

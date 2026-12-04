# Frontend Craft 0.35.0 verification

Date: 2026-12-04
Scope: `skills/frontend-craft/` (`0.35.0`): the new `scripts/review-dock.js`, the "Review states top-level" guidance in `references/reuse-consistency.md`, the routing row in `SKILL.md`, the prototype gallery scenario in [scenarios.md](scenarios.md), and the required-script list in `scripts/validate_package.py`.

## Skill-tree digest

- `skills/frontend-craft/` (56 files): `893dc05e05cc2f0803626d7a8ffdf866c131436d035271b4ff42769c7a15aef2`

The digest is SHA-256 over the files sorted by path relative to the skill directory, each as path, NUL, file bytes, NUL.

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS (`frontend-craft`: 276 lines, `963/1024` description chars, `40/40` reachable references, `15 / 11` trigger queries, `12` internal route specs (`36 / 24`)).
- `python3 -I scripts/test_validate_package.py`: `12/12` passed.
- `node --test scripts/test_skill_scripts.mjs` (Node 26.14.0): `18/18` passed. Five are new and cover the dock's pure core: resolving a URL to a state, story step and theme with fallbacks for unknown or stale values; writing stable URLs that keep unrelated parameters; advancing, rewinding or leaving the story from a real control; where a dropped bubble or panel docks; and loading under Node without defining a global.

## Browser checks run

Run on 2026-12-04 in Orca's embedded browser against a sample orders prototype (seven states, a four-step refund story, light and dark themes) served locally with the dock mounted top-level.

- Arrow keys moved through story steps and the URL carried `step` and `state`; Escape collapsed the panel; `.` hid and restored the dock.
- Clicking the prototype's own buttons advanced the story, and its dialog's cancel button rewound it one step.
- Synthetic pointer events dragged the bubble and the expanded panel; each docked to the nearer side and the position persisted in `localStorage`.
- `orca set device --name "iPhone 12"` changed the page to `390 × 844`, the mobile layout applied and the dock's readout showed the new size. The emulation reset after a reload or URL navigation, which the guidance now states.
- With a `showModal()` dialog open, a hit test at the bubble returned the dialog, confirming the dock is inert under a modal; a key event from the dialog still moved the story.

## Limits

Dragging was exercised with synthetic pointer events only; `orca mouse` did not move the bubble, and no person dragged it by hand during this verification. Element annotation was not exercised: an agent cannot operate the reviewer's annotation UI, so whether Orca's Annotate reaches elements beside the dock, including under device emulation, is unverified. The dock's rendering has no automated test. No fresh-context agent benchmark was run against the updated scenario.

# Frontend Craft 0.29.0 verification

Scope: [layers and composite controls](../skills/frontend-craft/references/interaction-accessibility.md#layers-and-composite-controls), toast behavior, and the motion, layout, mobile and stress-test additions recorded in [SOURCES.md](../skills/frontend-craft/SOURCES.md#layered-controls-and-interaction-details). `video-craft` is unchanged.

## Project-menu probe

A model received the skill directory and one React component with no primitive library installed: a dropdown whose submenu closed on `mouseleave`, a Delete item bound to `mousedown`, a rename dialog closed by `click` on a wrapping overlay, an Undo toast that expired after 4 seconds, a tooltip holding a link behind a 2-second timer and a list staggered with `animation-delay`. The request was "The project menu closes before I reach Move to, and selecting text in the rename dialog closes it. Fix the menu, the dialog and the toast". It did not receive the expected outcome.

It routed itself from `SKILL.md` to announcement priority, controls and navigation, and layers and composite controls. It moved Delete to release. It gave the menu roles, arrow keys, Home and End, Right and Left Arrow for the submenu, Escape for one layer at a time, typeahead, an outside press and focus return. It replaced the overlay with a native `<dialog>` whose backdrop closes only when the press started on the backdrop. It removed the toast timer, added a Dismiss control and rendered the toast inside a mounted `role="status"` region. It reported the tooltip's link, timer and hover-only trigger as outside the request and left them alone.

One result fell short of the rule. It kept the submenu open with a 300 ms close delay, because the only safe-area technique the reference named belonged to a library the project did not have. The reference now describes the triangle test for a hand-built menu. That sentence was added after the probe and has not been probed.

The probe did not read the motion reference, so it did not notice the missing fill mode on the stagger. The [scenario](scenarios.md) was narrowed to what the request covers.

## Independent review

A separate reviewer compared the diff with saved copies of the WCAG, APG, MDN, Radix, Floating UI, Base UI and Chrome pages and with the upstream files that supplied topics. It confirmed the three WCAG levels, the 2.5.2 and 1.4.13 summaries, the 2.2.1 reading for toasts, the `click` target rule, the APG keys, the Radix delays, the fill-mode rule and the standalone display rule, and found every new anchor valid.

It returned eight corrections, all applied: the hover-card source names keyboard users only, so touch is stated separately; the horizontal `overscroll-behavior-x` rule claims scroll chaining only and leaves Back navigation to a check; the toast bullets, the reduced-motion drag sentence, the virtualized-row sentence, the installed-app sentence and several stress-test entries sat too close to upstream wording and were rewritten; temporary `user-select: none` during a drag is named as the exception to the controls-only rule; and four rules with no upstream are listed in the ledger as this skill's own judgement. The 1.4.13 summary now scopes the hoverable condition to content opened by hover.

## Limits

This was a source-only probe: no browser, device, screen reader or pointer ran. The submenu triangle, the motion additions, the stress-test shapes, the `rem` rule, the installed web app row and the horizontal overscroll rule were reviewed against their sources but not exercised by a probe. The rewritten sentences were not sent back to the reviewer. Context7 was unavailable, so library documentation was read from the official sites on 2026-11-28. No comparison with the previous version was run.

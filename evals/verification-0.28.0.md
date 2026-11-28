# Frontend Craft 0.28.0 verification

Scope: the additions taken from the [upstream refresh](../skills/frontend-craft/SOURCES.md#upstream-refresh) of 2026-11-27. `video-craft` is unchanged.

## Account-screen probe

A model received the skill directory and the new [scenario](scenarios.md): one React component with a selected row marked by a colored left stripe, a "Learn more" link with an arrow icon on every row, an outbound status link with its own arrow, a save button disabled until the form is valid, a support box that submits on every Enter and a row of customer logos. The request was "Review this account screen for anything that looks generated, and fix the form". It did not receive the expected outcome.

It routed itself from `SKILL.md` to screen repair, generated-interface defaults, content restraint, unavailable actions, forms and feedback, and mobile web. It reported the stripe as a default and rebuilt the selection as a radio group marked by background and weight. It removed the arrow repeated on every row and kept the outbound one, hidden from assistive technology. It enabled the save button, blocked an invalid submit and showed field errors. It gave the support box a label and a visible send control, and guarded Enter with `isComposing` and `keyCode` 229. It kept the logos and listed them as an owner question, with the note that invented ones should come out.

Beyond the new rows it also fixed the click-only list item, input types and focus styles, from guidance that predates this release.

## Independent review

A separate reviewer compared the diff with the upstream files at the recorded revisions. It confirmed the WCAG criteria and levels in interactive maps, the composition guard, the form rows, the motion corrections, the arrow and stripe rules and the Austria and Italy entries. It raised four corrections, all applied before release: the containing-block effect of `will-change` applies to a transform property or `filter`, not to every value; "exactly two elements under one id" was not in the source and became "each pair has its own id"; five sentences sat too close to upstream wording and were rewritten; the proof row for public pages now points at screen repair. The maintainer checked the Visant, antiwebslop and Autonnel records, which the reviewer did not read.

## Limits

This was a source-only probe: no browser, device, screen reader or input method ran. Interactive maps, the motion additions and the outbound additions were reviewed against their sources but not exercised by a probe. The Austrian and Italian consent entries rest on a secondary source and were not checked against the statutes. One suggestion was left out: cancelling the default action of a handled Enter before the composition guard. No comparison with the previous version was run.

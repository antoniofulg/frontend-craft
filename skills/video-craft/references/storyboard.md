# Storyboard

Read after the transcript is clean and before any cutting. The storyboard is
the plan the user approves; the rough cut then executes it. It is a table the
user can scan in a minute, backed by the same fields HyperFrames' own
`STORYBOARD.md` uses, so a motion handoff needs no translation.

## Inputs

- `BRIEF.md`: destination, length, audience, call to action.
- The approved `STYLE_GUIDE.md`, if one exists: rhythm, caption and sound rules.
- The fixed transcript with word timestamps ([captions](captions.md)) and the
  list of raw clips with duration and resolution.
- Script and hook options from [hooks-and-scripts](hooks-and-scripts.md), and
  destination rules from [social](social.md), [web](web.md) or [demo](demo.md).

Work from what exists. When the raw footage cannot carry the message, say which
beat is missing and propose a recording, a screen capture or a graphic; do not
invent footage that does not exist.

## The table

One row per scene. A scene is one idea shown in one visual treatment; split
when the shot, the on-screen text or the sound changes meaning.

| # | Scene | Speech excerpt (source, timestamps) | On screen: shot, text, graphic | Duration | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | Hook | "<words>" (clip A 00:12.4-00:15.1) | face, close; big line "<text>" in the text band | 2.7 s | music in, riser |
| 2 | Problem | "<words>" (clip A 00:31.0-00:36.8) | screen recording, punch-in on the error; label | 5.8 s | music low |

Column rules:

- **Scene**: a short name that the user can quote when giving feedback.
- **Speech excerpt**: the exact words kept, with source clip and start-end
  timestamps in the raw footage. Words cut by jump cuts are marked `[...]`.
  No speech: write `(no speech)` and what the viewer must read instead.
- **On screen**: shot type and framing, any text with its exact wording, and
  any graphic or overlay. Name the asset file when it exists. Reveal background
  and visual elements progressively on their spoken cue—never ahead of it—and
  keep at most **one headline card per beat**. For 9:16 compositions, place
  faces and held props in the upper and middle bands above the lower-third
  caption safe zone ([social](social.md#safe-zones),
  [motion](motion.md#916-compositions)).
- **Duration**: seconds, and the running total in the footer row against the
  brief's length.
- **Sound**: dialogue, music entry or exit, effects on visible actions,
  silence. Link music to a source that [rights-and-disclosure](rights-and-disclosure.md)
  clears, or mark it unresolved.

Add a final row or a line for the call to action, and a footer with total
duration, caption plan (burned-in, sidecar, none) and the destination format.
Frame 0 is the hook and thumbnail for social; check it in row 1. Mute the
mental audio once: if the table still makes sense without sound, it will work
muted.

Check: every row has a source timestamp or an asset, durations sum to the
target, and no scene needs a claim the footage cannot support.

## Compact product-film and series formats

When scripting short product films or recurring episodes from scratch, pick one
compact shape before filling the table:

- **Brand film (30 s, 7 acts):** move across a clear lighting and story arc:
  **Light hook** (Act 1: bold opening frame) → **Dark UI depth** (Acts 2–4:
  problem tension and core product workflows in high-contrast UI) →
  **Brand-color turn** (Act 5: signature differentiator shift) → **Light
  proof** (Act 6: concrete outcome or verified metric) → **Closing CTA**
  (Act 7: single next step). Compress the same arc to 15 s by tightening the
  middle UI acts without dropping the lighting transitions.
- **Feature reel (10–15 s, 3 acts):** **Hook problem** → **Single real product
  workflow** → **Result + CTA**. Keep it strictly one feature and one payoff.
- **Series format:** build the shared intro, outro and visual stage once; swap
  only Act 2 (the episode's core workflow or insight) for each installment so
  releases stay recognizable and fast to assemble.

## Map to HyperFrames STORYBOARD.md

When a scene needs motion graphics, write the same plan as the HyperFrames
format so its skills can build from it. File shape (format checked against
`skills/hyperframes/references/storyboard-format.md`, commit `ab66e5b`,
2026-11-11; recheck in the
[repository](https://github.com/heygen-com/hyperframes) before relying on a key):

```markdown
---
format: 1080x1920
duration: 30s
message: "<one-line thesis>"
arc: Hook -> Problem -> Proof -> CTA
audience: "<who it is for>"
---

## Frame 1 - Hook

- scene: <one-line contact-sheet caption; 9:16 face/prop in upper-mid band above caption zone; reveal visual on spoken cue>
- duration: 2.7s
- transition_in: cut
- voiceover: "<words from the transcript>"
- reads: "<single headline card>" lands on spoken cue (0.3-1.6s)
- sound: bed enters; riser into the cut
- status: outline
```

| This table | HyperFrames key |
| --- | --- |
| canvas from the brief | `format` (frontmatter) |
| total target | `duration` |
| thesis, arc, audience | `message`, `arc`, `audience` |
| Scene name + on-screen description | `## Frame N - Title` + `scene` |
| Duration | `duration` |
| Speech excerpt | `voiceover` |
| On-screen text and its timing | `reads` (max 1 headline card per beat; windows never overlap; cue to speech) |
| Sound | `sound` |
| Cut or fade into the scene | `transition_in` |

Keep `status: outline` until a composition exists. Keep source timestamps and
shot notes as free text under the metadata, or as extra keys; the parser keeps
unknown keys. Footage-only scenes still appear in the file so the whole video
reads in one place. Write the storyboard in the project as `STORYBOARD.md`; it
is the single source, and the table above is its readable view.

## Word-anchored timing, A/B hooks and multi-language dubbing

Avoid hardcoding scene cuts and graphic entrances in raw seconds whenever a
voice track drives the edit:

- **Word-anchored timing:** tie scene cuts, text cards and SFX to **spoken
  phrases** (plus an occurrence index when a word repeats in the script)
  resolved against Whisper word timestamps
  ([captions](captions.md), [demo](demo.md#align-narration-to-actions-with-whisper)).
  Derive total composition duration from `last_word_end + tail` so re-recording
  a voiceover retimes every beat automatically without manual keyframe edits.
- **A/B/C hook variants:** approve one complete master draft first
  ([motion](motion.md#studio-motion-craft-no-html-look)), then compile hook
  variants by sharing the approved body and outro while swapping only Frame 1
  (the opening hook beat and its audio/caption cue).
- **Multi-language dubbing and localization:** keep choreography language-agnostic
  by adding three lightweight files per target locale alongside the project:
  1. `script.<lang>.txt` — localized voiceover script for recording.
  2. `translation.<lang>.json` — maps every timeline anchor phrase and on-screen
     string to the target language.
  3. `post.<lang>.txt` — localized post copy and metadata.
  Resolve the same timeline against the new language's word-timestamp JSON so
  cuts and graphics auto-retime to the dubbed audio, and **fail fast** before
  rendering if any required anchor phrase is missing from the transcript.

## Iterate

Revisions stay cheap to review.

- Show only the rows that changed, each with the previous value struck through
  or listed beside it, plus the new total duration. Do not reprint the whole
  table.
- Keep approved rows stable: the same number, name and wording unless the user
  asked to change them. Insert new scenes as `3a`, `3b` until the user approves
  a renumbering.
- Group feedback by scene name. Resolve conflicts (a longer scene breaks the
  length target) in the message and offer one fix instead of silently trimming.
- Record what the user rejected and why in a short `Decisions` list at the end
  of the file, so later passes do not reintroduce it.
- A new idea that changes the message or the hook returns to the brief, not to
  a row edit.

## Approval gate

Ask for an explicit yes on the table before cutting. State what approval
covers (scenes, order, text wording, durations, sound plan) and that the rough
cut will follow it. Approved rows become the editing contract for
[editing](editing.md), and any later change reopens the affected rows only.

Check: the user approved this version of the table, the file carries the
approval date, and the next step is an unambiguous list of clips and ranges.

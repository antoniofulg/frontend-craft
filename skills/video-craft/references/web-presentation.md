# Recordable 16:9 web presentations

Read when turning an article, talk script, lesson, technical explanation or
narrated product walkthrough into a step-driven 16:9 browser stage meant to be
recorded as video. Use [storyboard](storyboard.md) to lock the beat table,
[style-guide](style-guide.md) when matching a visual reference, [demo](demo.md)
for live-app capture hygiene, [editing](editing.md) for post-capture cuts and
exports, [audio](audio.md) for mix and loudness, and [captions](captions.md)
for transcripts and subtitles.

## When a web presentation fits

Choose a recordable web stage when spoken narration drives structured visual
explanations, diagrams, code or curated product frames that benefit from live
browser rendering without full timeline animation overhead.

| Job | Best fit | Why not a web presentation |
| --- | --- | --- |
| Article, lesson, talk or narrated walkthrough | Web presentation (this file) | — |
| Live product doing real tasks end to end | Screen capture ([demo](demo.md)) | The real UI already carries the frame |
| Kinetic promo, titles, multi-aspect renders | Offline render ([motion](motion.md)) | Needs frame-accurate offline composition |
| Scrolling product page or marketing site | Standard web page | A capture stage never scrolls |
| Handout deck read offline without video | Static slides | Static decks flatten step choreography |

Stay framework-neutral. Build inside the project's existing web stack when one
is already present; otherwise propose minimal HTML, CSS and JavaScript, or
Vite/React only after the user approves creating a scaffold. Never install
packages or run setup scripts without explicit consent ([workspace](workspace.md)).

## Triage the input

Classify what the user brings before writing code:

- **Article or long document**: distil reading prose into a spoken beat script
  and a chapter/step outline first. Cut written transitions and keep one spoken
  thought per beat.
- **Ready narration script**: preserve the user's wording and sequence. Add
  chapter boundaries, step breaks, visual jobs and an inventory of required real
  assets without rewriting their voice.
- **Topic only**: stop and ask for the thesis, key points, source notes or a
  rough outline. Never fabricate claims, quotes, numbers, citations or product
  screenshots ([offer-brief](offer-brief.md), [rights-and-disclosure](rights-and-disclosure.md)).

**Approval gate — brief and outline**: present the chapter/step outline, spoken
beats, asset list and stack choice, and wait for an explicit yes before building.

## Plan beats and step relationships

Each step carries one spoken beat and one visual idea. Split any step that asks
the viewer to read two claims or track a mid-sentence layout jump.

Keep the outline focused on four things per step: the screen job, content
density, spoken beat and real assets (screenshots, diagrams, cleared media). Do
not lock animation names or easing curves during outlining. Choose motion later
from the semantic relationship between consecutive steps:

| Relationship | Visual move |
| --- | --- |
| Contrast | Shift emphasis or swap states side by side |
| Reveal | Uncover the next detail without moving what stays true |
| Zoom | Focus into a region, hold, then pull back to re-orient |
| Sequence | Advance along a stable timeline, pipeline or ordered path |
| Proof | Anchor a real screenshot, metric or output directly to the claim |
| Consequence | Show the state change caused by the previous step |
| Recap | Compress prior beats into one clean summary frame |

Reveal lists, tables and comparisons beat by beat alongside the narration. Never
dump a dense bullet wall on step one or fire unrelated staggered animations that
compete with the speaker.

Check: every step has one visual job, real assets are accounted for, and no two
beats fight for attention on the same step.

## Stage craft and visual restraint

- **Fixed 16:9 stage**: lock the presentation to a 16:9 logical canvas (such as
  1920x1080) scaled proportionally inside the viewport on a clean letterbox
  backdrop. Set `overflow: hidden` on the stage so horizontal and vertical
  scrollbars never appear inside the capture frame.
- **Deterministic step state**: render each chapter purely from `(chapter, step)`
  so pausing, stepping backward or reloading on any step produces a complete,
  legible frame with no half-finished transitions.
- **Legible under video compression**: text that looks sharp in a browser often
  softens in 1080p/720p H.264 exports. Use generous type sizes, clear contrast,
  solid stroke weights and breathing room; avoid hairline borders and tiny
  muted labels.
- **Chrome out of the frame**: keep navigation buttons, step counters, chapter
  pickers and speaker aids hidden or low-emphasis unless hovered, focused or
  toggled by shortcut so the clean frame carries only presentation content.

**Approval gate — chapter-one style anchor**: build only chapter one first.
Review its visual identity, typography scale, contrast and step pacing with the
user and get an explicit yes before implementing the remaining chapters.

**Approval gate — full chapters**: implement the remaining chapters against the
approved anchor and confirm completeness before recording.

## Recording modes and audio

Support two progression modes on the same stage:

- **Manual mode**: advance with click/tap, `Space`, `ArrowRight` or `PageDown`;
  step back with `ArrowLeft` or `PageUp`; allow direct chapter/step jumps for
  clean retakes during live narration.
- **Auto-timed mode**: drive step advances from an explicit per-step duration
  list or cue timestamps when syncing to existing voiceover tracks or running
  hands-free capture.

Keep audio and voiceover provider-neutral. Use the user's own microphone take,
existing audio files, host OS tools or a project-owned audio pipeline. Never
call cloud TTS APIs, download voice models or send scripts to external services
without explicit user consent.

After capturing the stage, clean dialogue and set loudness with
[audio](audio.md), transcribe and verify subtitles with [captions](captions.md),
and trim or encode deliverables with [editing](editing.md).

## Verify before recording

Run a clean browser pass before recording:

- 16:9 stage scales proportionally across window sizes with zero distortion.
- Zero console errors, missing webfonts or broken images.
- Zero overflow, clipped text or scrollbars on every step of every chapter.
- Click and keyboard progression (forward, backward, jumps) behave cleanly, and
  auto-timed cues match audio transitions when used.
- Recording chrome, focus outlines and speaker helpers stay outside the clean
  capture frame; browser toolbars and OS notifications are off ([demo](demo.md#record-the-product)).
- Clear or version persisted step state (`localStorage`, session state, URL
  hash) whenever chapter order or step counts change so stale indices cannot
  open an invalid step.

**Approval gate — sample capture**: record a short (~10-second) test clip across
a real step transition and inspect it with the user for frame rate, motion
clarity, compressed text legibility and audio sync before recording the full
take.

**Approval gate — full recording and export**: capture the full take only after
the sample passes, run audio/caption/export steps, and finish with the
[publish checklist](publish-checklist.md).

Check: the sample clip passed legibility and sync checks, persisted step state
was reset after the last structural edit, and the user approved the final
export.

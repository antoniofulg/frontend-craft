# Long-form 16:9 video production

Read when planning, editing or assembling a 16:9 YouTube essay, archival
documentary, tutorial, ranked breakdown or chaptered case study. Use
[storyboard](storyboard.md) for beat planning, [hooks-and-scripts](hooks-and-scripts.md)
for opening hooks, [editing](editing.md) for FFmpeg cuts and reframes,
[audio](audio.md) for mix and loudness, [captions](captions.md) for subtitles
and transcripts, and [publish-checklist](publish-checklist.md) before handoff.
All tooling stays local; the agent prepares chaptered masters, metadata drafts
and credit files, and never uploads or publishes.

## When long-form 16:9 fits

Choose chaptered 16:9 production when the subject needs sustained argument,
archival evidence or multi-part teaching rather than a single short beat or a
live browser walkthrough.

| Format | Best fit | When to use another reference |
| --- | --- | --- |
| Long-form 16:9 (this file) | YouTube essays, archival documentaries, tutorials, timelines, rankings | — |
| Short vertical social | Sub-90 s hooks and feed discovery on Reels, TikTok, Shorts | [social](social.md) |
| Live product walkthrough | Real app completing a task end to end on screen | [demo](demo.md) |
| Recordable browser stage | Live-narrated step decks, diagrams and interactive code explainers | [web presentations](web-presentation.md) |

## Six long-form formats

Pick one primary format before scripting so pacing, visual assets and licensing
rules stay coherent across every chapter.

| Format | Core visual grammar | Structure and hygiene |
| --- | --- | --- |
| Archival documentary | High-resolution archival stills with slow pan/zoom (`zoompan` or motion stage) and tracked callout boxes | Strict Public Domain, CC0 or CC BY provenance logged in `CREDITS.txt` |
| Chaptered documentary / case study | Mixed A-roll, evidence exhibits, charts and clear chapter resets | One central thesis split into 3 to 7 self-contained acts |
| Continuous timeline | Chronological progression anchored by a persistent date or era track | Smooth spatial continuity across dates (4–8 dates per chapter; split longer spans by era) |
| Countdown / ranked breakdown | Numbered entries ascending from lowest to #1 with consistent comparison cards | Escalating stakes; make the #1 entry earn the payoff promised in the opening |
| Presenter lesson | Talking-head A-roll paired with structured visual cutaways and diagrams | Alternate presenter and diagram beats to explain one concept per chapter |
| Documentary map | Continuous 16:9 pan/zoom over Public Domain vector map data (such as Natural Earth) with regional highlights and synced counters | Keep one persistent geographic orientation; chapter by region or phase |

## Retention visual grammar

Long-form viewers drop when a frame stays visually static or when they lose
track of where the argument is going. Build structural signposts into the layout:

- **Chapter progress indicator:** keep a subtle, low-contrast progress bar or
  active chapter marker along one edge so viewers sense momentum without
  distraction from the main frame.
- **Brief chapter cards with an "up next" hook:** hold chapter dividers to 2–3 s
  and pair each title with a forward tension line that earns the next segment
  instead of resetting energy to zero.
- **Lower thirds for speakers and sources:** give every interviewee, author,
  document or clip a consistent, readable lower third (name + role or source)
  placed clear of the bottom subtitle band.
- **Cited on-screen quotes:** every statistic, claim and quoted passage must
  trace to a verified source in the brief ([offer-brief](offer-brief.md)). Never
  fabricate quotes, numbers or attributions; display the real source name and
  year alongside the quote.
- **Visual movement every 5–8 s, density shifts every 20–40 s:** change a shot,
  camera move, callout box, number or lower third every 5–8 s so the frame never
  feels like a static slide, and vary overall visual load every 20–40 s
  (full-bleed archival frame, zoomed callout, split comparison, presenter beat
  or focused quote card).
- **Archival storytelling & portrait framing:** open directly on the strongest
  hook image (skip generic mood preludes), ground date and location early, and
  raise one central question in the opening minute that resolves at the close.
  When placing vertical archival photos, newspaper fronts or documents inside a
  16:9 canvas, stage them as a framed print over a softly blurred backdrop of
  the same image rather than black pillarboxes or cropped heads. Keep key
  visuals above the bottom subtitle zone (`y < 900` on `1920x1080`).

Check: no 40-second stretch holds a single static composition, every quote names
a real source from the brief, and chapter transitions pull forward rather than
stalling.

## Chapter-by-chapter pipeline and lossless stitch

Do not render an entire 15-minute timeline before testing the look and pace.
Build in verified chapters and assemble losslessly:

1. **Anchor on Chapter 1 first:** build, QA ([publish-checklist](publish-checklist.md))
   and get explicit user approval on Chapter 1 before producing Chapters 2+.
   Chapter 1 locks typography, color grade, lower-third geometry, music bed and
   pacing—and tests voice/narration cheaply before committing full-episode
   render time or paid audio budget.
2. **Produce remaining chapters as independent verified units:** leave a short,
   consistent breath tail (`~0.3–0.5 s`) at the end of each chapter so seams
   flow cleanly without clipped words or dead gaps, and render every chapter to
   identical technical specs so the final stitch needs zero re-encoding—same
   video codec (`libx264` High), resolution (for example `1920x1080`), constant
   frame rate (`-r 30` or the project rate), pixel format (`yuv420p`) and stereo
   audio sample rate (`48000` Hz).
3. **Stitch losslessly with FFmpeg concat:**

```bash
# work/chapters.txt lines:  file 'ch01.mp4'
ffmpeg -f concat -safe 0 -i work/chapters.txt -c copy work/stitched.mp4
```

4. **Normalize loudness and verify the master:** measure integrated loudness and
   true peak across the stitched timeline ([audio](audio.md)), adjust audio only
   if chapter levels drift (`-c:v copy` with re-encoded AAC and `-movflags +faststart`),
   and write the approved delivery file to `exports/<slug>_1920x1080.mp4`.
5. **Spin self-contained moments into 9:16 vertical cuts:** pick standalone
   30–60 s arguments or revelations from the master, rewrite the opening 3 s for
   cold vertical viewers per [hooks and scripts](hooks-and-scripts.md), and
   reframe or redesign the vertical layout per [editing](editing.md) and
   [social](social.md#safe-zones) instead of letterboxing the 16:9 frame.

Check: Chapter 1 was approved before later chapters were built, every chapter
matches codec/fps/`yuv420p`/`48 kHz` audio, the concat stitch has no seam clicks
or drift, and vertical spin-offs have rewritten hooks.

## Archival provenance and credits

Third-party archival photos, maps, manuscripts, newspapers and footage must come
only from verified **Public Domain**, **CC0**, **CC BY** or explicitly cleared
licensed sources. Reject watermarked stock, unattributed image searches and
ambiguous "fair use" assumptions unless the user owns or clears the rights
([rights-and-disclosure](rights-and-disclosure.md)).

Maintain a per-project `CREDITS.txt` in `projects/<slug>/` alongside the build,
formatted for direct paste into the video description:

```text
Title | Author / Creator | Source URL | License
1912 Harbor Map | Municipal Survey Office | https://example.org/archive/1912-map | Public Domain (CC0)
Workshop Portrait | A. Rivera | https://example.org/photos/workshop-1954 | CC BY 4.0
```

Every external visual asset on the timeline must appear in `CREDITS.txt` with
its working source URL and exact license string before final export. Missing
provenance blocks handoff until the asset is replaced or cleared by the user.

Check: `CREDITS.txt` accounts for every third-party archival item with title,
author, source URL and verified license.

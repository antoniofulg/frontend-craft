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

## 16:9 YouTube packaging lock

Lock title and thumbnail packaging **before** the final edit so the opening
hook, chapter payoffs and visual proof deliver on the exact promise of the
click. Treat packaging as viewer clarity and expectation-setting—not a
guarantee of click-through rate.

- **1 title × 3 thumbnail concepts:** draft **one** question- or task-shaped
  title that front-loads the concrete topic or viewer problem (keep the brand
  or channel name secondary unless the brand itself is the search query), and
  pair it with **three distinct thumbnail concepts**. Each concept must explore
  a genuinely different visual angle (for example: before/after evidence,
  single focal subject, or visual tension) rather than minor font or color
  tweaks.
- **Title-vs-thumbnail complementarity:** the thumbnail and title must add
  context to each other and never repeat the exact same words verbatim. Let the
  title state the question or task clearly; let the thumbnail provide visual
  proof, contrast or a 2–4 word companion cue.
- **Mobile-width thumbnail legibility:** cap focal elements at **≤ 3 elements**
  (typically one main subject, one supporting visual cue, and at most one short
  text phrase). Inspect candidates shrunk to mobile feed width (`~160–320 px`
  wide) to verify figure-ground contrast, silhouette clarity and readable type.
- **Timestamp and end-screen safe zones:** keep the **bottom-right corner** of
  every thumbnail clear so YouTube's duration pill never covers text or focal
  detail. In the video timeline itself, reserve **YouTube end-screen and info
  card safe zones** during the **final ~20 seconds** (keep clean visual space
  for end-screen video/subscribe tiles, avoid placing key labels in the
  top-right card zone, and bridge into the end screen rather than cutting dead
  to black).

Check: 1 question- or task-shaped title and 3 distinct thumbnail concepts are
approved before final edit, no thumbnail repeats the title verbatim, every
candidate reads cleanly at mobile width with an unobstructed bottom-right
corner, and the final ~20 s leaves room for end-screen tiles.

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

## Spoken and text-layer extractability

Structure the script, audio and companion text so viewers, search indexes and
AI transcript readers can parse key facts cleanly without guessing. This is
good information hygiene—never a ranking or citation guarantee.

- **Self-contained spoken answers:** when answering a core question in the
  script, deliver the complete answer in clear, self-contained spoken sentences
  in one contiguous place rather than scattering pieces across tangents or
  relying on vague pronouns ("this", "that") that break out of context.
- **Vocalize key entities:** speak the exact product name, brand, category,
  version or feature out loud on the audio track. Text shown only on a slide,
  lower third or screen capture may never appear in transcript-only readers.
- **Upload corrected SRT/VTT captions:** export and upload a verified `.srt` or
  `.vtt` file ([captions](captions.md)). Do not rely on platform auto-captions,
  which routinely mangle brand names, technical terms and sentence boundaries.
- **Structured description + mirrored pinned comment:** write a scannable
  description with a concise summary, bulleted takeaway breakdown, chapter
  timestamps and verified resource links. Mirror the core takeaways in a
  **numbered-step pinned summary comment** so readers browsing comments can
  follow the key steps without expanding the description.

Check: core answers stand alone when read from the transcript, every key entity
is spoken aloud, a corrected `.srt`/`.vtt` track is prepared alongside the
master, and the description and pinned comment mirror the same takeaways.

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

## Chapter validator

Validate the description chapter block against the stitched master duration
before handoff:

1. **Starts at `00:00`:** the very first line must begin at `00:00` (or
   `00:00:00` for videos over an hour).
2. **At least 3 chapters:** include a minimum of 3 chapters so platform chapter
   markers activate reliably.
3. **Minimum `10 s` per chapter:** every chapter—including the final chapter
   measured against the master's exact duration—must be `>= 10 s`.
4. **Strictly monotonic timestamps:** timestamps must ascend strictly with no
   duplicates, reversals or formatting drift.
5. **Answer-shaped chapter titles:** phrase each chapter title as a clear
   sub-question or labeled takeaway rather than a generic stub ("Part 2",
   "More details") so every chapter doubles as an extractable answer.

```text
00:00 Why the 1912 harbor redesign stalled
01:42 How tidal silt broke the original seawall
04:15 What changed after the 1924 dredging survey
07:08 Key lessons for modern coastal plans
```

Check: chapter timestamps start at `00:00`, contain at least 3 strictly
ascending entries of `>= 10 s` each, match the stitched master's real cut
points, and read as specific sub-questions or takeaways.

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

## Retention CSV forensics and upload handoff

When iterating on a channel or planning the next episode, inspect the user's
exported YouTube Studio audience-retention CSV (or curve) alongside the actual
timeline. Treat curve patterns as diagnostic leads to verify against the cut,
not automatic rules:

| Curve pattern | Likely timeline diagnosis | Action for the next cut |
| --- | --- | --- |
| Sharp `0–30 s` drop | Packaging-to-hook mismatch, slow logo intro or opening sentence that delays the promised topic | Tighten the opening 15 s so frame 0 and line 1 confirm the title/thumbnail promise immediately |
| Steady mid-video drop | Unmotivated tangent, missing visual reset (static layout past `20–40 s`) or repeated explanation | Cut the tangent, vary visual density more often and tighten chapter transitions |
| Sudden spike (rewatch or jump-in peak) | Dense, high-value explanation or payoff viewers replay or seek directly | Clip into a standalone 9:16 vertical spin-off (with a fresh cold hook) or clarify that point earlier in future videos |

**Upload handoff and API caveat:** unaudited YouTube Data API projects force
programmatic uploads to stay **private** until Google approves an API audit,
and this skill never logs in to platforms or uploads on the user's behalf
([publish-checklist](publish-checklist.md#authorization-rule)). Hand off the
verified master, thumbnails, corrected `.srt`/`.vtt` captions, description,
validated chapters, pinned comment draft and `CREDITS.txt` for upload via
**YouTube Studio**. Before the user schedules or publishes in Studio, have them
read back every staged metadata field—title, description, chapter parsing,
thumbnail, caption track, visibility, disclosure flags and end screens—against
the approved handoff package.

Check: any retention CSV review ties curve features to real timestamps before
changing the next script, and handoff happens via YouTube Studio with a full
metadata read-back before scheduling.

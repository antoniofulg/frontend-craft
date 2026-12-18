# Publish checklist

Run this before the final render is handed over and again before the user
posts. Size it to the work: a quick re-export of an approved video needs the
export checks; a new post needs all of them. Report what you ran and what you
could not run. The agent never publishes, schedules or sends; it prepares the
files and the post text, and the user does the rest.

## Authorization rule

- The final render happens only after the user approves the storyboard and a
  preview. Output goes to `exports/`.
- The agent drafts the post text: caption, on-screen text, title, description,
  hashtags, alt text, pinned comment and the cover. The user reviews, edits and
  publishes from their own account.
- The agent does not log in to a platform, upload, schedule, reply to comments or
  send messages. A request to "draft a post" is not a request to post it.
- Any claim, name or footage not from the user's own material is checked with the
  user first (see [rights-and-disclosure](rights-and-disclosure.md)).

## Pre-export QA

Run this 3-tier closed-loop visual QA ("watch your own render") before asking
the user to approve a preview, and again on the final rendered file.

### Tier 1 — Deterministic scan (zero vision tokens)

Run local automated checks first so structural defects are caught before any
visual review:

- **Stream and container probe (`ffprobe`):** verify dimensions, constant frame
  rate (`r_frame_rate == avg_frame_rate`), H.264 High, `yuv420p`, AAC stereo
  48 kHz and `moov` before `mdat` for delivery masters. For web loops: no audio
  stream, AV1 and H.264 ladder present, poster equals frame 0 ([web](web.md)).
- **Full-stream decode and frame-defect scans:** run a full decode pass
  (`ffmpeg -v error -i <file> -c:v rawvideo -f null -`), `blackdetect=d=0.1:pix_th=0.10`
  and `freezedetect=n=-60dB:d=2` (tuned to any deliberate holds) to catch
  corrupt, blank or frozen frames ([editing](editing.md)), and confirm no
  unintended strobing or hard white cuts.
- **Loudness (`ebur128`):** measure integrated loudness and true peak; confirm
  speech sits cleanly above music with no clipping. Working target is about
  `-14 LUFS` integrated and `-1 dBTP` true peak (hypothesis; no platform
  publishes a target; see [audio](audio.md)).
- **Duration drift:** confirm rendered duration matches the planned storyboard
  runtime within `< 0.6 s`, and stays `<= 60 s` whenever music is not owned or
  cleared.
- **Post-mix Whisper audit on the final MP4:** run local Whisper over the
  **final rendered and normalized MP4** (not only the pre-mix voice WAV) to
  confirm `loudnorm`, ducking and cut seams did not clip syllables, mangle
  terms or leave unshipped product claims in the audio track—then run the
  mandatory human ear-check below for brand pronunciation and musicality.
- **VTT/caption secret and leak scan:** run a regex pass over `.vtt`, `.srt`
  and transcript files for database URLs (`postgres://`, `mongodb://`,
  `redis://`), `localhost`, `127.0.0.1`, API tokens/secrets and 6-digit OTP
  codes. Proofread captions against audio for product names, timing sync and
  line breaks ([captions](captions.md)).
- **Deterministic staging check (when applicable):** run layer or 3D bounding-box
  overlap checks on scripted scenes ([motion](motion.md),
  [web-presentation](web-presentation.md)) and confirm deterministic renders
  (the same frame at the same timestamp on re-run).
- **Local helper:** optionally run [`analyze_video.py`](../scripts/analyze_video.py)
  in `qa` mode to execute Tier 1 scans and generate Tier 2 stills locally.

### Tier 2 — Diagnostic visual artifacts

Render targeted stills from the encoded output and inspect them directly:

- **Multi-timestamp QA contact sheet:** extract frames at `0%, 10%, 25%, 50%,
  75%, 90%, last`, plus cut boundaries (`±0.2 s` around edits) and an
  event-anchored CTA still. Overlay the conservative 9:16 safe-zone guide for
  vertical exports ([social](social.md#safe-zones)) and verify the 3:4 grid
  cover crop (`y 240` to `1680` on `1080x1920`) reads at thumbnail size.
- **0.2 s motion-delta pair:** render a two-frame side-by-side strip
  (`-vf "select='eq(n,0)+eq(n,6)',tile=2x1"` at 30 fps) to verify opening
  motion or lip-sync is alive rather than frozen.
- **Device-bezel, corner and cutout mask inspection:** when product UI is
  framed inside a phone, tablet or browser bezel, inspect zoomed crops of the
  encoded frames around corners, notches and cutouts to catch edge bleed or
  mask misalignment.

### Tier 3 — Independent read-only director review & iteration discipline

Inspect the Tier 2 artifacts against a 6-point rubric before showing the render
to the user:

1. **Frame-0 thumbnail and hook clarity (no fade-from-black):** frame 0 opens
   directly on live contrast/motion with no fade up from black and no dead logo
   slate, carrying the hook cleanly even muted
   ([hooks-and-scripts](hooks-and-scripts.md)). Verify runtime-rendered stills
   at `0s`, mid-CTA, overlay/watermark and endcard—static checks like
   `hyperframes check` do not catch blank or frozen runtime JS scenes.
2. **Safe-zone collisions:** no headline, caption, face or key UI hidden under
   platform top bars, bottom caption blocks or right-hand action rails.
3. **Text truncation, overflow and legibility:** zero clipped words, tiny labels
   or wrapping errors on every target aspect ratio.
4. **Contrast on the brightest frame:** subtitles, lower thirds and CTAs stay
   legible over the lightest frame in the sequence.
5. **Dead or half-transition frames at cuts:** no stray flash frames, mid-fade
   glitches or stalled transitions around edit seams; sped-up beats tagged.
6. **Privacy and PII leaks:** no exposed emails, real customer records, secrets,
   extra browser tabs, OS notifications or local hostnames ([demo](demo.md)).

Apply strict review and versioning hygiene across every fix round:

- **Separate read-only reviewer pass:** when an independent read-only review
  pass is available, have it emit structured `timestamp | defect | owner`
  findings (capped at **2 fix loops** before escalating unresolved issues to the
  user) and explicitly name **the 2 weakest shots**.
- **Multimodal judge hallucination warning:** multimodal video/audio judge
  models frequently hallucinate glitches that are not in the render (phantom
  flicker, invented text errors, false sync drift). Treat every judge report
  strictly as a **triage hint**, never as ground truth—verify each flagged
  timestamp against freshly extracted frames or deterministic Tier 1 logs
  before making any edit.
- **"Agents can't listen" — mandatory human ear-check:** automated scans and
  vision/text agents cannot hear subtle musical phrasing errors, harmonic
  clashes, breath clipping or awkward cutoffs. Explicitly flag **music endings,
  fade-outs, and beat/phrase loop boundaries** (plus speech-over-music
  transitions) for a **human ear-check** before final approval, and list those
  timestamps in the handoff report as requiring human listening.
- **Append-only revision log and living checklist:** record every pass
  append-only (`## Revision round N`: what to keep + timestamped fixes). Promote
  every user-caught defect into a living project checklist so it never recurs.
- **Approval invalidation and versioned previews:** any re-render automatically
  invalidates prior approval—never silently replace an approved file. Version
  preview and export filenames/URLs (`preview_v2.mp4`, `<slug>_v2_1080x1920.mp4`)
  so an older draft is never handed off.
- **Deliverable files:** named by destination, version and ratio, with captions,
  transcript, cover, chapters and `CREDITS.txt` where relevant.

### Hardened local HTML review sheet

When presenting A/B hook, pacing, thumbnail or cover variants, optionally build
a local side-by-side HTML review sheet (`work/review.html` or
`work/revisao.html`) pointing to the versioned files. Keep the sheet strictly
hardened and decision-focused:

- **Inert JSON data island (`<script type="application/json">`):** embed all
  review metadata (variant IDs, labels, relative file paths, notes and
  grounding disclosures) inside an inert
  `<script type="application/json" id="review-data">` block and hydrate the DOM
  via `JSON.parse(document.getElementById('review-data').textContent)`—never
  interpolate metadata into executable inline JavaScript or raw HTML strings.
  Mechanically escape every `<` character as `\u003c` in all serialized string
  values so `</script>` cannot break out of the block.
- **Local relative asset paths only:** allow only workspace-relative file paths
  (such as `./previews/hook_a_v2.mp4` or `./stills/thumb_1.png`). Reject or
  strip remote URLs (`http://`, `https://`), protocol-relative URLs (`//...`)
  and `javascript:`/`data:` URLs so the review bundle stays offline-portable
  and safe to open locally.
- **Cap at 2–4 options:** limit comparison tabs or variants to **2–4 options**.
  Two to four distinct choices force a real decision; ten options is an
  unfinished menu that pushes curation back onto the user.
- **Mandatory per-variant grounding disclosure:** every variant card must carry
  an explicit **grounding disclosure** stating what is real product UI or
  recorded footage versus illustrative, staged, recreated or synthesized
  material ([rights-and-disclosure](rights-and-disclosure.md)).

```html
<script type="application/json" id="review-data">
{
  "variants": [
    {
      "id": "v2-hook-a",
      "video": "./previews/hook_a_v2.mp4",
      "still": "./stills/thumb_a_v2.png",
      "note": "Opens on live export diff (\u003c0.3 s to first action).",
      "grounding": "Real app capture (v2.4); no illustrative frames."
    }
  ]
}
</script>
```

## Pre-post QA

Run on the post draft, with the exported file in hand.

- Claims: every number, result, testimonial and comparison traces to a source in
  the offer brief; unsupported ones are removed. See [copywriting](copywriting.md).
- Rights: voice, footage, music, fonts and logos are owned or cleared; no
  third-party watermark; audio fits the platform and the account type (business
  accounts, boosted posts, commercial use).
- Consent: every identifiable person and every client element is cleared.
- Disclosure: AI label set when the content needs it; own-brand or paid
  partnership label set correctly, since TikTok's cannot be changed afterward.
- Caption: the topic keyword appears in the first line and the on-screen text;
  few relevant hashtags (Instagram has reportedly capped them at five; re-verify);
  no generated-sounding tells or engagement bait.
- Call to action: one action; the link or keyword works. Open the destination on
  a phone: the landing page loads, matches the video's promise and shows the
  offer. If the link is a landing page built with frontend-craft, confirm that
  page is live and tracked.
- Platform check: the title or description is filled for Shorts and long-form;
  the cover or thumbnail is uploaded; captions are on if the platform generated
  them (and correct).
- Test first when unsure: a trial reel, private TikTok or unlisted Short, viewed
  on a phone, before the public post.
- Log: add a row to the outcome log with the intent, the variable being tested
  and the date to review. See [social-channel](social-channel.md).

Check: the user has the file, the draft text, the cover and a list of anything
you could not verify, and nothing has been published.

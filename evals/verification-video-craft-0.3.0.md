# Release video-craft 0.3.0 verification

Date: 2026-12-03. Scope: `video-craft` 0.3.0 (curated reference discovery,
two-pass frame-by-frame reference analysis and closed-loop reference-versus-output
comparison via `scripts/analyze_video.py`, 10-style engine-agnostic visual
catalog, chaptered long-form 16:9 production, studio motion and HyperFrames
production craft, word-anchored A/B hooks and 3-file multi-language dubbing,
lookahead sidechain ducking and procedural SFX, script-vs-audio Whisper
verification, presenter rough-cut heuristics, WhatsApp `< 10 MB` preset and
3-tier closed-loop visual QA). `frontend-craft` is unchanged at 0.32.0. Tag:
`video-craft-v0.3.0`.

## Included coverage

- `skills/video-craft/references/style-catalog.md`: 10 pickable, engine-agnostic
  video visual styles with quick chooser, 7-field specs, style-frame approval
  gate and custom `styles/<name>.md` extension template.
- `skills/video-craft/references/long-form.md`: six 16:9 YouTube/long-form
  formats (including archival documentary portrait framing and documentary map),
  retention visual grammar, chapter-by-chapter production with lossless
  `ffmpeg -f concat -c copy` stitching, Public Domain / CC0 archival
  `CREDITS.txt` provenance and 9:16 vertical spin-offs.
- `skills/video-craft/scripts/analyze_video.py`: independently authored Python 3
  stdlib helper (zero pip dependencies, local files only, rejects remote URLs,
  never calls `yt-dlp`, enforces `HYPERFRAMES_NO_TELEMETRY=1`) with `analyze`,
  `compare` and `qa` subcommands, plus unit and mocked CLI tests in
  `scripts/test_video_scripts.py`.
- `skills/video-craft/references/style-guide.md` and `workspace.md`: curated
  browser-only reference galleries, two-pass Triage -> Micro-Slice extraction
  (`drawtext` timestamps, per-shot strips, 6-frame cut-straddle and 12–15 fps
  easing slices, deterministic 8x8 hex sampler, speech-pause vs `silencedetect`
  inference), Motion Spec, disable-defaults checklist, honest limits,
  closed-loop 8-frame `vstack` comparison, Style Pack schema, optional
  `CHANNEL_BIBLE.md`, cast/series continuity sheet and shipped-feature
  truthfulness audit ("Only what is live").
- `skills/video-craft/references/motion.md`, `demo.md` and `storyboard.md`:
  "zero HTML look" Pause Test, damped springs, reading-hold math, 60–80 ms early
  kinetic type, lighting-world continuity, style-frame + single-draft approval
  gates, five visual grammar archetypes, optional deterministic Three.js WebGL
  craft, HyperFrames/SVG production gotchas, 3x DPR scripted capture, 2.5D
  staging and curved cursors, color-matched 2–4 s B-roll cutaways, 30 s 7-act
  and 10–15 s 3-act formats, word-anchored timing, A/B hooks and 3-file
  multi-language dubbing.
- `skills/video-craft/references/audio.md`, `captions.md`,
  `hooks-and-scripts.md` and `rights-and-disclosure.md`: lookahead sidechain
  ducking, multi-section crossfading, calibrated micro-SFX (`-12` to `-18 dB`
  clicks, 2–4 frame pre-cut whooshes, `adelay` + `amix=normalize=0`, pure-FFmpeg
  procedural SFX), optional beat/onset cue sheets, opt-in synthetic audio
  safeguards, pre-narration spoken-script linter, post-narration script-vs-audio
  Whisper diff, quantitative script sizing and skeptic-character objection
  structure.
- `skills/video-craft/references/editing.md` and `publish-checklist.md`:
  presenter rough-cut heuristics, Messaging/WhatsApp `< 10 MB` preset and 3-tier
  closed-loop visual QA (full-stream decode, VTT secret/OTP leak scan,
  event-anchored stills, 0.2 s motion-delta pair, device-mask corner inspection,
  independent read-only director review, stale-approval invalidation and
  side-by-side HTML review sheet).

## Package and script checks

- `python3 -I scripts/validate_package.py --audit`: PASS, zero soft warnings.
  - `video-craft`: 164 lines, `737/1024` description characters (287 left),
    `19/19` reachable references, `scripts/analyze_video.py` verified, 12
    `should_trigger` / 9 `should_not_trigger` queries.
  - `frontend-craft`: 274 lines, `963/1024` description characters (61 left),
    `39/39` reachable references (unchanged).
- `python3 -I scripts/test_video_scripts.py -v`: 25 tests run — 22 unit and
  mocked CLI tests passed, 3 live-FFmpeg integration tests gracefully skipped
  because `ffmpeg`/`ffprobe` are not installed on this machine.
- `mise x node@26.13.0 -- node scripts/test_skill_scripts.mjs`: 13/13 tests
  passed (unchanged).
- Repository-wide Markdown `#fragment` heading check: 0 unresolved anchors.

Final distributed skill-tree SHA-256 (sorted relative POSIX paths, NUL, file
bytes, NUL, per skill directory):

| Skill | Files | SHA-256 |
| --- | --- | --- |
| frontend-craft | 54 | `51562bac5d358ade924bd0de30cb2a3ac2c68fb7dfbbf00ad35603f2a36af67e` |
| video-craft | 28 | `5b2e197e1484bfc6b778aec78868084a6bf26164ad7d9350264053261ed96c4f` |

## Limits

Package validation, trigger-query checks, repository-wide fragment resolution,
all 13 JS helper tests and all 22 pure-Python/mocked `analyze_video.py` tests
passed. `ffmpeg` and `ffprobe` were not installed on the verification machine,
so the 3 synthetic live-FFmpeg tests in `scripts/test_video_scripts.py` were
skipped and no real MP4 or HyperFrames render was executed for this release.
The three new behavioral scenarios in [scenarios](scenarios.md) were written and
have not yet been exercised end to end. No consumer installation was modified.

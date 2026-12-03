# Editing with FFmpeg

Read for the rough cut and the final encode of footage-first videos: talking
heads and screen recordings. Graphics-first videos are built in HyperFrames
([motion](motion.md)). This reference covers cuts, reframing, previews, export
and verification. Captions are in [captions](captions.md), sound in
[audio](audio.md), web loops and embeds in [web](web.md).

Conventions: inputs come from `raw/` and are never written to; outputs go to
`projects/<slug>/work/` (see [workspace](workspace.md)). Commands use
placeholders. FFmpeg flags are stable but check `ffmpeg -h` or the
[docs](https://ffmpeg.org/ffmpeg.html) when a build behaves differently
(checked 2026-11-11).

## Probe and normalize first

```bash
ffprobe -v error -show_entries stream=codec_name,pix_fmt,color_space,color_primaries,color_transfer,color_range,width,height,r_frame_rate,avg_frame_rate,sample_rate:format=duration -of json <in.mp4>
```

Phone and screen recordings are often variable frame rate (`r_frame_rate` and
`avg_frame_rate` differ). Cut points then drift against audio. Convert each
source once to a constant-rate SDR BT.709 working copy and cut from that:

```bash
ffmpeg -i <raw.mov> -fps_mode cfr -r 30 -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -ar 48000 -b:a 192k work/<clip>_cfr.mp4
```

FFmpeg applies rotation metadata automatically. Pick one frame rate for the
whole project (30 for most social work; keep 24 or 25 only when the footage or
brand calls for it) and do not mix.

### HDR to SDR tone-mapping and color tags

Modern iPhones and mirrorless cameras frequently record 10-bit HDR
(`pix_fmt` such as `yuv420p10le`/`p010le`, `color_space` `bt2020nc`, and
`color_transfer` `smpte2084` [PQ] or `arib-std-b67` [HLG]). Dropping HDR
footage straight into `-pix_fmt yuv420p` without tone-mapping exports
washed-out, grey or blown-out video.

When the probe shows PQ, HLG or `bt2020nc`, tone-map explicitly to SDR BT.709
during normalization (requires an FFmpeg build with `libzimg`/`zscale`; swap
`tonemap=hable` for `tonemap=mobius` if highlights on bright UI or skin need
smoother roll-off):

```bash
ffmpeg -i <raw_hdr.mov> -fps_mode cfr -r 30 \
  -vf "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:v libx264 -crf 16 -preset fast -c:a aac -ar 48000 -b:a 192k work/<clip>_sdr_cfr.mp4
```

Always write explicit BT.709 output tags (`-colorspace bt709 -color_primaries
bt709 -color_trc bt709 -color_range tv`) on SDR encodes so QuickTime, Apple
devices and social transcoders agree on gamma and range.

### Optional grading, stabilization and multicam

- **3D LUT grading:** apply a `.cube` LUT in SDR BT.709 space (after
  tone-mapping if the source was HDR): `-vf "lut3d=file=<look.cube>:interp=tetrahedral"`.
- **Two-pass stabilization:** for shaky handheld footage (requires an FFmpeg
  build with `libvidstab`), detect camera motion first and transform with a
  light zoom to hide warped edges:
  `ffmpeg -i <in.mp4> -vf "vidstabdetect=shakiness=5:result=work/trf.trf" -f null -`
  then `ffmpeg -i <in.mp4> -vf "vidstabtransform=input=work/trf.trf:smoothing=10:zoom=5,unsharp=5:5:0.8:3:3:0.4" -c:a copy work/stab.mp4`.
- **Multicam alignment:** extract 16 kHz mono scratch WAVs from each angle,
  find the exact sample lag via audio-waveform cross-correlation, and trim each
  camera stream to a shared zero point before building the EDL.

## Trim and join

```bash
# Frame-accurate trim, re-encoded. Input-side -ss/-to seeks fast and is exact when re-encoding.
ffmpeg -ss 00:00:12.500 -to 00:00:31.000 -i <in.mp4> -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k work/cut.mp4

# Join clips that share codec, size, frame rate and sample rate (no re-encode).
# list.txt lines:  file 'cut_01.mp4'
ffmpeg -f concat -safe 0 -i list.txt -c copy work/joined.mp4

# Join mixed sources (re-encodes).
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" work/joined.mp4
```

`-c copy` trims land only on keyframes, so use it for storage, not for edit
points. Speed changes: `-vf setpts=PTS/2 -af atempo=2` doubles speed; keep
sped-up waits honest and visible in demos ([demo](demo.md)).

### Cut and transition invariants

Follow these six invariants on every edit so cuts stay click-free, frame-locked
and crisp:

- **~30 ms audio fades on every hard cut:** apply
  `afade=t=in:d=0.03,afade=t=out:st=<dur-0.03>:d=0.03` on each cut segment so
  waveform discontinuities never click or pop.
- **Reset timestamps on every trimmed segment:** apply `setpts=PTS-STARTPTS`
  and `asetpts=PTS-STARTPTS` whenever trimming inside a filtergraph or before
  concatenation so downstream A/V timing never drifts.
- **Pad ASR-driven speech cuts:** leave `~80–120 ms` of pre/post padding around
  Whisper word boundaries so plosives (`p`, `t`, `k`) and trailing consonants
  are never clipped.
- **Strict spec-match before `xfade`:** every clip entering `xfade` (and
  `acrossfade`) must share identical resolution, `pix_fmt`, fps and timebase
  (`fps=30,settb=AVTB` or matching `-video_track_timescale`). Pre-render static
  title or end cards into matching fixed-frame MP4s before passing them into
  `xfade`.
- **Tail-freeze when voiceover outruns video:** if narration finishes slightly
  after the final video frame, extend the last frame cleanly with
  `-vf "tpad=stop_mode=clone:stop_duration=<sec>"` instead of cutting to black
  or clipping the final syllable.
- **Burn subtitles last:** apply burned-in captions only after all trimming,
  scaling, reframing and transitions are locked so glyph edges stay sharp at
  final resolution and timestamps match the finished timeline.

## Jump cuts and silence removal

`silenceremove` acts on audio only and desyncs the picture. Cut both streams
from the same ranges instead.

1. Prefer word gaps from the Whisper JSON: keep each phrase from its first
   word start minus 80–120 ms to its last word end plus 80–120 ms. This also
   lets you drop fillers and false starts, which silence detection cannot see.
2. Or detect silence: `ffmpeg -i <in.mp4> -af silencedetect=noise=-35dB:d=0.4 -f null - 2> work/silence.log`
   and read `silence_start` and `silence_end`. Speech sits around -16 to -26 dB,
   so -30 to -40 dB is a sensible threshold (rule of thumb; tune per room). The
   filter defaults, -60 dB and 2 s, are too loose for editing.
3. Invert the silences to keep ranges, pad each by `~80–120 ms` so plosives and
   trailing consonants are not clipped, and drop ranges shorter than about
   0.3 s.

Small cuts via select (a few ranges):

```bash
ffmpeg -i <in.mp4> \
  -vf "select='between(t,0,4.2)+between(t,5.1,9.8)',setpts=N/FRAME_RATE/TB" \
  -af "aselect='between(t,0,4.2)+between(t,5.1,9.8)',asetpts=N/SR/TB" \
  -c:v libx264 -crf 18 -c:a aac work/jumpcut.mp4
```

For many ranges, use the EDL below. [auto-editor](https://github.com/WyattBlue/auto-editor)
(Unlicense) automates silence cuts if the user approves installing it. A
cut every second or two hides pauses but also removes natural breath; listen
to the result and restore a beat before a punchline or a number.

### Presenter rough-cut heuristics

When assembling a single-camera talking head from raw takes:

- **Multi-take curation manifest (`work/takes_packed.md`):** before assembling
  the rough cut, log repeated takes side by side (line/beat, clip + timecode,
  delivery note, `pick`/`drop` reason) so the selection is auditable and easy
  to swap without re-hunting raw clips.
- **Last complete retake wins:** when a speaker restarts or stumbles mid-thought,
  drop the false starts and keep the final clean delivery.
- **Alternating punch-in zoom (`100% / 110%`):** alternate a subtle crop/scale
  bump across consecutive jump cuts (`scale=iw*1.1:ih*1.1,crop=iw/1.1:ih/1.1`)
  so single-camera cuts look intentional rather than glitchy.
- **Cut on energy troughs:** place every cut point inside a low-energy silence
  trough, never mid-word or mid-plosive.
- **Post-cut duplicate-phrase check:** re-transcribe the rough cut and flag any
  phrase repeated within a 10-second window to catch missed retakes before
  locking the timeline.

## EDL CSV to commands

Keep the cut list in a file the user can read and edit. One row per kept
range; no commas inside fields. Run from the project folder, so `raw/` is `../../raw/`.

```csv
id,source,in,out,note
01,../../raw/<clip-a>.mp4,00:12.400,00:15.100,hook
02,../../raw/<clip-a>.mp4,00:31.000,00:36.800,problem
```

```bash
: > work/list.txt
while IFS=, read -r id src tin tout note; do
  [ "$id" = id ] && continue
  ffmpeg -y -ss "$tin" -to "$tout" -i "$src" -c:v libx264 -crf 18 -preset medium -r 30 -pix_fmt yuv420p \
    -c:a aac -ar 48000 -b:a 192k "work/seg_$id.mp4"
  echo "file 'seg_$id.mp4'" >> work/list.txt
done < work/edl.csv
ffmpeg -y -f concat -safe 0 -i work/list.txt -c copy work/rough.mp4
```

Every segment shares codec, size, rate and sample rate, so the join needs no
re-encode. Reset timestamps (`setpts=PTS-STARTPTS`, `asetpts=PTS-STARTPTS`)
when filtering segments and apply `~30 ms` audio fades at each seam
(`-af afade=t=in:d=0.03,afade=t=out:st=<dur-0.03>:d=0.03`) so hard cuts never
click. Map EDL rows to storyboard scenes by id so a revision touches one row.
The EDL-file idea follows the layered pipeline in `affaan-m/ecc` (MIT; see
SOURCES).

### NLE interchange (.otio and FCPXML)

When handing a rough cut off to DaVinci Resolve, Premiere Pro or Final Cut Pro
for manual grading, sound finish or client tweaks, export a non-destructive
timeline instead of baking irreversible cuts:

- **OpenTimelineIO (`.otio`):** build a timeline from `work/edl.csv` with the
  `opentimelineio` Python library (propose installing it first per
  [workspace](workspace.md#propose-installs-then-wait)). Resolve and Premiere
  import `.otio` natively or via adapters while preserving original media links,
  handles and separate audio tracks.
- **FCPXML:** generate standard FCPXML directly from `work/edl.csv` with zero
  extra dependencies, referencing `raw/` clips and exact source timecodes for
  Final Cut Pro and DaVinci Resolve.

Check: the rough cut's duration matches the sum of the EDL, speech starts and
ends on the right words, and no audio click or clipped syllable at a seam.

## Field shooting and semantic B-roll

When guiding a shoot or organizing incoming B-roll for a talking-head hybrid:

### Three-capture field shooting rule

- **Three angles per moment:** capture every key action **close**, **medium**,
  and **wide (0.5x)** in 2–3 s steady clips so the edit always has cut-on-action
  coverage without jump-cut fatigue.
- **Motion discipline:** hold the phone completely static when the subject is
  moving; add a slow push-in or lateral slide only when the subject is still.
- **Presenter through-lines:** capture at least **5 through-line shots** of the
  presenter (entering, working, reacting, glancing up) to anchor transitions
  and open/close beats.

### Semantic B-roll pipeline

1. **Role tagging:** classify every candidate clip by visual role
   (`talking-head`, `product-ui`, `b-roll-action`, `establishing`, `cutaway`)
   alongside duration and framing.
2. **Labeled contact sheet:** render a thumbnail sheet with clip ID and role
   burned onto each tile (`fps=1/2`, `drawtext`, `tile`) so the user picks
   B-roll visually rather than guessing filenames.
3. **Ban memory (`work/broll_bans.json`):** keep a project-local JSON log of
   rejected clips (with reason) and already-placed clip/timecode ranges so
   subsequent B-roll passes never recycle a vetoed or previously used shot.

## Reframe 16:9 to 9:16

Choose by content, not by habit.

| Source | Method | Why |
| --- | --- | --- |
| Talking head, subject near center | Crop | Fills the frame; keeps resolution if the source is 4K or at least 1080p |
| Subject off-center or moving | Crop with an x offset per scene | `crop=ih*9/16:ih:<X>:0`; change X at cuts, not mid-shot |
| Wide scene, context matters | Blurred pad, last resort | Whole frame stays visible but uses little of the screen |
| Screen recording, dashboard, wide UI | Redesign | A cropped desktop loses context and its text is unreadable on a phone |

```bash
# Center crop to 1080x1920
ffmpeg -i <in.mp4> -vf "crop=ih*9/16:ih,scale=1080:1920:flags=lanczos,setsar=1" -c:a copy work/vert_crop.mp4

# Blurred pad: sharp original in the middle, blurred copy behind
ffmpeg -i <in.mp4> -filter_complex \
 "[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:2[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1" \
 -c:a copy work/vert_pad.mp4
```

Redesign for screen recordings: compose a vertical layout in HyperFrames, such
as the UI zoomed to the active region in the upper band, a headline or
caption below it, and a split for before and after. One timeline, several
aspect templates: do not edit each aspect separately. Record mobile UI at 9:16
natively when the product has a mobile app. Details and safe areas:
[demo](demo.md) and [social](social.md#safe-zones).

A 1080p source cropped to 9:16 has only 608 px of width; scaling it to 1080
softens the image. Shoot or screen-record with a vertical delivery in mind
when possible.

### Active-speaker reframing and 2-speaker podcasts

- **Smoothed active-speaker tracking:** when tracking a moving speaker across a
  16:9 frame (using per-shot keyframes, or a local face/speaker tracker if the
  user approves installing one), apply a **deadband** (ignore small head drifts
  within ~4–8% of frame width) and clamp **max pan velocity** on the crop X
  coordinate. Never feed raw per-frame face boxes straight into `crop`: it
  produces seasick jitter. For static presenters, switch X only at cuts.
- **2-speaker podcasts in 9:16:** choose the mode that fits the conversation:
  - **Stacked split-screen** for rapid banter, interruptions and visible
    reactions — crop each speaker to a 9:8 box, scale to `1080x960` and stack
    with `vstack` (from a single 16:9 2-shot; for separate camera angles, crop
    each input directly to `1080x960`):
    ```bash
    ffmpeg -i <wide_2shot.mp4> -filter_complex \
      "[0:v]crop=iw/2:iw*4/9:0:(ih-iw*4/9)/2,scale=1080:960:flags=lanczos[top];\
       [0:v]crop=iw/2:iw*4/9:iw/2:(ih-iw*4/9)/2,scale=1080:960:flags=lanczos[bot];\
       [top][bot]vstack=inputs=2,setsar=1[v]" -map "[v]" -map 0:a -c:a copy work/podcast_split.mp4
    ```
  - **Speaker-cut mode** for clean storytelling and longer answers — full-frame
    `1080x1920` crop switching to the active speaker with a minimum hold of
    `~1.5–2 s` so quick backchannels ("yeah", "right") do not trigger rapid
    ping-pong cuts.

## Low-resolution preview

The user approves the rough cut at preview quality before any final encode.

```bash
ffmpeg -i work/rough.mp4 -vf scale=540:960 -c:v libx264 -crf 30 -preset veryfast -r 30 -pix_fmt yuv420p \
  -c:a aac -b:a 96k work/preview_rough.mp4
```

Show the preview with a short change list (cuts, order, reframe), then wait.
Previews of the later phases follow the same rule: low-res, quick, and
rebuilt after every change. Never replace an approved preview silently.

## Export presets

Final encode only after the user approves the finished preview. Write to
`exports/`.

```bash
# Social master 1080x1920 for Reels, TikTok, Shorts
ffmpeg -i <final-mix.mov> -c:v libx264 -profile:v high -level:v 4.1 -pix_fmt yuv420p -preset slow -crf 18 -r 30 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart exports/<slug>_1080x1920.mp4
```

Constant frame rate (`-r 30`), 4:2:0 8-bit, explicit BT.709 color tags and
`+faststart` (moov atom at the front) are what keep playback, Apple/QuickTime
color rendering and upload processing predictable. A different crf
trades size for quality; 18 is a quality-first default for a master that the
platforms re-encode anyway. Platform limits (length, file size, resolution,
bitrate) change: take them from [social](social.md) and re-verify at the
platform's own help pages before the final render.

Landing-page loops and embedded players use different codecs, no audio,
posters and size budgets; hand those to [web](web.md). Feed variants (4:5,
1:1) use the same timeline with a different crop or layout.

### Messaging / WhatsApp preset (`< 10 MB`)

Use this 2-pass size-capped preset when sharing previews or ad cuts over
WhatsApp, Slack or Telegram. Scale the minor edge to `720p`, apply light
denoising (`hqdn3d=1.5:1.5:4:4`) so film grain does not blow up the bitrate,
and budget video bitrate for `~9.5 MB` total with `96k` AAC audio:
`video_kbps = floor((9.5 * 8192 / duration_s) - 96)`.

```bash
# Replace <DUR_S> with ffprobe duration in seconds and <V_KBPS> with (9.5 * 8192 / DUR_S) - 96
VF="scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)',hqdn3d=1.5:1.5:4:4,format=yuv420p"
ffmpeg -y -i <final-mix.mp4> -vf "$VF" -c:v libx264 -b:v <V_KBPS>k -pass 1 \
  -passlogfile work/wa2pass -an -f null /dev/null
ffmpeg -y -i <final-mix.mp4> -vf "$VF" -c:v libx264 -b:v <V_KBPS>k -pass 2 \
  -passlogfile work/wa2pass -c:a aac -b:a 96k -ar 48000 -movflags +faststart \
  exports/<slug>_msg_720p.mp4
```

## Verify the file

```bash
ffprobe -v error -show_entries stream=codec_name,profile,pix_fmt,color_space,color_primaries,color_transfer,color_range,width,height,r_frame_rate,avg_frame_rate,sample_rate,channels:format=duration,size -of json exports/<file>.mp4

# moov before mdat means faststart worked
ffmpeg -v trace -i exports/<file>.mp4 2>&1 | grep -m2 -E "type:'(moov|mdat)'"

# Tier 1 deterministic defect scans: full decode, dead black frames and freezes
ffmpeg -v error -i exports/<file>.mp4 -c:v rawvideo -f null -
ffmpeg -i exports/<file>.mp4 -vf "blackdetect=d=0.1:pix_th=0.10,freezedetect=n=-60dB:d=2" -an -f null - 2>&1 | grep -E "black_|freeze_"

# Frame 0 and a mid frame, to look at
ffmpeg -i exports/<file>.mp4 -frames:v 1 work/check_first.png
ffmpeg -ss 00:00:05 -i exports/<file>.mp4 -frames:v 1 work/check_mid.png
```

Expect h264 High, `yuv420p`, 1080x1920, `r_frame_rate` equal to
`avg_frame_rate`, aac at 48000 Hz, zero full-stream decode errors, no
unintended `blackdetect` or `freezedetect` hits (tune `freezedetect` duration
when deliberate static holds exist), and duration drift within `< 0.6 s` of the
planned storyboard runtime (and within a frame of the approved preview). Check
loudness with the commands in [audio](audio.md), or run the optional local
helper [`analyze_video.py`](../scripts/analyze_video.py) (`qa` mode). Open the
first frame (it is the hook and the thumbnail), and watch the whole file once
on a phone-sized window. The full 3-tier QA and pre-publish list is
[publish-checklist](publish-checklist.md); the agent never publishes.

Check: the probe matches the preset, frame 0 is the hook, and the export is
named, versioned and placed in `exports/`.

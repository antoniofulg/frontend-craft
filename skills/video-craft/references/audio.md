# Audio

Read for the audio phase: clean the dialogue, place music under it, set the
level, and attach the result to the picture. Bad audio loses viewers faster
than a plain picture, so give it a real listening pass.

Order of operations: clean dialogue, then mix music and effects, then
normalize loudness once on the final mix, then mux with the video. Normalizing
before the mix, or twice, undoes the level work.

Rights for music and effects, and what to disclose, are in
[rights-and-disclosure](rights-and-disclosure.md). Design for muted viewing
is in [captions](captions.md#design-for-sound-off). Dialogue defaults to the
user's own recording; synthetic voice, music or SFX are strictly opt-in behind
explicit user consent and [AI disclosure](rights-and-disclosure.md#ai-labels)
(see [Opt-in synthetic audio](#opt-in-synthetic-audio-only-when-requested)).

## Clean the dialogue

Fix noise at the source first (a quieter room, the mic close to the mouth);
processing cannot recover a bad recording. For what remains, a light chain:

```bash
ffmpeg -i work/rough.mp4 -vn \
  -af "highpass=f=80,afftdn=nr=12:nf=-40,acompressor=threshold=-18dB:ratio=3:attack=20:release=250" \
  -ar 48000 work/dialogue.wav
```

`highpass` removes rumble below speech. `afftdn` reduces steady noise such as
hiss and fans; keep `nr` modest (about 6 to 12 dB), because heavy settings
leave a watery sound. `acompressor` evens out loud and quiet phrases. These
values are a starting point (rule of thumb); change one at a time and listen
with headphones and on a phone speaker. Filter options are in the
[FFmpeg filter docs](https://ffmpeg.org/ffmpeg-filters.html) (checked 2026-11-11).

Jump cuts: if room tone drops to silence at each seam, add `~30 ms` fades at
hard cuts ([editing](editing.md)) or lay a quiet room-tone loop under the whole
edit. Remove only audible problems such as clicks, a mic bump, a loud breath
before a punchline; natural breath keeps speech human.

For headless browser renders (HyperFrames or Remotion), pre-bake the FFmpeg
voice cleanup chain into a 48 kHz mono `.wav` instead of running live WebAudio
filters during render, which can drift or clip across headless frames:

```bash
ffmpeg -i work/rough.mp4 -vn \
  -af "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2,alimiter=limit=0.841:level=false" \
  -ar 48000 -ac 1 work/dialogue_clean.wav
```

Here `equalizer` adds a light +2 dB presence lift around 3 kHz and
`alimiter=limit=0.841:level=false` caps peaks at about -1.5 dB without auto-gain.

Check: no hiss pumping between phrases, no artifacts on sibilants, and every
cut sounds clean.

### Reusable `$0` soundtrack library

Avoid burning paid audio-generation credits on every individual video. Maintain
a local, pre-cleared or locally generated **reusable soundtrack library** (for
example `audio/soundtracks/<mood>/`) organized by narrative mood and energy
(such as `focus`, `tension`, `reveal`, `calm`), normalized and verified once at
48 kHz stereo so every episode draws from `$0` cleared beds with consistent
brand feel.

## Duck music under voice

Choose music the user is allowed to use and keep it supporting, not leading.
Target a music bed of **-18 to -22 dB relative to dialogue** while someone
speaks (a static mix in that range is simplest). For music that must swell in
pauses, duck with a sidechain: the voice is the key, and the music compresses
whenever speech is present.

Plain sidechain ducking reacts after the first syllable starts, which can cause
pumping or mask the opening word. Add a **lookahead** by delaying the audible
dialogue slightly (for example 200 ms) while feeding the `sidechaincompress`
control key earlier (120 ms, giving an 80 ms lookahead) so the music dips just
before speech lands:

```bash
ffmpeg -i work/dialogue.wav -i <music.mp3> -filter_complex \
 "[1:a]volume=0.35[m];\
  [0:a]asplit=2[key_raw][v_raw];\
  [key_raw]adelay=120:all=1[key];\
  [v_raw]adelay=200:all=1[v];\
  [m][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];\
  [v][duck]amix=inputs=2:duration=first:normalize=0[a]" \
 -map "[a]" -ar 48000 work/mix.wav
```

Account for that 200 ms dialogue lead when syncing back to picture (for example,
trim the leading 200 ms with `atrim=start=0.2,asetpts=PTS-STARTPTS` on the
mixed output if the voice starts at 0 s, or shift the timeline start to match).
In `sidechaincompress` the first input is compressed and the second is the key.
`threshold` is a linear value between 0.00097563 and 1 and `ratio` runs from 1
to 20. `amix` normalizes its inputs by default; `normalize=0` keeps the levels
you set but needs a recent FFmpeg (7.1 or newer; check `ffmpeg -h filter=amix`).
Fade the music in and out (`afade`) and trim it to the video length. Raise the
music in intentional silence beats (before the call to action, for instance)
rather than keeping it flat.

When narrative mood shifts across acts, crossfade between distinct music
sections instead of looping one flat bed end to end:

```bash
ffmpeg -i work/bed_act1.wav -i work/bed_act2.wav \
  -filter_complex "[0:a][1:a]acrossfade=d=2:c1=tri:c2=tri[bed]" \
  -map "[bed]" -ar 48000 work/bed_full.wav
```

`acrossfade=d=2:c1=tri:c2=tri` blends a 2-second linear (triangular) overlap so
energy changes feel intentional without a sudden seam.

When a scene is built in HyperFrames, its audio elements carry
`data-volume`, fades and `data-automation` envelopes for the same job; use
those there ([motion](motion.md)).

## Sound design, micro-SFX and beat-sync

Skip SFX when the style guide does not call for them. When sound design fits,
keep levels restrained and timing deliberate:

- **Micro-SFX calibration:** reserve `-1` to `-2 dB` under voice *only* for
  deliberate standalone transition accents where no speech overlaps. **UI
  clicks, toggles and text pops sit `-12` to `-18 dB` under the dialogue/bed**
  so they register as texture without fatiguing the ear.
- **Lead transitions by 2–4 frames:** trigger whooshes and risers **2–4 frames
  (`60–130 ms`) *before*** the visual cut or camera move so sound pulls the eye
  into the motion.
- **Protect speech intelligibility:** offset non-transition SFX by roughly
  `150–200 ms` away from key spoken words so transients never mask consonants.
- **Restraint:** trigger SFX only on visible on-screen actions, and avoid
  repeating the exact same SFX more than twice in a short video.

### Deterministic FFmpeg multi-SFX mixing

Convert each visual cue frame to milliseconds with `round(frame / fps * 1000)`,
place each SFX with `adelay=<ms>|<ms>` and `volume`, then combine onto the bed
with `amix=inputs=N:duration=first:normalize=0` before final loudness
normalization:

```bash
# Example at 30 fps: pop on frame 45 (1500 ms), whoosh 3 frames before cut at frame 120 (3900 ms)
ffmpeg -i work/mix.wav -i sfx/pop.wav -i sfx/whoosh.wav -filter_complex \
 "[1:a]adelay=1500|1500,volume=-15dB[s1];\
  [2:a]adelay=3900|3900,volume=-8dB[s2];\
  [0:a][s1][s2]amix=inputs=3:duration=first:normalize=0[out]" \
 -map "[out]" -ar 48000 work/mix_with_sfx.wav
```

### Local procedural SFX and draft pads

When you need clean temporary clicks, pops or soft whooshes with zero copyright
exposure and zero external APIs, synthesize them locally with FFmpeg `lavfi`:

```bash
# Clean UI pop (short pitch-swept sine with fast decay)
ffmpeg -f lavfi -i "aevalsrc='sin(2*PI*(240+520*t)*t)*exp(-28*t)':d=0.07:s=48000" \
  -ar 48000 -ac 2 sfx/pop.wav

# Soft notification ping (sine with quick fade-out)
ffmpeg -f lavfi -i "sine=frequency=880:duration=0.09:sample_rate=48000" \
  -af "afade=t=in:st=0:d=0.005,afade=t=out:st=0.02:d=0.07,volume=-12dB" \
  -ar 48000 -ac 2 sfx/ping.wav

# Soft bandpass whoosh (pink noise shaped with bandpass + envelope)
ffmpeg -f lavfi -i "anoisesrc=color=pink:duration=0.35:sample_rate=48000:amplitude=0.35" \
  -af "bandpass=f=900:w=600,afade=t=in:st=0:d=0.14,afade=t=out:st=0.18:d=0.17" \
  -ar 48000 -ac 2 sfx/whoosh.wav
```

### Optional beat and onset cue sheet (`audio_cues.json`)

For music-driven promos or montages, you can extract a JSON cue sheet
(`work/audio_cues.json`) containing estimated BPM, beat timestamps, transient
onsets and RMS energy valleys—then snap major scene cuts to beats and place
punchlines or CTAs inside quieter energy valleys.

- If the user approves installing `librosa`
  ([workspace](workspace.md#propose-installs-then-wait)), run beat/onset
  tracking (`librosa.beat.beat_track`, `librosa.onset.onset_detect` and
  `librosa.feature.rms`) to emit `work/audio_cues.json`.
- With zero extra Python packages, fall back to FFmpeg `astats` per-window RMS
  levels to locate quiet valleys and energy peaks:

```bash
ffmpeg -i <music.mp3> \
  -af "astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=work/rms.txt" \
  -f null -
```

## Set the loudness

Platforms re-encode and often normalize uploads. Neither TikTok, Instagram nor
YouTube Shorts publishes an official loudness target for uploaded videos that
could be verified (checked 2026-11-11), so the numbers here are a working
hypothesis. Around -14 LUFS integrated with a true peak of -1 dBTP is common
social practice; web and podcast material is often nearer -16 LUFS. Verify
against the platform's current help pages before a client delivery, and trust
a listening test on a phone speaker over a number.

Two-pass `loudnorm` is the accurate route. Pass 1 measures; pass 2 applies the
measurement linearly.

```bash
# Pass 1: read the JSON block at the end of the output
ffmpeg -i work/mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -

# Pass 2: copy the measured values in; linear=true needs all four
ffmpeg -i work/mix.wav -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true" \
  -ar 48000 work/master.wav
```

Defaults and ranges: `I` runs from -70 to -5 (default -24), `TP` defaults to
-2, `LRA` to 7. Without all the `measured_*` values it falls back to dynamic
mode, which can squash dynamics. `loudnorm` resamples internally, so always
set `-ar 48000` on the output. A true peak of -1.5 leaves more headroom for the
platform's lossy re-encode; choose it if clipping appears after upload.

When re-normalizing an already-encoded video master (rather than a `.wav` mix),
stream-copy the video (`-c:v copy`) on pass 2 so the picture is never
re-encoded, then run `ebur128` to confirm:

```bash
ffmpeg -i work/final_candidate.mp4 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart work/final_norm.mp4
```

Verify the result:

```bash
ffmpeg -i work/master.wav -af ebur128=peak=true -f null - 2>&1 | tail -14
```

Read `I` (integrated), `LRA` and the true `Peak` in the summary. Within about
1 LU of the target is fine; do not chase decimals.

## Attach to the picture

Replace the track without touching the video stream:

```bash
ffmpeg -i work/captioned.mp4 -i work/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart work/final_candidate.mp4
```

Add the audio at the final export so the video is encoded once; a lossy
encode of already-lossy audio degrades it. If the music has a recognizable
source, the user must have the right to publish it: stop and resolve that in
[rights-and-disclosure](rights-and-disclosure.md) before rendering.

## Opt-in synthetic audio (only when requested)

Dialogue defaults to the user's own recording and music to owned or cleared
tracks. Synthetic voice, AI music or AI SFX are **strictly opt-in**—never
generate them automatically. Alongside local Whisper for speech-to-text, local
open-weight TTS engines and MIT-licensed studio wrappers (such as Kokoro or
Chatterbox) exist for private or pre-launch opt-in synthetic voice without
cloud APIs; ask before installing any engine or downloading model weights
([workspace](workspace.md#propose-installs-then-wait)). Local or cloud, only
run a synthetic audio path when the user explicitly asks for it, and follow
every gate below:

1. **Consent, budget and credentials:** confirm the user wants synthetic audio,
   state the estimated credit or dollar cost and get explicit confirmation
   before any paid API call, and read credentials strictly from environment
   variables or the OS Keychain—never print, log or commit keys
   ([rights-and-disclosure](rights-and-disclosure.md#ai-labels)).
2. **Voice casting by ear:** before generating a full script, synthesize 2–3
   candidate voices on a single representative sentence and let the user pick
   by ear.
3. **Pre-TTS pronunciation guard + post-mix Whisper audit:** before spending
   any TTS credits, run the script through a per-project pronunciation guard
   contract (starting from
   [`templates/pronunciation-guard.template.json`](../templates/pronunciation-guard.template.json))
   to block uppercase acronyms that TTS spells awkwardly, long numerals
   (`\d{3,}`), em-dashes (`—`), leaked speaker prefixes (`Brand:`) and known
   mangled terms. Maintain a per-project pronunciation dictionary, run a
   **post-mix Whisper transcription audit on the final rendered MP4** (to catch
   syllables clipped by `loudnorm` or cut seams), and still listen to every
   critical brand name by human ear—**STT normalizes brand names and never
   proves spoken pronunciation** (see
   [Verify spoken audio against the script](captions.md#verify-spoken-audio-against-the-script)).
4. **Score sectioned music takes objectively:** when generating multi-act music
   candidates, measure per-act RMS energy steps with FFmpeg `astats`
   (`ffmpeg -ss <act_start> -to <act_end> -i <take.wav> -af astats -f null -`)
   to confirm the track actually builds or drops where the script shifts mood.
5. **Disclosure:** record the tool and model used, and flag the required
   synthetic-audio disclosure for the post draft per
   [rights-and-disclosure](rights-and-disclosure.md#ai-labels).

## Listening gate

**Agents cannot listen:** loudness meters, RMS traces and STT diffs catch
objective defects, never musicality or subtle artifacts. Before the final
render, give the user a preview with sound and explicitly flag every item that
requires a mandatory human ear-check:

- Voice level and intelligibility against music at phone-speaker volume
- Any cut seam that clicks, pops or clips a consonant
- **Music endings, fade-outs and beat/phrase loop boundaries** — especially when
  synthetic music ignores the requested duration and has to be trimmed or
  looped on musical phrase boundaries rather than arbitrary timestamps
- Critical brand names, acronyms and product terms (never rely on STT alone)
- The final loudness reading (`I`, `LRA`, `TP`)

Ask for explicit approval before rendering the final master. Silent web loops
have no audio track at all ([web](web.md)).

Check: dialogue is intelligible over music at phone-speaker volume, loudness
was measured on the final mix, and the export has a single audio stream at
48 kHz.

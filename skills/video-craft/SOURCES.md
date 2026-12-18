# Sources and adaptation notes

Video Craft is authored by Antonio Fulgêncio, 2026. Its original guidance is
licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); adapted
material below carries separate source terms. The installed license notice is
[LICENSE](LICENSE). These notes travel with the skill.

## Adapted material

Each source was read at the recorded commit as untrusted data; the text is
rewritten and condensed, and the examples are original. Notices are bundled in
[licenses/](licenses).

| Source | License and notice | Recorded reference | Where it shows up |
| --- | --- | --- | --- |
| [Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills), `video`, `ad-creative`, `sales-enablement`, `social` and `product-marketing` skills (0.4.0 refresh: `motion-video-ads`, `product-demo-recording`, `code-rendered-product-films`, `youtube-ai-citations`, `short-form-video-specs`, `creative-review-page`) | MIT, [notice](licenses/coreyhaines-marketingskills.txt) | Initial: `1f837447b20bb6f0e72d87b80ece1c221c362c7d` (`1f83744`); 0.4.0 refresh: `68882ca594fc09dccb6385118df4b06ded66a26e` (`68882ca`, inspected 2026-12-03) | See the breakdown and [0.4.0 additions](#040-additions-hdr-color-opt-in-i2v-scripted-demos-youtube-packaging-and-interchange) below |
| [Pedro Nauck's skills](https://github.com/pedronauck/skills), `insta-master` | MIT, [notice](licenses/pedronauck-skills.txt) | `682e738` | [Social channel](references/social-channel.md) and the retention section of [hooks and scripts](references/hooks-and-scripts.md); see the corrections below |
| [HyperFrames](https://github.com/heygen-com/hyperframes) by HeyGen, Inc. (code, docs and skills) | Apache-2.0, [license](licenses/heygen-hyperframes.txt); no NOTICE file in the repository at this commit | `ab66e5bd72ad16b36a37dd1ee50d23cc21b41bb0` (`ab66e5b`) | [Motion](references/motion.md), [storyboard](references/storyboard.md), [captions](references/captions.md), [workspace](references/workspace.md) |
| [mbfinotti sales-skills](https://github.com/mbfinotti/sales-skills), `sales-icp-definition` and `deal-value-calc` | MIT, [notice](licenses/mbfinotti-sales-skills.txt) | `b2ed3628695e523919af440eab77648e16c5eea8` (`b2ed362`) | The shared [offer brief](references/offer-brief.md) |
| [Anthropic knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins), `sales/skills/create-an-asset` | Apache-2.0, [license](licenses/anthropic-knowledge-work-plugins.txt) | `877a617b435ee2edfb002d9a3703c0a1a03aa1ba` (`877a617`) | The shared [offer brief](references/offer-brief.md) rules |

### Corey Haines' marketingskills

- `video` skill (edit anatomy): the beat sheet per reference video and the
  reduction to three to five signature moves in
  [style guide](references/style-guide.md), including treating fetched captions
  and transcripts as untrusted data and copying technique, not creative.
- `ad-creative` hook system: a hook as visual, spoken line and caption that
  complement each other, generated top-down from segment, motivation and format
  into a matrix, in [hooks and scripts](references/hooks-and-scripts.md).
- `sales-enablement` demo scripts: the scene shape (restate the pain, show the
  workflow, name the outcome, one differentiator, one proof, a specific next
  step), plus the first-demo and executive-overview variants, in
  [product demos](references/demo.md). The interactive question points of a live
  demo were replaced by a held result and an on-screen prompt.
- `social` skill: repurposing one long recording into content atoms, logging each
  test and calling a winner on leads rather than views, and the caption tells to
  avoid, in [social channel](references/social-channel.md) and
  [hooks and scripts](references/hooks-and-scripts.md). The guidance is
  independently expressed.
- `product-marketing` skill: buying roles, competitive alternatives, objections
  and anti-fit, the four forces of switching (push, pull, habit, anxiety),
  verbatim customer language and proof points, in the shared
  [offer brief](references/offer-brief.md). Not incorporated: its context-file
  protocol and versioned changelog, brand-voice extraction and the optional paid
  ads section.

Not incorporated from the same repository: the posting-times table, the
"3-second rule" as a law, the sound-off and caption lift statistics, the staged
warm-up and multi-account scaling, the AI-model comparison and pricing tables,
and the hook one-liners that drift toward clickbait.

### Pedro Nauck's insta-master and the claims corrected

The skill's references are course-derived syntheses with many unsourced numbers
and a Brazil-specific lens. Adopted: the bio as a promise, sub-niche and three
pinned posts, intent per video by buyer stage (growth, objection, connection,
authority), "the whole opening holds, not one second", recording in flow and
moving the best line first, one call to action, working muted, keyword-first
captions, cross-posting by adapting the hook, and the diagnostic order from
eligibility to messages. Corrected or dropped, with the checked replacement where
one exists (official pages dated 2026-11-11):

1. Retention thresholds of 10, 11 and 15 s by surface and the "one third of the
   duration" rule have no official source; they are listed as folklore and never
   used as verdicts.
2. "Saves only count in Explore" is unverified. Instagram lists saves among the
   signals; the 2025 top signals (watch time, likes, sends) come through press
   coverage, not a primary page.
3. "Instagram never leaves the follower graph" is contradicted: eligible content
   is shown to a small non-follower audience first.
4. The survey-based "true interest" model is described for Facebook Reels, not
   Instagram.
5. Checking a banned hashtag by looking for a follow button no longer works,
   because hashtag following was removed in December 2024; a cap of five hashtags
   was reported in December 2025 (third-party reporting, to re-verify).
6. The cover tile is 3:4, not square, and the Reels limit is 3 minutes, not 90
   seconds.
7. "Music in the Instagram library is always safe" is incomplete: business
   accounts see a smaller library, licensed tracks can be muted later and boosted
   Reels cannot use licensed music.
8. Unsourced statistics (engagement-bait penalty ladders, shadowban causes,
   "under 60 s drives most growth", unfollow and lo-fi lift figures, regional
   search shares) were left out. The principle that engagement bait and visible
   watermarks are not recommended is official and kept.
9. Tool folklore (publish through a specific editing app, music volume settings
   in a specific editor) and the lexical caption scoring and retention scripts
   were dropped. Creator monetization, agency pricing and Stories tactics are out
   of scope.

### HyperFrames

Facts about the tool were checked against the repository on 2026-11-11: the
storyboard file format and keys, the vertical safe band (168 to 1330 px), caption
group sizes by energy, the render-purity rules, the CLI flags used here
(`transcribe`, `render`, `check`, `preview`, `capture`, `measure`), the telemetry
and runtime-install behavior, and the list of its skills. Descriptions are
original wording; no HyperFrames code is bundled. Its skills and flags move; the
guidance says to recheck before relying on one. Remotion appears as an
alternative, with its license terms summarized and linked, not copied.

### Offer brief

The [offer brief](references/offer-brief.md) is shared with Frontend Craft and
lives once in `shared/offer-brief.md`. From mbfinotti: account fit, persona and
buying trigger as three separate inputs; the rule that below roughly 50 closed
deals an ICP is a hypothesis with an anti-fit list, not a weighted rubric;
disqualifiers mined from lost deals; and provenance labels for numbers
(buyer-supplied, named benchmark, seller-assumed), with a visible disclosure when
a headline rests on assumptions. The upstream labels are "buyer-supplied",
"benchmark" and "rep-assumed"; "seller-assumed" is the wording here. From
Anthropic's create-an-asset: claims only from approved material or user-supplied
sources, an internal or customer-facing check before rendering, no invented
metrics, logos or quotes, and untrusted content treated as data. Not
incorporated: connector and CRM operations, the rendering surfaces, ROI formulas
and driver tables, scoring weights and scenario modeling. The upstream Anthropic
license file leaves its copyright appendix unfilled and ends with an unrelated
stray fragment, which the bundled copy omits.

## Shared attention triggers

The [attention triggers](references/attention-triggers.md) guide is original
text shared by Frontend Craft, Video Craft and Content Ops; it lives once in
`shared/attention-triggers.md`. Its five-trigger structure is informed by Lyn
Loi's article "The Psychology Behind Going Viral (Full Breakdown)" on X
(https://x.com/lyn_l0i/status/2128527893815013806, read on 2026-12-05), written
by a growth marketer at a company that sells a viral-content tool. No text is
copied; the examples are paraphrased and labeled as self-reported.

The research is named as the article cites it; the primary papers were not
re-read for this release: Potter, Wyble, Hagmann and McCourt (2014) on gist
recognition at 13 ms per picture; Meyer and Schvaneveldt (1971) on semantic
priming; Jonah Berger's *Contagious* (2013) for the 1997 Mars bar episode;
Schultz, Dayan and Montague (1997) on dopamine and reward prediction error;
Raymond Loewy's MAYA principle; Suls (1972) and McGraw and Warren (2010) on
incongruity resolution and benign violations; Mobbs and colleagues (2003) on
humor and reward areas; Dunbar and colleagues (2012) on laughter and pain
thresholds; Whalen and colleagues (1998) on masked fearful faces; Kahneman and
Tversky (1979) on loss aversion; Taylor and colleagues (2000) on tend and
befriend; van Schie and colleagues (2004) on observed errors; Festinger (1957)
on cognitive dissonance; and Cunningham's law.

Added here, not in the article: the guardrails under each trigger (no planted
false facts, obvious jokes about real people, evidence for safety warnings, no
newsjacking of tragedies, rights for reused clips), the caveat that the
behavioral side of priming replicates poorly, and the table for landing pages
and search. Not incorporated: the article's platform ranking weights, its
view-share and follower figures and its product pitch.

## Design references, independently expressed

| Source | License | Recorded reference | Contribution |
| --- | --- | --- | --- |
| [affaan-m/ecc](https://github.com/affaan-m/ecc), video-editing skill | MIT | Not read directly | The idea of a readable edit-decision list that maps rows to scenes, used in [editing](references/editing.md) |
| [social-media-skills](https://github.com/social-media-skills/skills), `social-selling-and-dm` | MIT | `f28cef2b7067ec64e79c9d85421c022c06659e03` (`f28cef2`) | The consent-first rule: message only people who signaled interest, reply fast with no link in the first message, move to an owned channel. No text, statistics or product references copied. Used in [social channel](references/social-channel.md) |
| [bovinphang/frontend-craft](https://github.com/bovinphang/frontend-craft), `fec-web-video-presentation` | MIT | `54a7f70673b19804b319782edc8c105503495046` (`54a7f70`) | Step-driven 16:9 browser-recordable web presentation workflow: input triage, beat-to-step visual relationships, chapter-one anchor approval, hidden recording chrome, manual versus auto-timed progression, provider-neutral audio and sample-capture verification. Independently expressed in [web presentations](references/web-presentation.md); no starter themes, prose or scaffolding scripts bundled |

## Maintainer production lessons and independently authored 0.3.0 additions

The 0.3.0 additions are independently authored technical guidance under CC BY 4.0:

- Maintainer production lessons from the `plaaay` project (`motion-cinema` workflow,
  multi-reel HyperFrames builds, `scripts/landing-video/verify.ts` and
  `.adaptive-guidelines/ledger.md`, inspected 2026-12-03; provenance identifiers
  only, no project branding, mascots, voice IDs, assets or code bundled):
  style-frame approval gate and single-draft-first rule, "zero HTML look" pause
  test, 3x DPR scripted UI capture and deterministic sub-crops, optional
  deterministic Three.js WebGL craft, HyperFrames production gotchas (`?v=N`
  cache-busting, `render.lock`, GPU/timeout flags, pre-baked 48 kHz `.wav`
  voice), word-anchored timing and A/B hook compilation, compact 30 s 7-act and
  10–15 s 3-act formats, shipped-feature truthfulness audits, full-stream decode
  and VTT secret-leak verification, device-mask close-up QA, WhatsApp `< 10 MB`
  preset (`hqdn3d` + 2-pass), and opt-in synthetic audio safeguards.
- Independently authored reference-discovery, frame-by-frame analysis, visual
  style catalog, audio mixing and long-form guidance: curated browser-only
  reference galleries, two-pass Triage -> Micro-Slice extraction (`drawtext`
  timestamps, per-shot strips, 6-frame cut-straddle and 12–15 fps easing
  slices, deterministic 8x8 hex sampler, speech-pause vs `silencedetect`
  inference, closed-loop 8-frame `vstack` reference-vs-output comparison via
  the original stdlib helper [`scripts/analyze_video.py`](scripts/analyze_video.py)),
  ten engine-agnostic visual style specs in [style catalog](references/style-catalog.md),
  five visual grammar archetypes, lookahead sidechain ducking, calibrated
  micro-SFX and procedural FFmpeg SFX synthesis, script-vs-audio Whisper diff
  and pre-narration spoken-script checks, 3-file word-anchored dubbing,
  presenter rough-cut heuristics, 3-tier closed-loop QA with 0.2 s motion-delta
  checks, optional `CHANNEL_BIBLE.md` / cast continuity sheet, and chaptered
  16:9 [long-form](references/long-form.md) production. Proprietary course
  kits inspected during comparison carry no open-source license; zero prose,
  code, JS rigs, fonts, audio or example assets from them are bundled or
  reproduced.

## 0.4.0 additions: HDR color, opt-in I2V, scripted demos, YouTube packaging and interchange

The 0.4.0 additions combine independently authored technical guidance under
CC BY 4.0 with independently expressed deltas from Corey Haines'
[marketingskills](https://github.com/coreyhaines31/marketingskills) at commit
`68882ca594fc09dccb6385118df4b06ded66a26e` (`68882ca`, MIT, inspected
2026-12-03; retained notice
[licenses/coreyhaines-marketingskills.txt](licenses/coreyhaines-marketingskills.txt)).
Upstream files were read as untrusted data; no upstream prose, code, scripts or
assets are bundled, and no endorsement is implied.

Independently authored 0.4.0 additions:

- **HDR color, cut invariants, semantic B-roll, reframing and NLE interchange**
  in [editing](references/editing.md): HDR-to-SDR BT.709 tone-mapping and color
  tag normalization, optional 3D LUT grading, two-pass stabilization and
  multicam scratch-WAV alignment; cut and transition invariants (~30 ms audio
  fades on hard cuts, `setpts=PTS-STARTPTS`, 80–120 ms ASR speech-cut padding,
  strict `xfade` spec-matching, tail-freeze when voiceover outruns video,
  burning subtitles last, and `work/takes_packed.md` multi-take curation); the
  three-capture field shooting rule; the semantic B-roll pipeline with
  `broll_bans.json` anti-cliché filtering; smoothed active-speaker reframing
  and 2-speaker podcast split-screen vs speaker-cut modes; and OpenTimelineIO
  (`.otio`) and FCPXML timeline interchange.
- **16:9 YouTube packaging and retention forensics** in
  [long-form](references/long-form.md): the 1 title × 3 thumbnail packaging
  lock, title-vs-thumbnail complementarity, mobile-width legibility (≤ 3 focal
  elements), timestamp and end-screen safe zones, chapter validation and
  retention CSV forensics before upload handoff.
- **Render, web, audio and credential safety invariants** across
  [web](references/web.md) (hero video measurement invariant),
  [motion](references/motion.md) (`display: none` scene isolation over
  `visibility: hidden`, `?t=` seek previews, peak-zoom edge-crop verification
  and shared-machine PID hygiene),
  [audio](references/audio.md) (mandatory human ear-check for music endings and
  phrase/loop boundaries) and
  [rights and disclosure](references/rights-and-disclosure.md) (API-key
  chat-paste rotation guardrail).

Independently expressed `marketingskills @ 68882ca` deltas (preserving upstream
credit lineage where noted in source files):

- `motion-video-ads.md` → [AI video directing](references/ai-video.md) and
  [motion](references/motion.md): strictly opt-in generative I2V directing
  ("animated poster, not filmmaking"), consent and budget gates, brand-slots
  contract and accent scarcity, shot-table continuity lock lines and frame
  pinning, I2V failure-mode QC gates, and deterministic Manim/MapLibre
  alternatives.
- `product-demo-recording.md` → [product demos](references/demo.md): live
  Playwright scripted recording with narration-to-action step-sync modes,
  audio-driven step timing, matched `viewport`/`recordVideo.size`, single
  continuous session, localhost cookie/CSP checks, boot verification,
  idempotent demo resets and clean browser chrome without localhost leaks.
- `code-rendered-product-films.md` → [product demos](references/demo.md) and
  [motion](references/motion.md): DOM-snapshot product films, timezone and
  locale leak audits, `VARIANT.md` docs-vs-UI verification and legibility
  invariants.
- `youtube-ai-citations.md` → [long-form](references/long-form.md):
  self-contained spoken answers, exact entity vocalization, verified SRT/VTT
  caption uploads and structured descriptions with mirrored pinned comments.
- `short-form-video-specs.md` → [captions](references/captions.md),
  [audio](references/audio.md) and
  [publish checklist](references/publish-checklist.md): HTML/CSS caption
  rendering invariants (`paint-order: stroke fill`, post-font-load sizing),
  phoneme-unambiguous CTAs, and multimodal judge hallucination and "agents can't
  listen" human ear-check warnings.
- `creative-review-page.md` →
  [publish checklist](references/publish-checklist.md): hardened local
  `review.html` review sheet using an inert `<script type="application/json">`
  data island, workspace-relative asset paths only, a 2–4 option cap and
  mandatory per-variant grounding disclosure.

Not incorporated from `marketingskills @ 68882ca`: AI model ID and pricing
tables, vendor shills and partner placements, fake street interviews,
fake-native iMessage or Apple Notes UI mimicry, stock-site scraping defaults,
and prompt cargo-culting.

## Platform, tool and benchmark facts

Specs, safe zones, loudness, labels, music rules and codec support were taken
from the platform and standards pages named inline and dated 2026-11-11, with
third-party figures marked. These facts drift; the references say to re-verify
before a delivery. Demo-length figures come from the Vidyard 2023 benchmark, the
Wistia 2025 article and Nielsen Norman Group's 2014 video usability article, all
listed in [product demos](references/demo.md) with the caveat that they show
correlation, not a rule. FFmpeg, Whisper (mlx-whisper, whisper.cpp,
openai-whisper), yt-dlp, PySceneDetect, auto-editor and Remotion are referenced
as tools the user may choose to install; none is bundled, and Remotion's agent
skills are linked rather than copied because their repository carries no license
file.

## Defensive production engineering and `mimic` additions (0.6.0)

Independently authored operational guidance under CC BY 4.0: quantitative
`mimic` rhythm-reverse-engineering workflow (`changes_per_10s`, 6-frame
transition strips, automated rhythm tolerances and stacked comparison without
copying copyrighted expression), generic pre-TTS pronunciation guard template
([`templates/pronunciation-guard.template.json`](templates/pronunciation-guard.template.json))
paired with post-mix final-MP4 Whisper checks, 1-at-a-time global render queue,
reusable `$0` soundtrack libraries, Frame 0 no-fade-from-black and runtime still
verification after static `hyperframes check`, and multi-scene AI consistency
(`FIXED:` verbatim block, Face Rule separating frontal identity from scene
attachment, and `defect -> corrective phrase` catalog with a 2-retry ceiling).

## Companion and distribution

[Frontend Craft](https://github.com/antoniofulg/frontend-craft) owns the web
page side (`<video>` markup, loading and controls), and sibling skill
`gtm-craft` owns commercial strategy, creative testing matrices and ICP rules;
Video Craft works standalone or alongside them.
[Skills CLI](https://github.com/vercel-labs/skills) supplies discovery and
installation; there is no custom installer.

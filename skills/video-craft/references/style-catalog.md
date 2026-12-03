# Visual style catalog

Read when choosing an aesthetic direction before storyboarding or building
motion graphics. Pick one concrete style from this catalog instead of
defaulting to generic slides or relying on a bundled animation rig. Pair the
chosen style with the brand's own colors, fonts and assets—or derive a custom
look from real reference videos via [style guide](style-guide.md).

Before animating any timeline, pass the **style-frame approval gate**: render
and get explicit user sign-off on **1 final-quality still per act** (plus hero
object or UI close-ups) so look, type hierarchy and legibility are locked first
([motion](motion.md#studio-motion-craft-no-html-look)).

Every style below is engine-agnostic: build it in HyperFrames, Remotion, Motion
Canvas or FFmpeg without third-party preset kits.

## Quick chooser

| Style | Best for | Motion cadence | Primary medium |
| --- | --- | --- | --- |
| 1. Studio 3D / Cinema Product Film | Flagship launches, hardware, hero loops | Slow inertial drift (700–1100 ms) | 3D/WebGL renders + optical composite |
| 2. 2.5D UI Glass & Spatial SaaS Reveal | SaaS launches, feature promos, UI demos | Damped springs (350–500 ms) + holds | 2x–3x real UI captures + CSS/SVG 3D |
| 3. Editorial Collage & Cutout Explainer | Essays, brand stories, thought leadership | Snappy ease-out (250–400 ms) + stillness | Alpha photo cutouts + paper textures |
| 4. Chalk & Blackboard Explainer | Concepts, math, economics, lessons | Progressive stroke draw (400–800 ms) | Vector SVG paths on matte board |
| 5. Kinetic Typography & Beat-Cut | Short hooks, Reels/Shorts, manifestos | Syllable-locked staggers (50–90 ms) | Display typography + rhythmic cuts |
| 6. Flat Vector & Geometric Storyteller | Onboarding, B2B explainers, multi-locale | Snappy decelerating morphs (250–450 ms) | Crisp SVG/Canvas geometric primitives |
| 7. Archival Documentary & Highlight Callout | Case studies, essays, primary-source proof | Slow Ken Burns (2–5%) + marker sweeps | Cleared archival scans + callout layers |
| 8. Stop-Motion / Tactile Craft (12 fps) | Brand spots, playful campaigns, social loops | Stepped 12 fps poses (`steps()`) | Tactile craft textures / tabletop stills |
| 9. Terminal & Dev-Tool Diagram | Dev tools, API launches, architecture walks | Brisk diffs + one node change per beat | Monospace code blocks + SVG graphs |
| 10. Editorial Talking-Head + Contextual Cutaway | Founder clips, prospecting, authority Reels | Word-gap jump cuts + 2–4 s B-roll beats | Direct-to-camera footage + B-roll |

## Style specifications

### 1. Studio 3D / Cinema Product Film

- **Visual surface & lighting:** seamless dark or neutral cyclorama lit by a soft overhead strip key; shape HDRI reflections on 3D glass and device slabs with negative fill ("black-carding") so edges stay crisp. Apply restrained highlight-only bloom, shallow depth of field and unified 1–2% film grain.
- **Type & color discipline:** monochrome or low-saturation studio ground with brand color reserved for light emissions, specular accents or hero states; clean display sans set large with generous tracking.
- **Motion physics & cadence:** heavy inertial curves (700–1100 ms hero reveals settling into slow continuous drift); avoid bouncy springs on physical hardware or glass slabs.
- **Camera & shot grammar:** slow dolly-ins, controlled 15–30° orbital arcs and macro edge cutaways; motivate luminance shifts smoothly across at least 0.5 s rather than hard-cutting lighting worlds.
- **Sound signature:** deep sub-bass hits on hero reveals, filtered air whooshes on camera moves and a restrained atmospheric bed ducked under concise narration ([audio](audio.md)).
- **When it fits / When it breaks:** fits flagship product films, hardware and hero site loops; breaks on dense UI tutorials, rapid talking-head clips or tight turnarounds lacking clean 3D assets.
- **Engine notes:** render WebGL/Three.js scenes deterministically in HyperFrames or Remotion, or composite pre-rendered 3D image sequences in FFmpeg; avoid faking complex hardware with flat DOM boxes.

### 2. 2.5D UI Glass & Spatial SaaS Reveal

- **Visual surface & lighting:** clean light or deep-slate brand canvas with subtle radial depth; stage real high-DPI product captures (2x–3x) as floating glass or card planes with soft layered shadows and Z-axis parallax.
- **Type & color discipline:** let the product's real UI tokens carry the frame; set supporting headlines in the brand font outside the UI plane with strong contrast and one active-state accent.
- **Motion physics & cadence:** damped springs (`<= 106%` overshoot, 350–500 ms) for card entrances, smooth curved cursor paths (never straight teleports), crisp press/ripple click reactions and 1.5–2 s holds after each state change ([demo](demo.md)).
- **Camera & shot grammar:** subtle perspective tilt (4–12° max so UI labels stay legible), eased 400–600 ms zooms into active controls and Z-parallax separation between background chrome and focused panels.
- **Sound signature:** soft, clean UI clicks, light hover ticks, understated transition whooshes and instructional voiceover leading each interaction.
- **When it fits / When it breaks:** fits SaaS launch videos, feature rollouts and guided walkthroughs; breaks when extreme 3D tilt blurs UI text or when generic placeholder wireframes replace real screens.
- **Engine notes:** natural fit for HyperFrames or Remotion using CSS 3D `perspective()` and `translateZ()` over 2x PNG/SVG captures; FFmpeg handles simpler flat zooms via `zoompan` and `overlay`.

### 3. Editorial Collage & Cutout Explainer

- **Visual surface & lighting:** tactile matte paper, newsprint or woven linen ground with subtle grain; layer cleanly masked photo cutouts, paper-edge typography cards and soft flat contact shadows that preserve physical z-order.
- **Type & color discipline:** pair an expressive editorial serif for headlines with a crisp sans for labels and callouts; anchor on warm paper neutrals plus one or two ink accents.
- **Motion physics & cadence:** snappy ease-out entrances (250–400 ms) with subtle 1–3° rotational settle, brisk card swaps and calm holds so key frames read like magazine spreads.
- **Camera & shot grammar:** flat-lay tabletop framing with lateral desk pans, match-cut subject swaps and pinned claim cards beside visual proof.
- **Sound signature:** tactile paper flips, cardstock slides, soft muted whooshes and light stamp or marker taps timed cleanly to layer entrances.
- **When it fits / When it breaks:** fits essays, brand narratives, newsletter adaptations and B2B commentary; breaks on fine-grained UI walkthroughs or code demos where texture reduces legibility.
- **Engine notes:** assemble alpha-channel PNG cutouts, SVG masks and subtle grain overlays in HyperFrames or Remotion, or composite static cutout plates with `overlay` and light rotation in FFmpeg.

### 4. Chalk & Blackboard Explainer

- **Visual surface & lighting:** matte charcoal or deep slate board with subtle chalk-dust smudge texture and gentle overhead vignette; organic line art, arrows and schematic sketches with steady stroke weight (`>= 3–4 px` at 1080p).
- **Type & color discipline:** high-contrast chalk white for core lines and terms, plus 1–2 muted chalk accents for highlights and grouping; choose a legible humanist or clean handwritten display face that survives phone screens.
- **Motion physics & cadence:** progressive line drawing via animated `stroke-dashoffset` (400–800 ms per stroke group) synced to narration, quick underline or circle emphasis passes and steady reading pauses.
- **Camera & shot grammar:** wide virtual board that pans and zooms smoothly between connected concept clusters so earlier steps remain spatially anchored.
- **Sound signature:** light chalk scratches during active stroke reveals, crisp chalk taps on key conclusions and clear voiceover with little or no music bed.
- **When it fits / When it breaks:** fits math, systems thinking, economics, lessons and conceptual pitches; breaks on live software demos, photoreal proof or cramped vertical screens with thin hairlines.
- **Engine notes:** build vector SVG paths animated via `stroke-dasharray`/`stroke-dashoffset` in Motion Canvas, HyperFrames or Remotion; add slight SVG turbulence displacement only if it stays deterministic per frame.

### 5. Kinetic Typography & Beat-Cut

- **Visual surface & lighting:** stark, high-contrast solid or lightly grained backdrop where letterforms carry the entire frame; design for sound-off-first comprehension inside platform safe zones ([social](social.md#safe-zones), [captions](captions.md)).
- **Type & color discipline:** bold display typography with unmistakable scale and weight contrast (hero words 2–3x support copy), strictly 2–3 brand colors and generous negative space.
- **Motion physics & cadence:** strong decelerating curves (`cubic-bezier(0.16, 1, 0.3, 1)`), 50–90 ms word staggers landing 60–80 ms before the spoken syllable, locked to voice or music beats with deliberate reading holds (200–250 ms/word + 0.5 s settle).
- **Camera & shot grammar:** crisp beat-cuts on rhythmic accents, scale punches on key verbs or figures and center-anchored layout locks so the viewer's eye never hunts across corners.
- **Sound signature:** vocal cadence or tight percussion drives every cut; crisp pops, tonal clicks and short risers mark structural turns without crowding speech.
- **When it fits / When it breaks:** fits short-form hooks, Reels/TikTok/Shorts arguments, manifesto teasers and quote clips; breaks past ~6–8 words per frame or when claims require real product or human proof.
- **Engine notes:** drive timing from Whisper word-timestamp JSON in HyperFrames, Remotion or Motion Canvas; FFmpeg can cut pre-rendered title plates or styled ASS subtitle cards on exact beat timestamps.

### 6. Flat Vector & Geometric Storyteller

- **Visual surface & lighting:** clean orthographic geometric primitives, modular grids and sharp icons with flat shading; add 1% subtle grain over large solid fills to prevent H.264 color banding.
- **Type & color discipline:** tight 3–4 color brand palette (ground, ink, primary hue, single accent) paired with one geometric sans family across two weights.
- **Motion physics & cadence:** snappy decelerating curves (250–450 ms), clean shape-to-icon or diagram morphs, 50–80 ms grid staggers and clean pauses between state transitions.
- **Camera & shot grammar:** flat 2D staging with directional slides, scale-through transitions from a focal icon into the next beat and side-by-side before/after splits.
- **Sound signature:** minimal percussive pops, light marimba or click cues on morphs and a clean instrumental bed ducked under narration.
- **When it fits / When it breaks:** fits onboarding explainers, process breakdowns, B2B value props and multi-language rollouts; breaks when generic stock cartoon figures creep in or when real-world proof is essential.
- **Engine notes:** author pure SVG or Canvas primitives in HyperFrames, Remotion or Motion Canvas with externalized color and copy tokens so brand swaps and localization never touch animation code.

### 7. Archival Documentary & Highlight Callout

- **Visual surface & lighting:** high-resolution Public Domain or CC0 archival photographs, maps and newspaper or document scans; unify disparate sources with subtle warm-neutral grading, gentle vignette and light film grain.
- **Type & color discipline:** editorial serif for quotations, dates and source citations paired with clean sans metadata labels; reserve one translucent highlighter ink color for tracked line callouts.
- **Motion physics & cadence:** slow, steady Ken Burns pan/zoom (2–5% drift over 4–6 s), smooth 300–500 ms highlighter sweeps across key lines and unhurried holds so primary text is genuinely readable.
- **Camera & shot grammar:** wide document establishing shot pushing into a boxed excerpt or photographic detail, paired with tracked callout frames and discreet source citations.
- **Sound signature:** quiet atmospheric bed, subtle paper or archival texture, soft marker swooshes on highlights and measured documentary narration.
- **When it fits / When it breaks:** fits historical essays, investigative breakdowns, press proof and research case studies; breaks with blurry low-res scans, rushed holds or missing rights documentation—log every source and license in `CREDITS.txt` ([rights and disclosure](rights-and-disclosure.md)).
- **Engine notes:** FFmpeg handles stills, slow `zoompan` drift and citation overlays cleanly; use HyperFrames or Remotion when camera-tracked highlighter masks and animated callout boxes need tight synchronization.

### 8. Stop-Motion / Tactile Craft (12 fps)

- **Visual surface & lighting:** physical warmth from clay, felt, cut-paper or matte craft textures under a soft directional studio key light with grounded drop shadows.
- **Type & color discipline:** warm craft-toned brand palette on a neutral matte backdrop; bold cut-letter, stamped or rounded display type with high contrast against textured surfaces.
- **Motion physics & cadence:** intentional stepped `12 fps` cadence via `steps()` (or holding each pose for 2 frames on a 24 fps timeline), light organic pose-to-pose jitter (1–2 px, 0.5–1°) and crisp anticipation/settle holds.
- **Camera & shot grammar:** locked-off overhead or tabletop studio framing with snap object swaps, stop-frame assemblies and playful match cuts across handmade elements.
- **Sound signature:** foley-forward audio—crisp taps, fabric rustles, wood knocks, paper snaps and plops aligned tightly to stepped movements over a sparse acoustic bed.
- **When it fits / When it breaks:** fits brand campaigns, memorable social loops and playful product stories; breaks when blended carelessly with smooth 60 fps UI glides or stretched over dense data tables.
- **Engine notes:** quantize time to 12 fps (`Math.floor(frame / 2)` on a 24 fps master or CSS `steps()`) in HyperFrames, Remotion or Motion Canvas; in FFmpeg, posterize visual layers with `fps=12` while keeping 24 fps audio continuous.

### 9. Terminal & Dev-Tool Diagram

- **Visual surface & lighting:** crisp dark or high-contrast light developer canvas with subtle elevation or dot grid, authentic terminal frames, syntax-highlighted code blocks and clean orthogonal architecture or data-flow diagrams.
- **Type & color discipline:** readable monospace for code/CLI (floor ~28–32 px at 1080p so video compression never smears punctuation) paired with clean sans headings; keep syntax hues disciplined (`<= 4`) with one bright active-node highlight.
- **Motion physics & cadence:** brisk block or line-group reveals (never tedious 1-character typing), 350–500 ms transitions morphing code into system nodes, animated signal pulses along connectors and one state change per beat.
- **Camera & shot grammar:** tight focus on the active diff or CLI output pulling out into the architecture graph while dimming inactive code or nodes to ~30% opacity.
- **Sound signature:** subtle mechanical keystroke bursts on command runs, soft confirmation chimes on state changes and calm, unhurried technical voiceover.
- **When it fits / When it breaks:** fits developer tools, API launches, changelog demos and engineering explainers; breaks when entire 80-line editor screens are shown unreadably or connectors cross into visual clutter.
- **Engine notes:** Motion Canvas excels at imperative code diffs and programmatic graph animations; HyperFrames and Remotion work smoothly with HTML syntax blocks and SVG edges; consider [web presentations](web-presentation.md) when step-driven live recording is faster.

### 10. Editorial Talking-Head + Contextual Cutaway

- **Visual surface & lighting:** direct-to-camera base footage with clean key light, uncluttered depth-separated background and product or proof B-roll cutaways color-matched to the same exposure and white balance.
- **Type & color discipline:** restrained lower thirds and burned-in captions in the brand's clean sans placed inside platform safe bands ([social](social.md#safe-zones), [captions](captions.md)); use subtle shadow or backing only over busy footage.
- **Motion physics & cadence:** tight word-gap jump cuts ([editing](editing.md)) smoothed by alternating 100% and ~110% punch-ins, 2–4 s contextual product or proof B-roll cutaways every 3–5 s over continuous narration and crisp 200–300 ms overlay entrances.
- **Camera & shot grammar:** eye-level medium close-up anchor alternating with subtle punch-ins, J-cuts/L-cuts leading naturally into B-roll proof and clean returns to the speaker's eyes on key claims.
- **Sound signature:** clean, leveled dialogue first, consistent room tone across cuts and a light music bed ducked transparently under speech ([audio](audio.md)).
- **When it fits / When it breaks:** fits founder updates, prospecting clips, creator authority Reels and customer proof; breaks when jump cuts clip breaths, B-roll clashes in aspect or color, or oversized graphics block the speaker's face.
- **Engine notes:** handle cuts, 110% punch-ins, B-roll overlays, loudness and ASS captions natively in FFmpeg ([editing](editing.md), [audio](audio.md)); delegate only custom animated lower thirds, callout cards or end slates to HyperFrames or Remotion.

## Extend with custom project styles

When a project analyzes real reference videos ([style guide](style-guide.md)) or
establishes a repeatable house look, save it inside the project at
`styles/<name>.md` so the team builds a reusable library over time instead of
re-deriving rules on every video.

Use the same seven-field structure above plus a **Known Pitfalls** section:

```markdown
# <Style Name>

- **Visual surface & lighting:** ...
- **Type & color discipline:** ...
- **Motion physics & cadence:** ...
- **Camera & shot grammar:** ...
- **Sound signature:** ...
- **When it fits / When it breaks:** ...
- **Engine notes:** ...

## Known pitfalls
- Record real snags caught in previews (compression blur, safe-zone collisions,
  unreadable zooms, pacing traps) and the rule that prevents each one.
```

Reference the saved project style alongside `STYLE_GUIDE.md` in the handoff to
storyboarding ([storyboard](storyboard.md)) and motion ([motion](motion.md)),
and keep every new style's first preview gated by the same 1-still-per-act
style-frame approval before animating.

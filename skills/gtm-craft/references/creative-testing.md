# Creative testing and distribution system

Read when planning paid or organic creative testing, structuring hook variants,
diagnosing short-form video retention drop-offs, choosing organic-to-paid
validation order or writing creative briefs for B2B or B2C acquisition. Pair
with [offer brief](offer-brief.md) for ICP and verified proof,
[copywriting](copywriting.md) for claim hygiene,
[attention triggers](attention-triggers.md) for hook angles, and
[paid ads](paid-ads.md) for ad-account delivery and spend gates. Hand actual
video production, editing and render QA to `video-craft`.

## Post-MVP 80/20 distribution discipline

Once the core product reliably solves its primary job, building more features
rarely fixes stalled acquisition. Shift operating focus toward **~80%
distribution and creative testing** (and ~20% core product refinement informed
by live objections) until repeatable qualified acquisition is proven.

Never burn paid media budget on an untested hook or unvalidated pain angle:

1. **Cheapest angle validation first (`0-credit` static 4:5):** test core pain
   framing, ICP callout and proof headlines in static 4:5 creatives (or low-cost
   text/carousel posts) before paying for video production or paid video tests.
2. **Organic non-follower pre-test (Trial Reels / non-follower reach):** test
   candidate hooks against non-followers (such as Instagram Trial Reels or
   comparable cold-audience organic tests) to check early retention before
   putting media spend behind a video.
3. **Promote only gate-passing angles to paid ads:** graduate creatives into
   paid testing only after the angle clears organic comprehension and early
   retention checks (for example, strong 0–3s hook hold and qualified comments
   or profile visits) rather than boosting every asset blindly.

Keep two reusable grounding folders outside ad-hoc drafts so creative quality
compounds over time:

- **Product demos (`demos/`):** clean, real recordings of core workflows (no
  faked UI), recorded once per release and reused across angles.
- **Validated winners (`validated-ads/`):** only creatives that cleared
  down-funnel cost targets, each paired with a short note recording the angle,
  hook family and buyer objection it answered.

## The 3-Hook Kit and modular `H × B × C` matrix

Avoid producing one monolithic creative at a time. Decouple every video concept
into three swappable modules:

- **Hook (`H`, 0–3s):** stops the scroll and qualifies the audience.
- **Body (`B`, 3–20s+):** makes the pain visible and demonstrates the real
  product solving it.
- **CTA / Close (`C`):** gives one clear, low-friction next step.

### 3-Hook Kit rules

When launching a creative concept, produce **3 distinct hooks on 1 shared body**:

- **Three distinct psychological families:** each hook must come from a
  different angle family (for example: `H1` silent operational pain, `H2`
  concrete contrast or before/after scene, `H3` direct second-person question
  or counter-intuitive observation)—never three cosmetic word swaps of the same
  line.
- **Identical locked hook duration (`<= 4s`):** keep all three hooks to the
  exact same duration (typically 2.5–4.0 seconds) so every hook splices cleanly
  into beat 1 of the shared body without re-editing audio or pacing.
- **No fake testimonials or impersonation:** hooks and presenters may
  **demonstrate** a workflow or speak in second person, but must never
  fabricate first-person customer testimonials, invented usage claims ("I
  tested this for 30 days"), fake founder/buyer personas or synthetic customer
  reviews.
- **Optional captioned vs clean export split (6 files for 3 hooks):** when
  testing burned-in captions against platform-native captions, request both
  captioned and clean (no burned-in captions) exports per hook when handing off
  to `video-craft`.

### Modular `H × B × C` matrix (12 variants from 7 recordings)

Recording **3 hooks (`H1–H3`) + 2 bodies (`B1–B2`) + 2 CTAs (`C1–C2`)**
produces up to **12 testable creatives from 7 modular recordings**. Test
systematically in **3 rounds** instead of launching all 12 at once and
fragmenting budget:

1. **Round 1 — Isolate the hook:** run `H1/H2/H3` with fixed `B1 + C1` to find
   the winning scroll-stopper and ICP qualifier.
2. **Round 2 — Isolate the body:** lock the winning hook (`H*`) and test
   `B1` vs `B2` with fixed `C1` to optimize mid-video hold and comprehension.
3. **Round 3 — Isolate the CTA:** lock `H* + B*` and test `C1` vs `C2` to
   optimize qualified click-through and downstream conversion.

Discard any `H + B + C` combination that breaks semantic continuity between the
opening promise and the body demonstration. Once a winning `H* + B* + C*`
combination is confirmed, repurpose its proven argument into static cards,
carousels and landing-page headlines.

## Second-by-second retention curve diagnosis

Read the retention curve together with click-through and downstream conversion
before re-shooting an entire video:

| Drop-off window | Primary failure | Surgical fix |
| --- | --- | --- |
| **0–3s cliff** (weak Hook Rate, e.g. `< 40%` on vertical feeds) | Weak visual stop, slow intro/context before the hook, or unclear relevance | Replace **Hook (`H`)** only; inspect Frame 0 contrast and opening promise |
| **3–9s drop** (decent Hook Rate, weak Hold Rate) | Slow pacing, delayed product reveal or disconnect between hook and body | Replace **Body (`B`)**; show the real product/outcome earlier and tighten visual changes |
| **Strong hold, weak clicks / trials / leads** | Unclear next step, weak offer framing or mismatch with landing page | Replace **CTA (`C`)** first; if CTR is strong and post-click conversion fails, audit ad-to-landing-page congruence and offer |

## Validated high-signal formats and retention mechanics

Choose formats that match the buyer's context and brand bar; avoid generic
high-volume AI-video spam (publishing 20–50 near-identical synthetic videos per
day triggers algorithmic similarity penalties and burns finite B2B markets):

- **Hidden Urgency:** surface a concrete recurring cost, risk or lost-revenue
  leak the buyer already experiences daily but has never quantified (for
  example, missed inquiries outside business hours, manual scheduling errors or
  unbilled work)—always grounded in verifiable workflows, never invented fear.
- **Skit-to-Demo:** open with a crisp 3–5 second recognizable operational
  friction moment (short realistic dialogue or relatable scene), then hard-cut
  directly into the **real product screen** resolving that exact friction.
- **Explicit ICP qualification in 0–3s (mandatory for B2B paid media):** on
  broad algorithmic feeds, name the exact buyer role and operational context
  within the first 3 seconds (who this is for and what it replaces) so
  non-buyers scroll past immediately. Filtering out consumers or curious
  non-buyers protects delivery models and downstream CAC.
- **Frame 0 with zero fade-from-black:** start frame 0 immediately on live
  motion, high contrast and readable focal text inside the safe zone so the
  video doubles as an effective feed/Explore cover.
- **Mid-video soft CTA (`35–45%` mark in videos >30s):** most viewers exit
  before the final frame; insert a brief contextual product mention or natural
  bridge phrase around 35–45% into longer clips without breaking narrative flow.
- **Short binary closing question (organic engagement):** end organic short-form
  clips with an easy two-option question grounded in the topic to earn genuine
  comments from real buyers—never use fake/secondary accounts to plant
  astroturf comments.
- **Original vertical scripting:** write 9:16 short-form videos as native
  vertical scripts from the ground up; lazy crops or mechanical chops from
  long-form horizontal videos consistently underperform on early retention.

## Prepare for post-video branded search

Even with direct links, many viewers close a social feed after watching a
compelling clip and search the product name in Google, an AI answer engine or
an app store. Before scaling creative distribution, apply
[search and AI discovery](search-and-ai-discovery.md#post-video-branded-search-capture-seo-aeo-aso)
to align branded search (`SEO + AEO + ASO`) with the video's exact promise and
spelling (hand technical HTML/structured data to `frontend-craft` and store
metadata to `mobile-craft`).

## Anti-patterns to refuse

- **20–50 near-duplicate AI videos per day:** trips feed similarity clustering,
  degrades brand authority and exhausts finite audiences.
- **Astroturf comments / account farming:** commenting on your own posts from
  secondary accounts violates platform policies and destroys buyer trust.
- **Impersonated UGC testimonials:** hiring creators or synthetic avatars to
  pose as real paying customers when they are not.
- **Automated cold DM spam:** mass unsolicited DMs risk account restrictions;
  use consent-first reply flows only (see [outbound](outbound.md#social-selling-and-dms)).

# Carousels and static visual assets

Read when planning, scripting, rendering or reviewing multi-slide social carousels (Instagram, LinkedIn PDF) and static social graphics. Claim substantiation and copy rules live in [offer brief](offer-brief.md) and [marketing copy](copywriting.md); independent verification lives in [maker-checker and fact-check](maker-checker-and-fact-check.md); approval binding before publishing lives in [autonomy and governance](autonomy-and-governance.md).

## 5 carousel narrative architectures

Select one architecture before writing slide copy. Match the structure to the reader's awareness stage and the evidence you actually have.

| Architecture | Best when | Slide flow | Structural guardrail |
| --- | --- | --- | --- |
| **1. Value-Stack** | Teaching a repeatable checklist, framework or teardown with clear discrete parts | Slide 1: exact promised count + concrete payoff → Slides 2..N-1: one distinct item per slide → Slide N: recap + single CTA | **Exact-count integrity:** if slide 1 promises 7 items, deliver 7 real items—zero filler, intro-padding or split counts |
| **2. Problem-Proof** | Overcoming skepticism on a specific outcome or workflow change | Slide 1: concrete outcome + buyer pain → Slides 2..N-2: mechanism (why the old way fails, what changed) → Slide N-1: **literal receipt/screenshot proof** → Slide N: CTA | Never replace literal proof (redacted metric screen, diff, verified quote with scope) with an abstract claim |
| **3. Hack List** | Showing tactical upgrades readers can apply immediately | Slide 1: category + sharp promise → Slides 2..N-1: named concrete technique with explicit **bad vs. good contrast** → Slide N: save/apply CTA | Every slide must name the technique and contrast the common mistake against the fix |
| **4. Rant Callout** | Challenging a broken industry habit or common misconception | Slide 1: crisp, defensible thesis → Slides 2..N-2: concrete failures + cost of the status quo → **Slide N-1: mandatory Fairness Pivot** (where the criticized approach *does* still make sense) → Slide N: constructive alternative + CTA | Never ship a one-sided hot take; the **Fairness Pivot** on slide N-1 earns credibility with senior buyers |
| **5. Demo Walkthrough** | Showing real product UX, workflow speed or technical setup | Slide 1: job-to-be-done outcome → Slide 2: before-state friction → **Slide 3: overview-before-detail map** (the whole workflow in one glance) → Slides 4..N-1: cropped, annotated real product UI screenshots → Slide N: CTA | Always give the bird's-eye overview on slide 3 before zooming into individual screens; use real, PII-redacted UI captures |

### Cross-framework rules

Apply these six rules to every carousel regardless of architecture:

1. **Slide 1 works as a standalone thumbnail:** it must make sense in a crowded feed or profile grid without reading the caption first. Lead with the outcome, tension or specific number—not a generic title card or logo splash.
2. **One consistent interior layout grid:** keep margins, header zone, typography hierarchy, page indicator and accent placement locked across slides 2..N-1 so the reader's eye never re-orients mid-swipe.
3. **Exact-count integrity:** numbers on slide 1 must match the body slides 1:1. If a point needs two slides, re-scope the count or tighten the copy.
4. **One clear CTA on the final slide:** ask for one action aligned to the funnel stage (save for later, comment a keyword only if genuinely helpful, visit a specific URL, or read the linked resource)—never stack three competing asks.
5. **Caption as an independent hook:** write the post caption so it hooks readers on its own and adds context (why this matters now, a brief story or the takeaway), rather than pasting slide 1 verbatim.
6. **Judge success by saves and slide completion/drop-off:** optimize for saves, shares and swipe-through rate (especially slide 1→2 and slide 2→3 retention), not vanity likes.

## Structured slide spec, deterministic render and multimodal QA

Keep copy and data strictly separate from layout rendering so edits are auditable, re-renders are deterministic, and approval hashes bind to exact visual outputs (see [autonomy and governance](autonomy-and-governance.md)).

### Step 1 — Author `card_script.json`

Write the structured slide spec first and pass it through claim/copy checks before rendering any pixels:

```json
{
  "asset_id": "car-2026-10-onboarding-audit",
  "version": 1,
  "architecture": "problem-proof",
  "target_formats": ["ig_4x5_png", "li_4x5_pdf"],
  "brand_tokens": "brand/tokens.json",
  "slides": [
    {
      "index": 1,
      "role": "cover",
      "headline": "Why 3-step signups lose high-intent buyers before step 2",
      "body": "What changed when we moved workspace setup after first value.",
      "proof_ref": "offer-brief:case-onboarding-2026-q3",
      "visual_slot": {
        "type": "metric_callout",
        "asset": null,
        "alt": "Minimal cover typography on neutral surface"
      },
      "qualifier": null
    }
  ]
}
```

Every slide object carries:
- `index` and `role` (`cover`, `overview`, `item`, `proof`, `fairness_pivot`, `cta`)
- `headline` and `body`
- `proof_ref` (traceable to [offer brief](offer-brief.md) or null for non-claim structural copy)
- `visual_slot` (screenshot path, diagram spec, crop focus and alt text)
- `brand_tokens` reference (palette, type scale, spacing)
- `qualifier` (required methodological, scope or legal footnotes that must never be dropped or shrunk below legible size)

### Step 2 — Deterministic rendering and hardened local review sheet

Render directly from `card_script.json` using deterministic templates (HTML/CSS + headless browser screenshot, Canvas/SVG pipeline or scriptable PDF builder) so the same JSON always produces byte-identical or visually identical frames:

| Target | Format & dimensions | Notes |
| --- | --- | --- |
| Instagram carousel | `1080×1350` (4:5) PNG or high-quality JPEG | Keep critical text inside the center `1080×1080` square when profile-grid cover crop matters |
| LinkedIn document carousel | Multi-page `1080×1350` (4:5) or `1080×1080` (1:1) PDF | Embed fonts; verify crisp vector text and predictable page count |
| Optional static variants | `1080×1080` (1:1) or `1200×628` / `1920×1080` (16:9) | Re-layout deliberately for aspect ratio—never blindly letterbox or crop text |

Generate a local self-contained `review.html` alongside the rendered files so the Checker and human approver can inspect the entire deck side-by-side in a browser. Harden `review.html` strictly:
- Embed metadata/copy payload inside an inert `<script type="application/json" id="deck-data">` tag, **escaping every `<` as `\u003c`** to prevent script-breakout injection.
- Reference **local relative paths only** (e.g., `./slides/slide-01.png`); load zero remote CDNs, external fonts or tracking beacons inside the review sheet.
- Display the rendered image, slide index, `proof_ref`, qualifier status and target format together so mismatches stand out immediately.

### Step 3 — Automated and multimodal visual QA

Run both automated checks and direct multimodal visual inspection on **every rendered slide** before staging for human sign-off:

1. **Platform UI-chrome safe zones:** confirm no headline, caption, page counter, screenshot callout or qualifier sits under top account headers, bottom caption gradients, carousel pagination dots, right-side action rails or 1:1/4:5 profile-grid crops.
2. **Text overflow, clipping and typography hygiene:** detect clipped containers, overlapping boxes, awkward line wraps, single-word widows/orphans and inconsistent alignment across slides.
3. **WCAG contrast on rendered pixels:** check contrast ratios (`>= 4.5:1` body text, `>= 3:1` large display/UI accents) on the **actual rendered pixels**—not just CSS color tokens—because background photos, gradients and overlays shift real contrast.
4. **Actual-size mobile feed readability:** inspect slides scaled down to realistic phone-feed width (~360–390 CSS px). **Never shrink required legal, pricing or methodological qualifiers to make them fit.** If a qualifier no longer reads comfortably on mobile, cut body words or split the point across slides.
5. **Visual inspection of every slide:** open and inspect every single rendered PNG/PDF page (not just slide 1 and the last slide) to catch broken fonts, missing icons, misaligned screenshot crops, redacted-PII leaks or stray artifacts.
6. **Versioned re-renders:** any edit after review bumps the version (`v2`), regenerates `review.html`, invalidates prior approval and triggers a fresh Checker pass (see [maker-checker and fact-check](maker-checker-and-fact-check.md) and [autonomy and governance](autonomy-and-governance.md)).

## Anti-homogeneity diversity gate

Automated asset pipelines naturally converge on near-identical hooks, layouts and phrasing. Social feeds detect creative clustering and throttle repetitive output, while buyers tune out lookalike posts. Enforce a diversity gate on every batch and rolling 30-day calendar.

### The ~60% concept-distinctness rule and `Concept × Angle × Awareness` matrix

Require at least **~60% of each batch or weekly slate** to vary on core concept/angle rather than cosmetic color or word swaps. Map planned assets onto a `Concept × Angle × Awareness` matrix before scripting:

| Concept (what we show) | Angle (why it matters now) | Awareness stage | Architecture |
| --- | --- | --- | --- |
| Onboarding friction audit | Hidden drop-off before first value | Problem-aware | Problem-Proof |
| Claim-drift governance | Avoiding stale pricing on public pages | Solution-aware | Demo Walkthrough |
| Vanity-metric trap | Why high-like posts fail to convert | Unaware / Problem-aware | Rant Callout |
| Repurposing workflow | Turning one teardown into five native assets | Product-aware | Value-Stack |

If two planned carousels occupy the same cell (same concept, same angle, same awareness stage) inside the same cooldown window, hold or re-angle one of them unless you are intentionally running a controlled scaling test on a proven winner (see [channels and distribution](channels-and-distribution.md)).

### Language evidence vs. claim evidence, and exact product naming

Keep two types of evidence strictly separated when turning research into visual copy:

- **Language evidence** (a verbatim buyer complaint, support ticket or forum rant) justifies a **pain angle** and gives you authentic vocabulary for hooks and "before" slides.
- **Claim evidence** (a verified metric, benchmark, case study or product capability in [offer brief](offer-brief.md)) is the **only** source allowed to back numerical results, time savings or performance promises. Never convert a customer complaint ("reporting takes forever") into an invented numerical promise ("cut reporting time by 80%").

Finally, enforce **exact product and feature naming** across every slide, alt-text field, filename and batch variant—preserve exact capitalization, spacing and hyphenation from the product brief so automated batch variations never drift into invented aliases.

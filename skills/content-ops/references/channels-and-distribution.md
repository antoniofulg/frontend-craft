# Channels, distribution, compliance and feedback loops

Read when deciding what to distribute, shipping commit-to-social updates, running social listening or outlier analysis, publishing via official APIs, operating email/WhatsApp/SMS channels, managing VOC/UGC rights or running T+24h/T+7d creative retrospectives. Execution gates live in [autonomy and governance](autonomy-and-governance.md); claim and pre-publish verification lives in [maker-checker and fact-check](maker-checker-and-fact-check.md); recurring cadences and loop state live in [loops and state](loops-and-state.md).

## Distribution spine

### Information-Gain Gate

Before producing any new article, carousel, thread or video brief, write **one concrete sentence** stating what this piece adds that the top existing results lack—for example, original telemetry, a real product teardown, a runnable template, a counter-intuitive constraint or a sharper synthesis. **No sentence = do not produce it.** Publishing consensus rewrites burns audience trust and triggers search/feed decay.

### Create once, distribute twice

Design pillar assets for downstream slicing while drafting them, not as an afterthought:
- Write **standalone subheads** that carry a clear claim even when lifted out of context.
- Structure **liftable sections** (one problem, one mechanism, one receipt) that map cleanly onto carousel slides ([carousels and visual assets](carousels-and-visual-assets.md)) or short posts.
- Mark **pull-quotes, diagrams and tables** with their source provenance from [offer brief](offer-brief.md) so derivatives inherit verified citations automatically.

### The ORB funnel

Classify every channel by control and route upstream attention downward:

| Layer | Examples | Primary job | Rule |
| --- | --- | --- | --- |
| **Borrowed** | Podcasts, guest articles, partner newsletters, communities, creator collabs | Net-new discovery | Optimize for credibility and a clean bridge to Owned/Rented |
| **Rented** | X, LinkedIn, Instagram, TikTok, YouTube | Ongoing engagement and proof in public | Never assume permanent reach; capture high-intent readers into Owned |
| **Owned** | Newsletter, product docs, blog, lifecycle email, customer community | Conversion, education and retention | Keep durable assets and direct subscriber relationships here |

### Platform half-lives and verified limits

Match re-sharing and spacing to content half-life instead of repeating identical links across feeds:

| Surface | Typical half-life | Visible-before-"more" hook threshold | Operational note |
| --- | --- | --- | --- |
| X | Hours | Full short post (~280 chars standard) | Re-angle key insights across days/weeks; avoid identical repeats |
| LinkedIn | ~1 day | ~210 characters | First 2–3 lines decide expansion; cap hashtags lightly (0–3 relevant) |
| Instagram | ~1 day (carousels longer via saves) | ~125 characters | Put the real hook before truncation; follow current hashtag caps (avoid stuffing) |
| TikTok | Days to weeks | ~150 characters | Rely on opening frame + spoken hook first; keep caption tight |
| Reels / Shorts | Days to weeks | Short single-line overlay/title | Hook in frame 0 and first spoken sentence |
| YouTube / Blog | Months to years | ~70 characters (YouTube title) | Front-load the searchable, specific payoff |

Platform character limits, truncation cutoffs and hashtag caps change frequently—**always re-verify current platform limits before live publishing**. Never optimize around folklore "best posting times" or fake engagement bait ("comment YES if you agree"); measure real audience response instead.

## Commit-to-social (`ship-post`) protocol

Turn real engineering or product releases into credible public updates without spamming raw changelogs:

1. **Read the actual git log / diff:** inspect changed behavior, UI, metrics or fixes directly in the codebase—never rely on vague commit titles alone.
2. **Mandatory 1-question human truth anchor:** before drafting, ask the builder one concrete question: *"In one sentence, what was annoying or impossible before, and what is different now?"*
3. **Pick ONE user-visible outcome:** select the single change a real buyer or user cares about. Do not dump a 12-bullet changelog into one social post.
4. **Lead with pain, not implementation:** open with the friction that disappeared, then show the shipped behavior (a concise screenshot, short clip or before/after diff). Keep internal architecture details secondary unless the audience is explicitly technical.
5. **Run the code-vs-claim contradiction check:**
   - Flag immediately if the human summary contradicts the actual diff (e.g., claims an automatic fix when a flag is still required, or cites a broader scope than implemented).
   - Re-verify any recycled "before" or benchmark numbers against the current codebase.
   - Explicitly accept **"nothing to show"** as a valid outcome—internal refactors with zero user-visible impact should skip publishing rather than invent drama.
6. **Handoff or staged publish:** deliver either a zero-auth compose handoff (ready-to-paste copy + verified media + lightweight `?ref=` attribution tags) or a Ledger-bound staged payload subject to [autonomy and governance](autonomy-and-governance.md).

## Social listening and author-median outliers

### Weighted 5-dimension triage rubric

Score candidate public conversations on a 1–5 scale per dimension, weighted to prioritize buyer relevance over raw impressions:

| Dimension | Weight | What scores high (4–5) |
| --- | --- | --- |
| **ICP fit** | **2×** | Matches firmographics, workflow and buyer/user role in [offer brief](offer-brief.md) |
| **Intent signal** | **2×** | Actively evaluating tools, asking how to solve a pain or reporting a failure you solve |
| **Comment opportunity** | **2×** | Open question or misconception where a concrete answer adds immediate value |
| **Reach** | **1×** | Active thread or visible author with real peer readers |
| **Recency** | **1×** | Still live enough for a reply to be seen (typically < 24–48h on fast feeds) |

**Explicit drop criteria:** discard immediately if the thread is outside ICP, already saturated with identical answers, hostile/off-brand drama, requires disclosing confidential data, or invites self-promotion where rules forbid it.

**Three comment quality tiers:**
- **Tier 1 — High-craft diagnosis:** answers the exact question with a specific mechanism, tradeoff or runnable step; mentions the product only if directly asked or unmistakably relevant (with transparent affiliation).
- **Tier 2 — Concise field note:** adds one verified observation, counterexample or resource link that moves the thread forward.
- **Tier 3 — Low-value filler (reject):** generic praise ("great post!"), restating the OP, or shoehorning a product pitch. Never stage Tier 3 replies.

### Public no-auth endpoints only

Collect listening and outlier data strictly through free, public, no-auth JSON/RSS endpoints or authorized official APIs:
- Reddit public `.json` endpoints (respecting rate limits and User-Agent hygiene)
- Hacker News Algolia API
- Bluesky public XRPC endpoints
- YouTube and blog RSS/Atom feeds

**Strictly reject** ToS-violating bulk scrapers, credential-sharing automation tools and authenticated headless-browser feed scraping.

### Author-median outlier scoring

Raw engagement counts mislead because large accounts routinely beat small accounts even on weak posts. Measure outliers against each creator's own baseline:

1. Pull **`>= 20` recent posts** per account (if fewer than 10 posts are available, flag the score as **low confidence** and do not extrapolate).
2. **Split by platform AND format** (e.g., LinkedIn PDF carousel vs. LinkedIn text post vs. Instagram Reel—**never pool formats together**).
3. Compute the account's median primary metric (saves, replies, views or engagement rate depending on public availability) for that exact platform+format slice.
4. Score each candidate post as a **multiple of its author's median** (e.g., `3.2× median`). Extract structural patterns (hook type, architecture, proof device, topic framing) from top outliers—never copy wording or visuals.

## Official-API publishing and channel compliance

### Official APIs only

All automated staging or publishing must go through documented, official platform APIs with scoped credentials stored in environment variables or OS Keychain (never logged or committed). **Never** use headless browser automation to post, credential-sharing scrapers, or multi-account warm-up/farming routines.

### Newsletter and lifecycle email ops

- **One email, one job, one primary CTA:** eliminate competing links and sidebars that split clicks.
- **Subject and preview pairing:** aim for ~40–60 characters on the subject line and ~90–140 characters on preview text that **extends** the subject rather than repeating it.
- **Deliverability and list-hygiene pre-flight:** verify SPF/DKIM/DMARC alignment, valid physical address and one-click unsubscribe headers, suppression of hard bounces/complaints/opt-outs, and sunsetting of unengaged contacts before large sends.
- **Test-send verification:** render and click-test every link, personalization fallback and mobile layout in a real test send before approving a live broadcast.
- **Attribution:** tag primary links consistently and track direct replies alongside clicks/conversions.

### WhatsApp Business and SMS guardrails

*Platform and carrier policy snapshot dated **2026-10**; always re-verify current Meta Business and carrier documentation before any live send.*

#### WhatsApp Business
- **Geo-routing:** use WhatsApp primarily for high-adoption regions (LATAM, EMEA, India, SEA). **Meta blocks marketing template delivery to US (`+1`) numbers**—route US promotional messages to SMS or email instead.
- **24-hour customer-service window:** free-form replies are permitted only within 24 hours of a user-initiated message. Outside that window, you must send a pre-approved template; sending free-form outside the window fails with error **`131047`**.
- **Auto-recategorization trap:** Meta automatically reclassifies templates containing promotional cues (including abandoned-cart reminders or mixed utility + promo copy) from Utility to **Marketing**, changing billing and delivery caps. Keep Utility strictly transactional.
- **Quality rating, tier limits and per-user caps:**
  - Monitor the **7-day rolling quality rating** (**Green / Yellow / Red**); pauses or blocks spike fast if recipients report or block messages.
  - Messaging limits apply to **24-hour unique users shared across the business portfolio** (`250 → 2K → 10K → 100K → Unlimited`).
  - Meta enforces a **per-user marketing frequency cap** (error **`131049`**); on `131049`, **wait `>= 24h`** before retrying and do not hammer the recipient.
- **Opt-out and warmup discipline:** include an inline **`Stop promotions`** quick-reply button on marketing templates; warm up new/low-tier numbers gradually on recent **30-day high-intent opt-ins**, and stagger large broadcasts across time windows rather than firing one spike.
- **Billing changes:** account for Meta's transition from conversation-based pricing to **per-message template billing** (rolled out July 2025 with subsequent rate/category updates through October 2026) when budgeting sends and designing flows.

#### SMS
- **Immediacy filter:** if the message can wait 24 hours without losing value, **send email instead**. Reserve SMS for time-sensitive alerts, confirmations and high-urgency offers.
- **GSM-7 vs. UCS-2 billing trap:** standard GSM-7 fits **160 characters** per single segment; inserting a **single emoji, accented non-GSM character or curly quote** switches the entire message to UCS-2 (**70 characters** per segment), multiplying segment cost immediately. Normalize punctuation and audit encoding before staging.
- **Registration and quiet hours:** US sends must match registered **A2P 10DLC** campaign use cases and sample message templates. Enforce **9:00 AM–8:00 PM recipient-local quiet hours** (or stricter local/state rules where applicable).
- **Mandatory compliance:** include **inline brand identification** in every SMS and honor **instant STOP opt-out** across all standard opt-out keywords (`STOP`, `UNSUBSCRIBE`, `CANCEL`, `END`, `QUIT`, plus local-language equivalents) immediately across all workflows.

### VOC quote bank, UGC and content-to-skill packaging

- **Passive Sales Safari → dated VOC quote bank:** mine public forums, reviews, support tickets and call notes passively into a structured, dated verbatim quote bank (`quote`, `date`, `source_type`, `buyer_role`, `pain_tag`, `permission_status`). Never paraphrase away buyer vocabulary, and never invent quotes.
- **Permissions, disclosures and trademarks:** before reusing any customer review, screenshot or creator UGC in public content or ads, confirm **explicit customer/creator permission**, apply clear **FTC `#ad` / material-connection disclosures** (required even on brand-affiliated employee or creator accounts whenever a material connection exists), and respect platform trademark and comparative-advertising rules.
- **Trial-by-revision creator onboarding:** when vetting external creators or UGC partners, start with a paid small-scope test deliverable that includes **one structured revision round**—how a creator handles specific, evidence-backed feedback predicts long-term reliability better than a highlight reel.
- **Packaging owned content into reusable agent skills:** when distilling owned courses, podcasts or newsletters into structured skills/references:
  1. Maintain a **source & rights register**—remember that **show/channel owner permission does not equal guest permission** for guest statements, frameworks or likenesses.
  2. Tag every extracted assertion by claim kind: **`opinion`**, **`observation`**, **`time-bound fact`** (with verification date) or **`procedure`**.
  3. **Preserve speaker disagreements** rather than flattening them into fake consensus.
  4. Run **adversarial answer evals** (out-of-scope prompts, misattribution traps, stale-fact checks) before publishing or shipping the packaged skill.

## Creative strategy, telemetry loop and cross-skill handoffs

### Decision-grade T+24h and T+7d telemetry

Capture outcomes at **T+24h** (early hook/velocity signal) and **T+7d** (settled conversion/retention signal) via the `t24h-t7d-postmortem` loop in [loops and state](loops-and-state.md). Evaluate on **saves, shares, completion/drop-off, substantive replies and qualified clicks/leads**—never optimize for likes or raw impressions alone.

### 6-tier evidence hierarchy

Rank creative hypotheses by the strength of their backing before allocating production time:

1. **Own converting asset** — a message/format that already drove qualified clicks, replies or revenue for this exact offer.
2. **Verbatim customer language** — exact pain, trigger or objection phrasing from the dated VOC quote bank.
3. **Long-running competitor proof** — angles competitors repeatedly sustain in paid/organic distribution (signals unit economics, not copy permission).
4. **Niche organic outlier** — high author-median multiple within your direct category.
5. **Cross-niche pattern** — structural format borrowed from an adjacent market.
6. **Hunch / unvalidated hypothesis** — lowest priority; cap exposure until tested.

### Exploration vs. scaling and icebox mutation

Separate discovery from scaling explicitly:
- **Exploration mode:** go wide across distinct concepts, angles and formats (see the anti-homogeneity gate in [carousels and visual assets](carousels-and-visual-assets.md)). **Do not iterate losers**—if a concept misses cleanly on saves, completion and intent, drop it and test a new concept.
- **Scaling mode:** once a concept proves itself on decision-grade metrics, produce **visually and structurally distinct winner variations** (new hook, new proof visual, new format) while reserving **~20% of publishing capacity for ongoing exploration** so the pipeline never stagnates.
- **Monthly retro that mutates the icebox:** judge **concepts**, not isolated posts. Every monthly retro must produce concrete backlog mutations—**re-rank** winning concepts up, **add** newly validated angles from VOC/outliers, or **kill** repeated underperformers. A retro that changes nothing in the icebox is theatre.

### Cross-skill handoff rules

Keep ownership boundaries clean across skills:

- **From `gtm-craft` and `frontend-craft`:** pull the commercial brief, ICP/persona definitions, creative testing hypotheses and proof inventory from [offer brief](offer-brief.md) and claim rules from [marketing copy](copywriting.md) (`gtm-craft` owns commercial strategy, acquisition and positioning; `frontend-craft` owns web UI and landing pages). Surface any claim drift back to landing pages rather than letting site and social diverge.
- **To `video-craft`:** delegate all video production, editing, motion, captioning and visual QA by handing over a concise creative brief, approved claims and target channel specs (`aspect ratio`, `duration cap`, `safe zones`, `CTA`). Receive verified, versioned masters in `exports/` (never raw unverified drafts).
- **Owned by `content-ops`:** editorial scheduling, recurring loop state ([loops and state](loops-and-state.md)), Maker-Checker verification ([maker-checker and fact-check](maker-checker-and-fact-check.md)), cryptographic/hash approval binding ([autonomy and governance](autonomy-and-governance.md)), official-API publishing or zero-auth compose handoff, and T+24h/T+7d feedback loops tracked via [content_ledger.py](../scripts/content_ledger.py).

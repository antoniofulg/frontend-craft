# Recurring loops and durable state

Read when designing, scheduling, auditing or pausing any recurring content-operations workflow—drift checks, refresh scans, social listening, weekly repurposing or post-publish retrospectives. Execution permissions and approval gates live in [autonomy and governance](autonomy-and-governance.md); verification rules live in [maker-checker and fact-check](maker-checker-and-fact-check.md); durable artifact tracking uses [content_ledger.py](../scripts/content_ledger.py).

## The 9-part loop specification

Every recurring loop must declare all nine fields before its first scheduled run. An unspecified stop condition or missing idempotency key blocks activation.

| Field | Contract | Failure mode it prevents |
| --- | --- | --- |
| 1. Check cadence | How often the loop inspects its signal source | Over-polling slow signals or burning quota |
| 2. Acts when | Concrete threshold or event required to produce work; strictly separated from check cadence | Acting on every check and chasing noise |
| 3. Purpose | One-sentence business outcome the loop protects or produces | Orphan loops that generate drafts nobody reads |
| 4. Skills / inputs used | Exact files, briefs, APIs, feeds or scripts read | Undocumented dependencies and stale assumptions |
| 5. Loop body | Ordered read → evaluate → stage steps; never silent live mutation | Unbounded agent drift during runs |
| 6. Self-check / Checker handoff | Automated checks plus independent Checker review per [maker-checker and fact-check](maker-checker-and-fact-check.md) | Maker grading its own claims or broken payloads |
| 7. State & idempotency | Cursor/watermark, dedupe keys, cooldown window and overlap lock | Duplicate drafts, double sends and race conditions |
| 8. Stop / bail-out condition | Explicit manual disable, error-halt threshold and degraded-data fallback—**never `n/a`** | Runaway retries or confident output on stale/empty feeds |
| 9. Output | Exact artifact path, queue entry or digest slot | Scattered outputs with no review owner |

A healthy loop exits `acted=0` on most runs. If a loop acts on every check, its trigger threshold is too loose or it is reacting to ordinary variance. Even pure reporting digests must define a stop condition: manual disable flag, halt after repeated fetch failures, and an explicit `"stale data"` banner whenever an upstream source is unavailable or delayed.

### Match cadence to signal velocity

| Signal type | Default check cadence | Rationale |
| --- | --- | --- |
| Public listening & community mentions | Daily | Conversations cool within 24–48 hours |
| Creative fatigue & active paid/organic decay | Every 2–3 days | Needs enough impressions to separate fatigue from daily noise |
| Repurposing, editorial calendar & outlier scans | Weekly | Aligns with batch review and publishing rhythm |
| Search / evergreen content decay | Monthly | Rankings and organic clicks need multi-week windows to avoid whiplash |

## 4-layer architecture and rollout discipline

Organize recurring content operations into four layers so diagnostics never collide with publishing:

1. **Sensing** — verifies tracking, attribution links, feed health and analytics integrity.
2. **Diagnostic** — detects claim drift, content decay, outlier formats and telemetry anomalies.
3. **Action** — stages candidate refreshes, repurposed drafts, replies or release posts for review.
4. **Learning** — runs T+24h/T+7d postmortems, updates the VOC bank and proposes memory updates.

### Operating invariants

- **Single owner per signal:** exactly one loop may evaluate or mutate a given asset, URL, post ID or account entity. Never run two loops that can draft conflicting updates or touch the same entity.
- **Strict rollout order:**
  1. Verify measurement and sensing first; broken telemetry invalidates every downstream loop.
  2. Ship one loop at a time and observe at least two full cycles before adding the next.
  3. Cap active loops at real human review capacity. If staged batches sit unreviewed for 1–2 consecutive cycles, **auto-pause the loop and ask** the operator whether to throttle cadence, tighten thresholds or retire it.
  4. Re-audit all active loops quarterly: retire any loop with low utility or unreviewed output.

### When NOT to automate

Refuse to spin up an autonomous recurring loop when any of these conditions holds:

- **Unproven message/format fit:** the offer, angle or channel format has not worked manually yet—automation scales waste faster than insight.
- **No human reviewer for staged queues:** an unowned staging queue turns into silent backlog or pressure to bypass approvals.
- **Broken or missing tracking:** if outcomes cannot be observed cleanly, the loop has no feedback signal to calibrate against.

Run the workflow manually until fit, reviewer ownership and measurement are proven.

## Durable loop state and append-only run log

Store per-loop runtime state in `.content-ops/loops/<loop>.json` and coordinate artifact lifecycle entries with [content_ledger.py](../scripts/content_ledger.py).

```json
{
  "loop": "claim-drift",
  "enabled": true,
  "last_run": "2026-10-15T09:00:00Z",
  "cursor": "2026-10-15T09:00:00Z",
  "handled": ["sha256:9f2c...", "sha256:4a81..."],
  "cooldowns": {
    "url:pricing": "2026-10-22T09:00:00Z"
  },
  "in_flight": [],
  "counters": {
    "consecutive_failures": 0,
    "staged_this_week": 1
  }
}
```

### State fields and safety laws

- **`last_run`** — UTC timestamp of the last completed execution.
- **`cursor`** — high-watermark token or timestamp for incremental reads.
- **`handled[]`** — bounded list or hash set of already-processed dedupe keys.
- **`cooldowns{entity: next_eligible_ts}`** — per-entity cool-off window preventing repeat nudges or churn.
- **`in_flight[]`** — lock list of currently executing run IDs or entity keys; abort or skip if a prior run is still active.
- **`counters{}`** — attempt counts, consecutive-failure counts and per-period volume caps.

Enforce three non-negotiable state laws:

1. **Safe reset:** resetting a loop clears `cursor` and `handled[]`, while **preserving `cooldowns`**. Never re-trigger cooled-down entities because of a state reset.
2. **First-run watermark:** initialize `cursor` to `"now"` on first activation. Never backfill historical items into live queues without an explicit dry-run review.
3. **Zero raw PII:** never store emails, phone numbers, real names, auth tokens or raw customer payloads in state files or run logs. Store internal IDs or salted hashes only.

### Append-only run log and circuit breakers

Append one single-line record per execution to `.content-ops/loops/<loop>.log`:

```text
2026-10-15T09:00:04Z checked=14 acted=0 note="no shipped diff affecting public claims"
2026-10-22T09:00:09Z checked=18 acted=1 note="staged pricing-copy diff" decision="hold pricing change for human approval"
2026-10-29T09:00:06Z checked=12 acted=1 note="t7d retro complete" learning-proposed="demo walkthroughs beat hack lists on saves 2.1x across 3 runs"
```

Use the run log as two built-in detectors:

- **Vanity-loop detector:** weeks of `acted=0` that nobody misses means the loop is dead weight; `acted>0` on every single run means thresholds are noisy and the loop is manufacturing busywork.
- **Double-act detector:** inspect dedupe keys and `acted` entries for the same entity firing inside its cooldown window.

**Repeat-failure circuit breaker:** if the exact same fix, render or dispatch fails **twice**, set the item to blocked, increment the failure counter, halt retries and escalate to the human operator. Never spin in a retry loop on a broken credential, rejected template or schema mismatch.

### One-screen weekly operator digest

Roll loop outcomes into a single-screen weekly summary rather than dripping ad-hoc alerts:

```markdown
# Content Ops Weekly Digest — YYYY-MM-DD
- Loops healthy: 4/5 (`listening-and-outliers` paused: 2 unreviewed batches)
- Staged awaiting review: 3 items (1 carousel, 1 refresh brief, 1 claim-drift diff)
- Key telemetry (T+7d): [1–2 lines of concept-level outcomes]
- Stale / degraded sources: [none, or source + since when]

Need from you:
1. Approve or reject pricing claim-drift diff (`ledger:drf-041`).
2. Review 2 staged carousel concepts before Friday slot.
3. Confirm whether to resume or retire `listening-and-outliers`.
```

Cap `Need from you:` at **at most 3 asks**. If more than three decisions are waiting, prioritize by revenue/risk impact and hold the rest until the backlog clears.

## Session-end learning promotion gate

Keep raw run observations (`decision:`, `learning-proposed:`) inside append-only run logs—never silently rewrite brand voice, positioning, ICP rules or operational prompts from a single post's performance.

Promote a candidate lesson into shared brand or operations memory only when **all three** criteria pass:

1. **Evidence threshold:** backed by a completed test or a consistent pattern observed across **`>= 2` runs or campaigns**.
2. **Scoped rule:** states the channel, audience or format boundary where the lesson applies, plus its supporting log entries.
3. **Human approval:** explicitly approved by the operator before writing to durable memory.

When later evidence contradicts a promoted rule, mark that rule **`retired`** with date and counter-evidence rather than silently deleting history or leaving conflicting guidance active.

## Core built-in content loops

Each built-in loop implements the 9-part contract above and hands drafts to [maker-checker and fact-check](maker-checker-and-fact-check.md) and [autonomy and governance](autonomy-and-governance.md) before any external action.

### 1. `claim-drift`

- **Check cadence:** On product, pricing or code release (or weekly fallback check).
- **Acts when:** A shipped commit, release note or pricing table change contradicts a live claim on marketing pages, social bios, pinned posts or help docs.
- **Purpose:** Prevent public channels from advertising obsolete limits, prices, integrations or behavior.
- **Skills / inputs used:** Release diff / changelog, [offer brief](offer-brief.md), [marketing copy](copywriting.md), inventory of live public surfaces.
- **Loop body:** Extract **shipped facts only** (strictly exclude unshipped feature flags, internal experiments and private betas) → diff against active public claims → stage patch proposals with source commit/doc citations.
- **Self-check / Checker handoff:** Checker verifies every flagged contradiction against the live code/release source; pricing, SLA and legal changes are **always human-gated** regardless of autonomy tier.
- **State & idempotency:** `cursor` = last verified release tag/SHA; `handled[]` = `release_sha:surface_id`; `cooldowns` = 7 days per surface unless a newer release touches the same claim.
- **Stop / bail-out condition:** Manual disable; halt after 2 consecutive repo/surface fetch errors; emit `"stale data"` if release feed or surface snapshot is unavailable.
- **Output:** Staged claim-drift diff report in `.content-ops/staging/claim-drift/` and ledger entries via [content_ledger.py](../scripts/content_ledger.py).

### 2. `content-decay-refresh`

- **Check cadence:** Monthly.
- **Acts when:** An evergreen page or pillar piece drops meaningfully in organic clicks, impressions, ranking position or downstream conversions over a 28–90 day comparison window (excluding expected seasonality).
- **Purpose:** Recover eroding organic demand before publishing redundant new posts.
- **Skills / inputs used:** Search/analytics exports, [offer brief](offer-brief.md), [channels and distribution](channels-and-distribution.md).
- **Loop body:** Identify decaying URLs → inspect current top results to build a **SERP Coverage-Gap Grid** (subtopics covered, freshness, concrete proof/examples, missing buyer questions) → classify each asset as **`Keep`**, **`Revise`** or **`New`** → draft a targeted refresh brief for `Revise` items only.
- **Self-check / Checker handoff:** Confirm analytics window is complete (no tracking outage) and verify every proposed new claim against [offer brief](offer-brief.md).
- **State & idempotency:** `cursor` = reporting month (`YYYY-MM`); `handled[]` = `url:month`; `cooldowns` = 90 days after a published refresh so results can settle.
- **Stop / bail-out condition:** Manual disable; halt if analytics source returns missing/partial dates (flag `"stale data"` and do not misclassify tracking outages as decay); stop after 2 consecutive export errors.
- **Output:** Monthly decay triage table (`Keep / Revise / New`) plus staged refresh briefs.

### 3. `listening-and-outliers`

- **Check cadence:** Daily for public listening feeds; weekly for author-median outlier analysis.
- **Acts when:** A public thread clears the 5-dimension triage threshold, or a tracked account publishes a format scoring meaningfully above its own platform+format median baseline (see [channels and distribution](channels-and-distribution.md)).
- **Purpose:** Capture buyer language, timely reply opportunities and proven structural formats without doomscrolling or scraping violations.
- **Skills / inputs used:** Public no-auth RSS/JSON feeds (Reddit `.json`, HN Algolia, Bluesky public XRPC, YouTube/blog RSS), [channels and distribution](channels-and-distribution.md), [marketing copy](copywriting.md).
- **Loop body:** Fetch public endpoints since `cursor` → score threads on ICP fit (2×), intent (2×), comment opportunity (2×), reach (1×), recency (1×) → drop ineligible items → draft Tier 1–3 candidate comments or extract verbatim VOC quotes → weekly, compute per-account, per-platform, per-format medians (`>= 20` posts; flag `< 10` low confidence) and log structural takeaways.
- **Self-check / Checker handoff:** Verify zero ToS-violating scrapers were used, confirm no customer PII in logs, and ensure candidate replies add concrete utility with zero spam or disclosure violations.
- **State & idempotency:** `cursor` = per-feed timestamp/ID; `handled[]` = `source:post_id`; `cooldowns` = 14 days per author/thread to avoid repetitive engagement.
- **Stop / bail-out condition:** Manual disable; auto-pause after 2 unreviewed batches; halt on 2 consecutive rate-limit/HTTP errors per source and mark that source `"stale data"`.
- **Output:** Triage shortlist, verbatim VOC quote candidates and weekly outlier teardown notes.

### 4. `weekly-repurposing`

- **Check cadence:** Weekly.
- **Acts when:** At least one verified pillar asset (long-form article, product release, case study, webinar or customer teardown) has not yet been distributed across secondary formats.
- **Purpose:** Multiply the reach of high-information-gain pillars without manufacturing thin filler.
- **Skills / inputs used:** Verified pillar asset, [offer brief](offer-brief.md), [carousels and visual assets](carousels-and-visual-assets.md), [channels and distribution](channels-and-distribution.md).
- **Loop body:** Extract standalone subheads, liftable proofs and pull-quotes → run the Information-Gain Gate and anti-homogeneity diversity check → stage derivative drafts: 1 structured carousel (`card_script.json`), 2–3 channel-native short posts, 1 newsletter note and, when video fits, a brief + target spec handoff for `video-craft`.
- **Self-check / Checker handoff:** Checker verifies every derivative stays faithful to the pillar's qualified claims and meets visual/channel specs before approval.
- **State & idempotency:** `cursor` = ISO week (`YYYY-Www`); `handled[]` = `pillar_id:format:channel`; `cooldowns` = channel half-life spacing (never flood one channel with near-identical variants from the same pillar).
- **Stop / bail-out condition:** Manual disable; exit `acted=0` when no new verified pillar exists (never invent filler to hit a weekly quota); auto-pause after 2 unreviewed cycles; halt on 2 consecutive render failures.
- **Output:** Staged derivative bundle linked to its parent pillar ID in [content_ledger.py](../scripts/content_ledger.py).

### 5. `t24h-t7d-postmortem`

- **Check cadence:** Daily check for published items crossing T+24h or T+7d; monthly synthesis retro.
- **Acts when:** A ledger-tracked published asset crosses `published_at + 24h` (early signal) or `published_at + 7d` (settled signal) without a recorded snapshot, or the calendar enters the monthly retro window.
- **Purpose:** Close the creative feedback loop using decision-grade metrics so the content icebox evolves on evidence rather than taste.
- **Skills / inputs used:** Ledger publication records ([content_ledger.py](../scripts/content_ledger.py)), platform analytics exports, [channels and distribution](channels-and-distribution.md).
- **Loop body:** Pull T+24h and T+7d saves, shares, slide/video completion, replies and qualified clicks/leads (never likes/impressions alone) → group outcomes by **concept and angle**, not isolated posts → propose concrete icebox mutations (re-rank winners for scaling variations, add newly validated angles, kill repeated losers) and log `learning-proposed:` entries for the promotion gate.
- **Self-check / Checker handoff:** Confirm telemetry timestamps match T+24h/T+7d windows, flag low-sample results honestly and verify no unapproved memory writes occurred.
- **State & idempotency:** `cursor` = last checked publish timestamp; `handled[]` = `ledger_id:t24h`, `ledger_id:t7d`; `cooldowns` = 30 days between concept-level retros.
- **Stop / bail-out condition:** Manual disable; halt on 2 consecutive analytics fetch errors and tag the weekly digest `"stale data"`; skip items whose attribution/analytics export is incomplete rather than logging zeros.
- **Output:** Recorded T+24h/T+7d telemetry snapshots, updated icebox mutation proposal, `learning-proposed:` log entries and a new row in the **Live `T+24h / T+7d` Learning Ledger** below.

### Live `T+24h / T+7d` learning ledger

Maintain a single structured table (stored alongside the channel brief or loop
state, with zero raw PII) that the Orchestrator / Brief role reads before
planning the next batch:

| Date | Creative / Hook (`H1/H2/H3`) | 3s retention / completion | Comments / DMs / qualified clicks | Diagnosis | New rule (candidate -> promoted) |
| --- | --- | --- | --- | --- | --- |
| `YYYY-MM-DD` | `<slug + hook family>` | `<T+24h/T+7d % or N/A>` | `<substantive replies / qualified leads>` | `<0–3s hook drop / 3–9s pacing / CTA mismatch / winner>` | `<scoped candidate rule; promote only after >= 2 runs + human approval>` |

Rules logged here remain **candidates** until they clear the
[session-end learning promotion gate](#session-end-learning-promotion-gate)
(`>= 2` runs/campaigns + scoped boundary + explicit human approval).

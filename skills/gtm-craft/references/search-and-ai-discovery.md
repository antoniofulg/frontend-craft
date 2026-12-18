# Organic search and AI discovery strategy

Read when planning programmatic SEO defensibility, auditing how AI answer
engines cite or recommend the product, diagnosing inaccurate AI claims,
triaging Search Console rankings, or preparing post-video branded search
capture (`SEO + AEO + ASO`). Pair with [offer brief](offer-brief.md) and
[copywriting](copywriting.md#commercial-brief-and-claim-inventory) for verified
facts, [positioning and distribution](positioning-distribution.md) for category
repositioning, and [experimentation](experimentation.md) for causal outcome
claims. Hand HTML/SSR rendering, canonicals, sitemaps, `hreflang`, HTTP status
and cache policies, `robots.txt`/WAF bot rules, JSON-LD serialization and
public launch cutovers to `frontend-craft`'s `technical-seo.md`.

## Programmatic SEO defensibility ladder

Scale template-driven landing pages (integrations, locations, comparisons,
directories or localized hubs) only when each generated URL delivers distinct,
verifiable utility. Rank the underlying data source by defensibility before
investing in a programmatic play:

1. **Proprietary** — original benchmarks, telemetry or first-party research.
2. **Product-derived** — live templates, verified schemas, real configs or
   artifacts produced by the product itself.
3. **User-generated** — moderated listings, community solutions or verified
   customer reviews.
4. **Licensed** — partnered third-party datasets enriched with original
   editorial analysis.
5. **Public (weakest)** — repackaged open data anyone can assemble; without
   substantive original synthesis or tooling, these pages rarely hold rankings.

Enforce an anti-thinness contract across every programmatic initiative:

- **Conditional value, not variable swaps:** vary sections, recommendations and
  data modules based on entity attributes rather than inserting `{city}` or
  `{tool}` into identical boilerplate.
- **Hub-and-spoke discovery with intent separation:** connect programmatic
  spokes through category hubs and peer links, and prevent programmatic URLs
  from cannibalizing core product or category pages.
- **Minimum value bars by pattern:** integration pages require working setup
  steps, supported objects/triggers and real constraints (not logo walls);
  localized pages require native currency, units, idioms and examples; location
  pages require genuine local data (availability, pricing, rules or local
  proof) rather than swapped place names.
- **Withhold weak permutations:** do not publish or index zero-demand, empty or
  below-threshold combinations (coordinate separate template sitemaps,
  subfolders over subdomains and `noindex` directives with `frontend-craft`'s
  `technical-seo.md`).

## AI visibility ladder and source-mix classification

Track AI answer-engine presence across distinct rungs rather than a binary
"appears or not" check:

`Retrieved → Cited → Mentioned → Recommended`

Include the shadow rung **`Recommended Against`**: explicit rule-outs on
requirements-heavy queries (compliance, scale, pricing tier or missing
capabilities), which often cost more pipeline than low mention volume.

Separate what drives each rung:

- **Owned-site extractability** (clear headings, plain visible HTML facts,
  direct answers—implemented via `frontend-craft`'s `technical-seo.md`) drives
  **citations**.
- **Offsite consensus** (independent comparisons, reviews, partner
  documentation, community threads) drives **recommendations**.
- **Avoid the stage-dependent self-promotional listicle trap:** emerging brands
  that publish "best [category]" pages ranking themselves #1 frequently earn a
  citation for the page while feeding established category leaders into the
  model's recommendation. Instead, name category leaders honestly and document
  concrete, verifiable scenarios where your product goes further.

Before selecting content or distribution work, classify the domains cited per
engine into four buckets—**Owned**, **Competitor**, **Earned** (editorial,
analyst, partner docs, review directories) and **Community** (forums, Q&A,
developer threads)—so effort targets the source types that actually shape
answers.

## Answer accuracy audit and claim ledger

Audit what AI answers actually claim about the product—pricing, plan limits,
integrations, compatibility, regional rules and caveats—not merely whether the
brand name appears. Log each claim in a lightweight ledger with one of seven
verdicts:

`accurate & current` | `accurate but incomplete` | `ambiguous` | `stale` | `false` | `subjective framing` | `unverifiable`

Prioritize fixes by **severity × exposure** (commercial, technical or legal
risk multiplied by query frequency), then **fix the source first**:

1. Trace the exact cited page or recurring third-party source behind the error.
2. Publish a dated, canonical fact in plain visible HTML on the owning page
   (hand HTML/visible-text parity to `frontend-craft`).
3. Update third-party profiles, partner listings and external docs that still
   carry stale terms.
4. Request factual-only corrections from independent publishers with dated
   primary-source links rather than promotional rewrites.
5. Retest across repeated runs to confirm propagation instead of assuming
   immediate updates.

## Multi-engine verification, non-determinism and docs audits

- **Multi-engine verification:** verify indexing and answer quality in Bing
  (used by ChatGPT search and Copilot) and Brave (used by Claude web search)
  alongside Google; Google Search Console alone leaves major AI retrieval
  indexes unchecked.
- **Non-determinism hygiene:** answer engines vary across identical prompts.
  Run every prompt audit **3–5×** and report mention and citation *rates* (for
  example, `3/5, n=5`), never single-run screenshots or anecdotes.
- **Fact-family ownership:** map each stable **fact family** (pricing,
  security, integrations, quotas, migration) to one canonical owning page
  rather than creating query-phrasing doorway pages that dilute authority and
  introduce contradictory facts.
- **Fresh-session coding-agent docs audits:** for developer tools, SDKs and
  APIs, test public docs periodically with a fresh-session coding agent given a
  real integration task to surface signup walls gating reference docs,
  interactive CLI prompts that hang non-TTY shells, and contradictions between
  docs and pricing pages.
- **Attribution blind spot:** direct referral logs undercount AI-assisted
  discovery because users frequently read an answer and then search the brand
  or navigate directly. Pair prompt audits with self-reported discovery fields,
  sales-call mentions and branded search trends rather than relying on AI
  referrer traffic alone.

## Triage Search Console rankings and snippet CTR

When improving existing organic pages using Search Console data, separate work
into three buckets rather than rewriting pages indiscriminately:

- **Positions 8–20 (striking distance):** strengthen content completeness,
  intent match, clear answers and internal links from authoritative pages.
- **Positions 1–5 with low CTR:** refine `<title>` and meta description only;
  avoid churning body copy that already ranks.
- **Positions 4–7 on commercial queries:** audit SERP intent alignment, product
  proof, comparison clarity and snippet specificity.

Follow a disciplined change loop: check for **keyword cannibalization** across
your own URLs first, ship the **smallest targeted diff**, wait **3–4 weeks**
for re-crawl and impression stabilization, and **stop after 2 flat rounds** to
reassess intent or offsite authority instead of iterating indefinitely. Watch
for title rewrite triggers (desktop truncation beyond ~580–600 px, boilerplate
stuffing, sharp `<title>` vs `<h1>` mismatch, or generic labels like `Home` or
`Pricing`).

## Post-video branded search capture (`SEO + AEO + ASO`)

Even when ads or organic clips include direct links, a large share of viewers
leave the social feed and search the brand or category name in Google, an AI
answer engine or an app store. Before scaling creative distribution
([creative testing](creative-testing.md)):

- Verify that branded search queries return the canonical landing page with a
  title and opening message matching the video's exact promise and spelling.
- Confirm that AI answers for `"what is <brand>"` and `"<brand> pricing"` align
  with current published offers (run the answer accuracy claim ledger above).
- For mobile apps, align App Store / Google Play title, subtitle and opening
  screenshots with the creative hook (`mobile-craft` owns store packaging).
- Never promise rankings or citations; evaluate organic discovery by qualified
  signups, pipeline and retained revenue ([experimentation](experimentation.md)).

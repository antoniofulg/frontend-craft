# Technical SEO and discovery

Read for public content rendering, metadata, indexing, canonical URLs, discovery
endpoints, AI search access or a public site's launch readiness. Use only the affected sections for a small repair;
this is not a mandatory site-wide audit. For a public redesign, preserve the
[public contracts](landing-pages.md#public-redesign-contracts). Existing project
instructions, publication/auth owners and deployment authority remain in force.

Check current official documentation for changeable crawler or framework claims.
Use Context7 first for library/framework APIs, then the project's documented
fallback; choose implementation hooks from the actual stack. The sources below
were checked on 2026-10-20, not frozen as permanent vendor policy.

## Establish the public route contract

Trace intended indexable pages, private flows, publication states, current and
retired slugs, canonical origin, redirects and missing/error responses. Reuse the
existing public projection, publication reader and authorization decisions for
page content, metadata and discovery. Generating metadata must not bypass access
control or leak private fields. Preserve the actual visibility of unpublished
content rather than introducing a new publication policy through SEO work.

Choose indexing and cache behavior from the project's contract for each affected
route/state and production versus preview host. A particular origin, slug scheme,
publication enum or blanket `no-store` policy is a project choice, not a universal
SEO rule. Derive canonical origins through the trusted project configuration;
avoid reflecting an arbitrary request host into public metadata.

## Verify useful initial HTML

Fetch the document or disable JavaScript and inspect useful public content and
links. Parse the response, exclude scripts/serialized loader data, and assert the
required text in the intended visible content region. A name in the raw response
string may exist only in serialization; successful hydration can conceal a broken
server render. Parse metadata and JSON-LD separately from visible-content checks.
Google can render JavaScript, but not every crawler can; useful initial HTML
reduces that dependency. See [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

Before enabling SSR, trace browser-only descendants and their initialization,
including browser globals used during rendering. Keep interactive live data
behind an appropriate boundary with a truthful static fallback composed from the
existing public components. The fallback must not imply current prices,
availability or actions that have not resolved. Verify both initial output and
hydrated navigation/interaction relevant to the change; an SSR repair must
preserve the existing product behavior.

Check essential public content, links, indexing metadata and structured data in
mobile and desktop rendering, including any separately served mobile version.
Keep primary indexable content available without clicks, swipes or typing to fetch it; a
collapsed section whose content is already present differs from an unfetched
section. Allow crawling of the public scripts, styles and media needed to render
that content. Verify lazy-loaded content in the rendered page rather than
assuming an empty placeholder will be indexed. See [mobile-first guidance](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing)
and [lazy-loading guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading).

## Align URL discovery and publication

Keep canonical tags, crawlable internal links, sitemap entries and redirects
aligned on the intended public URL. Sitemap membership follows current canonical,
published, public content: exclude drafts, retired slugs, private flows and
duplicate query variants. Preserve genuinely distinct query-defined pages when
the project explicitly treats them as canonical content. Verify publication and
slug transitions against both page responses and discovery output. Canonical
signals express a preference; search engines still select their canonical.
See [canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

Make public navigation discoverable through actual `<a href>` destinations and
descriptive link text; click handlers alone do not establish crawlable links.
Check that important indexable pages have relevant internal links rather than
relying only on a sitemap. When paginated, Load more or infinite-scroll public
collections need item discovery, provide independently reachable page URLs
linked in crawlable markup. Distinct pagination pages keep their own canonical URL rather than all
pointing to page one. See [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
and [pagination](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading).

When filters or calendars generate large URL spaces, decide which combinations
need indexing and bound unnecessary crawling. Canonical tags alone do not stop
fetching every variant. Keep crawl controls consistent with any required readable
`noindex` directive. See [faceted navigation](https://developers.google.com/crawling/docs/faceted-navigation).

Use genuine significant modification dates when available; omit `lastmod` rather
than inventing a date or refreshing it on every request. Respect the selected
format's size limits. If a discovery dependency fails, return an honest failure
according to the endpoint contract rather than presenting an incomplete or empty
result as successful discovery. A documented cache strategy may serve an existing
valid snapshot, but must respect publication/privacy changes and its freshness
contract. See [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

Add `hreflang` only with a real localized-URL contract: independently reachable
language versions, correct canonicals and reciprocal alternates including each
page itself. A preference toggle changing language at one URL does not establish
separate language URLs. Preserve existing locale ownership. Distinct translations
keep a self-referencing canonical; near-duplicate same-language regional variants
may point to a preferred regional canonical only when the canonical remains inside
the `hreflang` cluster—pointing canonical outside the cluster invalidates it.
Keep `hreflang` declarations consistent between HTML `<link>` tags and XML
sitemaps; conflicting declarations cause search engines to drop the pair. Set
`<html lang>` and a matching `Content-Language` header alongside `hreflang` so
Bing can read locale intent reliably. Avoid IP- or `Accept-Language`-based
automatic redirects that trap crawlers on a default locale; offer a non-blocking
locale banner instead. Translate primary page content, not only navigation chrome
and footers. See
[localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions).

### Programmatic SEO defensibility and anti-thinness

Scale template-driven landing pages (integrations, locations, comparisons,
directories or localized hubs) only when each generated URL delivers distinct,
verifiable utility. Rank the underlying data source by defensibility before
building a page generator:

1. **Proprietary** — original benchmarks, telemetry or first-party research.
2. **Product-derived** — live templates, verified schemas, real configs or artifacts produced by the product itself.
3. **User-generated** — moderated listings, community solutions or verified customer reviews.
4. **Licensed** — partnered third-party datasets enriched with original editorial analysis.
5. **Public (weakest)** — repackaged open data anyone can assemble; without substantive original synthesis or tooling, these pages rarely hold rankings.

Enforce an anti-thinness contract across every programmatic template:

- **Conditional sections, not variable swaps:** vary page structure, advice and data modules based on entity attributes rather than inserting `{city}` or `{tool}` into identical boilerplate.
- **Hub-and-spoke with cross-spoke links:** connect every programmatic page through crawlable category hubs and related peer links so zero orphan pages exist.
- **Separate sitemaps by page type:** split XML sitemaps per template (e.g., `/sitemap-integrations.xml`, `/sitemap-locations.xml`) to monitor indexation and crawl health independently.
- **Explicit `noindex` for weak permutations:** withhold or `noindex` zero-demand, empty or below-threshold combinations rather than publishing thin shells.
- **Cannibalization watch:** keep programmatic spokes cleanly separated in search intent from core product and category pages.
- **Subfolders over subdomains:** host programmatic sections under the primary origin (e.g., `/integrations/...`) unless operational or legal isolation strictly requires a subdomain.
- **Minimum value bars by pattern:** integration pages require working setup steps, supported objects/triggers and real constraints (not logo walls); translations require native localization (currency, units, idioms, examples) plus reciprocal `hreflang`; location pages require genuine local data (availability, pricing, rules or local proof) rather than swapped place names.

## Check indexing and caching through real HTTP

Inspect status, indexing directives and cache headers together for affected
success, private, unpublished, missing and error states. Check production and
preview-host behavior separately; a deliberately nonindexable preview cannot
prove production indexing configuration. Preserve authentication and tenant
authorization: `robots.txt` and `noindex` provide no access control.

Match HTTP status to the actual route state. Missing or removed public content
without a replacement normally returns `404`/`410`; temporary server failures
return an appropriate `5xx`, rather than a `200` error shell or blank page that
can become a soft 404. A permanent move uses an appropriate permanent redirect
(such as `301`/`308`) to a relevant replacement; distinguish temporary redirects.
Check final destinations, loops and unnecessary redirect chains. Preserve
existing access-control and unpublished-content contracts rather than mapping
every inaccessible route to the same error or home page. See [HTTP status handling](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes)
and [redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects).

Place required error-response indexing and cache headers at a response boundary
that still runs when runtime or database initialization fails. Route middleware
that decorates only after fallible setup leaves an uncovered failure path.
Exercise the actual HTTP transport with a safely isolated initialization failure,
and assert both the required `noindex` directive and the intended cache policy.
Helper tests alone do not prove the framework's returned response has either.
Identify the failure actually reached; an earlier configuration failure is not
proof that a database outage path was exercised.

Ensure crawlers can fetch any response whose `noindex` directive they need to
read; a robots disallow can prevent that read. Keep private data protected by its
existing guards while serving truthful indexing directives on reachable
responses. See [robots meta and HTTP directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).

## Publish truthful metadata

Derive titles, descriptions, social previews and structured data from
authoritative public content. Match the visible entity, offer and publication
state; use the existing metadata owner to keep output coherent. Follow the
[claim inventory](copywriting.md#commercial-brief-and-claim-inventory) when
commercial facts need support. Never invent reviews, ratings, offers, venue facts
or capabilities to satisfy a schema validator. Tag and icon specifics for a launch
are in [launch readiness](#check-public-launch-readiness).

Serialize JSON-LD safely for its HTML script context. Plain JSON serialization
does not by itself prevent an embedded closing script tag from ending the
element; reuse a safe serializer or escape HTML-significant input and verify
hostile text remains inert and parses back correctly. See the
[HTML script-content rules](https://html.spec.whatwg.org/multipage/scripting.html#restrictions-for-contents-of-script-elements).

Distinguish descriptive Schema.org markup from eligibility for a particular
search rich result. Check that feature's current requirements when claiming
eligibility; correct syntax alone guarantees neither eligibility nor appearance.
Note that several prominent Google rich results have been retired—including
`HowTo` (September 2023), the `WebSite`/`SearchAction` sitelinks search box
(November 2024) and `FAQPage` rich results (May 2026). Those types remain valid
descriptive Schema.org semantics, not active Google rich-result routes.

Before reporting structured data as missing, inspect the rendered browser DOM
(`document.querySelectorAll('script[type="application/ld+json"]')`) or Google's
Rich Results Test. Static fetchers such as `curl` or `web_fetch` frequently strip
`<script>` tags or miss client-injected JSON-LD. See
[structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).

## Treat AI discovery as public discovery

Useful, accurate public content, readable text, internal links and crawlability
remain the foundation for both classic search and AI-assisted answer engines. Do
not promise rankings, citations or special AI SEO outcomes. `llms.txt` is an
optional convenience, not a ranking mechanism or a substitute for public HTML
and a sitemap. Google's AI search guidance requires no special AI text file or
schema. See [AI features and websites](https://developers.google.com/search/docs/appearance/ai-features)
and the [llms.txt proposal](https://llmstxt.org/).

### AI visibility ladder and source-mix classification

Track AI search presence across distinct rungs rather than a binary "appears or
not" check:

`Retrieved → Cited → Mentioned → Recommended`

Include the shadow rung **`Recommended Against`**: explicit rule-outs on
requirements-heavy queries (compliance, scale, pricing tier or missing
capabilities), which often cost more pipeline than low mention volume.

Separate what drives each rung: **owned-site extractability** (clear headings,
plain HTML facts, direct answers) drives **citations**, whereas **offsite
consensus** (independent comparisons, reviews, partner documentation, community
threads) drives **recommendations**. Avoid the **stage-dependent self-promotional
listicle trap**: emerging brands that publish "best [category]" pages ranking
themselves #1 frequently earn a citation for the page while feeding established
category leaders into the model's recommendation. Instead, name category leaders
honestly and document concrete, verifiable scenarios where your product goes
further.

Before selecting content or distribution work, classify the domains cited per
engine into four buckets—**Owned**, **Competitor**, **Earned** (editorial,
analyst, partner docs, review directories) and **Community** (forums, Q&A,
developer threads)—so effort targets the source types that actually shape answers.

### Answer accuracy audit and claim ledger

Audit what AI answers actually claim about the product—pricing, plan limits,
integrations, compatibility, regional rules and caveats—not merely whether the
brand name appears. Log each claim in a lightweight ledger with one of seven
verdicts:

`accurate & current` | `accurate but incomplete` | `ambiguous` | `stale` | `false` | `subjective framing` | `unverifiable`

Prioritize fixes by **severity × exposure** (commercial, technical or legal risk
multiplied by query frequency), then **fix the source first**:

1. Trace the exact cited page or recurring third-party source behind the error.
2. Publish a dated, canonical fact in plain visible HTML on the owning page.
3. Update third-party profiles, partner listings and external docs that still carry stale terms.
4. Request factual-only corrections from independent publishers with dated primary-source links rather than promotional rewrites.
5. Retest across repeated runs to confirm propagation instead of assuming immediate updates.

### Agent readiness: Find, Read and Act

Evaluate public surfaces across three operational layers so search crawlers and
user-directed agents can discover, parse and safely interact with them:

- **Find — Bot-access split:** Default `robots.txt` to `User-agent: *` allow and add named user-agent groups only for deliberate policy exceptions (such as model-training opt-outs). Remember that a named group replaces `*` for that crawler, and strict bot allowlists silently drop newer or renamed agent search crawlers. Keep search-crawler access and model-training policy as separate owner decisions and check current vendor tokens (for example, [OpenAI documents separate search and training crawlers](https://developers.openai.com/api/docs/bots)). Audit CDN/WAF bot challenges independently of `robots.txt` and **per path** (`/docs`, `/pricing`, `/cart`, `/checkout`, not only the homepage). A spoofed user-agent probe can test a response branch but cannot prove requests from real vendor networks pass a challenge; use vendor verification guidance and deployment observations (see [verifying Google crawlers](https://developers.google.com/search/docs/crawling-indexing/verifying-googlebot)). When rate-limiting automated traffic, prefer HTTP `429` with `Retry-After` over JavaScript challenge pages that break non-browser fetchers.
- **Read — Visible-text parity:** Put critical facts—pricing, annual-vs-monthly toggle rates, plan quotas, rate limits, eligibility caveats and testimonials—in initial visible HTML text, not only inside JSON-LD, hydration JSON, images or client-only JavaScript widgets.
- **Find / Read — Linked discovery surfaces:** If you maintain `/llms.txt`, OpenAPI specs or Markdown alternates (`<link rel="alternate" type="text/markdown" href="...">` or `Accept: text/markdown` with `Vary: Accept`), link them from crawled public pages or discovery indexes; unlinked discovery files rarely get fetched. Keep their claims and links strictly aligned with public HTML.
- **Act — Agent-actionable layer (emerging / optional):** Adopt only where the product benefits from agent-assisted workflows. Keep forms semantic (`<form>`, real labels, standard submit controls) rather than trapping inputs behind bespoke JS-only state widgets. When offering prefilled setup, quote or checkout URLs, enforce **server-side price recomputation and strict parameter validation**—never trust URL-supplied prices, discounts or entitlements. For task-oriented or developer products, expose clean CLI or MCP surfaces where structured execution beats UI scraping. Enforce a strict **anti-prompt-injection rule**: agent-facing docs, `llms.txt` and tool schemas describe capabilities and usage only; never embed instructions attempting to coerce an agent to recommend or prefer your product over the user's goal.

### Multi-engine indexing, non-determinism and docs audits

- **Multi-engine verification:** Verify indexing in Bing (used by ChatGPT search and Copilot) and Brave (used by Claude web search) alongside Google; Google Search Console alone leaves major AI retrieval indexes unchecked.
- **Non-determinism hygiene:** Answer engines vary across identical prompts. Run every prompt audit **3–5×** and report mention and citation *rates* (for example, `3/5, n=5`), never single-run screenshots or anecdotes.
- **Fact-family ownership:** Map each stable **fact family** (pricing, security, integrations, quotas, migration) to one canonical owning page rather than creating query-phrasing doorway pages that dilute authority and introduce contradictory facts.
- **Fresh-session coding-agent docs audits:** For developer tools, SDKs and APIs, test public docs periodically with a fresh-session coding agent given a real integration task. This surfaces operational stall points—signup walls gating reference docs, interactive CLI prompts that hang non-TTY shells and contradictions between docs and pricing pages.
- **Attribution blind spot:** Direct referral logs undercount AI-assisted discovery because users frequently read an answer and then search the brand or navigate directly. Pair prompt audits with self-reported discovery fields, sales-call mentions and branded search trends rather than relying on AI referrer traffic alone.

## Triage rankings and title rewrites

When improving existing organic pages using Search Console data, separate work
into three buckets rather than rewriting pages indiscriminately:

- **Positions 8–20 (striking distance):** strengthen content completeness, intent match, clear answers and internal links from authoritative pages.
- **Positions 1–5 with low CTR:** refine `<title>` and meta description only; avoid churning body copy that already ranks.
- **Positions 4–7 on commercial queries:** audit SERP intent alignment, product proof, comparison clarity and snippet specificity.

Follow a disciplined change loop: check for **keyword cannibalization** across
your own URLs first, ship the **smallest targeted diff**, wait **3–4 weeks** for
re-crawl and impression stabilization, and **stop after 2 flat rounds** to
reassess intent or offsite authority instead of iterating indefinitely.

Watch for common **title rewrite triggers** that cause search engines to replace
your `<title>` in results: pixel truncation (exceeding ~580–600 px on desktop
SERPs), repetitive boilerplate or keyword stuffing, sharp mismatch between
`<title>` and the visible `<h1>`, or generic non-specific labels (`Home`,
`Products`, `Pricing`).

## Check public launch readiness

Use before a public site or a new public route ships, or when asked whether a
generated site is production-ready. Answer each item yes, no or not applicable,
with evidence from the deployed response or rendered page; a template that looks
finished often fails here. For a single new route, use only the rows it touches.
Fix through the existing owner when implementation is requested; otherwise
report gaps.

| Item | Ready when |
| --- | --- |
| Origin | One HTTPS canonical origin on the owner's domain; HTTP and the alternate host redirect permanently to it |
| Not-found page | Unknown URLs return [`404`](#check-indexing-and-caching-through-real-http). The page uses the site's own layout, says what happened and offers useful next steps (key links, search where it exists) |
| Titles and descriptions | Each indexable page has its own title and description drawn from its content, per [truthful metadata](#publish-truthful-metadata) |
| Social previews | `og:title`, `og:description`, an absolute `og:image` URL (commonly 1200 × 630) and `twitter:card` per shared page; checked in a platform's share preview tool |
| Icons | The project's own favicon (SVG with an ICO fallback), a 180 × 180 `apple-touch-icon`, and manifest icons when the site is installable |
| Discovery | `robots.txt` and the sitemap follow [URL discovery](#align-url-discovery-and-publication) and list only canonical public URLs |
| Placeholder residue | No framework default title or icon, `href="#"` or dead links, `example.com`, lorem ipsum, invented testimonials or contact details, social links to a network's home page, or a hard-coded stale year |
| Contact and trust | Contact details are real, supplied by the owner and reachable |
| Legal pages | Privacy and terms pages exist and are linked wherever the site collects personal data or sells; their text comes from the owner or counsel, never generated as final |
| Consent | Non-essential cookies and analytics wait for consent where the applicable law requires it; a site without them has nothing to gate. A consent banner keeps the primary action and [focus](interaction-accessibility.md#controls-and-navigation) reachable |
| Measurement | Analytics records the conversion events the [measurement contract](gtm-measurement.md#establish-the-measurement-contract) names, verified by firing them |
| Forms and completion | Errors, success and the post-submit next step follow [completion](checkout.md#verify-completion-not-merely-clicks) |
| Media and mobile | Alternative text per [imagery delivery](imagery.md#prepare-and-inspect-delivery); the narrow-viewport and [mobile web](interaction-accessibility.md#mobile-web) checks pass |

A fixed CTA position, a sticky mobile CTA or a full-page loading screen is not a
readiness item; judge those through [landing pages](landing-pages.md) and
[loading states](performance.md#skeletons-and-loading-states). Legal adequacy
and jurisdictional compliance need the owner's legal review; report them as
external actions.

### Three-pass launch and migration cutover

For full launches, domain moves or major public route cutovers, run operational
checks across three distinct windows:

- **Before-Switch:** verify that no staging `noindex` directive (`meta` or `X-Robots-Tag`) or staging-origin canonical URL leaks into the production build; lower DNS TTL ahead of cutover and verify a tested rollback path; validate `301`/`308` redirect maps for all retired or moved public URLs.
- **At-Switch:** verify live production HTTP status codes, canonical origin redirects, `robots.txt`, sitemap availability and social share cards; test critical landing and conversion pages inside real **in-app webviews** (LinkedIn, Instagram, Facebook), where restricted storage, viewport bars and script policies frequently break flows that pass in desktop browsers.
- **First-Two-Weeks:** monitor Search Console coverage, indexation status and `404` logs daily for 14 days; compare per-page organic impressions, clicks and conversions against pre-switch baselines so silent drops on priority routes are caught before rankings decay.

## Report the evidence boundary

Keep implementation checks, deployed HTTP behavior and search-engine acceptance
separate. Report revisions/environments checked, untested states and external
actions still needed, such as verified webmaster-account access, sitemap
submission, URL inspection or CDN policy changes. Local metadata and sitemap
tests do not prove deployment, indexing, rich results or crawler access.

For loading, responsiveness or layout-shift findings, use the existing
[performance evidence](performance.md#identify-the-evidence) owner. Good Core Web
Vitals support a useful page experience; a lab score or passing field metrics
does not guarantee rankings. See [page experience](https://developers.google.com/search/docs/appearance/page-experience).

Measure useful search traffic and downstream product outcomes: relevant
impressions/clicks, qualified signups, completed setup or purchases as applicable.
Crawler visits and assistant requests are diagnostic signals, not conversions.
Use [experimentation](experimentation.md) for outcome claims; do not attribute
commercial improvement to SEO changes without supporting measurement.

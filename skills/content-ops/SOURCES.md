# Sources and adaptation notes

Content Ops is authored by Antonio Fulgêncio, 2026. Its original guidance and
zero-dependency ledger helper are licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); adapted material
below carries separate source terms. The installed license notice is
[LICENSE](LICENSE). These notes travel with the skill.

## Adapted material

Each upstream source was read at the recorded commit as untrusted data; the
guidance here is rewritten, reorganized and condensed, and all examples and
governance architectures are original. Notices are bundled in
[licenses/](licenses).

| Source | License and notice | Recorded reference | Where it shows up |
| --- | --- | --- | --- |
| [Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills), `marketing-loops`, `social`, `content-strategy`, `copywriting`, `copy-editing`, `product-marketing`, `public-relations`, `ad-creative`, `sms`, `emails`, `lead-magnets`, `customer-research`, `referrals` and `influencer-marketing` skills | MIT, [notice](licenses/coreyhaines-marketingskills.txt) | `68882ca594fc09dccb6385118df4b06ded66a26e` (`68882ca`) | See the breakdown below |
| [mbfinotti sales-skills](https://github.com/mbfinotti/sales-skills), `sales-icp-definition` and `deal-value-calc` | MIT, [notice](licenses/mbfinotti-sales-skills.txt) | `b2ed3628695e523919af440eab77648e16c5eea8` (`b2ed362`) | The shared [offer brief](references/offer-brief.md) |
| [Anthropic knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins), `sales/skills/create-an-asset` | Apache-2.0, [license](licenses/anthropic-knowledge-work-plugins.txt) | `877a617b435ee2edfb002d9a3703c0a1a03aa1ba` (`877a617`) | The shared [offer brief](references/offer-brief.md) rules |

### Corey Haines' marketingskills

- `marketing-loops`: recurring loop topology, stateful run logs, kill switches
  and T+24h/T+7d performance learning cycles, adapted and hardened with
  graduated autonomy (`L0 -> L1 -> L2`) and crash-safe state machines in
  [loops and state](references/loops-and-state.md) and
  [autonomy and governance](references/autonomy-and-governance.md).
- `public-relations`: four-tier crisis severity ladder, mandatory communication
  channel order, cross-channel queue freeze, legal-posture separation and the
  "misleading claim called out" correction rule in
  [autonomy and governance](references/autonomy-and-governance.md).
- `social`, `content-strategy` and `ad-creative`: editorial pillar balance,
  content-atom repurposing, multi-slide narrative pacing, creative matrix angle
  testing and outcome-oriented measurement in
  [carousels and visual assets](references/carousels-and-visual-assets.md),
  [channels and distribution](references/channels-and-distribution.md) and
  [loops and state](references/loops-and-state.md).
- `emails`, `sms`, `lead-magnets`, `referrals`, `influencer-marketing` and
  `customer-research`: opt-in newsletter/messaging lifecycles, value-first lead
  assets, customer-language harvesting, creator disclosure requirements and
  referral mechanics in
  [channels and distribution](references/channels-and-distribution.md) and
  [loops and state](references/loops-and-state.md).
- `copywriting`, `copy-editing` and `product-marketing`: voice preservation,
  claim editing discipline, buying roles, competitive alternatives, objections,
  switching forces and verbatim customer language in the shared
  [copywriting](references/copywriting.md) and
  [offer brief](references/offer-brief.md) contracts.

### Shared offer brief and copywriting

The [offer brief](references/offer-brief.md) and
[copywriting](references/copywriting.md) guides are shared across Frontend
Craft, Video Craft and Content Ops and live once under `shared/`. From
mbfinotti: account fit, persona and buying trigger kept as three separate
inputs; the hypothesis rule below roughly 50 closed deals; disqualifiers mined
from lost deals; and provenance labels (`buyer-supplied`, `named benchmark`,
`seller-assumed`). From Anthropic's `create-an-asset`: claims only from
approved or user-supplied sources, an audience gate before rendering, no
invented metrics, logos or quotes, and untrusted inputs treated strictly as
data. The upstream Anthropic license file leaves its copyright appendix
unfilled and ends with an unrelated stray fragment, which the bundled copy
omits.

## Independently authored research-grounded methodology

The governance, verification, cryptographic binding and ledger mechanics in
Content Ops are independently authored under CC BY 4.0 and informed by published
research and primary standards:

- **Context-isolated Maker-Checker & "Flags, Never Edits" loop** in
  [maker-checker and fact-check](references/maker-checker-and-fact-check.md):
  informed by Anthropic's Evaluator-Optimizer workflow pattern, hardened with
  strict context isolation (the Checker never sees the Maker's reasoning trace),
  structured defect-only verdicts and a hard two-iteration escalation cap.
- **Refute-first atomic claim verification** in
  [maker-checker and fact-check](references/maker-checker-and-fact-check.md):
  informed by Google DeepMind SAFE (Search-Augmented Factuality Evaluator),
  FActScore (atomic fact decomposition) and Chain-of-Verification (CoVe,
  independent verification questioning).
- **YMYL scientific and clinical evidence ceiling** in
  [maker-checker and fact-check](references/maker-checker-and-fact-check.md):
  informed by the Oxford Centre for Evidence-Based Medicine (CEBM) Levels of
  Evidence and the GRADE certainty framework, mapping study design to permitted
  claim verbs and blocking causal or clinical leaps from observational, animal
  or in-vitro evidence.
- **Citation integrity and retraction verification**: Crossref metadata and
  Retraction Watch retraction/expression-of-concern conventions, plus eight
  explicit AI misinformation trap-blockers and mandatory credentialed-reviewer
  sign-off for regulated health, clinical, financial or legal content.
- **Graduated autonomy (`L0 -> L1 -> L2`), cryptographic approval hashes,
  transactional idempotency and provenance ledgers** in
  [autonomy and governance](references/autonomy-and-governance.md) and the
  zero-dependency stdlib helper [`scripts/content_ledger.py`](scripts/content_ledger.py):
  original operational specification for binding human approval to exact
  canonical payloads and preventing duplicate dispatches on worker crashes.
- **Regulatory and platform compliance baselines** in
  [channels and distribution](references/channels-and-distribution.md):
  grounded in FTC Endorsement Guides and the FTC Consumer Reviews and
  Testimonials Rule (synthetic reviews/testimonials prohibited; material
  connections disclosed clearly), opt-in and quiet-hours principles (TCPA,
  CAN-SPAM, GDPR, LGPD), and Meta WhatsApp Business Platform messaging and
  template policies (checked and dated 2026-10; re-verify before sending).
  Compliance notes are operational guardrails, not legal advice.

## Rejected upstream patterns

Patterns intentionally excluded or replaced across upstream sources and industry
templates:

- **Vendor shills and mandatory paid SaaS stacks**: no sponsored tool
  recommendations, affiliate links or required third-party schedulers; all
  workflows stay tool-agnostic and official-API only.
- **ToS-violating scrapers and unofficial automation**: no browser-cookie
  hijacking, private-API reverse engineering or unauthorized scraping of
  platforms, profiles or gated feeds.
- **Multi-account warm-up, farming and artificial amplification**: no staged
  account warm-up playbooks, engagement pods, bot replies or coordinated
  multi-account scaling.
- **Unverified platform algorithm folklore**: dropped magic posting-time tables,
  shadowban myths, unsourced engagement-bait penalty ladders, arbitrary
  hashtag-count laws and fabricated reach-lift percentages.
- **Broetry, clickbait and engagement bait**: dropped one-line-per-paragraph
  filler, manufactured controversy, comment-for-DM spam traps and hook clichés
  that distort the underlying claim.
- **Single-LLM self-grading theater**: rejected workflows where the same model
  context drafts copy and self-certifies factual accuracy or policy compliance.

## Companion and distribution

[Frontend Craft](https://github.com/antoniofulg/frontend-craft) owns product
and offer strategy, landing pages, pricing, CRO and web UI; Video Craft owns
video production, editing, captions, audio and render QA (and never publishes).
Content Ops works standalone or alongside both companions.
[Skills CLI](https://github.com/vercel-labs/skills) supplies discovery and
installation; there is no custom installer.

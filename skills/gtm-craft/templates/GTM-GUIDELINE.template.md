# GTM Guidelines Template

Copy this file into your project (for example `docs/GTM-GUIDELINE.md`) and fill
in only verified facts. Leave unknown fields literally as `UNDEFINED` so agents
ask before assuming pricing, margins, conversion rates, budgets or claims.

## 1. Product, Stage and Business Model

- **Product name:** `UNDEFINED`
- **Category & one-sentence job-to-be-done:** `UNDEFINED`
- **Stage:** `pre-launch | early validation | repeatable acquisition | scaling`
- **Business model:** `B2B SaaS | B2B2C | B2C subscription | marketplace | service`
- **Delivery surface:** `Web / PWA | Native iOS & Android | Hybrid (Web + Native)`
- **Current non-software alternatives buyers use today:** `UNDEFINED`

## 2. Target Audience (ICP) and Anti-Fit

- **Primary buyer (decision maker / payer):** `UNDEFINED`
- **End user (if different from buyer):** `UNDEFINED`
- **Geography & primary language(s):** `UNDEFINED`
- **Observable buying triggers:** `UNDEFINED`
- **Explicit anti-fit / segments to exclude from paid media & outbound:** `UNDEFINED`

## 3. Billing, Economics, Currency and Timezone

- **Billing processor(s):** `Stripe | App Store / Google Play | invoice | other`
- **Canonical reporting currency:** `UNDEFINED` (e.g., `USD`, `BRL`, `EUR`)
- **Canonical reporting timezone:** `UNDEFINED` (e.g., `America/New_York`, `America/Sao_Paulo`, `UTC`)
- **Published plans & prices (gross):** `UNDEFINED`
- **Payment gateway / store fees & typical tax rate:** `UNDEFINED`
- **Active discounts / coupons policy:** `UNDEFINED`
- **Entry motion:** `no-card trial | card-required trial | freemium | direct purchase | sales demo`
- **Historical trial-to-paid or lead-to-close rate (with date & sample size):** `UNDEFINED`
- **Target CAC / max net CPT and payback ceiling:** `UNDEFINED`

## 4. Brand Truthfulness and Compliance Limits

- **Shipped capabilities confirmed live today (only these may be claimed):**
  - `UNDEFINED`
- **Explicitly unshipped / roadmap items (NEVER claim or imply in ads, copy or demos):**
  - `UNDEFINED`
- **Proof inventory permitted for public use (with source & permission date):**
  - `UNDEFINED`
- **Prohibited claims, formats or tactics:**
  - No fake testimonials, impersonated customer personas, astroturf comments, fake scarcity/countdowns or fake loading screens.
  - Additional project-specific rules: `UNDEFINED`
- **Applicable privacy / consent / disclosure regimes:** `LGPD | GDPR | CAN-SPAM | FTC | sector rules`

## 5. Acquisition Channels, Tracking and Spend Guardrails

- **Active organic channels:** `UNDEFINED`
- **Active paid channels & ad accounts (store IDs privately, not in public docs):** `UNDEFINED`
- **Tracking source of truth:** `billing webhooks -> server-side CAPI | CRM | analytics`
- **Browser + server deduplication key:** `event_id` (confirm exact schema)
- **Default ad-platform operating mode:** `Approval Mode (draft-only; human activates spend)`
- **Hard spend ceilings (daily / monthly):** `UNDEFINED`
- **Routine budget-change ceiling:** `<= 20% per step every 3–5 days (never > 20%/day)`
- **Minimum readable sample before killing a test:** `UNDEFINED` (e.g., `>= 3x target CPL/CPT` and >= 72h attribution lag)
- **Outreach / DM / email send authority:** `Draft only (human sends or explicit approval per batch)`

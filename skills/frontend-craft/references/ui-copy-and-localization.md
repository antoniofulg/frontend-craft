# UI copy and localization

Read when auditing UI wording, removing redundant microcopy, or handling
locale-sensitive currencies, numbers, plurals, dates, time zones, opening hours
and translation catalogs. Core controls, forms, focus and accessibility rules
remain in [interaction and accessibility](interaction-accessibility.md).

## Content restraint

Give each visible element a useful role in understanding, deciding, acting or
recovering. Remove repetition that adds no needed context, instruction or evidence;
judge usefulness against total task effort and audience, rather than word count.
Reducing visible content must not increase guessing, memory demands or unnecessary
disclosure steps. Keep needed detail and recovery reachable when they are useful.

Test each candidate by removal: if users would discover the same thing by using
the interface, the line costs a read on every visit and can go. If nobody would
find out, it stays with its reason. Count accumulation too: more than three text
blocks before the first content, or a headline, intro and first label saying the
same thing, means the page is explaining itself.

- **Copy:** remove subtitles that merely repeat headings and help text that
  restates an obvious control. For example, `Manage your projects` beneath
  `Projects` adds little unless it explains a real scope or action. Use plain,
  specific labels grounded in the product's vocabulary, extending the real brand
  **Voice** (constant personality) with contextual **Tone** (adapted to the UI
  moment—onboarding, empty state, error, billing or confirmation) down to
  microcopy without slowing task recognition.
- **Anti-fiction and anti-costume microcopy:** never invent live telemetry,
  activity feeds or synthetic personas to make a screen look populated (show an
  honest empty state or `—` when real data is absent), and never fabricate
  facts, limits or guarantees merely to justify helper text (if optional
  description copy adds nothing true, remove both the text and its empty
  wrapper). Keep internal implementation jargon (`runtime`, `provider`,
  `persona`, `scope`, `slug`, `heartbeat`) out of user-facing strings unless the
  audience uses those terms, and keep standard actions clear (`Save`, `Cancel`,
  `Delete`, `Continue`) instead of themed costume synonyms.
- **Actions, retries and standalone outputs:** read each button or menu label
  alone so it names the action and object truthfully (`"Send"` must actually
  send, not open a draft); keep price, count and pitch outside the button label
  unless they change the action. On retry actions, name the affected items, and
  state explicitly when a cause or outcome is unknown rather than assuming
  success. Read generated summaries, drafts and copy-to-clipboard outputs on
  their own: preserve who, when, where, price terms, stated reasons and what
  happens next, and tell the user how to use a draft and what still needs
  confirmation.
- **Feedback:** consolidate messages that report the same event without adding
  useful context. A toast, banner and inline status need distinct purposes to
  coexist. Preserve persistent errors and use the existing
  [announcement contract](interaction-accessibility.md#choose-announcement-priority) for accessible feedback.
- **Explanation:** keep constraints and consequences needed for a decision beside
  the action. Put secondary detail behind accessible disclosure when useful;
  retain instructions needed for unfamiliar tasks, recovery and informed consent.
- **Controls and order:** justify sorting, filters, badges and secondary actions
  through user tasks. Preserve meaningful or contracted collection order; do not
  introduce alphabetical sorting merely because it is available. Changes to query
  behavior follow [collections](components.md#collections-sorting-and-selection).
- **Visual structure:** use existing hierarchy, spacing and grouping before adding
  another card, border, icon or label. Follow approved tokens and design direction.

For generated-looking UI, check what each cue means before cutting it:

- Trace a status word or dot to the state it describes. On an archived import,
  a permanent green “Syncing” dot misleads; the same cue driven by a pending job
  belongs. If the source is unavailable, flag the claim rather than guessing.
- Read the heading without its eyebrow, the menu item without its blurb, or the
  feature without its number. Cut what the reader still knows. Keep the account
  name that scopes a heading, the distinction between similar destinations, and
  the step number in an ordered workflow.
- Edit translated or CMS-owned copy at its source, checking other consumers of
  a shared string. If that source is out of scope, report it. Keep the visible
  field label, format constraints and accessible names when removing repetition.

For a copy-only request, leave the visual system alone. If every candidate earns
its place, leave the screen unchanged. For KPI or chart copy, check the
[comparison and labels](charts.md#preserve-truthful-comparisons) before cutting.

When removing content or controls, verify that users can still identify the action,
understand its consequences, perceive the outcome and recover. Preserve accessible
names, required disclosures and safety confirmations. A cleaner screenshot alone
does not establish that the reduced interface remains understandable or usable.

## Locale-sensitive values and messages

Apply when affected values cross locale, currency, calendar or time-zone
boundaries. Reuse existing formatters, translations and domain value contracts;
this does not require another internationalization library.

Keep language, display locale, currency and business time zone distinct. Browser
language suggests presentation preferences, not a tenant's currency or scheduling
zone. Preserve explicit user/business settings. See [locale inference](https://www.w3.org/International/questions/qa-accept-lang-locales).

Separate localized display/editable text from canonical submitted values. Follow
the existing parser contract for grouping, decimal separators and supported
digits; report ambiguous pasted amounts without silently changing their meaning,
and preserve recoverable input. Currency formatting does not convert its value.
Derive the code, precision and rounding from the authoritative money contract;
two decimal places and multiplication by 100 are not universal. Format derived
values (ranges, before/after comparisons, totals) with the exact same formatter
and precision as their neighboring values, and never transform formatted strings
with a regex. See
[Unicode number and currency data](https://www.unicode.org/reports/tr35/tr35-numbers.html).

Translate complete messages with reorderable placeholders and the project's
plural rules rather than concatenated fragments or an English singular/plural
branch. Use non-breaking spaces to keep count-and-noun phrases together
(never splitting `"+2"` from its noun), and never apply positive
`letter-spacing` to predominantly Arabic-script text (it breaks connected
letterforms). Check relevant zero, fractional and plural categories. See
[Unicode plurals](https://cldr.unicode.org/index/cldr-spec/plural-rules) and
[composite messages](https://www.w3.org/International/articles/composite-messages/).

Distinguish a calendar date, an instant and a scheduled local wall time. A birth
date must not shift with the viewer's zone. An instant can display in an explicit
zone; a future local appointment may need its named zone and recurrence intent.
Do not normalize every date to UTC or treat a current offset as permanent zone
rules. Keep conversion and daylight-saving gap/overlap resolution with the
existing scheduling owner, showing/requesting clarification when its contract
requires it. See [W3C time guidance](https://www.w3.org/TR/timezone/) (a draft note).

Relative times ("3 minutes ago") suit recent activity. Past about a week, or
wherever the exact day matters, show the absolute date, and expose it on hover
or focus whenever the relative form is shown. Check the relative form at "now",
in the future (clock skew) and across a day boundary in the viewer's zone.

For opening hours, shifts and other daily time ranges, model the real day:

- A close at or before the open ends on the next day; mark it ("next day") beside
  the close time. For opening hours, an equal open and close means open 24 hours
  unless the domain models 24 hours separately; elsewhere, follow the domain's rule. Validate overlaps across midnight, including a late range
  that runs into the next day's first range.
- Format displayed clock times through one shared locale helper built on
  `Intl.DateTimeFormat`, not per-locale patterns, so 12-hour locales (en-US)
  and 24-hour locales (pt-BR) render consistently on every screen. Format each
  `HH:MM` on a fixed reference date with `timeZone: 'UTC'`, so a daylight-saving
  gap never shifts a wall time. Keep input and stored values in the canonical
  `HH:MM` form; the locale changes only how they are displayed.

Why: without these rules, a venue open 18:00–02:00 cannot be entered, and the same
hour reads `6:00 PM` on one screen and `18:00` on the next.

Verify changed values through representative supported locales, submission
round trips, currency precision and relevant midnight/DST boundaries. Reuse
[translated-content checks](interaction-accessibility.md#forced-colors-and-translated-content) for expansion
and [direction isolation](visual-details.md#isolate-embedded-direction).

In projects with an existing translation catalog, search and reuse established
semantic keys before adding duplicates, and never hardcode user-visible strings
inside JS/TS error mappers, toasts or confirmation helpers. Update every
supported locale file together (or explicitly report missing-locale gaps), save
catalogs as UTF-8 without BOM, and verify predictable loading, fallback and
missing-key behavior for lazy-loaded locale bundles. Retain legacy key aliases
only when an older key is an external contract.

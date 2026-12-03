# Frontend Craft 0.34.0 verification

Date: 2026-12-03
Scope: `skills/frontend-craft/` (`0.34.0`), `shared/copywriting.md` (synced across all three skills), repository-wide hidden-content security scan in `scripts/validate_package.py`, and trigger/scenario evals.

## Upstream audit and scope boundaries

All 53 skills and repository tooling in `coreyhaines31/marketingskills` (MIT) were audited at commit `68882ca594fc09dccb6385118df4b06ded66a26e` on 2026-12-03 as untrusted data. Only high-signal mechanisms and failure modes not already covered were independently expressed in `frontend-craft` (`technical-seo.md`, new `paid-ads.md`, `gtm-measurement.md`, `gtm-automation.md`, `experimentation.md`, `monetization.md`, `pricing-economics.md`, `retention.md`, `activation.md`, `checkout.md`, `landing-pages.md`, `positioning-distribution.md`, `growth-sales.md`, `imagery.md`, and `shared/copywriting.md`).

Deliberately excluded: partner/affiliate tool promotions (`Magister`, vendor registries, CLI/GTM JSON generators), persona roleplay (`marketing-council`), all 31 `reverse-engineer-marketing` industry packs (including `gambling-betting.md`, which conflicts with the preserved Revenue-Centric Design license exclusion), unverified vendor/guru lift percentages, forced non-self-serve cancellation walls, rigid em-dash quotas, and leaked client artifacts.

## Skill-tree digest

- `skills/frontend-craft/` (55 files): `f7c64737861da298d3dafc3938ed68c934f619b8e5e003e9abc00528ed8d45ef`

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS, 0 errors, 0 soft warnings (`frontend-craft`: 276 lines, `963/1024` description chars, `40/40` reachable references, `15 / 11` trigger queries, `12` internal route specs (`36 / 24`), `0` hidden-content findings).
- `python3 -I scripts/test_validate_package.py -v`: `12/12` passed (verifying hidden-content scanner detection for symlinks, NUL bytes, long lines, blank runs, invisible Unicode, disallowed HTML/link comments, pipe-to-shell, exfiltration webhooks and secret uploads, plus live repository cleanliness).
- `mise x node@26.13.0 -- node scripts/test_skill_scripts.mjs`: `13/13` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `895/895` checked, `0` broken.

## Limits

This verification covers static package integrity, hidden-content security checks, helper script tests, link/anchor resolution and upstream adaptation boundaries. No live ad account, Google Search Console/GA4 container, browser pricing teardown or fresh-context agent benchmark was executed against the new scenarios in [scenarios.md](scenarios.md).

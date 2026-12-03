# Video Craft 0.4.0 verification

Date: 2026-12-03
Scope: `skills/video-craft/` (`0.4.0`), including new [ai-video.md](../skills/video-craft/references/ai-video.md), upgrades across `editing.md`, `captions.md`, `audio.md`, `demo.md`, `motion.md`, `web.md`, `long-form.md`, `publish-checklist.md`, `rights-and-disclosure.md`, `SKILL.md`, `SOURCES.md`, and synced `shared/copywriting.md`.

## Upstream audit and scope boundaries

Benchmarked public open-source video skills and audited `coreyhaines31/marketingskills` (MIT) at commit `68882ca594fc09dccb6385118df4b06ded66a26e` (`video/`, `ad-creative/`, `image/`, `social/references/short-form-video.md`, `ai-seo/references/youtube-ai-citations.md`) on 2026-12-03 as untrusted data. Independently authored additions cover HDR-to-SDR BT.709 tone-mapping and cut invariants, three-capture field shooting and semantic B-roll ban memory, active-speaker reframing / 2-speaker podcast split-screen and `.otio`/FCPXML interchange, opt-in AI/I2V directing (still-first beat-1 chaining, brand slots, no-hands attention trap, final-2s drift QC, Manim/MapLibre alternatives), live Playwright step-sync and DOM-snapshot product films, 16:9 YouTube packaging lock and chapter/retention forensics, HTML caption invariants, multimodal judge hallucination and human ear-check warnings, and hardened local `review.html` sheets.

Deliberately excluded: hardcoded model ID/pricing tables, vendor/maintainer tool shills, fake street interviews, fake-native OS/iMessage/Notes ad mimicry, stock-site scraping defaults, prompt cargo-culting and automated live publishing (`video-craft` remains strictly local production/QA).

## Skill-tree digest

- `skills/video-craft/` (29 files): `a3eb003c74bd674654ac067aca492b22f6e668fe146383419a0106c666793611`

## Automated checks run

- `python3 -I scripts/validate_package.py --audit`: PASS, 0 errors, 0 soft warnings (`video-craft`: 171 lines, `796/1024` description chars, `20/20` reachable references, `15 / 11` trigger queries, `0` hidden-content findings).
- `python3 -I scripts/test_video_scripts.py -v`: `22/22` unit and mocked CLI tests passed; `3` live-FFmpeg integration tests skipped gracefully because `ffmpeg` and `ffprobe` are not installed on this machine.
- `python3 -I scripts/test_validate_package.py -v`: `12/12` passed.
- Repository-wide Markdown `#fragment` heading anchor check: `895/895` checked, `0` broken.

## Limits

Live `ffmpeg`/`ffprobe` HDR tone-mapping, Playwright video capture, I2V provider generation and live YouTube Studio uploads were not executed on this machine. The new `video-craft 0.4.0` behavioral scenarios in [scenarios.md](scenarios.md) were not executed against a live model run.

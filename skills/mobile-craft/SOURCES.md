# Sources and adaptation notes

Mobile Craft is authored by Antonio Fulgêncio, 2026. Its original technical
guidance and bundled zero-dependency Python helper scripts are licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [LICENSE](LICENSE)
for the mixed-terms notice.

## Design references, independently expressed

All upstream repositories below were inspected on 2026-12-14 as untrusted data
and were not executed. No upstream prose, code, templates or assets are
bundled; every rule in Mobile Craft is independently worded and structured
around stack-neutral iOS + Android parity.

| Source | License | Recorded revision | Contribution |
| --- | --- | --- | --- |
| [Android Skills (Google LLC)](https://github.com/android/skills) | Apache-2.0 ([notice](licenses/android-skills.txt)) | `be1f7881aa` | API 35+ edge-to-edge WindowInsets, Predictive Back, adaptive Window Size Classes, ANR root-cause proof discipline, Android runtime permissions/Photo Picker/IPC safety, and Google Play policy preflight categories |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | MIT ([notice](licenses/emilkowalski-skills.txt)) | `8660acef23` | Touch gesture physics (1:1 finger tracking, velocity projection, rubber-banding, interruptible UI-thread springs), haptics discipline and reduced-motion handling |
| [Callstack Agent Skills](https://github.com/callstackincubator/agent-skills) | MIT ([notice](licenses/callstack-agent-skills.txt)) | `59e9d17446` | Mobile performance triage hierarchy, virtualized lists, uncontrolled input responsiveness, cold-start TTI, memory/view hierarchy flattening, Android 16KB page-size alignment and R8/ProGuard shrinking |
| [Expo Skills](https://github.com/expo/skills) | MIT ([notice](licenses/expo-skills.txt)) | `6ec5639dbb` | Native-controls-first principle, semantic platform colors, web-to-native migration boundaries and explicit release-target authorization rule |
| [Platform Design Skills](https://github.com/ehmo/platform-design-skills) | MIT ([notice](licenses/ehmo-platform-design-skills.txt)) | `38dad6e1e3` | Apple HIG versus Material 3 platform-idiom parity taxonomy (touch targets, navigation shells, sheets/pickers, notification channels) |
| [App Store Preflight Skills](https://github.com/truongduy2611/app-store-preflight-skills) | MIT ([notice](licenses/app-store-preflight-skills.txt)) | `cfd9c73577` | App-type-scoped iOS store review preflight structure (universal baseline plus conditional modules for IAP, UGC, Health, AI, Kids and Finance) |
| [Callstack Agent Device](https://github.com/callstackincubator/agent-device) | MIT ([notice](licenses/callstack-agent-device.txt)) | `6bbe304bbb` | Accessibility-tree-first device verification loop and user-owned CLI safety discipline |

## Deliberate exclusions

- **Framework and UI-library API manuals:** SwiftUI, UIKit, Jetpack Compose,
  React Native, Expo Router, Reanimated, OneJS, Nitro UI and Flutter syntax
  manuals are intentionally excluded so the skill stays durable as libraries
  evolve. Official documentation or stack companion skills own library syntax.
- **Vendor and CLI lock-in:** EAS cloud/workflows, `asc` App Store Connect CLI,
  `idb`-only scripts, paid device-farm wrappers and mandatory auto-installers
  are not required.
- **Numeric scoring rubrics and aesthetic bans:** 0–100 audit scores and blanket
  visual style bans are excluded in favor of deterministic findings and
  platform-faithful trade-offs.
- **Unlicensed or restrictive upstreams skipped on 2026-12-14:**
  `vercel-labs/agent-skills` (no root `LICENSE` file at `18e8440f8e`; covered by
  MIT `expo/skills` and `callstackincubator/agent-skills`),
  `mjmirza/app-store-compliance` (non-OSI `LicenseRef-OpenRoots-ORA-2.3`),
  `dpearson2699/swift-ios-skills` (non-compete `PolyForm Perimeter 1.0.0`), and
  `dickwu/apple-design-skill` / `justinwetch/HIGAgentSkills` (redistribute
  verbatim Apple HIG text).

## Regional store operations additions (0.2.0)

Independently authored operational guidance under CC BY 4.0 in
[store release readiness](references/store-release-readiness.md): Brazil Apple
and Google Play store operations appendix covering Apple BRL/FX payout bank
onboarding (including CNPJ tax-form permanence and designated FX bank approval
such as StoneX Bank), the 45–60 day Apple payout cashflow cycle, Small Business
Program lead time, organization accounts with D-U-N-S bypassing Google Play's
12-tester/14-day closed test requirement, Brazil's 2026-09-30 Android developer
verification deadline, and Apple Expedited Review / appeal criteria. Dates and
regional policies are flagged for re-verification prior to submission.

# App Store and Google Play release readiness

Store rejections waste days over predictable, statically checkable omissions.
Run [`mobile_preflight.py`](../scripts/mobile_preflight.py) (`store-check` and
`hygiene-scan`) before cutting a release candidate, then walk only the
conditional modules that apply to the app's actual capabilities.

**Authorization rule:** preparing, signing or testing a beta/TestFlight/internal
build never authorizes uploading to production or submitting for public store
review. Require explicit user confirmation for the exact store and track.

## Universal baseline (every iOS and Android app)

### iOS (App Store)
- **`PrivacyInfo.xcprivacy`:** present and declares every required-reason API
  used by the app and bundled SDKs (file timestamps, UserDefaults, disk space,
  system boot time) plus accurate tracking/collected data disclosures.
- **Purpose strings (`NS*UsageDescription`):** every linked capability (Camera,
  Photos, Location, Microphone, Contacts, Bluetooth, Face ID) has a specific,
  plain-language reason explaining what the user gets—never generic boilerplate
  like "App needs camera".
- **Transport security:** no blanket `NSAllowsArbitraryLoads = true` in release
  `Info.plist`; exceptions scoped to justified domains only.
- **Account deletion (Guideline 5.1.1(v)):** any app supporting account creation
  must offer an in-app path to initiate full account deletion (not only
  deactivation or "email support").
- **Export compliance (`ITSAppUsesNonExemptEncryption`):** set explicitly so
  TestFlight and App Store builds do not stall awaiting manual encryption
  answers on every upload.
- **Demo credentials and reviewer notes:** provide a working, non-expiring demo
  account (and clear test instructions for SMS/2FA or location-gated flows) in
  App Review Information.

### Android (Google Play)
- **Target API level (`targetSdk`):** meets Google Play's current annual target
  requirement and API 35+ edge-to-edge / large-screen resizability expectations.
- **Release build hardening:** `android:debuggable` absent/false,
  `android:usesCleartextTraffic` false (or scoped network security config),
  release signing passwords sourced from environment/secret store (never
  hardcoded in `build.gradle`), and R8/ProGuard enabled with mapping file upload.
- **Explicit `android:exported`:** every Activity, Service and BroadcastReceiver
  with an `<intent-filter>` explicitly declares `android:exported="true|false"`.
- **Foreground services (API 34+):** every `<service>` using foreground service
  permissions declares an explicit `android:foregroundServiceType` and matching
  permission, justified in Play Console.
- **Restricted permissions and Photo Picker:** avoid `READ_MEDIA_IMAGES` /
  `READ_MEDIA_VIDEO` for one-time or infrequent media picking (use Android Photo
  Picker instead); avoid `QUERY_ALL_PACKAGES`, `ACCESS_BACKGROUND_LOCATION` and
  `REQUEST_INSTALL_PACKAGES` unless core functionality requires them and
  prominent in-app disclosures + console declarations are prepared.
- **16 KB page-size alignment:** native `.so` binaries aligned to 16 KB pages.
- **Data Safety and Account Deletion:** Play Console Data Safety matches actual
  SDK/network collection, and apps with account creation provide both an in-app
  deletion path **and** a public web account-deletion URL.
- **New personal Play Console closed-testing gate:** personal developer accounts
  created under Google Play's testing policy must complete **12 opted-in testers
  continuously for 14 days** in a closed test track before production access is
  unlocked—plan this calendar lead time weeks before launch.

## Conditional modules (apply only what the app uses)

| Capability | iOS + Android requirements to verify |
| --- | --- |
| **Subscriptions & In-App Purchases** | Use StoreKit (iOS) / Play Billing (Android) for digital goods unlocked in-app (Apple 3.1.1 / Play Payments); show clear price, billing period, auto-renewal terms and cancellation path before purchase; expose a working **Restore Purchases** control on iOS; verify subscription state server-side and handle grace/billing-retry states. (Pricing/paywall economics stay in `frontend-craft`.) |
| **Third-party social login** | If the app offers any third-party social login (Google, Facebook, etc.) on iOS, offer **Sign in with Apple** with equivalent prominence (Guideline 4.8). Never run social OAuth inside an embedded WebView. |
| **Tracking / Ads** | Request App Tracking Transparency (`NSUserTrackingUsageDescription` + ATT prompt) before accessing IDFA or cross-app tracking on iOS; honor Android Advertising ID deletion/opt-out and declare ad SDKs in Data Safety. |
| **User-Generated Content (UGC) / Social** | Provide content filtering/moderation, in-app reporting of offensive content, ability to block abusive users (hiding their content immediately), and published community guidelines/terms. |
| **WebView-heavy screens** | Confirm native navigation, persistence and core utility exceed a wrapped mobile website (Apple Guideline 4.2); never hide external digital purchase links in violation of active regional store rules. |
| **AI / Generative features** | Disclose AI-generated outputs clearly, provide report/flag controls for unsafe generations, enforce server-side abuse/content moderation and never claim unverified medical/legal/financial authority. |
| **Health, Kids or Finance** | Health: separate wellness from medical claims and justify HealthKit/Health Connect scopes. Kids: comply with Apple Kids Category / Play Families Policy (parental gates before external links/purchases, no behavioral ad SDKs). Finance: verify entity licensing and strict biometric/session timeouts. |

## Staged rollouts and OTA update boundaries

- **Roll out gradually:** ship production releases in staged percentages (for
  example 1% -> 5% -> 20% -> 50% -> 100%) while monitoring crash-free sessions,
  ANR rate and cold-start regressions; keep rollback/kill-switch readiness.
- **Respect OTA update policies (`expo-updates` / CodePush / server-driven UI):**
  OTA JavaScript/asset patches are for bug fixes and content updates that do
  not change the app's declared purpose, add unreviewed native capabilities, or
  bypass StoreKit/Play Billing review. Never ship broken native-binary-dependent
  JS bundles without strict runtime-version compatibility pinning.

Check: run `python3 scripts/mobile_preflight.py store-check <project-dir>` and
`hygiene-scan <project-dir>`, resolve every deterministic `FAIL`, confirm every
applicable conditional module manually, and list unverified App Store Connect /
Play Console settings explicitly under `not checked`.

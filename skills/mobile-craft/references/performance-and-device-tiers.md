# Performance, memory and device tiers

Debug builds on flagship iPhones hide the performance problems real users hit
on 3–4 GB RAM Android phones, hot summer batteries and 120Hz ProMotion screens.
Never judge frame rate, startup speed or memory from a debug build.

## Frame budgets (60Hz and 120Hz)

- **Know the budget:** `16.6 ms` per frame at 60Hz; `8.3 ms` per frame at 120Hz
  (ProMotion / LTPO Android). Any main/UI-thread work exceeding the budget
  causes visible stutter.
- **Profile in release builds only:** debug toolchains disable optimizations,
  run extra assertions and distort memory and FPS by 2–5×. Measure on release
  or profile builds (`Instruments` / `MetricKit` on iOS; `Macrobenchmark` /
  `Perfetto` / `Baseline Profiles` on Android).
- **Defer state reads off scroll and animation frames:** avoid triggering full
  tree re-renders or re-composition on every scroll pixel or drag tick; read
  animated values inside the draw/transform phase on the UI thread.
- **Keep text inputs responsive:** avoid synchronous JS/bridge round-trip
  re-rendering of large parent trees on every keystroke; keep text state local
  or uncontrolled where the framework supports it, and debounce expensive
  filtering or network lookups.

## Virtualized lists and images

- **Always virtualize unbounded or long lists:** never render long feeds or
  catalogs inside a plain `ScrollView` with `.map()` / unrecycled stack items.
  Use true cell-recycling virtualized lists with stable item IDs (never array
  indices), pre-computed or consistent item heights where possible, and
  prefetching ahead of scroll.
- **No mount-entrance stagger on virtualized rows:** rows recycled into view
  while scrolling must paint immediately at full opacity and position—never
  replay entrance animations on recycle.
- **Downsample images to display size:** decoding a 12 MP camera photo into a
  `64 × 64` avatar consumes ~48 MB of uncompressed bitmap memory and causes
  out-of-memory kills. Request server-resized variants or decode at target pixel
  dimensions, use disk+memory caching with explicit cache caps, and reserve
  aspect ratios so scrolling lists never jump when images arrive.
- **Flatten deep view hierarchies and limit live blurs:** avoid unnecessary
  nested wrapper views, excessive overdraw and stacked real-time `blur` /
  translucent surfaces over scrolling lists—especially on mid-range and budget
  Android GPUs.

## Cold start, ANRs and memory hygiene

- **Protect cold-start time-to-interactive (TTI):** defer non-critical SDK
  initializations (analytics, crash enrichers, chat widgets, A/B flag polls)
  until after first interactive paint; avoid synchronous disk I/O, JSON parsing
  of huge blobs or blocking network calls on the launch path. Ship **Android
  Baseline Profiles** and enable **R8/ProGuard** shrinking and obfuscation in
  release builds.
- **ANR root-cause proof (Android):** an Application Not Responding dialog
  (5 seconds on input) is a release blocker. When diagnosing an ANR or main
  thread freeze, prove both the **executing thread** and the **exact blocking
  call** (disk read, lock contention, binder IPC, Sync Barrier leak) from
  traces/Perfetto before changing code.
- **Prevent native and JS memory leaks:** symmetrically cancel subscriptions,
  timers, location/sensor listeners, camera sessions, WebSocket streams and
  media players on unmount/background; watch for retain cycles in native
  closures/delegates and detached view references.
- **Android 16 KB memory page-size alignment:** for any app shipping native
  `.so` libraries (NDK, RN/Expo native modules, SQLite/crypto/video engines),
  verify ELF binaries are built with 16 KB page-size alignment required by
  modern Android devices and Google Play.

## Device tiers and OS hostility

Do not treat a flagship simulator as representative of all users:

| Tier | Typical constraints | What to verify |
| --- | --- | --- |
| **Flagship iOS / Android (120Hz)** | High refresh rate exposes 9–16 ms micro-stutter; Dynamic Island / edge-to-edge | Smooth 120Hz scroll and sheet gestures, crisp safe-area margins |
| **Compact phone (e.g., iPhone SE / 360 dp Android)** | Tight viewport height; IME keyboard covers >50% of screen | No clipped forms, wrapped CTAs or hidden submit buttons |
| **Low-end Android (3–4 GB RAM, budget GPU)** | Aggressive LMK process kills, slow disk/decode, thermal throttling | Low bitmap footprint, fast cold start, zero blurs on scroll, clean process-death restoration |
| **OEM battery killers (Samsung, Xiaomi, Oppo, Huawei)** | Aggressive Doze and background service termination | Never rely on persistent background loops; use OS-scheduled work (`WorkManager` / `BGTaskScheduler`) and push wakeups |

Check: measure cold-start TTI and scroll jank on a release build, audit all
unbounded lists for virtualization and image downsampling, and report physical
low-end Android / 120Hz / thermal checks explicitly as `not checked` when only
simulators/emulators ran.

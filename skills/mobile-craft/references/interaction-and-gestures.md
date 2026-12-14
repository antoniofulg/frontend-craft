# Interaction, gestures, keyboard and motion physics

Touch interfaces have no hover cursor, a thumb that obscures part of the screen,
a system keyboard that consumes half the viewport, and OS-level edge gestures
that compete with app gestures.

## Touch ergonomics and targets

- **Minimum tap targets:** at least `44 × 44 pt` on iOS and `48 × 48 dp` on
  Android, with at least `8 pt/dp` spacing between adjacent destructive and
  confirming actions. When an icon or chip looks visually smaller, expand its
  interactive hit area (`hitSlop` / touch delegate / padding) without bloating
  visual chrome.
- **Thumb-zone priority:** place frequent navigation, primary actions and sheet
  dismissals within natural lower-screen thumb reach; keep destructive or rare
  settings out of accidental bottom-edge tap zones.
- **Press, never hover:** touch has no hover state. Never hide essential
  controls, prices, tooltips or edit triggers behind hover or long-press alone;
  long-press menus are shortcuts on top of visible controls. Give every
  tappable element immediate pressed feedback (opacity, surface tint or subtle
  scale) within one frame so taps never feel dead.
- **Prevent double-submission on taps:** disable or guard mutating primary
  actions while in flight, show pending state inside the button without resizing
  its width, and keep the screen responsive for cancel/back where safe.

## IME and keyboard avoidance

Software keyboards break more mobile forms than any other interaction.

- **Never let the keyboard cover the active input or primary submit action.**
  Configure Android `adjustResize` / `WindowInsets.ime` and iOS keyboard inset
  tracking so scrollable forms resize their scroll viewport when the IME opens
  and scroll the focused input above the keyboard with clearance.
- **Match keyboard type and return key to the field:** email, numeric/decimal,
  phone, URL and one-time-code keyboards; `Next` across multi-field forms and
  `Done`/`Search`/`Submit` on the last field; wire autofill hints (email,
  password, passkey, SMS OTP) and never block paste.
- **Dismissal must feel effortless:** support interactive scroll-to-dismiss or
  tap-outside dismissal on forms, plus a visible toolbar `Done` button above
  numeric/decimal pads on iOS (which have no native Return key).
- **Avoid sticky bottom bars colliding with the IME:** either dock the submit
  bar cleanly to the top edge of the keyboard inset or keep it inside the
  scrollable form so it never floats over the active field or vanishes off
  screen.

## Gesture arbitration and physics

- **While the finger is down, the UI is the finger; on lift, physics takes
  over.** Draggable sheets, swipeable cards and dismissible modals track the
  pointer 1:1 with gentle rubber-banding past bounds, then project release
  velocity into an interruptible spring so fast flicks commit even over short
  distances.
- **Interruptibility is mandatory:** catching a sheet mid-close, reversing a
  swipe mid-flight or tapping rapidly must redirect smoothly from the current
  position and velocity—never lock input behind `isAnimating` flags or restart
  from zero.
- **Arbitrate edge-swipe and horizontal scroll conflicts:**
  - Leave the system left/right edge zone (~20–32 pt/dp) unobstructed for iOS
    swipe-back and Android Predictive Back.
  - Inside horizontal carousels or date strips, distinguish horizontal drag from
    vertical page scroll using directional lock and touch slop so diagonal thumb
    scrolls do not hijack the wrong axis.
  - On Android, handle Predictive Back properly across nested navigation graphs,
    bottom sheets and dialogs so back previews and dismisses the top-most layer
    first.
- **Run animations on the UI/compositor thread:** animate transforms and opacity
  on the native UI thread to hold 60/120Hz (ProMotion / LTPO displays); avoid
  per-frame JS-bridge round trips or layout recalculations during drag and
  scroll.
- **Discrete reactive transitions:** content that reveals, swaps, resizes or
  reorders in response to a discrete user tap (expanding details, switching a
  filter preview, showing a save bar) eases smoothly rather than snapping, while
  typing/filter keystrokes and reduced motion stay instant.

## Haptics discipline

Use platform haptics sparingly so they retain meaning:

- **Selection tick:** snapping across discrete detents, wheel/slider notches or
  segmented tabs.
- **Light/medium impact:** meaningful physical transitions (pull-to-refresh
  threshold crossed, drag-and-drop reorder picked up or settled, snap to detent).
- **Notification (success / warning / error):** confirmed outcome or blocked
  action—never fire haptics on every ordinary list tap or scroll pixel.
- Respect OS haptic and reduced-motion preferences, and never assume Android
  budget vibration motors feel identical to iOS Taptic Engine (keep Android
  haptics shorter and more restrained).

Check: exercise every form with the software keyboard open on both iOS and
Android, test diagonal scrolling over horizontal strips, interrupt sheets at
mid-travel, and verify Android Predictive Back dismisses sheets/dialogs before
exiting the screen.

# Accessibility and typography scaling

Mobile accessibility fails most often at two places: screen-reader focus order
on composite cards, and layouts that clip or overlap when users raise system
text size. Verify both as core build requirements, not post-launch polish.

## VoiceOver (iOS) and TalkBack (Android) semantics

- **Every interactive control needs a concise accessible label, role and
  state:** icon-only buttons ("Close", "Share", "Remove filter"), toggle states
  (`selected` / `checked` / `expanded` / `disabled`), and live values (sliders,
  steppers, progress). Never include the role word inside the label ("Save",
  not "Save button"—the OS announces the role automatically).
- **Group composite rows cleanly:** a card or list item representing one action
  (avatar + title + subtitle + price + chevron) should read as one coherent
  screen-reader stop rather than five fragmented swipes, while keeping secondary
  inline actions reachable through custom accessibility actions (iOS
  `accessibilityCustomActions` / Android custom `SemanticsAction`) or clear
  focusable sibling buttons.
- **Hide decorative chrome from screen readers:** decorative icons, dividers,
  skeleton shimmer placeholders and redundant background imagery should be
  excluded from the accessibility tree so VoiceOver and TalkBack skip them.
- **Announce state changes and manage modal focus:** when opening a dialog,
  sheet or inline error, move screen-reader focus to the new surface (or
  announce the urgent status via live region / accessibility announcement) and
  trap focus inside modal layers so swiping cannot escape to obscured content
  behind the scrim. Restore focus to the trigger when the layer closes.
- **Logical reading order:** verify visual order matches DOM/view-tree focus
  order, especially in multi-column cards, headers with floating badges and
  pinned bottom bars.

## Dynamic Type (iOS) and `fontScale` (Android)

Never disable font scaling (`allowFontScaling={false}`, fixed `dp` font sizes
on Android, or locking Dynamic Type to a single size). Users rely on OS text
scaling up to **iOS Accessibility AX5** and **Android `fontScale` 2.0 (200%)**.

- **Design layouts to reflow, not truncate:**
  - Use scalable units (`sp` on Android, semantic Dynamic Type text styles on
    iOS) for all body, label and button copy.
  - Allow horizontal label-value rows and button pairs to **stack vertically**
    above large-text thresholds instead of squishing labels into 2-character
    columns or clipping the right edge.
  - Never fix container heights around text (`height: 44` on a multi-line button
    or card header); use `minHeight` and vertical padding so boxes grow with the
    text.
  - Only cap extreme scaling (`maxFontSizeMultiplier` / max Dynamic Type size)
    on compact navigation chrome (tab bar badges, top bar titles) where
    unbounded growth would consume the viewport—and always provide an accessible
    full-size alternative (large-content viewer / detail screen) for capped
    chrome.
- **Preserve complete text bounds:** verify accented characters, diacritics,
  currency symbols and long translations (Portuguese, German, Spanish) are not
  clipped at line-box top/bottom edges or truncated silently on critical values
  (prices, dates, times, totals).
- **No silent content loss at large text:** compare default vs AX5/`fontScale`
  2.0 view trees to confirm no primary CTA, price or error message is pushed
  outside the visible scrollport or dropped.

## Motion, contrast and visual-comfort preferences

- **Reduce Motion (iOS) / Remove Animations (Android):** replace spatial slides,
  zooms, parallax and spring bounces with instant transitions or gentle opacity
  cross-fades while preserving state feedback. Keep 1:1 direct finger tracking
  during active drags, settling without bounce on release.
- **Contrast and Bold Text / High Contrast:** maintain at least `4.5:1` contrast
  for body text, `3:1` for large text (`>= 18pt` regular / `>= 14pt` bold) and
  interactive control borders/icons in both light and dark modes, and ensure
  iOS Bold Text and Increase Contrast do not cause label wrapping collisions.
- **RTL and localization:** use logical start/end alignment and padding
  (`leading`/`trailing` or `start`/`end`) rather than hardcoded left/right,
  mirror directional icons (back, forward, chevrons) while keeping media
  playback and checkmarks unmirrored, and never apply positive letter-spacing to
  predominantly Arabic-script text.

Check: run `mobile_device_qa.py audit-tree` at default and large text (`AX5` /
`fontScale` 2.0) in both light and dark themes, and walk key screens once with
VoiceOver or TalkBack enabled when a real device or simulator audio/caption
panel is available.

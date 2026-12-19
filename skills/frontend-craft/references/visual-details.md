# Visual implementation details

Read only when the task involves nested corners, display typography, font features, mixed-direction
text, translucent surfaces, wide-gamut color, gradient interpolation or a dark theme. Impeccable and the adopted
design system own aesthetic choices; these are implementation options, not a new style.

## Concentric corners

For evenly inset rounded surfaces intended to share a center, start with
`inner radius = max(0, outer radius - inset)`. Measure inset between the relevant
edges, including the applicable border and padding. Reuse the existing radius
tokens; do not replace every nested radius with a calculation. Asymmetric insets,
elliptical corners and intentional contrasting shapes need separate judgment.
Check clipping, focus rings and the actual rendered border geometry.

## OpenType and numeric alignment

When a type role needs a font feature, verify the shipped font supports it.
Prefer the relevant `font-variant-*` property over opaque feature tags where
possible; use `font-feature-settings` only for a feature the higher-level
properties do not express. Preserve language-specific shaping and the project's
typeface. See [MDN font variants](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant).

For changing counters and numeric columns, `font-variant-numeric: tabular-nums`
can stabilize digit widths when supported. Add `lining-nums` only when appropriate
for that role. Align decimal values and use consistent locale formatting; equal
digit widths alone do not align differently formatted numbers. Prose need not
inherit tabular figures. See [numeric variants](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric).

## Display typography and optical alignment

Apply refinements within the approved type system. When choosing typefaces on
open direction, use a process rather than a font blacklist: pick the structural
class the concept requires (grotesk, humanist sans, roman serif, slab,
condensed, mono), shortlist three candidates while avoiding saturated defaults
picked by reflex, and test each on the real headline and body copy in the
product's actual language—checking diacritics, kerning, word spacing at display
scale, shipped weights and tabular figures. Confirm the actual loaded
family, weights and language glyphs before tuning spacing; a fallback render may
have different metrics. Set `font-synthesis: none` and load the actual weights
and italics used (or a variable font, loading only needed axes/weights) so the
browser never fabricates faux bold or faux oblique. Pair `font-display: swap`
and `<link rel="preconnect">` with metric-matched `@font-face` fallback
descriptors (`size-adjust`, `ascent-override`, `descent-override`,
`line-gap-override`) so web-font swap does not reflow the fold (see
[CLS](performance.md#diagnose-the-affected-metric)). Match display and body
roles to the font's intended use. Use size, weight and spacing to clarify
hierarchy without introducing near-identical sizes or making every line equally
emphatic. A display face that works in a hero may be unsuitable for instructions
or long reading.

For CJK content, treat typography as script-sensitive rather than grouping
Chinese under a bare `zh` tag: declare the specific script/region `lang`
(`zh-Hans` vs. `zh-Hant`, `ja`, `ko`) and order font stacks for that script so
Han unification does not render wrong regional glyph variants.

Inspect tracking and line spacing at each relevant size rather than applying one
display adjustment everywhere. Check accented letters, ascenders, descenders and
italic overhang against adjacent lines and clipping containers. Author line breaks
only when they preserve meaning across supported widths and translations; retain
the logical reading order and let longer content adapt.

Cap continuous body copy at about 60–75 characters per line, and set heading
`max-width` in `ch` on the heading element itself rather than its wrapper so
sibling copy is not constrained with it. Line height scales inversely with size:
body text needs roomy leading (about 1.4–1.6), display sizes tighten toward
1.0–1.2, and wrapping uppercase display headings stay at `line-height >= 1.0`.
Prefer `text-wrap: balance` for short titles and `text-wrap: pretty` for
descriptions over manual breaks. Keep display tracking no tighter than about
−0.04em—condensed and heavy display faces tolerate far less (`0` to `−0.015em`;
touching glyphs are a defect)—and remember that CSS `letter-spacing` applies on
both sides of a space, so negative display tracking can collapse inter-word gaps
before individual letters touch (adjust column width or line breaks before
tightening tracking, and inspect word separation at native zoom). Keep body
tracking at the default and wide tracking for short labels only; light display
weights need a face loaded for that purpose.
Keep unit and shortcut pairs together with non-breaking spaces (`10&nbsp;MB`,
`⌘&nbsp;K`). Avoid all-caps body text, and never justify body text without
`hyphens: auto`. Use a single paragraph rhythm: separate paragraphs with
vertical space **or** a first-line indent, never both. Maintain a strict
proximity ladder (`internal control spacing < sibling gap < group gap <= container padding`)
so enclosing padding is never tighter than the gaps inside it.

Judge alignment optically as well as by boxes: round letters, diagonal edges and
punctuation can appear inset even when their bounds align. In small buttons and
chips where default line boxes push text slightly low, apply
`text-box: trim-both cap alphabetic` to an inner `display: block` `<span>`—never
directly to an `inline-flex` container, where anonymous flex items ignore
line-box trim. For the metric-matched `@font-face` fallback of a trimmed label,
calibrate `size-adjust` from the webfont-to-fallback cap-height ratio (since
ascent/descent overrides target space the trim removes), and inspect mixed-case
labels visually so cap centering does not drop x-height optically low. Keep one
icon set and stroke weight rendered at native pixel-grid multiples (`16`, `20`,
`24`, `32`), aligned optically to the first line of multi-line text. Any small
correction belongs to the affected display role and must remain sound with other
strings, fonts and viewport sizes. Avoid global offsets or clipping that hide a
symptom. Distinguish a deliberate expressive treatment from a visible legibility
defect.

## Isolate embedded direction

Wrap an unknown-direction user name inside an otherwise directed sentence with
`<bdi dir="auto">…</bdi>` so adjacent punctuation and numbers do not reorder with
it. Use a known `dir` for content whose direction is established; keep the logical
text intact for selection and assistive technology. Isolation does not sanitize
untrusted markup: retain normal escaping. Check LTR and RTL names next to dates,
counts and punctuation. See [MDN bdi](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/bdi).

## Translucent surfaces

Use a blurred, tinted surface only where it tells the user what lies behind it:
a bar over scrolling content, a sheet over a page. Match blur to size, since a
wider surface needs a stronger blur to stay readable; never stack two light
translucent layers; and keep text and controls on the surface above the
contrast threshold against the worst content that can scroll behind it. Prefer
a scroll-edge fade or tint over a hard divider at a translucent bar's edge.
Translucency is costly to animate (see [dropped frames](motion-tuning.md#diagnose-dropped-frames)),
and a blurred bar over scrolling content fails the surface row of the
[frame budget](motion.md#build-inside-the-frame-budget): keep the bar small and
fixed, measure the scroll on a phone and use a solid surface where it stutters.
Translucency falls back to a solid surface under `prefers-reduced-transparency`,
`prefers-contrast: more` and forced colors. Ordinary cards and panels stay opaque.

## Wide gamut with a usable fallback

Start with a tested sRGB token. If the approved palette needs P3, gate the enhanced
token by syntax support and gamut capability. Illustrative values only:

```css
:root { --brand-accent: #3066d6; }
@supports (color: color(display-p3 0 0 0)) {
  @media (color-gamut: p3) {
    :root { --brand-accent: color(display-p3 0.19 0.40 0.84); }
  }
}
```

Place this in the existing token owner and theme, not individual components.
Verify contrast and meaning for both values. `@supports` checks parsing, not
display capability or visual equivalence. A custom property containing unsupported
color syntax can fail when consumed; a previous variable assignment is not a
reliable fallback without the support gate. When building tonal ramps in OKLCH
or sRGB, taper chroma smoothly near white and near black rather than holding
constant chroma at the extremes, and derive dark/light steps with perceptual
lightness or proportional interpolation toward white/black—fixed linear RGB
offsets collapse deeper steps (`700–900`) of dark brand colors into identical
`#000`. See [MDN color()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color)
and [feature queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports).

## Gradient interpolation

When a gradient's middle looks unintended, compare interpolation spaces rather
than adding arbitrary stops. A perceptual space such as `oklab` is an option;
it is not automatically the desired appearance. Keep a supported fallback:

```css
.surface { background: linear-gradient(90deg, var(--start), var(--end)); }
@supports (background: linear-gradient(90deg in oklab, red, blue)) {
  .surface { background: linear-gradient(90deg in oklab, var(--start), var(--end)); }
}
```

Use the established theme tokens and verify text contrast along the gradient.
For polar spaces, hue interpolation can change the path; inspect the actual
result. A fade that masks overflow (a scroll-edge fade, a "read more" gradient)
needs several stops with eased alpha, or an eased mask, so the fade is invisible
where it begins; a two-stop linear fade reads as a hard band. Spatial gradient interpolation is distinct from animating a color over
time. See [MDN gradients](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/gradient/linear-gradient).

## Design a dark theme

Treat dark as its own scene, not light inverted. Start from who uses it and when
(a dim room, long sessions, a system preference); if nothing but taste asks for
it, follow the system setting and do not over-design. Inverting with
`filter: invert()` breaks images and gradients and is not a theme.

Declare `color-scheme: light dark` (or the single scheme a theme supports) so
form controls, scrollbars and the canvas follow the theme. `light-dark()` lets a
semantic token hold both values in one declaration, resolved by the
`color-scheme` of the element.

Define the theme at the token owner: primitives stay shared and only the
semantic roles are remapped per theme (surface, text, border, action, status,
focus, disabled), following [change a shared style](shared-ui-patterns.md#change-a-shared-style).
Components keep reading semantic roles; a component that needs a primitive or a
raw value to look right in dark is a missing token.

- **Elevation is lightness.** In dark themes, cast shadows have little to fall
  on and read as smudges when used as the sole depth cue. Unless the project's
  approved elevation contract specifies otherwise, step each higher surface layer
  (`page`, `subtle`, `raised`, `overlay`) slightly lighter and add a faint
  hairline where needed; keep any shadow soft and only to anchor a floating
  element. Avoid cards darker than the base canvas (they read as sunken holes),
  and verify hairline/border contrast against both raised surfaces and the base
  canvas.
- **Check reading comfort.** Pure `#000` with `#fff` text can cause halation and
  leaves no darker step below the page; prefer a near-black surface and
  off-white text token without compromising required contrast or overriding a
  high-contrast preference. Keep secondary text on an explicit token rather than
  `opacity`; over tinted or colored surfaces, derive secondary text from the
  surface hue or foreground ink rather than washed-out neutral gray.
- **Retune accents.** A saturated accent that suits white can vibrate on dark.
  Keep the hue so the brand survives; raise lightness and lower chroma a little,
  then retest status colors (error, success, warning, info) at text and icon
  sizes. A perceptual space such as OKLCH makes this adjustment predictable.
- **Watch the pairs that fail.** Saturated red or blue text on dark, gradient
  text with unpredictable contrast along its length, white borders that compete
  with content, and a disabled state made by halving opacity. Give disabled and
  placeholder text explicit tokens that stay legible.
- **Make focus and native surfaces match.** A focus ring tuned for light can
  vanish on dark; give it its own role per theme and tab through every control
  in both. Harmonize native browser surfaces (`::selection`, `caret-color`,
  `text-underline-offset` and scrollbars) with the theme tokens and verify their
  contrast in both schemes.
- **Handle assets.** Never apply CSS `invert()` or `brightness()` hacks to
  raster photographs—plate light photos inside a raised surface well instead, or
  use a softer crop or directional scrim. Stroked or `currentColor` icons
  usually carry over; illustrations, charts, code highlighting themes, logos and
  skeleton placeholders each need a dark counterpart or a check that they
  remain visible on every surface level, including raised cards. Chart series
  keep their meaning and labels per [charts](charts.md).
- **Inspect type weight in both directions.** Light-on-dark text can bloom via
  halation on heavier strokes or look overly faint on thin ones; when the
  shipped face needs dark-mode compensation, adjust **three axes together**—a
  slight line-height lift, subtle positive tracking and weight—rather than
  changing weight alone, and only after inspecting the actual rendered face.
- **Optional surface texture/grain.** When subtle grain is part of an approved
  design, render it with pure CSS or an inline SVG `data:` URI marked
  `pointer-events: none` and `aria-hidden="true"`, never animate it, verify text
  contrast *over* the textured composite, and flip `feTurbulence` color-matrix
  rows to light specks on dark grounds so dark grain does not vanish.

Keep the product's theme policy. For a System, Light and Dark selector,
wire the cascade cleanly with an explicit override selector (`[data-mode="dark"]`)
paired with `@media (prefers-color-scheme: dark) { :root:not([data-mode]) { ... } }`
so an unset attribute follows the OS while an explicit choice always wins.
Persist that choice and apply it before first paint (an early inline script that
sets the theme attribute) so a reload does not flash the other theme. Declare
`color-scheme` so native controls and scrollbars match.

Measure contrast per theme against the actual surface, not once: body text,
large text and UI components, the focus ring against every surface level, and
each status color. Contrast requirements are the same in both themes; see
[color and contrast](interaction-accessibility.md#layout-typography-and-color).
Check forced colors and `prefers-contrast` separately.

Optional helper: the read-only [check-contrast.mjs](../scripts/check-contrast.mjs)
reports WCAG ratio and APCA Lc for hex, `rgb()` or `oklch()` pairs and exits 1 on an
AA failure: `node <skill-dir>/scripts/check-contrast.mjs --fg "#767676" --bg "#fff"`,
with `<skill-dir>` this skill's directory. A project's own contrast check wins, and
APCA is informational.

Check: switch themes with the system setting and the explicit toggle, reload
with each, and inspect every state (hover, focus, disabled, error, skeleton,
overlay) and each image or chart in both themes with no flash and no contrast
loss.


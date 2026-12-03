# Choosing and reviewing charts

Read when a page introduces or changes a chart, its encoding, or its accessible
data alternative. Reuse the project's chart wrapper, units, formatting and theme.

## Start from the question and data

Identify the decision, variables, units, time grain, denominator, missingness and
number of series. Distinguish observed zero from absent data and actuals from
forecasts. If exact lookup matters more than a pattern, a table may be the best
UI; for a single value, render a single stat tile rather than a one-bar chart.

| Question | Candidate | Limitation or alternative |
| --- | --- | --- |
| Compare categories | Sorted bars or dots | Many categories need filtering or a table; bars normally need a zero baseline |
| Track time | Lines, or columns for discrete period totals | Preserve interval spacing and gaps; avoid a crowded collection of lines |
| Understand distribution | Histogram or box plot | Bin choices affect the story; explain box summaries and show sample size |
| Compare numeric variables | Scatter plot | Correlation is not causation; overplotting may need aggregation |
| Show parts of a whole | Stacked bars; pie only for a few distinct parts | State the denominator; close proportions are easier to compare with bars |
| Explain change between totals | Waterfall | Components must reconcile; distinguish opening/closing totals from deltas |
| Scan a matrix | Heatmap | Color needs a scale and exact-value access; use a table for precise lookup |
| Show geographic variation | Map when location is relevant | Normalize rates appropriately; area size can overwhelm population or count. A pannable map also follows [interactive maps](#interactive-maps) |

These are starting choices, not categorical rules. For a less familiar question,
consult an installed UI/UX Pro Max chart-domain reference selectively, or a
specialist guide such as [Data to Viz](https://www.data-to-viz.com/). Inspect fit
to the actual dataset rather than copying a catalog's preferred style.

## Preserve truthful comparisons

Label units, aggregation, date range and material filters. Expose relevant sample
size and uncertainty. Use comparable scales for comparisons; if truncating an
axis or using a logarithmic scale, make that decision apparent and justify it.
Avoid dual y-axes—use **small multiples** sharing aligned axes instead—and avoid
decorative 3D that makes comparisons ambiguous. Do not smooth away real gaps or
silently resample data to make a cleaner shape.

Preserve series identity across filters/themes through names and stable tokens.
Emphasize one focal series in the accent role and keep context series neutral.
Use labels, line styles, shapes or patterns alongside color. **Text never wears
the data colour:** keep axis labels, titles and legend text in standard ink and
muted-text tokens and identify each series with a swatch or marker beside the
label so text contrast never breaks. On [dark grounds](visual-details.md#design-a-dark-theme),
lower sparkline and area-chart gradient fill opacity so fills do not muddy
gridlines or adjacent series. Check empty, loading, single-point, negative-value
and large-label states as the dataset permits.

For a changing series, title the chart with its measure; a fixed report can lead
with a finding its data supports. Trim KPI narration without losing the comparison:
if the caption is the only place that says “vs. last quarter”, keep that period
beside the delta. Prefer names beside the marks when they fit at the narrowest
supported width. Keep a legend when labels collide or it doubles as a series
control. Remove duplicate visual cues, not the accessible data alternative.

## Accessible access

Provide a concise description of what the chart answers and its salient pattern,
plus access to the underlying values/relationships, often a properly headed data
table or an appropriate longer description. Generate alternatives from the same
filtered data so they cannot disagree. A download alone may be inadequate for
the page's immediate task. See [WAI complex images](https://www.w3.org/WAI/tutorials/images/complex/).

Make essential tooltip information available by keyboard and touch, with visible
focus and appropriate names for interactive marks/controls. Do not put thousands
of points in the tab order; use the library's documented accessible navigation
or an equivalent table/filter path. Preserve a useful static view when animation
is reduced, and verify series remain distinguishable in forced colors.

## Interactive maps

Use when a page embeds a map the visitor pans, zooms or selects from. Reuse the
project's map library and its documented controls.

- **Attribution** for data and tiles stays visible on load, as the tile
  provider's terms require, with the provider's logo where those terms demand
  it. It may collapse to a findable control after interaction.
- **Text alternative.** A map canvas exposes nothing to a screen reader. Name
  the map region, summarize what it shows, and give a list or table of the
  features that follows the active filters.
- **Keyboard and no dragging.** Pan, zoom and feature selection work from the
  keyboard and without a drag gesture
  ([2.1.1 A](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html),
  [2.5.7 AA](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)):
  zoom buttons, focusable markers that open their details, and a search to reach
  a place.
- **Encoding.** Pair color with an icon, shape, pattern or label. Fill regions
  by rate, density or share, and show raw totals as sized symbols. Continuous
  data takes an ordered ramp, diverging only around a meaningful midpoint, over
  a muted basemap.
- **Popup content** is rendered as text, never interpolated into HTML: feature
  attributes come from data sources or uploads and can carry script.
- **Scale.** Cluster dense points at low zoom with a count, and serve a large
  dataset as vector tiles instead of one large file parsed in the browser.
- **Camera motion** such as flights and spinning globes follows
  [reduced motion](motion.md#handle-interruption-and-alternatives): jump instead
  of flying.

Report the selected encoding, the data caveat that matters, the accessible
alternative and checks performed. Chart selection does not authorize inventing
data, installing a new visualization library, or changing the product's metrics.

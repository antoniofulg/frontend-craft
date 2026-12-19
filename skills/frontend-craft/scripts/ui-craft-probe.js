/*
 * ui-craft-probe.js: deterministic live-browser probe for the mechanical UI
 * defects that screenshots, thumbnails and background tabs hide:
 *   1. Motion environment (prefers-reduced-motion, app lite/calm flags,
 *      background-tab throttling).
 *   2. Animation stepping & layout-jump detection (pauses document.getAnimations()
 *      and steps animation.currentTime while diffing getBoundingClientRect(),
 *      catching unanimated snaps even in 3 fps background tabs).
 *   3. Whole focus-indicator & clipping geometry (outward outline + non-inset
 *      box-shadow rings vs viewport, clipping ancestors and fixed/sticky bars).
 *   4. Scroll container hygiene (accidental vertical scroll on horizontal strips,
 *      scrollbar gutter overlap, silent overflow-x: hidden clipping).
 *   5. Tight-label text Range overhang & typography reflow candidates (flags
 *      font-metric overhang, mid-digit line breaks, trailing-unit splits,
 *      mid-word heading splits and collapsed display word gaps for native-zoom
 *      inspection).
 *   6. Control occlusion with visualViewport awareness (permits an opacity: 0
 *      native radio/checkbox sitting directly over its own label span while
 *      flagging opaque overlays and unrelated covering controls).
 *
 * Zero dependencies; test harness only, never imported by application source.
 *
 * Inject before or after page load:
 *   Playwright: await page.addInitScript({ path: '<skill-dir>/scripts/ui-craft-probe.js' })
 *   Puppeteer:  await page.evaluateOnNewDocument(readFileSync(probePath, 'utf8'))
 *   DevTools:   paste into the console, then call UiProbe.audit()
 *
 * Browser API:
 *   UiProbe.environment()
 *   UiProbe.focusRing(el = document.activeElement)
 *   UiProbe.sweepFocus(root = 'body', { sample = 'edges', restore = true } = {})
 *   UiProbe.scrollContainers(root = 'body')
 *   UiProbe.textOverhang(root = 'body', { limit = 60 } = {})
 *   UiProbe.typographyReflow(root = 'body', { limit = 60 } = {})
 *   UiProbe.controlOcclusion(root = 'body', { limit = 60 } = {})
 *   UiProbe.captureRects(root = 'body')
 *   await UiProbe.stepAnimations(actionFn, { root = 'body', steps = [0, 0.25, 0.5, 0.75, 1] } = {})
 *   UiProbe.observeLayoutShifts() // returns { entries(), disconnect() }
 *   UiProbe.audit({ root = 'body', sweepFocus = false } = {})
 *   UiProbe.check(report)
 */
(() => {
  const APP_MOTION_FLAG_RE = /(?:^|[-_\s])(lite|calm|reduced[-_]?motion|reduced[-_]?effects|no[-_]?motion|no[-_]?anim(?:ations?)?|perf[-_]?mode|low[-_]?power)(?:$|[-_\s])/i;
  const CLIP_OVERFLOW = new Set(['hidden', 'clip', 'scroll', 'auto']);
  const SCROLL_OVERFLOW = new Set(['scroll', 'auto']);
  const CONTAIN_CLIP_RE = /\b(paint|strict|content)\b/;
  const ZERO_CLIP_RE = /^rect\(\s*0(?:px)?[\s,]+0(?:px)?[\s,]+0(?:px)?[\s,]+0(?:px)?\s*\)$/i;
  const FULL_CLIP_PATH_RE = /^inset\(\s*(?:(?:5[0-9]|[6-9][0-9]|100)(?:\.\d+)?%)(?:\s+(?:(?:5[0-9]|[6-9][0-9]|100)(?:\.\d+)?%)){0,3}\s*\)$|^polygon\(\s*0(?:px|%)?\s+0(?:px|%)?(?:\s*,\s*0(?:px|%)?\s+0(?:px|%)?)*\s*\)$|^circle\(\s*0(?:px|%)?(?:\s+at\s+[^)]+)?\s*\)$/i;
  const GEOM_AXES = ['left', 'top', 'width', 'height'];
  const KEYFRAME_META_KEYS = new Set(['offset', 'computedOffset', 'easing', 'composite']);
  const PAINT_ONLY_PROPS = new Set([
    'opacity', 'color', 'backgroundColor', 'borderColor',
    'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
    'outlineColor', 'fill', 'stroke', 'boxShadow', 'textShadow',
    'filter', 'backdropFilter', 'clipPath', 'mask', 'maskImage',
  ]);
  const CONTENT_TRANSITION_PROPS = new Set([
    'opacity', 'transform', 'translate', 'scale', 'rotate',
    'clipPath', 'filter', 'backdropFilter', 'mask', 'maskImage',
  ]);
  const NATIVE_INTERACTIVE_TAGS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);
  const INTERACTIVE_ROLES = new Set([
    'button', 'link', 'checkbox', 'radio', 'switch', 'tab',
    'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option',
    'slider', 'spinbutton', 'textbox', 'searchbox', 'combobox',
    'listbox', 'treeitem', 'gridcell',
  ]);
  const FOCUSABLE_SELECTOR = [
    'a[href]', 'button', 'input', 'select', 'textarea', 'summary',
    '[tabindex]', '[contenteditable=""]', '[contenteditable="true"]',
  ].join(',');
  const DEFAULT_TOLERANCE = 0.5;
  const DEFAULT_MOVE_PX = 2;
  const TYPOGRAPHY_SKIP_SELECTOR = 'script,style,noscript,svg,pre,code,option,textarea,[hidden],[inert],[aria-hidden="true"]';
  const HEADING_SELECTOR = 'h1,h2,h3,[role="heading"]';
  const MULTI_DIGIT_RE = /\d(?:[\d.,’'\u202f\u00a0]*\d)/gu;
  const NUMBER_UNIT_RE = /\d+[ \u00a0](?:[mck]?m[²³23]?|kg|g|mg|ml|cl|dl|l|k?m|mi|ft|in|px|rem|em|vw|vh|k?W|MW|mAh|Hz|kHz|MHz|GHz|ms|s|min|hr|h|d|KB|MB|GB|TB|%|€|\$|£|R\$)(?=$|[\s,.;:)!?])/giu;
  const CONTINUOUS_WORD_RE = /[\p{L}\p{M}]{4,}/gu;
  const WORD_GAP_PAIR_RE = /\p{Script=Latin}[ \u00a0](?=\p{Script=Latin})/gu;

  const round = (value) => Math.round(value * 100) / 100;
  const px = (value) => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : 0;
  };
  const isTransparent = (color) => {
    if (!color || color === 'transparent') return true;
    const m = String(color).match(/rgba?\([^,]+,[^,]+,[^,]+(?:,|\/)\s*([0-9.]+)\s*\)/i);
    return m ? parseFloat(m[1]) === 0 : false;
  };
  const toCamel = (prop) => String(prop).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());

  // Detect standard visually-hidden / screen-reader utility styling (.sr-only, clip: rect(0,0,0,0),
  // clip-path: inset(50%), or 1px x 1px clipped out-of-flow boxes).
  function isVisuallyHiddenStyle(style = {}, rect = null) {
    if (!style || typeof style !== 'object') return false;
    if (style.display === 'none' || style.visibility === 'hidden') return true;
    const clip = String(style.clip || '').trim();
    const clipPath = String(style.clipPath || '').trim();
    const pos = style.position || 'static';
    const hasStyleDims = style.width != null && style.height != null;
    const tiny = rect
      ? (rect.width <= 2 && rect.height <= 2)
      : (hasStyleDims && px(style.width) <= 2 && px(style.height) <= 2);
    if (ZERO_CLIP_RE.test(clip) && (pos === 'absolute' || pos === 'fixed' || tiny)) return true;
    if (FULL_CLIP_PATH_RE.test(clipPath)) return true;
    const ox = style.overflowX || style.overflow || 'visible';
    const oy = style.overflowY || style.overflow || 'visible';
    const clipsBoth = CLIP_OVERFLOW.has(ox) && CLIP_OVERFLOW.has(oy);
    if (tiny && clipsBoth && (pos === 'absolute' || pos === 'fixed')) return true;
    return false;
  }

  // Parse non-inset CSS box-shadow strings to find maximum outward halo (blur + spread + |offset|).
  function parseOutwardShadowHalo(boxShadow) {
    if (!boxShadow || boxShadow === 'none') return 0;
    const layers = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < boxShadow.length; i += 1) {
      const ch = boxShadow[i];
      if (ch === '(') depth += 1;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) {
        layers.push(boxShadow.slice(start, i).trim());
        start = i + 1;
      }
    }
    layers.push(boxShadow.slice(start).trim());

    let maxHalo = 0;
    for (const layer of layers) {
      if (!layer || /\binset\b/i.test(layer)) continue;
      // Skip fully transparent shadows.
      const colorMatch = layer.match(/(?:rgba?|hsla?|oklch|oklab|color)\([^)]*\)|transparent/i);
      if (colorMatch && isTransparent(colorMatch[0])) continue;
      // Strip color functions before extracting length tokens.
      const stripped = layer.replace(/(?:rgba?|hsla?|oklch|oklab|color)\([^)]*\)/gi, ' ');
      const lengths = (stripped.match(/-?\d*\.?\d+px\b/gi) || []).map(px);
      if (lengths.length < 2) continue;
      const [ox = 0, oy = 0, blur = 0, spread = 0] = lengths;
      const halo = Math.max(Math.abs(ox), Math.abs(oy)) + Math.max(0, blur) + Math.max(0, spread);
      if (halo > maxHalo) maxHalo = halo;
    }
    return round(maxHalo);
  }

  function analyzeEnvironment(snapshot = {}) {
    const warnings = [];
    const flags = Array.isArray(snapshot.appFlags) ? snapshot.appFlags : [];
    if (snapshot.reducedMotion) {
      warnings.push('prefers-reduced-motion is active: transitions are expected to be instant');
    }
    if (flags.length > 0) {
      warnings.push(`app reduced-effects/lite flags detected on root: ${flags.join(', ')}`);
    }
    if (snapshot.visibilityState && snapshot.visibilityState !== 'visible') {
      warnings.push(`tab visibilityState is "${snapshot.visibilityState}": rAF and CSS animations may throttle (~3 fps); use UiProbe.stepAnimations()`);
    } else if (snapshot.hasFocus === false) {
      warnings.push('document does not have focus: background-tab throttling may stall live playback; prefer UiProbe.stepAnimations()');
    }
    return {
      ...snapshot,
      appFlags: flags,
      motionReliable: !snapshot.reducedMotion && flags.length === 0 && snapshot.visibilityState !== 'hidden',
      warnings,
    };
  }

  function computeClipSides(inner, bounds, tol = DEFAULT_TOLERANCE) {
    const top = Math.max(0, round(bounds.top - inner.top));
    const right = Math.max(0, round(inner.right - bounds.right));
    const bottom = Math.max(0, round(inner.bottom - bounds.bottom));
    const left = Math.max(0, round(bounds.left - inner.left));
    const sides = {};
    if (top > tol) sides.top = top;
    if (right > tol) sides.right = right;
    if (bottom > tol) sides.bottom = bottom;
    if (left > tol) sides.left = left;
    return sides;
  }

  function intersectionArea(a, b) {
    const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return w * h;
  }

  function evaluateFocusClip(input = {}) {
    const {
      selector = '(none)',
      rect,
      style = {},
      viewport = { width: 0, height: 0 },
      clipAncestors = [],
      overlays = [],
      tolerance = DEFAULT_TOLERANCE,
      inTopLayer = false,
      programmaticAnchor = false,
    } = input;

    if (programmaticAnchor) {
      const borderBox = rect ? {
        left: round(rect.left),
        top: round(rect.top),
        right: round(rect.right),
        bottom: round(rect.bottom),
        width: round(rect.width),
        height: round(rect.height),
      } : null;
      return {
        ok: true,
        selector,
        programmaticAnchor: true,
        hasVisibleIndicator: false,
        isInset: false,
        borderBox,
        paintedBox: borderBox,
        haloPx: 0,
        visibleRatio: borderBox && borderBox.width > 0 && borderBox.height > 0 ? 1 : 0,
        viewportClip: null,
        ancestorClips: [],
        overlayClips: [],
        failures: [],
      };
    }

    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return {
        ok: false,
        selector,
        hasVisibleIndicator: false,
        isInset: false,
        borderBox: rect || null,
        paintedBox: null,
        haloPx: 0,
        visibleRatio: 0,
        viewportClip: null,
        ancestorClips: [],
        overlayClips: [],
        failures: [`focused element ${selector} has zero size or is not rendered`],
      };
    }

    const outlineStyle = style.outlineStyle || 'none';
    const outlineWidth = outlineStyle !== 'none' && !isTransparent(style.outlineColor) ? px(style.outlineWidth) : 0;
    const outlineOffset = px(style.outlineOffset);
    const isInset = outlineWidth > 0 && outlineOffset < 0;
    const outwardOutline = outlineWidth > 0 ? Math.max(0, outlineWidth + outlineOffset) : 0;
    const outwardShadow = parseOutwardShadowHalo(style.boxShadow);
    const haloPx = round(Math.max(outwardOutline, outwardShadow));
    const hasVisibleIndicator = outlineWidth > 0 || outwardShadow > 0;

    const borderBox = {
      left: round(rect.left),
      top: round(rect.top),
      right: round(rect.right),
      bottom: round(rect.bottom),
      width: round(rect.width),
      height: round(rect.height),
    };
    const paintedBox = {
      left: round(rect.left - haloPx),
      top: round(rect.top - haloPx),
      right: round(rect.right + haloPx),
      bottom: round(rect.bottom + haloPx),
      width: round(rect.width + 2 * haloPx),
      height: round(rect.height + 2 * haloPx),
    };

    const vpBounds = { left: 0, top: 0, right: viewport.width, bottom: viewport.height };
    const vpControlSides = computeClipSides(borderBox, vpBounds, tolerance);
    const vpRingSides = computeClipSides(paintedBox, vpBounds, tolerance);
    const area = borderBox.width * borderBox.height;
    let visibleBox = { ...borderBox };
    const clampTo = (box, bounds) => ({
      left: Math.max(box.left, bounds.left),
      top: Math.max(box.top, bounds.top),
      right: Math.min(box.right, bounds.right),
      bottom: Math.min(box.bottom, bounds.bottom),
    });
    visibleBox = clampTo(visibleBox, vpBounds);

    const ancestorClips = [];
    for (const anc of clipAncestors) {
      const marginX = anc.overflowX === 'clip' ? px(anc.overflowClipMargin) : 0;
      const marginY = anc.overflowY === 'clip' ? px(anc.overflowClipMargin) : 0;
      const bounds = {
        left: anc.clipsX ? anc.rect.left - marginX : -Infinity,
        right: anc.clipsX ? anc.rect.right + marginX : Infinity,
        top: anc.clipsY ? anc.rect.top - marginY : -Infinity,
        bottom: anc.clipsY ? anc.rect.bottom + marginY : Infinity,
      };
      visibleBox = clampTo(visibleBox, bounds);
      const controlSides = computeClipSides(borderBox, bounds, tolerance);
      const ringSides = computeClipSides(paintedBox, bounds, tolerance);
      if (Object.keys(controlSides).length || Object.keys(ringSides).length) {
        ancestorClips.push({
          ancestor: anc.selector,
          overflow: `${anc.overflowX || 'visible'}/${anc.overflowY || 'visible'}`,
          controlClipped: controlSides,
          ringClipped: ringSides,
        });
      }
    }

    const visW = Math.max(0, visibleBox.right - visibleBox.left);
    const visH = Math.max(0, visibleBox.bottom - visibleBox.top);
    const visibleRatio = area > 0 ? round((visW * visH) / area) : 0;

    const overlayClips = [];
    for (const ov of overlays) {
      if (inTopLayer && (ov.outsideTopLayer || ov.inSameTopLayer === false)) continue;
      const overlap = intersectionArea(paintedBox, ov.rect);
      if (overlap > tolerance) {
        overlayClips.push({
          overlay: ov.selector,
          position: ov.position,
          overlapPx2: round(overlap),
        });
      }
    }

    const failures = [];
    if (!hasVisibleIndicator) {
      failures.push(`focused ${selector} has no measurable outline or outward box-shadow indicator`);
    }
    if (visibleRatio === 0) {
      failures.push(`focused ${selector} is completely outside the visible viewport or scrollport`);
    } else if (visibleRatio < 0.99) {
      failures.push(`focused ${selector} is partially clipped (${Math.round(visibleRatio * 100)}% visible)`);
    }
    if (Object.keys(vpRingSides).length && !Object.keys(vpControlSides).length) {
      failures.push(`focus indicator on ${selector} clips at viewport edge (${JSON.stringify(vpRingSides)})`);
    }
    for (const clip of ancestorClips) {
      const kind = Object.keys(clip.controlClipped).length ? 'control and focus indicator' : 'focus indicator';
      const detail = Object.keys(clip.controlClipped).length ? clip.controlClipped : clip.ringClipped;
      failures.push(`${kind} on ${selector} clipped by ${clip.ancestor} (${clip.overflow}): ${JSON.stringify(detail)}`);
    }
    for (const ov of overlayClips) {
      failures.push(`focused ${selector} is overlapped by ${ov.position} element ${ov.overlay}`);
    }

    return {
      ok: failures.length === 0,
      selector,
      hasVisibleIndicator,
      isInset,
      borderBox,
      paintedBox,
      haloPx,
      visibleRatio,
      viewportClip: Object.keys(vpRingSides).length ? { controlClipped: vpControlSides, ringClipped: vpRingSides } : null,
      ancestorClips,
      overlayClips,
      failures,
    };
  }

  function evaluateScrollContainer(metrics = {}) {
    if (metrics.visuallyHidden || isVisuallyHiddenStyle(metrics.style, metrics.rect)) {
      return [];
    }
    const {
      selector = '(unknown)',
      overflowX = 'visible',
      overflowY = 'visible',
      scrollWidth = 0,
      clientWidth = 0,
      scrollHeight = 0,
      clientHeight = 0,
      offsetHeight = clientHeight,
      borderY = 0,
      paddingBottom = 0,
      isHorizontalStrip = false,
    } = metrics;

    const issues = [];
    const overflowXPx = round(scrollWidth - clientWidth);
    const overflowYPx = round(scrollHeight - clientHeight);
    const hScrollbarPx = Math.max(0, round(offsetHeight - clientHeight - borderY));

    if (overflowX === 'hidden' && overflowXPx > 1) {
      issues.push({
        kind: 'silent-horizontal-clip',
        selector,
        overflowXPx,
        message: `${selector} has overflow-x: hidden silently clipping ${overflowXPx}px of horizontal content`,
      });
    }

    const canScrollX = SCROLL_OVERFLOW.has(overflowX) && overflowXPx > 1;
    const canScrollY = SCROLL_OVERFLOW.has(overflowY) && overflowYPx > 1;
    if (canScrollX && canScrollY && (isHorizontalStrip || overflowYPx <= 40)) {
      issues.push({
        kind: 'stray-vertical-scroll',
        selector,
        overflowXPx,
        overflowYPx,
        message: `horizontal scroll container ${selector} has accidental vertical scroll (${overflowYPx}px); set overflow-y explicitly and pad for ring/growth`,
      });
    }
    if (canScrollX && hScrollbarPx > 0 && paddingBottom < hScrollbarPx) {
      issues.push({
        kind: 'scrollbar-overlap-risk',
        selector,
        hScrollbarPx,
        paddingBottom: round(paddingBottom),
        message: `horizontal scroll container ${selector} has ${hScrollbarPx}px scrollbar with only ${round(paddingBottom)}px bottom padding`,
      });
    }
    return issues;
  }

  function evaluateTextRange(input = {}) {
    if (input.visuallyHidden || isVisuallyHiddenStyle(input.style, input.boxRect)) {
      return null;
    }
    const {
      selector = '(text)',
      text = '',
      rangeRect,
      maxLineHeight,
      boxRect,
      lineHeight = 0,
      clipsX = false,
      clipsY = false,
      intentionalEllipsis = false,
      tolerance = DEFAULT_TOLERANCE,
    } = input;

    if (!rangeRect || !boxRect || rangeRect.width <= 0 || rangeRect.height <= 0) return null;
    const overflowTop = Math.max(0, round(boxRect.top - rangeRect.top));
    const overflowBottom = Math.max(0, round(rangeRect.bottom - boxRect.bottom));
    const overflowLeft = Math.max(0, round(boxRect.left - rangeRect.left));
    const overflowRight = Math.max(0, round(rangeRect.right - boxRect.right));
    const singleLineHeight = maxLineHeight != null ? maxLineHeight : rangeRect.height;
    const lineOverhangPx = lineHeight > 0 ? round(singleLineHeight - lineHeight) : 0;

    const verticalClip = (overflowTop + overflowBottom > tolerance) && clipsY;
    const horizontalClip = (overflowLeft + overflowRight > tolerance) && clipsX && !intentionalEllipsis;
    const tightLineOverhang = lineHeight > 0 && lineOverhangPx > tolerance && (clipsY || singleLineHeight > boxRect.height + tolerance);

    if (!verticalClip && !horizontalClip && !tightLineOverhang) return null;

    return {
      selector,
      text: String(text).trim().slice(0, 60),
      severity: (verticalClip || horizontalClip) ? 'clipped-candidate' : 'metric-overhang-candidate',
      rangeHeight: round(singleLineHeight),
      boxHeight: round(boxRect.height),
      lineHeight: round(lineHeight),
      overhang: {
        top: overflowTop,
        right: overflowRight,
        bottom: overflowBottom,
        left: overflowLeft,
        lineOverhangPx: Math.max(0, lineOverhangPx),
      },
      note: 'inspect rendered pixels at native zoom before changing layout: font metrics can overhang without visible clipping',
    };
  }

  function rectsSplitAcrossLines(rects, minLineDeltaRatio = 0.6) {
    const visible = (rects || []).filter((r) => r && r.width > 0 && r.height > 0);
    if (visible.length < 2) return false;
    const first = visible[0];
    const threshold = Math.max(2, first.height * minLineDeltaRatio);
    return visible.some((r) => Math.abs(r.top - first.top) > threshold);
  }

  function evaluateTypographyReflow(input = {}) {
    if (input.visuallyHidden || input.intentionalEllipsis) return [];
    const {
      selector = '(text)',
      text = '',
      isHeading = false,
      fontSize = 16,
      letterSpacing = 0,
      wordSpacing = 0,
      direction = 'ltr',
      writingMode = 'horizontal-tb',
      digitSpans = [],
      unitSpans = [],
      wordSpans = [],
      wordGapSamples = [],
    } = input;

    const findings = [];
    for (const span of digitSpans) {
      if (rectsSplitAcrossLines(span.rects, 0.6)) {
        findings.push({
          kind: 'digit-split',
          selector,
          snippet: String(span.text || text).trim().slice(0, 40),
          note: 'multi-digit number wraps across lines; wrap the surrounding group before shrinking text',
        });
        break;
      }
    }

    for (const span of unitSpans) {
      if (rectsSplitAcrossLines(span.rects, 0.55)) {
        findings.push({
          kind: 'trailing-unit',
          selector,
          snippet: String(span.text || text).trim().slice(0, 40),
          note: 'number and unit split across lines; join with a non-breaking space',
        });
        break;
      }
    }

    if (isHeading) {
      for (const span of wordSpans) {
        const token = String(span.text || '');
        if (!token || /[-\u00ad\u2010]/.test(token)) continue;
        if (rectsSplitAcrossLines(span.rects, 0.55)) {
          findings.push({
            kind: 'split-word',
            selector,
            snippet: token.slice(0, 40),
            note: 'heading word splits mid-word; widen container, adjust break or add an explicit soft hyphen',
          });
          break;
        }
      }

      // CSS letter-spacing applies on both sides of a space; negative tracking can collapse word gaps.
      const trackingDelta = letterSpacing * 2 + wordSpacing;
      if (fontSize >= 28 && trackingDelta < -0.1 * fontSize && direction === 'ltr' && writingMode === 'horizontal-tb') {
        for (const sample of wordGapSamples) {
          if (!sample || sample.leftHeight < 0.85 * fontSize) continue;
          if (Math.abs((sample.leftY ?? 0) - (sample.rightY ?? 0)) > 1) continue;
          const gap = (sample.rightX - sample.leftX) + letterSpacing;
          const untightened = gap - trackingDelta;
          if (gap < 0.07 * fontSize && untightened > 0 && gap < 0.36 * untightened) {
            findings.push({
              kind: 'word-gap',
              selector,
              snippet: String(text).trim().slice(0, 60),
              gapPx: round(gap),
              note: 'tight negative tracking may collapse spaces between display words; inspect at native zoom',
            });
            break;
          }
        }
      }
    }

    return findings;
  }

  function clipToVisualViewport(rect, viewport) {
    if (!rect || !viewport) return null;
    const vx = viewport.offsetLeft || 0;
    const vy = viewport.offsetTop || 0;
    const vw = viewport.width || 0;
    const vh = viewport.height || 0;
    const left = Math.max(vx, rect.left);
    const top = Math.max(vy, rect.top);
    const right = Math.min(vx + vw, rect.right);
    const bottom = Math.min(vy + vh, rect.bottom);
    if (right <= left || bottom <= top) return null;
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function isTransparentOwnLabelControl(info = {}) {
    return Boolean(
      info.topIsNativeCheckOrRadio
      && info.topOpacity === 0
      && info.topIsOwnLabelControl
      && info.nextHitInsideTarget,
    );
  }

  // Classify layout movement across before -> steppedFrames -> after.
  function classifyLayoutTransition(beforeMap, steppedFrames, afterMap, options = {}) {
    const movePx = options.movePx ?? DEFAULT_MOVE_PX;
    const legacyAnimatedKeys = new Set(options.animatedKeys || []);
    const paintAnimatedKeys = new Set(options.paintAnimatedKeys || []);
    const contentAnimatedKeys = new Set(options.contentAnimatedKeys || []);
    const frames = Array.isArray(steppedFrames) ? steppedFrames : [];
    const endFrame = options.preFinishFrame !== undefined
      ? options.preFinishFrame
      : (frames.length >= 2 ? frames[frames.length - 1] : null);
    const animated = [];
    const contentTransitions = [];
    const snapped = [];
    const unchanged = [];

    const allKeys = new Set([...Object.keys(beforeMap), ...Object.keys(afterMap)]);
    const dist = (a, b) => Math.max(
      Math.abs(a.left - b.left),
      Math.abs(a.top - b.top),
      Math.abs(a.width - b.width),
      Math.abs(a.height - b.height),
    );
    const ownVisualDelta = (a, b) => (
      Math.abs(a.rect.width - b.rect.width) >= movePx
      || Math.abs(a.rect.height - b.rect.height) >= movePx
      || Math.abs((a.opacity ?? 1) - (b.opacity ?? 1)) >= 0.05
      || (a.transform || 'none') !== (b.transform || 'none')
    );

    const hasAxisIntermediate = (beforeVal, afterVal, samples, axis) => {
      const delta = Math.abs(afterVal - beforeVal);
      if (delta < movePx) return true;
      const lo = Math.min(beforeVal, afterVal);
      const hi = Math.max(beforeVal, afterVal);
      const tol = Math.min(movePx, delta * 0.25);
      for (const sample of samples) {
        const v = sample.rect[axis];
        if (v >= lo + tol && v <= hi - tol) return true;
      }
      return false;
    };

    const hasGeometricContinuity = (before, samples, after) => {
      if (!before || !after || samples.length === 0) return false;
      let hadChangedAxis = false;
      for (const axis of GEOM_AXES) {
        if (Math.abs(after.rect[axis] - before.rect[axis]) >= movePx) {
          hadChangedAxis = true;
          if (!hasAxisIntermediate(before.rect[axis], after.rect[axis], samples, axis)) {
            return false;
          }
        }
      }
      return hadChangedAxis;
    };

    const hasVisualTransition = (before, samples, after) => {
      if (!before || !after || samples.length === 0) return false;
      const opChanged = Math.abs((before.opacity ?? 1) - (after.opacity ?? 1)) >= 0.05;
      const trChanged = (before.transform || 'none') !== (after.transform || 'none');
      for (const sample of samples) {
        const opDiffBefore = Math.abs((sample.opacity ?? 1) - (before.opacity ?? 1)) >= 0.05;
        const opDiffAfter = Math.abs((sample.opacity ?? 1) - (after.opacity ?? 1)) >= 0.05;
        if (opDiffBefore && opDiffAfter) return true;
        const trDiffBefore = (sample.transform || 'none') !== (before.transform || 'none');
        const trDiffAfter = (sample.transform || 'none') !== (after.transform || 'none');
        if (trDiffBefore && trDiffAfter) return true;
      }
      if (!opChanged && !trChanged) {
        for (const sample of samples) {
          if (Math.abs((sample.opacity ?? 1) - (before.opacity ?? 1)) >= 0.05) return true;
          if ((sample.transform || 'none') !== (before.transform || 'none')) return true;
        }
      }
      return false;
    };

    for (const key of allKeys) {
      const before = beforeMap[key] || null;
      const after = afterMap[key] || null;
      const samples = frames.map((frame) => frame[key] || null).filter(Boolean);
      const endSample = endFrame ? (endFrame[key] || null) : null;
      const geomDeltaPx = before && after ? round(dist(before.rect, after.rect)) : null;

      // Detect sudden post-finish / cleanup geometry jumps (e.g. releasing an explicit height to auto).
      let cleanupDeltaPx = null;
      if (after && endFrame) {
        if (endSample) {
          const d = round(dist(endSample.rect, after.rect));
          if (d >= movePx) cleanupDeltaPx = d;
        } else if (samples.length > 0) {
          cleanupDeltaPx = round(Math.max(after.rect.width, after.rect.height));
        }
      }

      if (cleanupDeltaPx != null) {
        snapped.push({
          key,
          selector: after.selector,
          changeKind: 'cleanup-snap',
          deltaPx: geomDeltaPx,
          cleanupDeltaPx,
        });
        continue;
      }

      const changeKind = !before ? 'appeared' : !after ? 'removed' : (dist(before.rect, after.rect) >= movePx ? 'moved-or-resized' : null);
      if (!changeKind) {
        // Stable-bounds element: distinguish in-place content transitions from truly unchanged elements.
        const inPlaceTransition = hasVisualTransition(before, samples, after)
          || contentAnimatedKeys.has(key);
        if (inPlaceTransition) {
          const entry = {
            key,
            selector: after.selector,
            changeKind: 'content-transition',
            deltaPx: 0,
          };
          animated.push(entry);
          contentTransitions.push(entry);
        } else {
          unchanged.push(key);
        }
        continue;
      }

      if (changeKind === 'moved-or-resized') {
        if (hasGeometricContinuity(before, samples, after)) {
          animated.push({
            key,
            selector: after.selector,
            changeKind: 'moved-or-resized',
            deltaPx: geomDeltaPx,
          });
        } else {
          const sawNonGeometric = paintAnimatedKeys.has(key)
            || contentAnimatedKeys.has(key)
            || legacyAnimatedKeys.has(key)
            || hasVisualTransition(before, samples, after);
          const entry = {
            key,
            selector: after.selector,
            changeKind: sawNonGeometric ? 'layout-snap' : 'moved-or-resized',
            deltaPx: geomDeltaPx,
          };
          if (sawNonGeometric) entry.reason = 'paint-only-transition';
          snapped.push(entry);
        }
        continue;
      }

      // For appeared/removed elements, their own size, opacity or transform must progress
      // (unrelated animations on ancestors or siblings never exempt them).
      let sawIntermediate = false;
      if (samples.length >= 2) {
        const first = samples[0];
        for (let i = 1; i < samples.length; i += 1) {
          if (ownVisualDelta(first, samples[i])) {
            sawIntermediate = true;
            break;
          }
        }
      }

      const entry = {
        key,
        selector: (after || before).selector,
        changeKind,
        deltaPx: null,
      };
      if (sawIntermediate) animated.push(entry);
      else snapped.push(entry);
    }

    return {
      ok: snapped.length === 0,
      animatedCount: animated.length,
      contentTransitionCount: contentTransitions.length,
      snappedCount: snapped.length,
      unchangedCount: unchanged.length,
      animated,
      contentTransitions,
      snapped,
    };
  }

  function check(report = {}) {
    const floorFailures = [];
    const defaultFindings = [];
    const candidates = [];
    const warnings = [];

    if (report.environment?.warnings?.length) {
      warnings.push(...report.environment.warnings);
    }
    if (report.focus) {
      const focusItems = Array.isArray(report.focus.results) ? report.focus.results : [report.focus];
      for (const item of focusItems) {
        if (item && item.failures?.length) floorFailures.push(...item.failures);
      }
    }
    if (report.scroll) {
      if (report.scroll.docOverflowPx > 1) {
        floorFailures.push(`document horizontal overflow: ${report.scroll.docOverflowPx}px`);
      }
      for (const issue of report.scroll.issues || []) {
        if (issue.kind === 'silent-horizontal-clip') floorFailures.push(issue.message);
        else defaultFindings.push(issue.message);
      }
    }
    if (report.text?.candidates?.length) {
      candidates.push(...report.text.candidates);
    }
    if (report.typography?.candidates?.length) {
      candidates.push(...report.typography.candidates);
    }
    if (report.occlusion?.covered?.length) {
      for (const item of report.occlusion.covered) {
        defaultFindings.push(`covered interactive control ${item.selector} (blocked by ${item.coveredBy})`);
      }
    }
    if (report.motion && report.motion.snappedCount > 0) {
      for (const item of report.motion.snapped || []) {
        if (item.changeKind === 'cleanup-snap') {
          const pxVal = item.cleanupDeltaPx ?? item.deltaPx;
          defaultFindings.push(`post-finish cleanup-snap on ${item.selector}${pxVal != null ? ` (${pxVal}px)` : ''}`);
        } else if (item.changeKind === 'layout-snap') {
          defaultFindings.push(`layout-snap during paint-only transition on ${item.selector}${item.deltaPx != null ? ` (${item.deltaPx}px)` : ''}`);
        } else {
          defaultFindings.push(`unanimated ${item.changeKind} on ${item.selector}${item.deltaPx != null ? ` (${item.deltaPx}px)` : ''}`);
        }
      }
    }
    if (report.hoverShift && report.hoverShift.shifted?.length) {
      for (const item of report.hoverShift.shifted) {
        defaultFindings.push(`hover-induced layout shift on ${item.selector} (${item.deltaPx}px)`);
      }
    }

    return {
      ok: floorFailures.length === 0 && defaultFindings.length === 0,
      floorFailures,
      defaultFindings,
      candidates,
      warnings,
    };
  }

  const core = {
    parseOutwardShadowHalo,
    analyzeEnvironment,
    evaluateFocusClip,
    evaluateScrollContainer,
    evaluateTextRange,
    evaluateTypographyReflow,
    clipToVisualViewport,
    isTransparentOwnLabelControl,
    classifyLayoutTransition,
    check,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = core;
  }
  if (typeof window === 'undefined' || window.UiProbe) return;

  // Browser runtime implementation.
  const elementIds = new WeakMap();
  let nextElementId = 1;
  const keyOf = (el) => {
    let id = elementIds.get(el);
    if (!id) {
      id = `el_${nextElementId++}`;
      elementIds.set(el, id);
    }
    return id;
  };

  function describe(el) {
    if (!el || el.nodeType !== 1) return '(none)';
    if (el.id) return `${el.tagName.toLowerCase()}#${el.id}`;
    const testId = el.getAttribute('data-testid');
    if (testId) return `${el.tagName.toLowerCase()}[data-testid="${testId}"]`;
    const classes = [...el.classList].slice(0, 2).map((c) => `.${c}`).join('');
    return el.tagName.toLowerCase() + classes;
  }

  function resolveRoot(root) {
    if (!root) return document.body;
    return typeof root === 'string' ? document.querySelector(root) : root;
  }

  function collectAppMotionFlags() {
    const found = [];
    for (const node of [document.documentElement, document.body]) {
      if (!node) continue;
      for (const cls of node.classList || []) {
        if (APP_MOTION_FLAG_RE.test(cls)) found.push(`.${cls}`);
      }
      for (const attr of node.attributes || []) {
        if (!attr.name.startsWith('data-')) continue;
        const pair = `${attr.name}=${attr.value}`;
        if (APP_MOTION_FLAG_RE.test(pair) && attr.value !== 'false' && attr.value !== '0' && attr.value !== 'off') {
          found.push(`[${pair}]`);
        }
      }
    }
    return [...new Set(found)];
  }

  function environment() {
    const mq = (q) => Boolean(window.matchMedia?.(q).matches);
    const prefersContrast = mq('(prefers-contrast: more)') ? 'more'
      : mq('(prefers-contrast: less)') ? 'less'
      : mq('(prefers-contrast: custom)') ? 'custom' : 'no-preference';
    return analyzeEnvironment({
      reducedMotion: mq('(prefers-reduced-motion: reduce)'),
      reducedTransparency: mq('(prefers-reduced-transparency: reduce)'),
      prefersContrast,
      forcedColors: mq('(forced-colors: active)'),
      colorScheme: mq('(prefers-color-scheme: dark)') ? 'dark' : 'light',
      visibilityState: document.visibilityState,
      hasFocus: typeof document.hasFocus === 'function' ? document.hasFocus() : true,
      dpr: round(window.devicePixelRatio || 1),
      viewport: { width: window.innerWidth, height: window.innerHeight },
      appFlags: collectAppMotionFlags(),
    });
  }

  function isTopLayerElement(el) {
    if (!el || el.nodeType !== 1 || typeof el.matches !== 'function') return false;
    try {
      if (el.matches('dialog:modal')) return true;
    } catch (_) { /* unsupported pseudo-class */ }
    try {
      if (el.matches('[popover]:popover-open')) return true;
    } catch (_) { /* unsupported pseudo-class */ }
    return false;
  }

  function findTopLayerContainer(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (isTopLayerElement(cur)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function isVisuallyHidden(el, cache = null) {
    if (!el || el.nodeType !== 1 || el === document.documentElement) return false;
    if (cache && cache.has(el)) return cache.get(el);
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const hidden = isVisuallyHiddenStyle(style, rect)
      || (el.parentElement ? isVisuallyHidden(el.parentElement, cache) : false);
    if (cache) cache.set(el, hidden);
    return hidden;
  }

  function isInteractiveControl(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = String(el.tagName || '').toUpperCase();
    if (NATIVE_INTERACTIVE_TAGS.has(tag)) return true;
    if (tag === 'A' && typeof el.hasAttribute === 'function' && el.hasAttribute('href')) return true;
    if ((tag === 'AUDIO' || tag === 'VIDEO') && typeof el.hasAttribute === 'function' && el.hasAttribute('controls')) return true;
    if (el.isContentEditable) return true;
    const ce = typeof el.getAttribute === 'function' ? el.getAttribute('contenteditable') : null;
    if (ce === '' || ce === 'true') return true;
    const role = typeof el.getAttribute === 'function' ? String(el.getAttribute('role') || '').trim().toLowerCase() : '';
    return INTERACTIVE_ROLES.has(role);
  }

  function isProgrammaticFocusAnchor(el) {
    if (!el || el.nodeType !== 1 || isInteractiveControl(el)) return false;
    const raw = typeof el.getAttribute === 'function' ? el.getAttribute('tabindex') : null;
    if (raw === null) return false;
    const n = Number(raw);
    return Number.isFinite(n) && n < 0;
  }

  function findCommonAncestor(a, b) {
    const seen = new Set();
    let cur = a;
    while (cur) {
      seen.add(cur);
      cur = cur.parentElement;
    }
    cur = b;
    while (cur) {
      if (seen.has(cur)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function getStackingZIndex(el, stopAt) {
    let z = null;
    let cur = el;
    while (cur && cur !== stopAt) {
      const style = getComputedStyle(cur);
      const parsed = parseInt(style.zIndex, 10);
      if (Number.isFinite(parsed) && style.position !== 'static') {
        z = parsed;
      }
      cur = cur.parentElement;
    }
    return z;
  }

  function getClippingAncestors(el) {
    const ancestors = [];
    let cur = el.parentElement;
    while (cur && cur !== document.documentElement) {
      const style = getComputedStyle(cur);
      const containClips = CONTAIN_CLIP_RE.test(style.contain || '');
      const cvClips = style.contentVisibility === 'auto' || style.contentVisibility === 'hidden';
      const clipsX = CLIP_OVERFLOW.has(style.overflowX) || containClips || cvClips;
      const clipsY = CLIP_OVERFLOW.has(style.overflowY) || containClips || cvClips;
      if (clipsX || clipsY) {
        const borderRect = cur.getBoundingClientRect();
        const bl = px(style.borderLeftWidth);
        const bt = px(style.borderTopWidth);
        const br = px(style.borderRightWidth);
        const bb = px(style.borderBottomWidth);
        const left = borderRect.left + bl;
        const top = borderRect.top + bt;
        // Overflow clips at the inner padding/scrollport edge (excluding borders and scrollbars).
        const right = cur.clientWidth > 0 ? left + cur.clientWidth : borderRect.right - br;
        const bottom = cur.clientHeight > 0 ? top + cur.clientHeight : borderRect.bottom - bb;
        ancestors.push({
          selector: describe(cur),
          rect: { left, top, right, bottom, width: right - left, height: bottom - top },
          overflowX: style.overflowX,
          overflowY: style.overflowY,
          overflowClipMargin: style.overflowClipMargin,
          clipsX,
          clipsY,
        });
      }
      // Top-layer containers escape ancestor overflow/contain clipping outside themselves.
      if (isTopLayerElement(cur)) break;
      cur = cur.parentElement;
    }
    return ancestors;
  }

  function getOverlappingFixedOverlays(target) {
    const overlays = [];
    const targetRect = target.getBoundingClientRect();
    const targetTopLayer = findTopLayerContainer(target);
    for (const el of document.querySelectorAll('*')) {
      if (el === target || el.contains(target) || target.contains(el)) continue;
      // Top-layer modals/popovers sit above page-level sticky/fixed bars outside them.
      if (targetTopLayer && !targetTopLayer.contains(el)) continue;
      const style = getComputedStyle(el);
      if (style.position !== 'fixed' && style.position !== 'sticky') continue;
      if (style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) === 0) continue;
      if (style.pointerEvents === 'none' && parseFloat(style.opacity) < 0.05) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (isVisuallyHiddenStyle(style, rect)) continue;
      const common = findCommonAncestor(target, el);
      const targetZ = getStackingZIndex(target, common);
      const overlayZ = getStackingZIndex(el, common);
      if (targetZ !== null && ((overlayZ !== null && targetZ > overlayZ) || (overlayZ === null && targetZ > 0))) {
        continue;
      }
      if (intersectionArea(targetRect, rect) > DEFAULT_TOLERANCE) {
        overlays.push({ selector: describe(el), position: style.position, rect });
      }
    }
    return overlays;
  }

  function focusRing(el = document.activeElement) {
    if (!el || el === document.body || el === document.documentElement) {
      return {
        ok: false,
        selector: describe(el),
        hasVisibleIndicator: false,
        failures: ['no interactive element is currently focused'],
      };
    }
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return evaluateFocusClip({
      selector: describe(el),
      rect,
      style: {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
        outlineColor: style.outlineColor,
        boxShadow: style.boxShadow,
      },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      clipAncestors: getClippingAncestors(el),
      overlays: getOverlappingFixedOverlays(el),
      inTopLayer: Boolean(findTopLayerContainer(el)),
      programmaticAnchor: isProgrammaticFocusAnchor(el),
    });
  }

  function isInsideDisabledFieldset(el) {
    if (!el || typeof el.closest !== 'function') return false;
    let cur = el.parentElement;
    while (cur && cur.nodeType === 1) {
      const fs = typeof cur.closest === 'function' ? cur.closest('fieldset:disabled') : null;
      if (!fs) return false;
      let firstLegend = null;
      const children = fs.children || [];
      for (let i = 0; i < children.length; i += 1) {
        if (String(children[i].tagName || '').toUpperCase() === 'LEGEND') {
          firstLegend = children[i];
          break;
        }
      }
      const inFirstLegend = Boolean(
        firstLegend && (firstLegend === el || (typeof firstLegend.contains === 'function' && firstLegend.contains(el))),
      );
      if (!inFirstLegend) return true;
      cur = fs.parentElement;
    }
    return false;
  }

  function isVisibleFocusable(el) {
    if (el.disabled) return false;
    if (typeof el.closest === 'function') {
      if (el.closest('[inert], [hidden]')) return false;
      const closedDialog = el.closest('dialog:not([open])');
      if (closedDialog && !isTopLayerElement(closedDialog)) return false;
      if (isInsideDisabledFieldset(el)) return false;
    }
    if (isProgrammaticFocusAnchor(el)) return false;
    const tabIndex = typeof el.getAttribute === 'function' ? el.getAttribute('tabindex') : null;
    if (tabIndex !== null) {
      const n = Number(tabIndex);
      if (!Number.isFinite(n) || n < 0) return false;
    }
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (isVisuallyHidden(el)) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function sweepFocus(root = 'body', { sample = 'edges', restore = true } = {}) {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.sweepFocus: root not found');
    const prevActive = document.activeElement;
    const prevScroll = { x: window.scrollX, y: window.scrollY };
    const focusables = [...rootEl.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisibleFocusable);

    let targets = focusables;
    if (sample === 'edges' && focusables.length > 9) {
      const picked = new Set([
        focusables[0],
        focusables[Math.floor(focusables.length / 2)],
        focusables[focusables.length - 1],
      ]);
      // Also pick first, middle and last focusable inside every scroll container.
      for (const el of rootEl.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        if (!SCROLL_OVERFLOW.has(s.overflowX) && !SCROLL_OVERFLOW.has(s.overflowY)) continue;
        if (el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1) continue;
        const inner = [...el.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisibleFocusable);
        if (inner.length) {
          picked.add(inner[0]);
          picked.add(inner[Math.floor(inner.length / 2)]);
          picked.add(inner[inner.length - 1]);
        }
      }
      targets = [...picked];
    }

    const results = [];
    let skippedUnfocusable = 0;
    for (const el of targets) {
      if (typeof el.scrollIntoView === 'function') {
        try {
          el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        } catch (_) { /* ignore */ }
      }
      try {
        el.focus({ preventScroll: true });
      } catch (_) {
        skippedUnfocusable += 1;
        continue;
      }
      if (document.activeElement !== el) {
        skippedUnfocusable += 1;
        continue;
      }
      results.push(focusRing(el));
    }

    if (restore) {
      if (prevActive && typeof prevActive.focus === 'function') prevActive.focus({ preventScroll: true });
      window.scrollTo({ left: prevScroll.x, top: prevScroll.y, behavior: 'instant' });
    }

    const failed = results.filter((r) => !r.ok);
    return {
      ok: failed.length === 0,
      totalFocusable: focusables.length,
      checked: results.length,
      skippedUnfocusable,
      failedCount: failed.length,
      results: failed.length ? failed : results.slice(0, 10),
    };
  }

  function scrollContainers(root = 'body') {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.scrollContainers: root not found');
    const docOverflowPx = Math.max(0, round(document.documentElement.scrollWidth - window.innerWidth));
    const issues = [];
    const horizontalStrips = [];
    const hiddenCache = new Map();

    for (const el of [document.documentElement, ...rootEl.querySelectorAll('*')]) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (el !== document.documentElement && isVisuallyHidden(el, hiddenCache)) continue;
      const borderY = px(style.borderTopWidth) + px(style.borderBottomWidth);
      const isHorizontalStrip = SCROLL_OVERFLOW.has(style.overflowX) && el.scrollWidth > el.clientWidth + 1;
      if (isHorizontalStrip) {
        horizontalStrips.push({
          selector: describe(el),
          overflowX: style.overflowX,
          overflowY: style.overflowY,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
        });
      }
      const found = evaluateScrollContainer({
        selector: describe(el),
        overflowX: style.overflowX,
        overflowY: style.overflowY,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        offsetHeight: el.offsetHeight,
        borderY,
        paddingBottom: px(style.paddingBottom),
        isHorizontalStrip,
      });
      if (found.length) issues.push(...found);
    }

    return {
      ok: docOverflowPx <= 1 && issues.length === 0,
      docOverflowPx,
      horizontalStrips,
      issues,
    };
  }

  function textOverhang(root = 'body', { limit = 60 } = {}) {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.textOverhang: root not found');
    const candidates = [];
    const hiddenCache = new Map();
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && candidates.length < limit) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const el = node.parentElement;
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (isVisuallyHidden(el, hiddenCache)) continue;
      const clipsX = CLIP_OVERFLOW.has(style.overflowX);
      const clipsY = CLIP_OVERFLOW.has(style.overflowY);
      const lineHeight = px(style.lineHeight);
      const intentionalEllipsis = style.textOverflow === 'ellipsis'
        || (style.webkitLineClamp && style.webkitLineClamp !== 'none');

      const range = document.createRange();
      range.selectNodeContents(node);
      const rangeRect = range.getBoundingClientRect();
      const clientRects = [...range.getClientRects()];
      const maxLineHeight = clientRects.length
        ? Math.max(...clientRects.map((r) => r.height))
        : rangeRect.height;
      const boxRect = el.getBoundingClientRect();
      const finding = evaluateTextRange({
        selector: describe(el),
        text: node.nodeValue,
        rangeRect,
        maxLineHeight,
        boxRect,
        lineHeight,
        clipsX,
        clipsY,
        intentionalEllipsis,
      });
      if (finding) candidates.push(finding);
    }
    return { count: candidates.length, candidates };
  }

  function typographyReflow(root = 'body', { limit = 60 } = {}) {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.typographyReflow: root not found');
    const candidates = [];
    const hiddenCache = new Map();
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node;
    let textBudget = 2000;
    while ((node = walker.nextNode()) && candidates.length < limit && textBudget-- > 0) {
      const raw = node.nodeValue || '';
      if (!raw.trim()) continue;
      const el = node.parentElement;
      if (!el || (typeof el.closest === 'function' && el.closest(TYPOGRAPHY_SKIP_SELECTOR))) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (isVisuallyHidden(el, hiddenCache)) continue;
      const intentionalEllipsis = style.textOverflow === 'ellipsis'
        || (style.webkitLineClamp && style.webkitLineClamp !== 'none');
      if (intentionalEllipsis) continue;

      const slice = raw.slice(0, 1000);
      const isHeading = Boolean(typeof el.closest === 'function' && el.closest(HEADING_SELECTOR));
      const fontSize = px(style.fontSize) || 16;
      const letterSpacing = px(style.letterSpacing);
      const wordSpacing = px(style.wordSpacing);

      const digitSpans = [];
      if (/\d.*\d/u.test(slice)) {
        for (const m of slice.matchAll(MULTI_DIGIT_RE)) {
          if (m[0].length < 4 || !/^\d+(?:[.,’'\u202f\u00a0]\d+)*$/u.test(m[0])) continue;
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          digitSpans.push({ text: m[0], rects: [...range.getClientRects()] });
          if (digitSpans.length >= 10) break;
        }
      }

      const unitSpans = [];
      if (/\d/u.test(slice)) {
        for (const m of slice.matchAll(NUMBER_UNIT_RE)) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          unitSpans.push({ text: m[0], rects: [...range.getClientRects()] });
          if (unitSpans.length >= 10) break;
        }
      }

      const wordSpans = [];
      const wordGapSamples = [];
      if (isHeading) {
        for (const m of slice.matchAll(CONTINUOUS_WORD_RE)) {
          const beforeChar = m.index > 0 ? slice[m.index - 1] : '';
          const afterChar = slice[m.index + m[0].length] || '';
          if (/[-\u00ad\u2010]/.test(beforeChar) || /[-\u00ad\u2010]/.test(afterChar)) continue;
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          wordSpans.push({ text: m[0], rects: [...range.getClientRects()] });
          if (wordSpans.length >= 20) break;
        }

        if (fontSize >= 28 && (letterSpacing * 2 + wordSpacing) < -0.1 * fontSize) {
          for (const m of slice.slice(0, 200).matchAll(WORD_GAP_PAIR_RE)) {
            const idx = m.index + m[0].length;
            range.setStart(node, idx - 1);
            range.collapse(true);
            const left = range.getBoundingClientRect();
            range.setStart(node, idx);
            range.collapse(true);
            const right = range.getBoundingClientRect();
            wordGapSamples.push({
              leftX: left.x,
              rightX: right.x,
              leftY: left.y,
              rightY: right.y,
              leftHeight: left.height,
            });
            break;
          }
        }
      }

      const found = evaluateTypographyReflow({
        selector: describe(el),
        text: slice,
        isHeading,
        fontSize,
        letterSpacing,
        wordSpacing,
        direction: style.direction || 'ltr',
        writingMode: style.writingMode || 'horizontal-tb',
        digitSpans,
        unitSpans,
        wordSpans,
        wordGapSamples,
      });
      for (const item of found) {
        if (candidates.length < limit) candidates.push(item);
      }
    }
    return { count: candidates.length, candidates };
  }

  function controlOcclusion(root = 'body', { limit = 60 } = {}) {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.controlOcclusion: root not found');
    const vv = window.visualViewport || { offsetLeft: 0, offsetTop: 0, width: window.innerWidth, height: window.innerHeight };
    const covered = [];
    const controls = [...rootEl.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisibleFocusable);
    for (const el of controls) {
      if (covered.length >= limit) break;
      const style = getComputedStyle(el);
      if (style.pointerEvents === 'none') continue;
      const clipped = clipToVisualViewport(el.getBoundingClientRect(), vv);
      if (!clipped || Math.min(clipped.width, clipped.height) < 12) continue;
      const pxMid = clipped.left + clipped.width / 2;
      const pyMid = clipped.top + clipped.height / 2;
      const stack = typeof document.elementsFromPoint === 'function'
        ? document.elementsFromPoint(pxMid, pyMid)
        : (typeof document.elementFromPoint === 'function' ? [document.elementFromPoint(pxMid, pyMid)].filter(Boolean) : []);
      const top = stack[0];
      if (!top || el.contains(top) || top.contains(el)) continue;
      if (typeof top.closest === 'function' && top.closest('label')?.control === el) continue;
      const topMatchesNative = typeof top.matches === 'function' && top.matches('input[type="radio"],input[type="checkbox"]');
      const topOpacity = parseFloat(getComputedStyle(top).opacity || '1');
      const ownLabelControl = typeof el.closest === 'function' ? el.closest('label')?.control : null;
      const allowedTransparent = isTransparentOwnLabelControl({
        topIsNativeCheckOrRadio: topMatchesNative,
        topOpacity,
        topIsOwnLabelControl: ownLabelControl === top,
        nextHitInsideTarget: Boolean(stack[1] && (el.contains(stack[1]) || stack[1].contains(el))),
      });
      if (allowedTransparent) continue;
      covered.push({
        selector: describe(el),
        coveredBy: describe(top),
        point: { x: round(pxMid), y: round(pyMid) },
      });
    }
    return { ok: covered.length === 0, checked: controls.length, coveredCount: covered.length, covered };
  }

  function captureRects(root = 'body') {
    const rootEl = resolveRoot(root);
    if (!rootEl) throw new Error('UiProbe.captureRects: root not found');
    const map = {};
    for (const el of rootEl.querySelectorAll('*')) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      map[keyOf(el)] = {
        selector: describe(el),
        rect: {
          left: round(rect.left),
          top: round(rect.top),
          right: round(rect.right),
          bottom: round(rect.bottom),
          width: round(rect.width),
          height: round(rect.height),
        },
        opacity: round(parseFloat(style.opacity || '1')),
        transform: style.transform || 'none',
      };
    }
    return map;
  }

  const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 16));

  function getAnimatedProperties(anim) {
    const props = new Set();
    if (typeof anim?.transitionProperty === 'string' && anim.transitionProperty) {
      props.add(toCamel(anim.transitionProperty));
    }
    const keyframes = typeof anim?.effect?.getKeyframes === 'function' ? anim.effect.getKeyframes() : [];
    for (const kf of keyframes || []) {
      if (!kf || typeof kf !== 'object') continue;
      for (const k of Object.keys(kf)) {
        if (!KEYFRAME_META_KEYS.has(k)) props.add(toCamel(k));
      }
    }
    return [...props];
  }

  async function stepAnimations(actionFn, { root = 'body', steps = [0, 0.25, 0.5, 0.75, 1] } = {}) {
    const env = environment();
    const before = captureRects(root);
    const preAnims = new Set(document.getAnimations ? document.getAnimations() : []);

    await actionFn();
    await nextFrame();

    const allAnims = document.getAnimations ? document.getAnimations() : [];
    const activeAnims = allAnims.filter((a) => !preAnims.has(a) || a.playState === 'running');
    const paintAnimatedKeys = new Set();
    const contentAnimatedKeys = new Set();

    const steppedFrames = [];
    let preFinishFrame = null;
    if (activeAnims.length > 0) {
      const timings = activeAnims.map((anim) => {
        const target = anim.effect?.target;
        if (target && target.nodeType === 1) {
          // Record direct animation targets only; never exempt ancestors or descendants.
          const props = getAnimatedProperties(anim);
          const key = keyOf(target);
          if (props.some((p) => CONTENT_TRANSITION_PROPS.has(p))) {
            contentAnimatedKeys.add(key);
          }
          if (props.length > 0 && props.every((p) => PAINT_ONLY_PROPS.has(p))) {
            paintAnimatedKeys.add(key);
          }
        }
        const computed = anim.effect?.getComputedTiming?.() || {};
        const endTime = Number.isFinite(computed.endTime) && computed.endTime > 0 ? computed.endTime : 300;
        try { anim.pause(); } catch (_) { /* ignore */ }
        return { anim, endTime };
      });

      for (const fraction of steps) {
        for (const { anim, endTime } of timings) {
          try { anim.currentTime = endTime * fraction; } catch (_) { /* ignore */ }
        }
        steppedFrames.push(captureRects(root));
      }

      if (steps.length > 0 && steps[steps.length - 1] === 1) {
        preFinishFrame = steppedFrames[steppedFrames.length - 1];
      } else {
        for (const { anim, endTime } of timings) {
          try { anim.currentTime = endTime; } catch (_) { /* ignore */ }
        }
        preFinishFrame = captureRects(root);
      }

      for (const { anim, endTime } of timings) {
        try {
          anim.currentTime = endTime;
          anim.finish();
        } catch (_) {
          try { anim.play(); } catch (__) { /* ignore */ }
        }
      }
    }

    // Allow transitionend / animationend / Animation.finished and cleanup callbacks to settle.
    await nextFrame();
    await nextFrame();
    const after = captureRects(root);
    const result = classifyLayoutTransition(before, steppedFrames, after, {
      paintAnimatedKeys: [...paintAnimatedKeys],
      contentAnimatedKeys: [...contentAnimatedKeys],
      preFinishFrame,
    });
    return {
      ...result,
      environment: env,
      activeAnimationCount: activeAnims.length,
      method: activeAnims.length > 0 ? 'paused-currentTime-stepping' : 'rect-diff-no-active-animations',
    };
  }

  function observeLayoutShifts() {
    const entries = [];
    let observer = null;
    if (typeof PerformanceObserver === 'function') {
      try {
        observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            entries.push({
              value: round(entry.value || 0),
              hadRecentInput: Boolean(entry.hadRecentInput),
              startTime: round(entry.startTime || 0),
              sources: (entry.sources || []).map((s) => describe(s.node)),
            });
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
      } catch (_) { /* unsupported */ }
    }
    return {
      entries: () => entries.slice(),
      note: 'Unfiltered layout-shift includes hadRecentInput: true entries; misses transform jitter, newly inserted nodes without sibling shift, cross-origin iframes and in-place text width swaps.',
      disconnect: () => observer?.disconnect(),
    };
  }

  function audit({ root = 'body', sweepFocus: doSweepFocus = false, runSweepFocus = false } = {}) {
    const shouldSweep = Boolean(runSweepFocus || doSweepFocus);
    const report = {
      environment: environment(),
      focus: shouldSweep ? sweepFocus(root) : focusRing(),
      scroll: scrollContainers(root),
      text: textOverhang(root),
      typography: typographyReflow(root),
    };
    return { ...report, verdict: check(report) };
  }

  window.UiProbe = {
    environment,
    focusRing,
    sweepFocus,
    scrollContainers,
    textOverhang,
    typographyReflow,
    controlOcclusion,
    captureRects,
    stepAnimations,
    observeLayoutShifts,
    audit,
    check,
  };
})();

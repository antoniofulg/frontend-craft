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
 *   5. Tight-label text Range overhang candidates (flags font-metric / line-box
 *      overhang for native-zoom rendered-pixel inspection).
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
  const FOCUSABLE_SELECTOR = [
    'a[href]', 'button', 'input', 'select', 'textarea', 'summary',
    '[tabindex]', '[contenteditable=""]', '[contenteditable="true"]',
  ].join(',');
  const DEFAULT_TOLERANCE = 0.5;
  const DEFAULT_MOVE_PX = 2;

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
    } = input;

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

  // Classify layout movement across before -> steppedFrames -> after.
  function classifyLayoutTransition(beforeMap, steppedFrames, afterMap, options = {}) {
    const movePx = options.movePx ?? DEFAULT_MOVE_PX;
    const animatedKeys = new Set(options.animatedKeys || []);
    const animated = [];
    const snapped = [];
    const unchanged = [];

    const allKeys = new Set([...Object.keys(beforeMap), ...Object.keys(afterMap)]);
    const dist = (a, b) => Math.max(
      Math.abs(a.left - b.left),
      Math.abs(a.top - b.top),
      Math.abs(a.width - b.width),
      Math.abs(a.height - b.height),
    );
    const visualDelta = (a, b) => (
      dist(a.rect, b.rect) >= movePx
      || Math.abs((a.opacity ?? 1) - (b.opacity ?? 1)) >= 0.05
      || (a.transform || 'none') !== (b.transform || 'none')
    );

    const ownVisualDelta = (a, b) => (
      Math.abs(a.rect.width - b.rect.width) >= movePx
      || Math.abs(a.rect.height - b.rect.height) >= movePx
      || Math.abs((a.opacity ?? 1) - (b.opacity ?? 1)) >= 0.05
      || (a.transform || 'none') !== (b.transform || 'none')
    );

    for (const key of allKeys) {
      const before = beforeMap[key] || null;
      const after = afterMap[key] || null;
      const changeKind = !before ? 'appeared' : !after ? 'removed' : (dist(before.rect, after.rect) >= movePx ? 'moved-or-resized' : null);
      if (!changeKind) {
        unchanged.push(key);
        continue;
      }

      const samples = (steppedFrames || []).map((frame) => frame[key] || null).filter(Boolean);
      let sawIntermediate = animatedKeys.has(key);
      if (!sawIntermediate && before && after && samples.length > 0) {
        // Must pass through a genuinely intermediate state distinct from both before and after.
        for (const sample of samples) {
          if (visualDelta(sample, before) && visualDelta(sample, after)) {
            sawIntermediate = true;
            break;
          }
        }
      } else if (!sawIntermediate && (!before || !after) && samples.length >= 2) {
        // For appeared/removed elements, their own size, opacity or transform must progress
        // (merely shifting top/left because a sibling animated above them does not animate entry).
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
        deltaPx: before && after ? round(dist(before.rect, after.rect)) : null,
      };
      if (sawIntermediate) animated.push(entry);
      else snapped.push(entry);
    }

    return {
      ok: snapped.length === 0,
      animatedCount: animated.length,
      snappedCount: snapped.length,
      unchangedCount: unchanged.length,
      animated,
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
    if (report.motion && report.motion.snappedCount > 0) {
      for (const item of report.motion.snapped || []) {
        defaultFindings.push(`unanimated ${item.changeKind} on ${item.selector}${item.deltaPx != null ? ` (${item.deltaPx}px)` : ''}`);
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
      cur = cur.parentElement;
    }
    return ancestors;
  }

  function getOverlappingFixedOverlays(target) {
    const overlays = [];
    const targetRect = target.getBoundingClientRect();
    for (const el of document.querySelectorAll('*')) {
      if (el === target || el.contains(target) || target.contains(el)) continue;
      const style = getComputedStyle(el);
      if (style.position !== 'fixed' && style.position !== 'sticky') continue;
      if (style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) === 0) continue;
      if (style.pointerEvents === 'none' && parseFloat(style.opacity) < 0.05) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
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
    });
  }

  function isVisibleFocusable(el) {
    if (el.disabled || el.closest('[inert], [hidden]')) return false;
    const tabIndex = el.getAttribute('tabindex');
    if (tabIndex !== null && Number(tabIndex) < 0) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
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
    for (const el of targets) {
      el.focus({ preventScroll: false });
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

    for (const el of [document.documentElement, ...rootEl.querySelectorAll('*')]) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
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
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && candidates.length < limit) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const el = node.parentElement;
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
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

  async function stepAnimations(actionFn, { root = 'body', steps = [0, 0.25, 0.5, 0.75, 1] } = {}) {
    const env = environment();
    const before = captureRects(root);
    const preAnims = new Set(document.getAnimations ? document.getAnimations() : []);

    await actionFn();
    await nextFrame();

    const allAnims = document.getAnimations ? document.getAnimations() : [];
    const activeAnims = allAnims.filter((a) => !preAnims.has(a) || a.playState === 'running');
    const animatedKeys = new Set();

    const steppedFrames = [];
    if (activeAnims.length > 0) {
      const timings = activeAnims.map((anim) => {
        const target = anim.effect?.target;
        if (target && target.nodeType === 1) {
          animatedKeys.add(keyOf(target));
          for (const child of target.querySelectorAll('*')) animatedKeys.add(keyOf(child));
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

      for (const { anim, endTime } of timings) {
        try {
          anim.currentTime = endTime;
          anim.finish();
        } catch (_) {
          try { anim.play(); } catch (__) { /* ignore */ }
        }
      }
    }

    await nextFrame();
    const after = captureRects(root);
    const result = classifyLayoutTransition(before, steppedFrames, after, { animatedKeys: [...animatedKeys] });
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

  function audit({ root = 'body', runSweepFocus = false } = {}) {
    const report = {
      environment: environment(),
      focus: runSweepFocus ? sweepFocus(root) : focusRing(),
      scroll: scrollContainers(root),
      text: textOverhang(root),
    };
    return { ...report, verdict: check(report) };
  }

  window.UiProbe = {
    environment,
    focusRing,
    sweepFocus,
    scrollContainers,
    textOverhang,
    captureRects,
    stepAnimations,
    observeLayoutShifts,
    audit,
    check,
  };
})();

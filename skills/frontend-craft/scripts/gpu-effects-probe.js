/*
 * gpu-effects-probe.js: count WebGL contexts that were never released and
 * the compositor-layer candidates on a page with a heavy visual effect (a
 * WebGL or canvas background, a three.js scene, a CSS 3D object, a blurred
 * overlay). It measures leaks and layer pressure, not frame rate; for dropped
 * frames use the frame sampler in references/motion.md. No dependencies; test
 * harness only, never imported by application source.
 *
 * Inject it before the page's own scripts so every context is seen:
 *   Playwright: await page.addInitScript({ path: '<skill-dir>/scripts/gpu-effects-probe.js' })
 *   Puppeteer:  await page.evaluateOnNewDocument(readFileSync(probePath, 'utf8'))
 *   CDP:        Page.addScriptToEvaluateOnNewDocument
 * Pasted into a console after load, it counts the contexts created from then
 * on, which still covers mount/unmount and mode-toggle cycles.
 *
 *   GpuProbe.contexts()
 *     -> { created, live, offscreen, detached, released, collected, list: [{ id, type, state, stack }] }
 *   await GpuProbe.layers({ root = 'body', scroller, step = 500, wait = 400 })
 *     -> { steps, max: { count, threeD, screens, canvasMegapixels }, worst: [{ selector, reasons }] }
 *   GpuProbe.check({ contexts, layers }, budget)
 *     -> { ok, failures, warnings }
 *   budget defaults: { detached: 0, collected: 0, layers: 30, threeD: 8 };
 *   optional keys: live (counts live and offscreen), screens, canvasMegapixels.
 *
 * Context states:
 *   live       the canvas is in the document and the context is not lost
 *   offscreen  a live context whose canvas was never in the document: an
 *              OffscreenCanvas, or a shared renderer that copies its frames
 *              into visible 2D canvases. Not a leak while the effect runs;
 *              after the effect unmounts it should read released.
 *   detached   the canvas was in the document, left it, and its context was
 *              never released: the leak this probe exists to catch. A canvas
 *              parked off the document on purpose for reuse also lands here;
 *              release it or state why it stays.
 *   released   lost through WEBGL_lose_context, three.js forceContextLoss or
 *              the browser
 *   collected  garbage-collected without a release: the page relied on the
 *              collector, which a phone can outrun
 *
 * Layer candidates are read from computed style and running animations, so
 * the count is an estimate: the browser may promote more (overlap, fixed
 * descendants) or fewer. Use it to compare forms of the page and to catch a
 * regression; measure GPU memory with a profiler before claiming a device fits.
 * Each scroll step counts candidates within one viewport above and below the
 * visible one; `screens` is their clipped area in viewport units.
 */
(() => {
  const GL_TYPES = new Set(['webgl', 'webgl2', 'experimental-webgl']);
  const DEFAULT_BUDGET = { detached: 0, collected: 0, layers: 30, threeD: 8 };
  const THREE_D = new Set(['3d-transform', 'preserve-3d', 'perspective']);
  const PROMOTING_HINT = /transform|opacity|filter|perspective|translate|rotate|scale/;

  // Pure core, also exported for tests.
  const set = (value) => Boolean(value) && value !== 'none' && value !== 'auto' && value !== 'normal';

  function layerReasons(style, info = {}) {
    const reasons = [];
    if (/matrix3d/.test(style.transform || '')) reasons.push('3d-transform');
    if (style.transformStyle === 'preserve-3d') reasons.push('preserve-3d');
    if (set(style.perspective)) reasons.push('perspective');
    if (set(style.willChange) && PROMOTING_HINT.test(style.willChange)) reasons.push('will-change');
    if (set(style.filter)) reasons.push('filter');
    if (set(style.backdropFilter) || set(style.webkitBackdropFilter)) reasons.push('backdrop-filter');
    if (style.position === 'fixed') reasons.push('fixed');
    const tag = String(info.tag || '').toUpperCase();
    if (tag === 'CANVAS' || tag === 'VIDEO' || tag === 'IFRAME') reasons.push(tag.toLowerCase());
    if (info.animating) reasons.push('animation');
    return reasons;
  }

  const isThreeD = (reasons) => reasons.some((reason) => THREE_D.has(reason));

  function summarizeContexts(list) {
    const summary = { created: list.length, live: 0, offscreen: 0, detached: 0, released: 0, collected: 0 };
    for (const item of list) summary[item.state] += 1;
    return { ...summary, list };
  }

  function summarizeLayers(steps) {
    const max = { count: 0, threeD: 0, screens: 0, canvasMegapixels: 0 };
    let worst = [];
    for (const step of steps) {
      if (step.count > max.count || (step.count === max.count && !worst.length)) worst = step.items;
      for (const key of Object.keys(max)) max[key] = Math.max(max[key], step[key]);
    }
    return { steps: steps.length, max, worst };
  }

  function check(report = {}, budget = {}) {
    const b = { ...DEFAULT_BUDGET, ...budget };
    const failures = [];
    const warnings = [];
    const over = (value, limit, message) => {
      if (limit != null && value > limit) failures.push(`${message}: ${value} (budget ${limit})`);
    };
    const contexts = report.contexts;
    if (contexts) {
      over(contexts.detached, b.detached, 'WebGL contexts whose canvas left the document without a release');
      over(contexts.collected, b.collected, 'WebGL contexts garbage-collected without a release');
      over(contexts.live + (contexts.offscreen || 0), b.live, 'live WebGL contexts');
    }
    const layers = report.layers;
    if (layers) {
      over(layers.max.count, b.layers, 'layer candidates at the worst scroll step');
      over(layers.max.threeD, b.threeD, 'layer candidates in 3D at the worst scroll step');
      over(layers.max.screens, b.screens, 'layer candidate area in viewports');
      over(layers.max.canvasMegapixels, b.canvasMegapixels, 'canvas backing store in megapixels');
      if (layers.steps && layers.max.count === 0) {
        warnings.push('no layer candidate found: check the root selector and that the effect rendered');
      }
    }
    return { ok: failures.length === 0, failures, warnings };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { layerReasons, isThreeD, summarizeContexts, summarizeLayers, check, DEFAULT_BUDGET };
  }
  if (typeof window === 'undefined' || window.GpuProbe) return;

  // Context tracking: wrap getContext so every WebGL context is recorded once.
  const records = [];
  const byContext = new WeakMap();
  const byCanvas = new WeakMap();
  const weak = typeof WeakRef === 'function' ? (value) => new WeakRef(value) : (value) => ({ deref: () => value });

  // Keep the page's frames only: drop the Error line and frames from this
  // script, whose URL depends on how it was injected.
  const ownSource = (String(new Error().stack || '').match(/([^\s()@]+):\d+:\d+/) || [])[1];
  const appFrames = (stack) => String(stack || '').split('\n')
    .filter((line) => line.trim() && !/^Error\b/.test(line.trim()) && !(ownSource && line.includes(ownSource)))
    .slice(0, 4).join('\n');

  function track(context, type, canvas) {
    if (!context || byContext.has(context)) return;
    const record = {
      id: records.length + 1,
      type,
      ref: weak(context),
      lost: false,
      offscreen: typeof HTMLCanvasElement === 'undefined' || !(canvas instanceof HTMLCanvasElement),
      attached: Boolean(canvas.isConnected),
      stack: appFrames(new Error().stack),
    };
    byContext.set(context, record);
    if (!record.offscreen) byCanvas.set(canvas, record);
    canvas.addEventListener?.('webglcontextlost', () => { record.lost = true; });
    records.push(record);
  }

  function wrapGetContext(proto) {
    if (!proto || typeof proto.getContext !== 'function') return;
    const getContext = proto.getContext;
    proto.getContext = function (type, ...rest) {
      const context = getContext.call(this, type, ...rest);
      if (GL_TYPES.has(String(type))) track(context, String(type), this);
      return context;
    };
  }

  function wrapLoseContext(proto) {
    if (!proto || typeof proto.getExtension !== 'function') return;
    const getExtension = proto.getExtension;
    proto.getExtension = function (name, ...rest) {
      const extension = getExtension.call(this, name, ...rest);
      if (extension && String(name).toLowerCase() === 'webgl_lose_context' && !extension.__gpuProbe) {
        const context = this;
        const loseContext = extension.loseContext;
        extension.loseContext = function (...args) {
          const record = byContext.get(context);
          if (record) record.lost = true;
          return loseContext.apply(this, args);
        };
        extension.__gpuProbe = true;
      }
      return extension;
    };
  }

  // A canvas counts as attached once it has been in the document: seen at
  // creation, on insertion, or on removal (only a connected node is removed).
  const markCanvases = (node) => {
    if (node.nodeType !== 1) return;
    const canvases = node.tagName === 'CANVAS' ? [node] : node.querySelectorAll('canvas');
    for (const canvas of canvases) {
      const record = byCanvas.get(canvas);
      if (record) record.attached = true;
    }
  };
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(markCanvases);
      mutation.removedNodes.forEach(markCanvases);
    }
  }).observe(document, { childList: true, subtree: true });

  wrapGetContext(window.HTMLCanvasElement?.prototype);
  wrapGetContext(window.OffscreenCanvas?.prototype);
  wrapLoseContext(window.WebGLRenderingContext?.prototype);
  wrapLoseContext(window.WebGL2RenderingContext?.prototype);

  function stateOf(record) {
    const context = record.ref.deref();
    if (!context) return record.lost ? 'released' : 'collected';
    if (record.lost || context.isContextLost()) return 'released';
    if (record.offscreen) return 'offscreen';
    if (context.canvas.isConnected) return 'live';
    return record.attached ? 'detached' : 'offscreen';
  }

  function contexts() {
    return summarizeContexts(records.map((record) => ({
      id: record.id, type: record.type, state: stateOf(record), stack: record.stack,
    })));
  }

  // Layer candidates: walk the rendered elements near the viewport at each scroll step.
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const round = (value) => Math.round(value * 100) / 100;

  function describe(element) {
    if (element.id) return `${element.tagName.toLowerCase()}#${element.id}`;
    const classes = [...element.classList].slice(0, 2).map((name) => `.${name}`).join('');
    return element.tagName.toLowerCase() + classes;
  }

  function measure(root) {
    const width = innerWidth;
    const height = innerHeight;
    const top = -height;
    const bottom = 2 * height;
    const step = { y: Math.round(scrollY), count: 0, threeD: 0, screens: 0, canvasMegapixels: 0, items: [] };
    let area = 0;
    let canvasPixels = 0;
    for (const element of root.querySelectorAll('*')) {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (rect.bottom < top || rect.top > bottom || rect.right < 0 || rect.left > width) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.contentVisibility === 'hidden') continue;
      const animating = element.getAnimations?.().some((animation) => animation.playState === 'running') ?? false;
      const reasons = layerReasons(style, { tag: element.tagName, animating });
      if (!reasons.length) continue;
      step.count += 1;
      if (isThreeD(reasons)) step.threeD += 1;
      const clippedWidth = Math.min(rect.right, width) - Math.max(rect.left, 0);
      const clippedHeight = Math.min(rect.bottom, bottom) - Math.max(rect.top, top);
      area += Math.max(0, clippedWidth) * Math.max(0, clippedHeight);
      if (element.tagName === 'CANVAS') canvasPixels += element.width * element.height;
      step.items.push({ selector: describe(element), reasons });
    }
    step.screens = round(area / (width * height));
    step.canvasMegapixels = round(canvasPixels / 1e6);
    return step;
  }

  async function layers({ root = 'body', scroller, step = 500, wait = 400 } = {}) {
    const rootElement = typeof root === 'string' ? document.querySelector(root) : root;
    const scrollElement = scroller ? document.querySelector(scroller) : document.scrollingElement;
    if (!rootElement || !scrollElement) throw new Error('GpuProbe.layers: root or scroller not found');
    const start = scrollElement.scrollTop;
    const steps = [];
    for (let y = 0; steps.length < 400; y += step) {
      scrollElement.scrollTo({ top: y, behavior: 'instant' });
      await sleep(wait);
      steps.push(measure(rootElement));
      if (y + scrollElement.clientHeight >= scrollElement.scrollHeight) break;
    }
    scrollElement.scrollTo({ top: start, behavior: 'instant' });
    return summarizeLayers(steps);
  }

  window.GpuProbe = { contexts, layers, check };
})();

/*
 * review-dock.js: a floating, draggable review control for browser prototypes.
 *
 * The prototype stays the top-level page (no iframe), so element annotators can
 * reach every element. The dock reserves no space and changes no layout: a small
 * bubble showing the position, dragged to either side, that expands on click.
 * It does nothing inside a frame. No dependencies; preview harness only, never
 * imported by application source.
 *
 *   <script src="review-dock.js"></script>
 *   ReviewDock.mount({
 *     title: 'Orders',
 *     states: [{ id, title, note? }],
 *     story: { title, steps: [{ state, via?, text?, evaluate? }] },   // optional
 *     themes: ['light', 'dark'],                                      // optional
 *     locales: ['pt-BR', 'en'],                                       // optional
 *     workbenchUrl: '/__playground',                                  // optional (string or fn)
 *     breakpoints: [{ name: 'Mobile', min: 0 }, ...],                 // optional
 *     labels: {...},                                                  // optional
 *     onChange(current) {}   // render in place; omit to reload the page
 *   })
 *
 * URL parameters: state, step (1-based, follows the story), theme, locale. The
 * first theme/locale is the default; theme sets <html data-theme> and locale
 * sets <html lang>. `via` is the exact text of the real control that leads to a
 * step. A real control calls ReviewDock.goTo(stateId) to follow the story. Keys
 * outside text fields: Left/Right move, Escape collapses, "." hides or shows
 * the dock.
 */
(() => {
  const SIZE = 44;

  // Pure core, also exported for tests.
  const storySteps = (cfg) => cfg.story?.steps ?? [];

  function resolveState(cfg, search) {
    const params = new URLSearchParams(search);
    const steps = storySteps(cfg);
    let step = params.has('step') ? Number(params.get('step')) - 1 : null;
    if (!Number.isInteger(step) || step < 0 || step >= steps.length) step = null;
    if (step !== null && !cfg.states.some((s) => s.id === steps[step].state)) step = null;
    const id = step !== null ? steps[step].state : params.get('state');
    const index = Math.max(0, cfg.states.findIndex((s) => s.id === id));
    const themes = cfg.themes ?? [];
    const theme = themes.includes(params.get('theme')) ? params.get('theme') : themes[0] ?? null;
    const locales = cfg.locales ?? [];
    const locale = locales.includes(params.get('locale')) ? params.get('locale') : locales[0] ?? null;
    return { state: cfg.states[index], index, step, theme, locale };
  }

  // Other query parameters are kept; default theme/locale are left out of the URL.
  function buildSearch(cfg, search, change) {
    const now = resolveState(cfg, search);
    const next = { state: now.state.id, step: now.step, theme: now.theme, locale: now.locale, ...change };
    const params = new URLSearchParams(search);
    if (next.step !== null) {
      params.set('step', String(next.step + 1));
      params.set('state', storySteps(cfg)[next.step].state);
    } else {
      params.delete('step');
      params.set('state', next.state);
    }
    if (next.theme && next.theme !== cfg.themes?.[0]) params.set('theme', next.theme);
    else params.delete('theme');
    if (next.locale && next.locale !== cfg.locales?.[0]) params.set('locale', next.locale);
    else params.delete('locale');
    return `?${params}`;
  }

  // Resolve an optional workbench return URL while preserving the active search params.
  function resolveWorkbenchUrl(cfg, search, now) {
    if (!cfg.workbenchUrl) return null;
    if (typeof cfg.workbenchUrl === 'function') return cfg.workbenchUrl(now, search);
    const base = String(cfg.workbenchUrl);
    const [path, existing] = base.split('?');
    const merged = new URLSearchParams(existing || '');
    for (const [k, v] of new URLSearchParams(search)) merged.set(k, v);
    const q = merged.toString();
    return q ? `${path}?${q}` : path;
  }

  // Following a real control advances or rewinds the story when the target is
  // the adjacent step; any other target leaves the story for that state.
  function followTarget(cfg, search, stateId) {
    const now = resolveState(cfg, search);
    if (now.step !== null) {
      for (const n of [now.step + 1, now.step - 1]) if (storySteps(cfg)[n]?.state === stateId) return { step: n };
    }
    return { state: stateId, step: null };
  }

  // Where a dropped box docks: the nearer side, anchored by its top edge in the
  // upper half of the window and by its bottom edge in the lower half.
  function dockPosition(box, viewportWidth, viewportHeight) {
    const upper = box.y + box.h / 2 < viewportHeight / 2;
    const anchor = upper ? box.y + SIZE / 2 : box.y + box.h - SIZE / 2;
    return { side: box.x + box.w / 2 < viewportWidth / 2 ? 'left' : 'right', y: anchor / viewportHeight };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { resolveState, buildSearch, followTarget, dockPosition, resolveWorkbenchUrl };
  }
  if (typeof window === 'undefined' || window.self !== window.top || window.ReviewDock) return;

  const STORE = 'review-dock:position';
  const MARGIN = 12;
  const DRAG_THRESHOLD = 4;

  const LABELS = {
    open: 'Review controls',
    previous: 'Previous',
    next: 'Next',
    states: 'States',
    evaluate: 'What to evaluate',
    via: 'via',
    theme: 'Theme',
    locale: 'Locale',
    workbench: 'Workbench',
    viewport: 'Viewport',
    resizeHint: 'Real window width. Resize the pane or emulate a device to change it.',
    copy: 'Copy link',
    copied: 'Copied',
    hide: 'Hide',
    collapse: 'Collapse',
    hiddenHint: 'Controls hidden. Press . to show them.',
    keys: '← → navigate · Esc collapse · . hide',
  };

  const CSS = `
    :host { all: initial; position: fixed; inset: 0; z-index: 2147483647; pointer-events: none;
      font: 13px/1.4 system-ui, -apple-system, 'Segoe UI', sans-serif; color: #f2f2f2; }
    :host([data-hidden]) .bubble, :host([data-hidden]) .panel { display: none; }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
    button:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 2px; }
    .bubble { position: absolute; left: 0; top: 0; width: ${SIZE}px; height: ${SIZE}px; border-radius: 50%;
      pointer-events: auto; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none;
      background: #161616; color: #fff; border: 1px solid rgba(255,255,255,.22);
      box-shadow: 0 4px 14px rgba(0,0,0,.35); font-size: 12px; font-weight: 600;
      font-variant-numeric: tabular-nums; opacity: .78; }
    .bubble:hover, .bubble:focus-visible, .bubble[aria-expanded="true"] { opacity: 1; }
    .bubble.dragging { cursor: grabbing; opacity: 1; }
    .bubble.snap { transition: transform .18s ease-out; }
    .panel { position: absolute; left: 0; top: 0; width: min(320px, calc(100vw - ${MARGIN * 2}px));
      max-height: calc(100vh - ${MARGIN * 2}px); overflow: auto; pointer-events: auto;
      background: #161616; border: 1px solid rgba(255,255,255,.16); border-radius: 14px;
      box-shadow: 0 12px 36px rgba(0,0,0,.45); padding: 14px; }
    .panel[hidden], .bubble[hidden] { display: none; }
    .panel.dragging .head { cursor: grabbing; }
    .head { display: flex; justify-content: space-between; gap: 8px; align-items: center; cursor: grab;
      touch-action: none; user-select: none; -webkit-user-select: none; margin: -6px -6px 0; padding: 6px; }
    .title { font-weight: 600; }
    .count { color: #d6d6d6; font-variant-numeric: tabular-nums; white-space: nowrap; background: #262626;
      border-radius: 999px; padding: 4px 10px; }
    .nav { display: grid; grid-template-columns: 36px 1fr 36px; gap: 8px; align-items: center; margin-top: 10px; }
    .nav button { height: 36px; border-radius: 9px; background: #262626; font-size: 16px; }
    .nav button:disabled { opacity: .35; cursor: default; }
    .nav .now { text-align: center; font-weight: 600; }
    .via { display: block; font-weight: 400; color: #a8a8a8; font-size: 12px; }
    p { margin: 10px 0 0; color: #d6d6d6; }
    details { margin-top: 12px; border-top: 1px solid rgba(255,255,255,.1); padding-top: 10px; }
    summary { cursor: pointer; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: #a8a8a8; }
    summary:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 2px; }
    details > :not(summary) { margin-top: 6px; }
    h2 { margin: 14px 0 6px; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: #a8a8a8; }
    .eval { border-left: 2px solid #8ab4ff; padding-left: 8px; }
    .eval b { display: block; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: #a8a8a8; }
    ol, ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
    .item { display: flex; gap: 8px; width: 100%; text-align: left; padding: 6px 8px; border-radius: 8px; }
    .item:hover { background: #222; }
    .item[aria-current="true"] { background: #2b3a55; }
    .item .n { color: #a8a8a8; font-variant-numeric: tabular-nums; min-width: 1.2em; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { padding: 5px 10px; border-radius: 999px; background: #262626; }
    .chip[aria-pressed="true"], .chip[data-on] { background: #2b3a55; color: #fff; }
    span.chip { color: #a8a8a8; font-size: 12px; }
    .size { font-variant-numeric: tabular-nums; font-weight: 600; margin-bottom: 6px; }
    .hint { color: #a8a8a8; font-size: 12px; margin-top: 6px; }
    .foot { display: flex; gap: 6px; margin-top: 14px; }
    .foot button, .foot a { flex: 1; height: 32px; border-radius: 8px; background: #262626;
      display: inline-flex; align-items: center; justify-content: center; text-decoration: none; color: inherit; }
    .foot a:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 2px; }
    .toast { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); background: #161616;
      border: 1px solid rgba(255,255,255,.16); border-radius: 999px; padding: 8px 14px; white-space: nowrap; }
    .toast[hidden] { display: none; }
    @media (prefers-reduced-motion: reduce) { .bubble.snap { transition: none; } }
  `;

  const esc = (value) =>
    String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));

  let cfg, L, host, root, bubble, panel, toast;
  let open = false;
  const sections = { story: null, states: null };
  let drag = null;
  let suppressClick = false;
  let toastTimer;
  let pos = { side: 'right', y: 0.86 };

  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && (saved.side === 'left' || saved.side === 'right') && saved.y >= 0 && saved.y <= 1) pos = saved;
  } catch {}

  const steps = () => storySteps(cfg);
  const current = () => resolveState(cfg, location.search);

  function go(change) {
    const search = buildSearch(cfg, location.search, change);
    if (search === (location.search || '?')) return;
    const url = new URL(search, location.href);
    url.hash = location.hash;
    if (!cfg.onChange) return location.assign(url);
    history.pushState(null, '', url);
    apply();
  }

  const goTo = (stateId) => go(followTarget(cfg, location.search, stateId));

  function move(delta) {
    const now = current();
    if (now.step !== null) {
      const n = now.step + delta;
      if (n >= 0 && n < steps().length) go({ step: n });
    } else {
      const n = now.index + delta;
      if (n >= 0 && n < cfg.states.length) go({ state: cfg.states[n].id });
    }
  }

  function apply() {
    const now = current();
    if (now.theme) document.documentElement.dataset.theme = now.theme;
    if (now.locale) document.documentElement.lang = now.locale;
    cfg.onChange?.(now);
    render();
  }

  function layoutName() {
    const list = cfg.breakpoints ?? [];
    return [...list].reverse().find((b) => innerWidth >= b.min) ?? null;
  }

  function render() {
    const now = current();
    const inStory = now.step !== null;
    const total = inStory ? steps().length : cfg.states.length;
    const at = inStory ? now.step : now.index;
    const step = inStory ? steps()[now.step] : null;
    const focused = root.activeElement?.dataset.key;

    bubble.textContent = `${at + 1}/${total}`;
    bubble.setAttribute('aria-label', `${L.open}: ${now.state.title}, ${at + 1}/${total}`);
    bubble.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    bubble.hidden = open;

    if (open) {
      const active = layoutName();
      const text = step?.text ?? now.state.note;
      panel.innerHTML = `
        <div class="head">
          <span class="title">${esc(inStory ? cfg.story.title : cfg.title)}</span>
          <button class="count" data-act="collapse" data-key="collapse" aria-label="${esc(L.collapse)}">${at + 1}/${total} ✕</button>
        </div>
        <div class="nav">
          <button data-act="prev" data-key="prev" aria-label="${esc(L.previous)}" ${at === 0 ? 'disabled' : ''}>←</button>
          <span class="now">${esc(now.state.title)}${step?.via ? `<span class="via">${esc(L.via)} “${esc(step.via)}”</span>` : ''}</span>
          <button data-act="next" data-key="next" aria-label="${esc(L.next)}" ${at === total - 1 ? 'disabled' : ''}>→</button>
        </div>
        ${text ? `<p>${esc(text)}</p>` : ''}
        ${step?.evaluate ? `<p class="eval"><b>${esc(L.evaluate)}</b>${esc(step.evaluate)}</p>` : ''}
        ${steps().length ? `<details data-section="story" ${sections.story ?? inStory ? 'open' : ''}><summary>${esc(cfg.story.title)}</summary><ol>${steps()
          .map((s, i) => {
            const title = cfg.states.find((x) => x.id === s.state)?.title ?? s.state;
            return `<li><button class="item" data-act="step" data-value="${i}" data-key="step${i}" aria-current="${inStory && i === now.step}"><span class="n">${i + 1}</span>${esc(title)}</button></li>`;
          })
          .join('')}</ol></details>` : ''}
        <details data-section="states" ${sections.states ?? !inStory ? 'open' : ''}><summary>${esc(L.states)}</summary>
        <ul>${cfg.states
          .map((s) => `<li><button class="item" data-act="state" data-value="${esc(s.id)}" data-key="state-${esc(s.id)}" aria-current="${!inStory && s.id === now.state.id}">${esc(s.title)}</button></li>`)
          .join('')}</ul></details>
        ${cfg.themes?.length > 1 ? `<h2>${esc(L.theme)}</h2><div class="chips">${cfg.themes
          .map((t) => `<button class="chip" data-act="theme" data-value="${esc(t)}" data-key="theme-${esc(t)}" aria-pressed="${t === now.theme}">${esc(t)}</button>`)
          .join('')}</div>` : ''}
        ${cfg.locales?.length > 1 ? `<h2>${esc(L.locale)}</h2><div class="chips">${cfg.locales
          .map((loc) => `<button class="chip" data-act="locale" data-value="${esc(loc)}" data-key="locale-${esc(loc)}" aria-pressed="${loc === now.locale}">${esc(loc)}</button>`)
          .join('')}</div>` : ''}
        <h2>${esc(L.viewport)}</h2>
        <div class="size">${innerWidth} × ${innerHeight}${active ? ` · ${esc(active.name)}` : ''}</div>
        <div class="chips">${(cfg.breakpoints ?? [])
          .map((b, i, all) => `<span class="chip" ${b === active ? 'data-on' : ''}>${esc(b.name)} ${all[i + 1] ? `${b.min}–${all[i + 1].min - 1}` : `${b.min}+`}</span>`)
          .join('')}</div>
        <div class="hint">${esc(L.resizeHint)}</div>
        <div class="foot">
          ${cfg.workbenchUrl ? `<a href="${esc(resolveWorkbenchUrl(cfg, location.search, now))}" data-key="workbench">${esc(L.workbench)}</a>` : ''}
          <button data-act="copy" data-key="copy">${esc(L.copy)}</button>
          <button data-act="hide" data-key="hide">${esc(L.hide)}</button>
        </div>
        <div class="hint">${esc(L.keys)}</div>`;
      if (focused) root.querySelector(`[data-key="${focused}"]`)?.focus();
    }
    place();
  }

  function place() {
    const x = pos.side === 'left' ? MARGIN : innerWidth - SIZE - MARGIN;
    const y = clamp(pos.y * innerHeight - SIZE / 2, MARGIN, innerHeight - SIZE - MARGIN);
    bubble.style.transform = `translate(${x}px, ${y}px)`;
    if (!open) return;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const px = pos.side === 'left' ? MARGIN : innerWidth - width - MARGIN;
    const py = y + SIZE / 2 > innerHeight / 2 ? y + SIZE - height : y;
    panel.style.transform = `translate(${px}px, ${clamp(py, MARGIN, innerHeight - height - MARGIN)}px)`;
  }

  function setOpen(value) {
    open = value;
    render();
  }

  function setHidden(value) {
    host.toggleAttribute('data-hidden', value);
    clearTimeout(toastTimer);
    toast.hidden = !value;
    if (value) toastTimer = setTimeout(() => (toast.hidden = true), 2500);
  }

  function wire() {
    const start = (el) => (e) => {
      if (e.button || (el === panel && (!e.target.closest('.head') || e.target.closest('button')))) return;
      const rect = el.getBoundingClientRect();
      drag = { el, sx: e.clientX, sy: e.clientY, ox: rect.left, oy: rect.top, w: rect.width, h: rect.height, moved: false };
      el.setPointerCapture(e.pointerId);
    };
    const moveDrag = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      bubble.classList.remove('snap');
      drag.el.classList.add('dragging');
      drag.x = clamp(drag.ox + dx, 0, innerWidth - drag.w);
      drag.y = clamp(drag.oy + dy, 0, innerHeight - drag.h);
      drag.el.style.transform = `translate(${drag.x}px, ${drag.y}px)`;
    };
    const drop = () => {
      if (!drag) return;
      if (drag.moved) {
        pos = dockPosition(drag, innerWidth, innerHeight);
        try { localStorage.setItem(STORE, JSON.stringify(pos)); } catch {}
        suppressClick = true;
        setTimeout(() => (suppressClick = false), 0);
        drag.el.classList.remove('dragging');
        bubble.classList.add('snap');
        place();
      }
      drag = null;
    };
    for (const el of [bubble, panel]) {
      el.addEventListener('pointerdown', start(el));
      el.addEventListener('pointermove', moveDrag);
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    }
    panel.addEventListener('toggle', (e) => {
      const name = e.target.dataset?.section;
      if (name) sections[name] = e.target.open;
      place();
    }, true);
    bubble.addEventListener('click', () => {
      if (suppressClick) return;
      setOpen(!open);
    });

    panel.addEventListener('click', (e) => {
      const button = e.target.closest('[data-act]');
      if (!button) return;
      const { act, value } = button.dataset;
      if (act === 'prev') move(-1);
      if (act === 'next') move(1);
      if (act === 'step') go({ step: Number(value) });
      if (act === 'state') go({ state: value, step: null });
      if (act === 'theme') go({ theme: value });
      if (act === 'locale') go({ locale: value });
      if (act === 'hide') setHidden(true);
      if (act === 'collapse') {
        setOpen(false);
        bubble.focus();
      }
      if (act === 'copy') {
        navigator.clipboard?.writeText(location.href).then(() => {
          button.textContent = L.copied;
          setTimeout(() => (button.textContent = L.copy), 1200);
        });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.composedPath()[0];
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
      if (e.key === '.') return setHidden(!host.hasAttribute('data-hidden'));
      if (host.hasAttribute('data-hidden')) return;
      if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'Escape' && open) {
        setOpen(false);
        bubble.focus();
      }
    });

    addEventListener('resize', render);
    addEventListener('popstate', apply);
  }

  function mount(config) {
    cfg = config;
    L = { ...LABELS, ...config.labels };
    host = document.createElement('review-dock');
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <div class="panel" role="group" aria-label="${esc(L.open)}" hidden></div>
      <button class="bubble" type="button"></button>
      <div class="toast" role="status" hidden>${esc(L.hiddenHint)}</div>`;
    bubble = root.querySelector('.bubble');
    panel = root.querySelector('.panel');
    toast = root.querySelector('.toast');
    document.body.append(host);
    wire();
    apply();
  }

  window.ReviewDock = { mount, current, goTo };
})();

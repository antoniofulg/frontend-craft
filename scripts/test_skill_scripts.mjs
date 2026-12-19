// Self-check for the helper scripts bundled in skills/frontend-craft/scripts/.
// Run from the repository root: node --test scripts/test_skill_scripts.mjs
// Reference values: WCAG 2.x examples (21:1, #777 on #fff 4.48:1) and the APCA-W3
// 0.1.7+ package test vectors (calcAPCA, signed Lc, text first, background second).

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = join(ROOT, "skills", "frontend-craft", "scripts");
const FIXTURES = join(ROOT, "evals", "fixtures", "token-drift");
const { parseColor, wcagContrast, apcaLc } = await import(join(SCRIPTS, "check-contrast.mjs"));
const { scanText } = await import(join(SCRIPTS, "detect-token-drift.mjs"));
const { scanSources, compareInventories } = await import(join(SCRIPTS, "check-redesign-parity.mjs"));
// review-dock.js is a classic browser script; under Node it only exports its pure core.
const dock = createRequire(import.meta.url)(join(SCRIPTS, "review-dock.js"));
// gpu-effects-probe.js is also a classic browser script with a pure core under Node.
const probe = createRequire(import.meta.url)(join(SCRIPTS, "gpu-effects-probe.js"));
// ui-craft-probe.js is a classic browser script with a pure core under Node.
const uiProbe = createRequire(import.meta.url)(join(SCRIPTS, "ui-craft-probe.js"));

const cli = (script, ...args) => {
  const r = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const rgb = c => parseColor(c).rgb;
const near = (actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg ?? ""} expected ${expected} +/- ${tol}, got ${actual}`);

test("WCAG ratio", () => {
  near(wcagContrast(rgb("#000"), rgb("#fff")), 21, 1e-9);
  near(wcagContrast(rgb("#777"), rgb("#fff")), 4.478, 0.001);
  near(wcagContrast(rgb("#767676"), rgb("#fff")), 4.542, 0.001);
  assert.equal(wcagContrast(rgb("#fff"), rgb("#fff")), 1);
});

test("APCA-W3 0.0.98G-4g Lc against published vectors", () => {
  const vectors = [
    ["#000", "#fff", 106.04067],
    ["#fff", "#000", -107.88473],
    ["#888", "#fff", 63.05647],
    ["#000", "#aaa", 58.14626],
    ["#aaa", "#000", -56.24113],
    ["#123", "#def", 91.66831],
    ["#def", "#123", -93.0677],
    ["#123", "#444", 8.32326],
    ["#444", "#123", -7.52688],
  ];
  for (const [fg, bg, lc] of vectors) near(apcaLc(rgb(fg), rgb(bg)), lc, 0.0005, `${fg} on ${bg}`);
});

test("APCA low clip returns 0 for tiny contrast instead of a small positive Lc", () => {
  // SAPC is about 0.06 here: between the 0.027 offset and the 0.1 low clip.
  assert.equal(apcaLc(rgb("#808080"), rgb("#8c8c8c")), 0);
  assert.equal(apcaLc(rgb("#8c8c8c"), rgb("#808080")), 0);
});

test("color parsing: forms, alpha and gamut", () => {
  assert.deepEqual(parseColor("#0f08"), { rgb: [0, 255, 0], alpha: 0x88 / 255 });
  assert.deepEqual(parseColor("rgba(255, 0, 0, .5)"), { rgb: [255, 0, 0], alpha: 0.5 });
  assert.deepEqual(parseColor("rgb(0 128 255 / 50%)"), { rgb: [0, 128, 255], alpha: 0.5 });
  assert.deepEqual(parseColor("rgb(100% 0% 0%)").rgb, [255, 0, 0]);
  for (const bad of ["red", "#12", "#12345", "rgb(1 2)", "rgb(a b c)", "oklch(50% x 10)", "hsl(0 0% 0%)", "", null]) {
    assert.equal(parseColor(bad), null, String(bad));
  }
  // oklch(0.628 0.2577 29.23) is sRGB red; achromatic and unit variants.
  const red = rgb("oklch(0.628 0.2577 29.23)");
  near(red[0], 255, 1);
  near(red[1], 0, 2);
  near(red[2], 0, 2);
  assert.deepEqual(rgb("oklch(100% 0 0)"), [255, 255, 255]);
  assert.deepEqual(rgb("oklch(0% 0 0)"), [0, 0, 0]);
  assert.deepEqual(rgb("oklch(0.5 0.1 0.25turn)"), rgb("oklch(0.5 0.1 90deg)"));
  // Out-of-gamut chroma is reduced (hue and lightness kept), never a wild channel flip.
  const wild = rgb("oklch(70% 0.4 150)");
  assert.ok(wild.every(c => c >= 0 && c <= 255) && wild[1] > wild[0] && wild[1] > wild[2], wild.join());
});

test("check-contrast CLI exit codes and output", () => {
  let r = cli("check-contrast.mjs", "--fg", "#000", "--bg", "#fff");
  assert.equal(r.code, 0);
  assert.match(r.out, /21\.00:1 \(AA PASS, AAA PASS\).*APCA Lc 106\.0/);
  r = cli("check-contrast.mjs", "--fg", "#777", "--bg", "#fff");
  assert.equal(r.code, 1);
  assert.match(r.out, /4\.48:1 \(AA FAIL/);
  assert.equal(cli("check-contrast.mjs", "--fg", "#777", "--bg", "#fff", "--large").code, 0);
  assert.equal(cli("check-contrast.mjs", "--fg", "oklch(20% 0 0)", "--bg", "oklch(98% 0 0)").code, 0);
  // Translucent fg is composited over bg: 50% black on white is #808080 (3.95:1).
  r = cli("check-contrast.mjs", "--fg", "rgb(0 0 0 / 50%)", "--bg", "#fff");
  assert.equal(r.code, 1);
  assert.match(r.out, /#808080 on #ffffff.*3\.95:1/);
  // Bad input: unparsable color, translucent bg, missing/unknown args.
  for (const args of [["--fg", "red", "--bg", "#fff"], ["--fg", "#000", "--bg", "#ffffff80"], ["--fg", "#000"], ["--nope"], ["--fg"]]) {
    assert.equal(cli("check-contrast.mjs", ...args).code, 2, args.join(" "));
  }
  assert.equal(cli("check-contrast.mjs", "--help").code, 0);
});

test("check-contrast --json list", () => {
  const dir = mkdtempSync(join(tmpdir(), "contrast-"));
  const file = join(dir, "pairs.json");
  writeFileSync(file, JSON.stringify([{ fg: "#000", bg: "#fff", label: "body" }, { fg: "#777", bg: "#fff", label: "muted", large: true }]));
  let r = cli("check-contrast.mjs", "--json", file);
  assert.equal(r.code, 0);
  assert.match(r.out, /\[body\].*\n\[muted\]/);
  writeFileSync(file, JSON.stringify([{ fg: "#777", bg: "#fff" }, { fg: "#000", bg: "#fff" }]));
  assert.equal(cli("check-contrast.mjs", "--json", file).code, 1);
  for (const bad of ["{}", "[]", "[null]", '[{"fg":"#000"}]', "not json"]) {
    writeFileSync(file, bad);
    assert.equal(cli("check-contrast.mjs", "--json", file).code, 2, bad);
  }
  assert.equal(cli("check-contrast.mjs", "--json", join(dir, "missing.json")).code, 2);
});

// Fixture lines marked "HIT" or "HIT:n" must be flagged exactly n times; no other line may be.
test("token drift fixtures: expected hits and non-hits", () => {
  const files = readdirSync(FIXTURES, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile())
    .map(e => join(e.parentPath ?? e.path, e.name));
  let expectedTotal = 0;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const ext = file.slice(file.lastIndexOf("."));
    const expected = new Map();
    text.split("\n").forEach((line, i) => {
      const m = line.match(/\bHIT(?::(\d+))?/);
      if (m) expected.set(i + 1, Number(m[1] ?? 1));
    });
    const actual = new Map();
    for (const f of scanText(text, ext)) actual.set(f.line, (actual.get(f.line) ?? 0) + 1);
    const rel = relative(FIXTURES, file);
    // Token files hold unmarked literals on purpose; the CLI skips them (checked below).
    if (/^(tokens|src\/theme)/.test(rel)) continue;
    assert.deepEqual(actual, expected, rel);
    expectedTotal += [...expected.values()].reduce((a, b) => a + b, 0);
  }
  assert.ok(expectedTotal >= 15, "fixtures should keep exercising many hits");
});

test("token drift CLI: token paths skipped, clean exit 0, drift exit 1, bad input exit 2", () => {
  const r = cli("detect-token-drift.mjs", FIXTURES);
  assert.equal(r.code, 1);
  assert.doesNotMatch(r.out, /primitives\.css|theme\.ts/);
  assert.match(r.out, /view\.tsx:5/);
  assert.equal(cli("detect-token-drift.mjs", join(FIXTURES, "clean")).code, 0);
  // Naming no token path makes the former token files visible.
  const all = cli("detect-token-drift.mjs", FIXTURES, "--token-paths", "nothing");
  assert.match(all.out, /primitives\.css:1/);
  assert.match(all.out, /theme\.ts:1/);
  assert.equal(cli("detect-token-drift.mjs").code, 2);
  assert.equal(cli("detect-token-drift.mjs", join(FIXTURES, "missing")).code, 2);
  assert.equal(cli("detect-token-drift.mjs", FIXTURES, "--bogus").code, 2);
});

const SAMPLE_BEFORE_HTML = `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/old-theme.css">
    <script src="/analytics.js"></script>
  </head>
  <body>
    <header>
      <a href="/pricing">Pricing</a>
      <a href="#features">Features</a>
      <img src="/logo.svg" alt="Acme">
    </header>
    <main>
      <h1>Ship faster with Acme</h1>
      <h2>Simple pricing</h2>
      <p>Trusted by 1,200 teams with 99.9% uptime. Start at $49 for 30 days with 24/7 support and zero setup friction across every workspace.</p>
      <form action="/api/signup" onsubmit="handleSignup(event)">
        <input type="hidden" name="csrf_token" value="abc">
        <input name="email" type="email" data-testid="email-input">
        <button type="submit" data-testid="cta-submit" data-track-click="hero-cta" onclick="trackCta()">Start trial</button>
      </form>
      <div id="modal" class="dialog-panel" data-state="closed">Modal content</div>
    </main>
  </body>
</html>
`;

const SAMPLE_APP_JS = `
const modal = document.getElementById("modal");
const panel = document.querySelector(".dialog-panel[data-state]");
function openModal() {
  if (modal && panel) modal.classList.add("open");
}
`;

test("redesign parity: restyled markup passes cleanly (exit 0) and skips symlinks/node_modules", () => {
  const dir = mkdtempSync(join(tmpdir(), "parity-pass-"));
  try {
    const beforeDir = join(dir, "before");
    const afterDir = join(dir, "after");
    const nmDir = join(beforeDir, "node_modules");
    mkdirSync(beforeDir);
    mkdirSync(afterDir);
    mkdirSync(nmDir);

    writeFileSync(join(beforeDir, "index.html"), SAMPLE_BEFORE_HTML);
    writeFileSync(join(beforeDir, "app.js"), SAMPLE_APP_JS);
    // Should be skipped by walker
    writeFileSync(join(nmDir, "ignored.html"), `<a href="/never-seen">Ignored</a>`);
    const secretFile = join(dir, "outside.html");
    writeFileSync(secretFile, `<a href="/symlink-target">Symlink</a>`);
    symlinkSync(secretFile, join(beforeDir, "linked.html"));

    // Restyled markup: new layout, classes, stylesheet, reversed hidden input attr order
    writeFileSync(
      join(afterDir, "index.html"),
      `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/new-design-system.css">
    <script src="/analytics.js"></script>
  </head>
  <body class="surface-canvas">
    <nav class="top-nav">
      <a class="nav-link" href="/pricing">See Pricing</a>
      <a class="nav-link" href="#features">Explore Features</a>
      <img class="brand-mark" src="/logo.svg" alt="Acme">
    </nav>
    <section class="hero-grid">
      <h1 class="display-xl">Ship <span>faster</span> with Acme</h1>
      <h2 class="eyebrow">Simple pricing</h2>
      <p class="lead">Trusted by 1,200 teams with 99.9% uptime. Plans begin at $49 for 30 days with 24/7 support and zero setup friction across every workspace.</p>
      <form class="signup-card" action="/api/signup" onsubmit="handleSignup(event)">
        <input name="csrf_token" type="hidden" value="abc">
        <input type="email" name="email" class="input-lg" data-testid="email-input">
        <button class="btn-primary" data-track-click="hero-cta" data-testid="cta-submit" onclick="trackCta()" type="submit">Start free trial</button>
      </form>
      <aside id="modal" class="dialog-panel redesigned-sheet" data-state="closed">Modal content</aside>
    </section>
  </body>
</html>
`,
    );
    writeFileSync(join(afterDir, "app.js"), SAMPLE_APP_JS);

    const snapPath = join(dir, "before.json");
    const snap = cli("check-redesign-parity.mjs", "--snapshot", beforeDir, "--out", snapPath);
    assert.equal(snap.code, 0, snap.err);

    const parsed = JSON.parse(readFileSync(snapPath, "utf8"));
    assert.deepEqual(parsed.hard.links, ["#features", "/api/signup", "/pricing"]);
    assert.deepEqual(parsed.hard.hiddenInputs, ["csrf_token"]);
    assert.deepEqual(parsed.hard.fields, ["csrf_token", "email"]);
    assert.equal(parsed.hard.forms, 1);
    assert.equal(parsed.hard.submitControls, 1);
    assert.deepEqual(parsed.hard.handlers, { onclick: 1, onsubmit: 1 });
    assert.deepEqual(parsed.hard.hooks, [
      'data-testid="cta-submit"',
      'data-testid="email-input"',
      'data-track-click="hero-cta"',
    ]);
    assert.deepEqual(parsed.hard.scripts, ["/analytics.js"]);
    assert.deepEqual(parsed.hard.queriedSelectors, ["#modal", ".dialog-panel", "[data-state]"]);
    assert.equal(parsed.hard.hiddenToggleRisk, false);

    // Compare against directory
    const cmp = cli("check-redesign-parity.mjs", "--compare", snapPath, afterDir, "--strict-soft");
    assert.equal(cmp.code, 0, cmp.out + cmp.err);
    assert.match(cmp.out, /Redesign parity: PASS/);

    // Also test --compare with a precomputed after.json
    const afterSnapPath = join(dir, "after.json");
    assert.equal(cli("check-redesign-parity.mjs", "--snapshot", afterDir, "--out", afterSnapPath).code, 0);
    const cmpJson = cli("check-redesign-parity.mjs", "--compare", snapPath, afterSnapPath, "--json", "--strict-soft");
    assert.equal(cmpJson.code, 0, cmpJson.err);
    const report = JSON.parse(cmpJson.out);
    assert.equal(report.ok, true);
    assert.equal(report.strictOk, true);
    assert.deepEqual(report.hardFailures, []);
    assert.deepEqual(report.softWarnings, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("redesign parity: hard parity failure (exit 1) when link, hidden input, hook, or queried #modal is removed", () => {
  const dir = mkdtempSync(join(tmpdir(), "parity-hard-"));
  try {
    const beforeDir = join(dir, "before");
    const afterDir = join(dir, "after");
    mkdirSync(beforeDir);
    mkdirSync(afterDir);

    writeFileSync(join(beforeDir, "index.html"), SAMPLE_BEFORE_HTML);
    writeFileSync(join(beforeDir, "app.js"), SAMPLE_APP_JS);

    // Drop /pricing link, csrf_token hidden input, cta-submit data-testid, and #modal id
    const brokenHtml = SAMPLE_BEFORE_HTML
      .replace(`<a href="/pricing">Pricing</a>`, `<span>Pricing</span>`)
      .replace(`<input type="hidden" name="csrf_token" value="abc">`, "")
      .replace(` data-testid="cta-submit"`, "")
      .replace(` id="modal"`, "");
    writeFileSync(join(afterDir, "index.html"), brokenHtml);
    writeFileSync(join(afterDir, "app.js"), SAMPLE_APP_JS);

    const snapPath = join(dir, "before.json");
    assert.equal(cli("check-redesign-parity.mjs", "--snapshot", beforeDir, "--out", snapPath).code, 0);

    const cmp = cli("check-redesign-parity.mjs", "--compare", snapPath, afterDir, "--json");
    assert.equal(cmp.code, 1);
    const report = JSON.parse(cmp.out);
    assert.equal(report.ok, false);
    assert.ok(report.hardFailures.some(m => m.includes("/pricing")), report.hardFailures.join("\n"));
    assert.ok(report.hardFailures.some(m => m.includes("csrf_token")), report.hardFailures.join("\n"));
    assert.ok(report.hardFailures.some(m => m.includes('data-testid="cta-submit"')), report.hardFailures.join("\n"));
    assert.ok(report.hardFailures.some(m => m.includes("#modal")), report.hardFailures.join("\n"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("redesign parity: soft parity warnings exit 0 normally and exit 1 with --strict-soft", () => {
  const dir = mkdtempSync(join(tmpdir(), "parity-soft-"));
  try {
    const beforeDir = join(dir, "before");
    const afterDir = join(dir, "after");
    mkdirSync(beforeDir);
    mkdirSync(afterDir);

    writeFileSync(join(beforeDir, "index.html"), SAMPLE_BEFORE_HTML);
    writeFileSync(join(beforeDir, "app.js"), SAMPLE_APP_JS);

    // Keep all hard invariants intact, but drop a heading, numeric figures, and >40% of visible words
    const trimmedHtml = `<!doctype html>
<html>
  <head><script src="/analytics.js"></script></head>
  <body>
    <a href="/pricing">Go</a>
    <a href="#features">Go</a>
    <img src="/logo.svg" alt="">
    <h1>Ship faster with Acme</h1>
    <form action="/api/signup" onsubmit="handleSignup(event)">
      <input type="hidden" name="csrf_token" value="abc">
      <input name="email" type="email" data-testid="email-input">
      <button type="submit" data-testid="cta-submit" data-track-click="hero-cta" onclick="trackCta()">Go</button>
    </form>
    <div id="modal" class="dialog-panel" data-state="closed">Ok</div>
  </body>
</html>
`;
    writeFileSync(join(afterDir, "index.html"), trimmedHtml);
    writeFileSync(join(afterDir, "app.js"), SAMPLE_APP_JS);

    const snapPath = join(dir, "before.json");
    assert.equal(cli("check-redesign-parity.mjs", "--snapshot", beforeDir, "--out", snapPath).code, 0);

    const normal = cli("check-redesign-parity.mjs", "--compare", snapPath, afterDir);
    assert.equal(normal.code, 0, normal.out + normal.err);
    assert.match(normal.out, /Soft parity: \d+ warning/);
    assert.match(normal.out, /Missing heading: Simple pricing/);
    assert.match(normal.out, /Missing figure: \$49/);
    assert.match(normal.out, /Visible word count dropped >40%/);

    const strict = cli("check-redesign-parity.mjs", "--compare", snapPath, afterDir, "--strict-soft");
    assert.equal(strict.code, 1, strict.out + strict.err);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("redesign parity: hiddenToggleRisk detected without [hidden] CSS rule and cleared when present", () => {
  const dir = mkdtempSync(join(tmpdir(), "parity-hidden-"));
  try {
    const riskyDir = join(dir, "risky");
    const safeDir = join(dir, "safe");
    mkdirSync(riskyDir);
    mkdirSync(safeDir);

    const html = `<div id="drawer" hidden>Drawer</div>`;
    const js = `const d = document.getElementById("drawer"); d.hidden = true;`;

    writeFileSync(join(riskyDir, "index.html"), html);
    writeFileSync(join(riskyDir, "app.js"), js);
    writeFileSync(join(riskyDir, "styles.css"), `#drawer { display: flex; }`);

    writeFileSync(join(safeDir, "index.html"), html);
    writeFileSync(join(safeDir, "app.js"), js);
    writeFileSync(join(safeDir, "styles.css"), `#drawer { display: flex; }\n[hidden] { display: none !important; }`);

    const riskySnap = cli("check-redesign-parity.mjs", "--snapshot", riskyDir);
    assert.equal(riskySnap.code, 0, riskySnap.err);
    const riskyData = JSON.parse(riskySnap.out);
    assert.equal(riskyData.hard.hiddenToggleRisk, true);

    const safeSnap = cli("check-redesign-parity.mjs", "--snapshot", safeDir);
    assert.equal(safeSnap.code, 0, safeSnap.err);
    const safeData = JSON.parse(safeSnap.out);
    assert.equal(safeData.hard.hiddenToggleRisk, false);

    // Compare also reports hiddenToggleRisk in notes when risky, and clears it when safe
    const safePath = join(dir, "safe.json");
    writeFileSync(safePath, safeSnap.out);
    const cmpRisky = cli("check-redesign-parity.mjs", "--compare", safePath, riskyDir, "--json");
    assert.equal(cmpRisky.code, 0);
    const riskyReport = JSON.parse(cmpRisky.out);
    assert.equal(riskyReport.hiddenToggleRisk, true);
    assert.ok(riskyReport.notes.some(n => n.includes("hiddenToggleRisk")));

    const cmpSafe = cli("check-redesign-parity.mjs", "--compare", safePath, safeDir, "--json");
    assert.equal(cmpSafe.code, 0);
    const safeReport = JSON.parse(cmpSafe.out);
    assert.equal(safeReport.hiddenToggleRisk, false);
    assert.deepEqual(safeReport.notes, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("redesign parity: JSX handlers, React Hook Form register(), and CLI error/help exit codes", () => {
  const before = scanSources([
    {
      path: "Form.tsx",
      ext: ".tsx",
      text: `
        import { useForm } from "react-hook-form";
        export function SignupForm() {
          const { register } = useForm<FormValues>();
          return (
            <form onSubmit={(e) => e.preventDefault()}>
              <h1>Don't miss out</h1>
              <input {...register("company")} />
              <button onClick={() => track()} type="submit" data-testid="submit-btn">Join</button>
            </form>
          );
        }
      `,
    },
  ]);
  assert.deepEqual(before.hard.fields, ["company"]);
  assert.deepEqual(before.hard.handlers, { onClick: 1, onSubmit: 1 });
  assert.deepEqual(before.hard.hooks, ['data-testid="submit-btn"']);
  assert.deepEqual(before.soft.headings, ["Don't miss out"]);
  assert.equal(compareInventories(before, before).strictOk, true);

  assert.equal(cli("check-redesign-parity.mjs", "--help").code, 0);
  assert.equal(cli("check-redesign-parity.mjs", "-h").code, 0);
  for (const bad of [
    [],
    ["--bogus"],
    ["--snapshot"],
    ["--snapshot", join(FIXTURES, "does-not-exist")],
    ["--compare"],
    ["--compare", join(FIXTURES, "missing.json"), FIXTURES],
    ["--snapshot", FIXTURES, "--json"],
    ["--snapshot", "--compare", "a.json", FIXTURES],
  ]) {
    assert.equal(cli("check-redesign-parity.mjs", ...bad).code, 2, bad.join(" "));
  }
});

const dockConfig = {
  themes: ["light", "dark"],
  states: [{ id: "list" }, { id: "empty" }, { id: "detail" }, { id: "confirm" }],
  story: { steps: [{ state: "list" }, { state: "detail" }, { state: "confirm" }, { state: "gone" }] },
};

test("review dock: URL resolves to a state, a story step and a theme", () => {
  const at = search => {
    const { state, index, step, theme } = dock.resolveState(dockConfig, search);
    return [state.id, index, step, theme];
  };
  assert.deepEqual(at(""), ["list", 0, null, "light"]);
  assert.deepEqual(at("?state=empty&theme=dark"), ["empty", 1, null, "dark"]);
  // The story step wins over a stale state parameter.
  assert.deepEqual(at("?step=2&state=empty"), ["detail", 2, 1, "light"]);
  // Unknown state or theme, an out-of-range step and a step whose state no longer
  // resolves all fall back instead of throwing.
  assert.deepEqual(at("?state=nope&theme=sepia"), ["list", 0, null, "light"]);
  assert.deepEqual(at("?step=9&state=detail"), ["detail", 2, null, "light"]);
  assert.deepEqual(at("?step=x&state=detail"), ["detail", 2, null, "light"]);
  assert.deepEqual(at("?step=4"), ["list", 0, null, "light"]);
  assert.deepEqual(dock.resolveState({ states: [{ id: "only" }] }, "?step=1").theme, null);
});

test("review dock: navigation writes stable URLs and keeps unrelated parameters", () => {
  const go = (search, change) => dock.buildSearch(dockConfig, search, change);
  assert.equal(go("?debug=1", { state: "empty", step: null }), "?debug=1&state=empty");
  assert.equal(go("?state=list", { step: 1 }), "?state=detail&step=2");
  // Picking a state leaves the story; the default theme stays out of the URL.
  assert.equal(go("?step=2&state=detail", { state: "empty", step: null }), "?state=empty");
  assert.equal(go("?state=empty", { theme: "dark" }), "?state=empty&theme=dark");
  assert.equal(go("?state=empty&theme=dark", { theme: "light" }), "?state=empty");
  assert.equal(go("?step=2&theme=dark", { step: 2 }), "?step=3&theme=dark&state=confirm");
});

test("review dock: a real control advances or rewinds the story, otherwise leaves it", () => {
  const follow = (search, id) => dock.followTarget(dockConfig, search, id);
  assert.deepEqual(follow("?step=2", "confirm"), { step: 2 });
  assert.deepEqual(follow("?step=3", "detail"), { step: 1 });
  assert.deepEqual(follow("?step=2", "empty"), { state: "empty", step: null });
  assert.deepEqual(follow("?state=list", "detail"), { state: "detail", step: null });
});

test("review dock: locales and workbenchUrl bridge top-level canvas with workbench shell", () => {
  const dualConfig = {
    ...dockConfig,
    locales: ["pt-BR", "en"],
    workbenchUrl: "/__playground?vp=mobile",
  };
  assert.equal(dock.resolveState(dualConfig, "").locale, "pt-BR");
  assert.equal(dock.resolveState(dualConfig, "?locale=en").locale, "en");
  assert.equal(dock.resolveState(dualConfig, "?locale=fr").locale, "pt-BR");
  assert.equal(dock.buildSearch(dualConfig, "?proto=checkout&state=empty", { locale: "en" }), "?proto=checkout&state=empty&locale=en");
  assert.equal(dock.buildSearch(dualConfig, "?proto=checkout&state=empty&locale=en", { locale: "pt-BR" }), "?proto=checkout&state=empty");
  assert.equal(
    dock.resolveWorkbenchUrl(dualConfig, "?proto=checkout&state=error&theme=dark&locale=en", dock.resolveState(dualConfig, "?state=error&theme=dark&locale=en")),
    "/__playground?vp=mobile&proto=checkout&state=error&theme=dark&locale=en",
  );
  const fnCfg = { ...dualConfig, workbenchUrl: (now) => `/__playground?target=${now.state.id}&lang=${now.locale}` };
  assert.equal(
    dock.resolveWorkbenchUrl(fnCfg, "?state=detail&locale=en", dock.resolveState(fnCfg, "?state=detail&locale=en")),
    "/__playground?target=detail&lang=en",
  );
});

test("review dock: a dropped box docks to the nearer side by its nearer edge", () => {
  const bubble = { w: 44, h: 44 };
  assert.deepEqual(dock.dockPosition({ ...bubble, x: 100, y: 78 }, 1000, 800), { side: "left", y: 0.125 });
  assert.deepEqual(dock.dockPosition({ ...bubble, x: 700, y: 578 }, 1000, 800), { side: "right", y: 0.75 });
  // An expanded panel keeps its top edge up high and its bottom edge down low,
  // so collapsing leaves the bubble where the panel was anchored.
  const panel = { w: 320, h: 400 };
  assert.deepEqual(dock.dockPosition({ ...panel, x: 0, y: 18 }, 1000, 800), { side: "left", y: 0.05 });
  assert.deepEqual(dock.dockPosition({ ...panel, x: 660, y: 378 }, 1000, 800), { side: "right", y: 0.945 });
});

test("review dock: loads without a DOM and defines no global outside a top-level window", () => {
  assert.equal(globalThis.ReviewDock, undefined);
  assert.deepEqual(Object.keys(dock).sort(), ["buildSearch", "dockPosition", "followTarget", "resolveState", "resolveWorkbenchUrl"]);
});

test("gpu probe: computed styles that create layer candidates, and which are 3D", () => {
  const none = { transform: "none", transformStyle: "flat", perspective: "none", willChange: "auto",
    filter: "none", backdropFilter: "none", position: "static" };
  assert.deepEqual(probe.layerReasons(none), []);
  assert.deepEqual(probe.layerReasons({ ...none, transform: "matrix(1, 0, 0, 1, 10, 0)" }), []);
  assert.deepEqual(probe.layerReasons({ ...none, transform: "matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,5,1)" }), ["3d-transform"]);
  assert.deepEqual(probe.layerReasons({ ...none, transformStyle: "preserve-3d", perspective: "800px" }), ["preserve-3d", "perspective"]);
  // A will-change hint promotes only for properties the compositor animates.
  assert.deepEqual(probe.layerReasons({ ...none, willChange: "scroll-position" }), []);
  assert.deepEqual(probe.layerReasons({ ...none, willChange: "transform" }), ["will-change"]);
  assert.deepEqual(probe.layerReasons({ ...none, backdropFilter: undefined, webkitBackdropFilter: "blur(12px)" }), ["backdrop-filter"]);
  assert.deepEqual(probe.layerReasons({ ...none, filter: "blur(4px)", position: "fixed" }, { tag: "canvas", animating: true }),
    ["filter", "fixed", "canvas", "animation"]);
  assert.equal(probe.isThreeD(["filter", "preserve-3d"]), true);
  assert.equal(probe.isThreeD(["filter", "canvas"]), false);
});

test("gpu probe: context states are counted and a leak fails the default budget", () => {
  const states = ["live", "released", "detached", "released", "collected", "offscreen"];
  const contexts = probe.summarizeContexts(states.map((state, i) => ({ id: i + 1, state })));
  assert.deepEqual({ ...contexts, list: undefined },
    { created: 6, live: 1, offscreen: 1, detached: 1, released: 2, collected: 1, list: undefined });
  const verdict = probe.check({ contexts });
  assert.equal(verdict.ok, false);
  assert.equal(verdict.failures.length, 2);
  assert.match(verdict.failures[0], /without a release: 1 \(budget 0\)/);
  // A live budget is opt-in; released contexts never fail.
  const clean = probe.summarizeContexts([{ state: "live" }, { state: "live" }, { state: "released" }]);
  assert.equal(probe.check({ contexts: clean }).ok, true);
  assert.equal(probe.check({ contexts: clean }, { live: 1 }).ok, false);
  // A shared renderer's canvas never enters the document: offscreen, not a leak,
  // but it still counts toward an explicit live budget.
  const shared = probe.summarizeContexts([{ state: "live" }, { state: "offscreen" }]);
  assert.equal(probe.check({ contexts: shared }).ok, true);
  assert.equal(probe.check({ contexts: shared }, { live: 1 }).ok, false);
});

test("gpu probe: layer budget reads the worst scroll step and warns on an empty page", () => {
  const step = (count, threeD, screens = 1, canvasMegapixels = 0) =>
    ({ count, threeD, screens, canvasMegapixels, items: [{ selector: `s${count}`, reasons: ["filter"] }] });
  const layers = probe.summarizeLayers([step(12, 1), step(41, 9, 2.5, 1.2), step(20, 2)]);
  assert.deepEqual(layers.max, { count: 41, threeD: 9, screens: 2.5, canvasMegapixels: 1.2 });
  assert.equal(layers.worst[0].selector, "s41");
  const verdict = probe.check({ layers }, { canvasMegapixels: 1 });
  assert.equal(verdict.failures.length, 3);
  assert.equal(probe.check({ layers: probe.summarizeLayers([step(19, 2)]) }).ok, true);
  const empty = probe.check({ layers: probe.summarizeLayers([{ ...step(0, 0), items: [] }]) });
  assert.equal(empty.ok, true);
  assert.equal(empty.warnings.length, 1);
});

test("gpu probe: loads without a DOM and defines no global", () => {
  assert.equal(globalThis.GpuProbe, undefined);
  assert.deepEqual(Object.keys(probe).sort(),
    ["DEFAULT_BUDGET", "check", "isThreeD", "layerReasons", "summarizeContexts", "summarizeLayers"]);
  assert.deepEqual(probe.DEFAULT_BUDGET, { detached: 0, collected: 0, layers: 30, threeD: 8 });
});

test("ui probe: environment flags reduced motion, app lite mode and background tab throttling", () => {
  const clean = uiProbe.analyzeEnvironment({
    reducedMotion: false, visibilityState: "visible", hasFocus: true, appFlags: [],
  });
  assert.equal(clean.motionReliable, true);
  assert.deepEqual(clean.warnings, []);

  const throttled = uiProbe.analyzeEnvironment({
    reducedMotion: false, visibilityState: "hidden", hasFocus: false, appFlags: [".lite-mode"],
  });
  assert.equal(throttled.motionReliable, false);
  assert.equal(throttled.warnings.length, 2);
  assert.match(throttled.warnings[0], /lite-mode/);
  assert.match(throttled.warnings[1], /stepAnimations/);
});

test("ui probe: focus ring detects clipped 4px outward ring in 3px container, box-shadow rings, off-screen focus and overlays", () => {
  // Handoff 3 example: 2px outline + 2px offset = 4px needed, container only gives 3px clearance.
  const clippedTab = uiProbe.evaluateFocusClip({
    selector: "button.tab-first",
    rect: { left: 3, top: 10, right: 83, bottom: 42, width: 80, height: 32 },
    style: { outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "2px", outlineColor: "rgb(10, 100, 250)" },
    viewport: { width: 390, height: 844 },
    clipAncestors: [{
      selector: "div.tab-strip",
      rect: { left: 0, top: 6, right: 390, bottom: 46 },
      overflowX: "auto", overflowY: "hidden", overflowClipMargin: "0px", clipsX: true, clipsY: true,
    }],
  });
  assert.equal(clippedTab.ok, false);
  assert.equal(clippedTab.haloPx, 4);
  assert.equal(clippedTab.ancestorClips.length, 1);
  assert.equal(clippedTab.ancestorClips[0].ringClipped.left, 1);

  // Same tab with 4px clearance (or overflow: clip + overflow-clip-margin: 4px) passes cleanly.
  const paddedTab = uiProbe.evaluateFocusClip({
    selector: "button.tab-first",
    rect: { left: 4, top: 10, right: 84, bottom: 42, width: 80, height: 32 },
    style: { outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "2px", outlineColor: "rgb(10, 100, 250)" },
    viewport: { width: 390, height: 844 },
    clipAncestors: [{
      selector: "div.tab-strip",
      rect: { left: 0, top: 6, right: 390, bottom: 46 },
      overflowX: "auto", overflowY: "clip", overflowClipMargin: "0px", clipsX: true, clipsY: true,
    }],
  });
  assert.equal(paddedTab.ok, true);

  // Tailwind box-shadow ring (0 0 0 2px #fff, 0 0 0 4px #2563eb) expands outward by 4px.
  assert.equal(uiProbe.parseOutwardShadowHalo("rgb(255, 255, 255) 0px 0px 0px 2px, rgb(37, 99, 235) 0px 0px 0px 4px"), 4);
  assert.equal(uiProbe.parseOutwardShadowHalo("inset 0px 0px 0px 2px rgb(37, 99, 235)"), 0);

  // Partial mobile timeline clip: only 63px of 188px visible, plus sticky overlay.
  const partialBooking = uiProbe.evaluateFocusClip({
    selector: "button.booking-slot",
    rect: { left: 327, top: 100, right: 515, bottom: 180, width: 188, height: 80 },
    style: { outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "2px", outlineColor: "#000" },
    viewport: { width: 390, height: 844 },
    overlays: [{ selector: "header.sticky-bar", position: "sticky", rect: { left: 0, top: 0, right: 390, bottom: 110 } }],
  });
  assert.equal(partialBooking.ok, false);
  assert.ok(partialBooking.visibleRatio < 0.35);
  assert.equal(partialBooking.overlayClips.length, 1);
});

test("ui probe: scroll container audit catches accidental y-scroll, scrollbar overlap and silent overflow-x hidden", () => {
  const strayY = uiProbe.evaluateScrollContainer({
    selector: "div.time-strip",
    overflowX: "auto", overflowY: "auto",
    scrollWidth: 640, clientWidth: 320,
    scrollHeight: 88, clientHeight: 80, offsetHeight: 92, borderY: 0, paddingBottom: 4,
    isHorizontalStrip: true,
  });
  assert.equal(strayY.some(i => i.kind === "stray-vertical-scroll"), true);
  assert.equal(strayY.some(i => i.kind === "scrollbar-overlap-risk"), true);

  const silentClip = uiProbe.evaluateScrollContainer({
    selector: "section.cards",
    overflowX: "hidden", overflowY: "visible",
    scrollWidth: 420, clientWidth: 375, scrollHeight: 200, clientHeight: 200,
  });
  assert.equal(silentClip.length, 1);
  assert.equal(silentClip[0].kind, "silent-horizontal-clip");
});

test("ui probe: text overhang catches 17px label in 16px line without false-positiving clean multi-line text", () => {
  // Handoff 3 example: "até 07:59" measured 17px inside a 16px clipped line.
  const tight = uiProbe.evaluateTextRange({
    selector: "span.slot-time",
    text: "até 07:59",
    rangeRect: { left: 10, top: 9.5, right: 70, bottom: 26.5, width: 60, height: 17 },
    maxLineHeight: 17,
    boxRect: { left: 10, top: 10, right: 70, bottom: 26, width: 60, height: 16 },
    lineHeight: 16,
    clipsX: true, clipsY: true,
  });
  assert.ok(tight);
  assert.equal(tight.severity, "clipped-candidate");
  assert.equal(tight.overhang.lineOverhangPx, 1);

  // Clean 2-line paragraph (36px total, 18px per line inside 20px line-height) is NOT flagged.
  const multiline = uiProbe.evaluateTextRange({
    selector: "p.body",
    text: "Two lines of clean body text",
    rangeRect: { left: 0, top: 0, right: 200, bottom: 38, width: 200, height: 38 },
    maxLineHeight: 18,
    boxRect: { left: 0, top: 0, right: 200, bottom: 40, width: 200, height: 40 },
    lineHeight: 20,
    clipsX: false, clipsY: false,
  });
  assert.equal(multiline, null);
});

test("ui probe: layout transition classification separates stepped smooth animations from unanimated jumps", () => {
  const before = {
    dock: { selector: "div.save-dock", rect: { left: 0, top: 500, right: 300, bottom: 500, width: 300, height: 0 }, opacity: 0, transform: "none" },
    note: { selector: "p.derived-note", rect: { left: 0, top: 200, right: 300, bottom: 220, width: 300, height: 20 }, opacity: 1, transform: "none" },
  };
  const mid = {
    dock: { selector: "div.save-dock", rect: { left: 0, top: 470, right: 300, bottom: 500, width: 300, height: 30 }, opacity: 0.5, transform: "none" },
    note: { selector: "p.derived-note", rect: { left: 0, top: 240, right: 300, bottom: 260, width: 300, height: 20 }, opacity: 1, transform: "none" },
  };
  const after = {
    dock: { selector: "div.save-dock", rect: { left: 0, top: 440, right: 300, bottom: 500, width: 300, height: 60 }, opacity: 1, transform: "none" },
    note: { selector: "p.derived-note", rect: { left: 0, top: 240, right: 300, bottom: 260, width: 300, height: 20 }, opacity: 1, transform: "none" },
  };

  const result = uiProbe.classifyLayoutTransition(before, [before, mid, after], after);
  assert.equal(result.ok, false);
  assert.equal(result.animatedCount, 1);
  assert.equal(result.animated[0].selector, "div.save-dock");
  assert.equal(result.snappedCount, 1);
  assert.equal(result.snapped[0].selector, "p.derived-note");

  // A newly appeared element pushed down by an animated sibling above it still counts as snapped
  // when its own size, opacity and transform never transition.
  const popped = uiProbe.classifyLayoutTransition(
    {},
    [
      { note: { selector: "div#jumped-note", rect: { left: 0, top: 100, right: 200, bottom: 124, width: 200, height: 24 }, opacity: 1, transform: "none" } },
      { note: { selector: "div#jumped-note", rect: { left: 0, top: 160, right: 200, bottom: 184, width: 200, height: 24 }, opacity: 1, transform: "none" } },
    ],
    { note: { selector: "div#jumped-note", rect: { left: 0, top: 160, right: 200, bottom: 184, width: 200, height: 24 }, opacity: 1, transform: "none" } },
  );
  assert.equal(popped.ok, false);
  assert.equal(popped.snappedCount, 1);
  assert.equal(popped.snapped[0].selector, "div#jumped-note");

  const verdict = uiProbe.check({ motion: result });
  assert.equal(verdict.ok, false);
  assert.equal(verdict.defaultFindings.length, 1);
});

test("ui probe: loads without a DOM and defines no global", () => {
  assert.equal(globalThis.UiProbe, undefined);
  assert.deepEqual(Object.keys(uiProbe).sort(), [
    "analyzeEnvironment",
    "check",
    "classifyLayoutTransition",
    "clipToVisualViewport",
    "evaluateFocusClip",
    "evaluateScrollContainer",
    "evaluateTextRange",
    "evaluateTypographyReflow",
    "isTransparentOwnLabelControl",
    "parseOutwardShadowHalo",
  ]);
});

test("ui probe: v1.0.2 continuity separates geometric continuity from paint-only fades and unrelated animations", () => {
  const rect = (top, height, left = 0, width = 400) => ({
    left, top, right: left + width, bottom: top + height, width, height,
  });

  // 1. Panel fades opacity (0 -> 0.5 -> 1) while height snaps 400px -> 260px in frame 0:
  //    must FAIL as layout-snap, even when listed in animatedKeys / paintAnimatedKeys.
  const fadeWithSnap = uiProbe.classifyLayoutTransition(
    { panel: { selector: "div.step-panel", rect: rect(100, 400), opacity: 1, transform: "none" } },
    [
      { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 0, transform: "none" } },
      { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 0.5, transform: "none" } },
      { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 1, transform: "none" } },
    ],
    { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 1, transform: "none" } },
    { animatedKeys: ["panel"], paintAnimatedKeys: ["panel"] },
  );
  assert.equal(fadeWithSnap.ok, false);
  assert.equal(fadeWithSnap.snappedCount, 1);
  assert.equal(fadeWithSnap.snapped[0].selector, "div.step-panel");
  assert.equal(fadeWithSnap.snapped[0].changeKind, "layout-snap");
  assert.equal(fadeWithSnap.snapped[0].reason, "paint-only-transition");
  assert.equal(fadeWithSnap.snapped[0].deltaPx, 140);

  const fadeVerdict = uiProbe.check({ motion: fadeWithSnap });
  assert.equal(fadeVerdict.ok, false);
  assert.match(fadeVerdict.defaultFindings[0], /layout-snap.*div\.step-panel.*140px/);

  // 2. Small translateY reveal on the panel must NOT mask a snapped height on the same element.
  const translateWithHeightSnap = uiProbe.classifyLayoutTransition(
    { panel: { selector: "div.step-panel", rect: rect(100, 400), opacity: 1, transform: "none" } },
    [
      { panel: { selector: "div.step-panel", rect: rect(108, 260), opacity: 0, transform: "matrix(1, 0, 0, 1, 0, 8)" } },
      { panel: { selector: "div.step-panel", rect: rect(104, 260), opacity: 0.5, transform: "matrix(1, 0, 0, 1, 0, 4)" } },
      { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 1, transform: "none" } },
    ],
    { panel: { selector: "div.step-panel", rect: rect(100, 260), opacity: 1, transform: "none" } },
  );
  assert.equal(translateWithHeightSnap.ok, false);
  assert.equal(translateWithHeightSnap.snappedCount, 1);
  assert.equal(translateWithHeightSnap.snapped[0].changeKind, "layout-snap");

  // 3. Unrelated hover/fade animation (animatedKeys) must NOT exempt displaced sibling controls
  //    or newly appeared nodes from snap detection.
  const siblingSnap = uiProbe.classifyLayoutTransition(
    { btn: { selector: "button.cta", rect: rect(200, 44), opacity: 1, transform: "none" } },
    [
      { btn: { selector: "button.cta", rect: rect(248, 44), opacity: 1, transform: "none" } },
      { btn: { selector: "button.cta", rect: rect(248, 44), opacity: 1, transform: "none" } },
    ],
    { btn: { selector: "button.cta", rect: rect(248, 44), opacity: 1, transform: "none" } },
    { animatedKeys: ["btn"] },
  );
  assert.equal(siblingSnap.ok, false);
  assert.equal(siblingSnap.snappedCount, 1);

  // 4. Post-finish cleanup jump (height animates smoothly 400 -> 350 -> 300, then releasing height: auto
  //    snaps to 260 in afterMap) must FAIL as cleanup-snap.
  const cleanupJump = uiProbe.classifyLayoutTransition(
    { shell: { selector: "div.dialog-shell", rect: rect(100, 400), opacity: 1, transform: "none" } },
    [
      { shell: { selector: "div.dialog-shell", rect: rect(100, 400), opacity: 1, transform: "none" } },
      { shell: { selector: "div.dialog-shell", rect: rect(100, 350), opacity: 1, transform: "none" } },
      { shell: { selector: "div.dialog-shell", rect: rect(100, 300), opacity: 1, transform: "none" } },
    ],
    { shell: { selector: "div.dialog-shell", rect: rect(100, 260), opacity: 1, transform: "none" } },
  );
  assert.equal(cleanupJump.ok, false);
  assert.equal(cleanupJump.snappedCount, 1);
  assert.equal(cleanupJump.snapped[0].changeKind, "cleanup-snap");
  assert.equal(cleanupJump.snapped[0].cleanupDeltaPx, 40);

  const cleanupVerdict = uiProbe.check({ motion: cleanupJump });
  assert.equal(cleanupVerdict.ok, false);
  assert.match(cleanupVerdict.defaultFindings[0], /cleanup-snap.*div\.dialog-shell.*40px/);

  // 5. Smooth height animation that settles cleanly on release passes.
  const cleanRelease = uiProbe.classifyLayoutTransition(
    { shell: { selector: "div.dialog-shell", rect: rect(100, 400), opacity: 1, transform: "none" } },
    [
      { shell: { selector: "div.dialog-shell", rect: rect(100, 400), opacity: 1, transform: "none" } },
      { shell: { selector: "div.dialog-shell", rect: rect(100, 330), opacity: 1, transform: "none" } },
      { shell: { selector: "div.dialog-shell", rect: rect(100, 260), opacity: 1, transform: "none" } },
    ],
    { shell: { selector: "div.dialog-shell", rect: rect(100, 260), opacity: 1, transform: "none" } },
  );
  assert.equal(cleanRelease.ok, true);
  assert.equal(cleanRelease.animatedCount, 1);
  assert.equal(cleanRelease.snappedCount, 0);

  // 6. In-place content transition inside a stable-bounds container is distinguished from truly unchanged,
  //    without masking geometric snaps on siblings.
  const inPlaceAndSiblingSnap = uiProbe.classifyLayoutTransition(
    {
      shell: { selector: "div.fixed-shell", rect: rect(100, 400), opacity: 1, transform: "none" },
      step: { selector: "section.step-body", rect: rect(120, 320), opacity: 1, transform: "none" },
      footer: { selector: "footer.actions", rect: rect(460, 40), opacity: 1, transform: "none" },
    },
    [
      {
        shell: { selector: "div.fixed-shell", rect: rect(100, 400), opacity: 1, transform: "none" },
        step: { selector: "section.step-body", rect: rect(126, 320), opacity: 0, transform: "matrix(1, 0, 0, 1, 0, 6)" },
        footer: { selector: "footer.actions", rect: rect(420, 40), opacity: 1, transform: "none" },
      },
      {
        shell: { selector: "div.fixed-shell", rect: rect(100, 400), opacity: 1, transform: "none" },
        step: { selector: "section.step-body", rect: rect(123, 320), opacity: 0.5, transform: "matrix(1, 0, 0, 1, 0, 3)" },
        footer: { selector: "footer.actions", rect: rect(420, 40), opacity: 1, transform: "none" },
      },
      {
        shell: { selector: "div.fixed-shell", rect: rect(100, 400), opacity: 1, transform: "none" },
        step: { selector: "section.step-body", rect: rect(120, 320), opacity: 1, transform: "none" },
        footer: { selector: "footer.actions", rect: rect(420, 40), opacity: 1, transform: "none" },
      },
    ],
    {
      shell: { selector: "div.fixed-shell", rect: rect(100, 400), opacity: 1, transform: "none" },
      step: { selector: "section.step-body", rect: rect(120, 320), opacity: 1, transform: "none" },
      footer: { selector: "footer.actions", rect: rect(420, 40), opacity: 1, transform: "none" },
    },
  );
  assert.equal(inPlaceAndSiblingSnap.ok, false);
  assert.equal(inPlaceAndSiblingSnap.contentTransitionCount, 1);
  assert.equal(inPlaceAndSiblingSnap.contentTransitions[0].selector, "section.step-body");
  assert.equal(inPlaceAndSiblingSnap.contentTransitions[0].changeKind, "content-transition");
  assert.equal(inPlaceAndSiblingSnap.unchangedCount, 1);
  assert.equal(inPlaceAndSiblingSnap.snappedCount, 1);
  assert.equal(inPlaceAndSiblingSnap.snapped[0].selector, "footer.actions");
});

test("ui probe: core evaluators ignore sr-only utilities, top-layer external overlays and programmatic focus anchors", () => {
  // Visually-hidden .sr-only scroll container (clip: rect(0,0,0,0) and clip-path: inset(50%)) returns no issues.
  assert.deepEqual(
    uiProbe.evaluateScrollContainer({
      selector: "caption.sr-only",
      overflowX: "hidden",
      overflowY: "hidden",
      scrollWidth: 180,
      clientWidth: 1,
      scrollHeight: 20,
      clientHeight: 1,
      rect: { width: 1, height: 1 },
      style: { position: "absolute", overflowX: "hidden", overflowY: "hidden", clip: "rect(0px, 0px, 0px, 0px)" },
    }),
    [],
  );
  assert.deepEqual(
    uiProbe.evaluateScrollContainer({
      selector: "h3.sr-only",
      overflowX: "hidden",
      overflowY: "hidden",
      scrollWidth: 160,
      clientWidth: 1,
      scrollHeight: 20,
      clientHeight: 1,
      rect: { width: 1, height: 1 },
      style: { position: "absolute", overflowX: "hidden", overflowY: "hidden", clipPath: "inset(50%)" },
    }),
    [],
  );

  // Visually-hidden .sr-only text node returns null from evaluateTextRange.
  assert.equal(
    uiProbe.evaluateTextRange({
      selector: "span.sr-only",
      text: "Screen reader label",
      rangeRect: { left: 0, top: 0, right: 120, bottom: 18, width: 120, height: 18 },
      maxLineHeight: 18,
      boxRect: { left: 0, top: 0, right: 1, bottom: 1, width: 1, height: 1 },
      lineHeight: 16,
      clipsX: true,
      clipsY: true,
      style: { position: "absolute", overflowX: "hidden", overflowY: "hidden", clipPath: "inset(50%)" },
    }),
    null,
  );

  // Top-layer target ignores external sticky overlays marked outsideTopLayer.
  const modalFocus = uiProbe.evaluateFocusClip({
    selector: "button#dialog-close",
    rect: { left: 320, top: 24, right: 364, bottom: 68, width: 44, height: 44 },
    style: { outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "2px", outlineColor: "#000" },
    viewport: { width: 1440, height: 900 },
    inTopLayer: true,
    overlays: [
      { selector: "header.site-header", position: "sticky", rect: { left: 0, top: 0, right: 1440, bottom: 72 }, outsideTopLayer: true },
    ],
  });
  assert.equal(modalFocus.ok, true);
  assert.equal(modalFocus.overlayClips.length, 0);

  // Non-interactive programmatic focus anchor (e.g. h2[tabindex="-1"]) does not fail for missing ring.
  const anchorFocus = uiProbe.evaluateFocusClip({
    selector: "h2#modal-title",
    rect: { left: 24, top: 24, right: 300, bottom: 56, width: 276, height: 32 },
    style: { outlineStyle: "none", outlineWidth: "0px" },
    viewport: { width: 1440, height: 900 },
    programmaticAnchor: true,
  });
  assert.equal(anchorFocus.ok, true);
  assert.equal(anchorFocus.programmaticAnchor, true);
  assert.deepEqual(anchorFocus.failures, []);
});

// Lightweight DOM harness to test browser-runtime UiProbe methods (stepAnimations, scrollContainers,
// textOverhang, focusRing, sweepFocus, audit) under Node without external dependencies.
function createProbeHarness({ viewport = { width: 1440, height: 900 } } = {}) {
  const probeSource = readFileSync(join(SCRIPTS, "ui-craft-probe.js"), "utf8");
  const allElements = [];
  let animations = [];
  let activeElement = null;

  class FakeElement {
    constructor(tagName, opts = {}) {
      this.nodeType = 1;
      this.tagName = tagName.toUpperCase();
      this.id = opts.id || "";
      this.classList = opts.classes || [];
      this.attrs = { ...(opts.attrs || {}) };
      this.parentElement = null;
      this.children = [];
      this.textNodes = [];
      this.disabled = Boolean(opts.disabled);
      this.isContentEditable = Boolean(opts.isContentEditable);
      this._rect = opts.rect || { left: 0, top: 0, width: 100, height: 30 };
      this._style = {
        display: "block",
        visibility: "visible",
        position: "static",
        zIndex: "auto",
        opacity: "1",
        transform: "none",
        overflowX: "visible",
        overflowY: "visible",
        overflowClipMargin: "0px",
        contain: "none",
        contentVisibility: "visible",
        clip: "auto",
        clipPath: "none",
        outlineStyle: "solid",
        outlineWidth: "2px",
        outlineOffset: "2px",
        outlineColor: "rgb(10, 100, 250)",
        boxShadow: "none",
        borderLeftWidth: "0px",
        borderTopWidth: "0px",
        borderRightWidth: "0px",
        borderBottomWidth: "0px",
        paddingBottom: "0px",
        lineHeight: "20px",
        textOverflow: "clip",
        webkitLineClamp: "none",
        pointerEvents: "auto",
        ...(opts.style || {}),
      };
      this.scrollWidth = opts.scrollWidth ?? this._rect.width;
      this.clientWidth = opts.clientWidth ?? this._rect.width;
      this.scrollHeight = opts.scrollHeight ?? this._rect.height;
      this.clientHeight = opts.clientHeight ?? this._rect.height;
      this.offsetHeight = opts.offsetHeight ?? this.clientHeight;
      this._matches = new Set(opts.matches || []);
      this.refuseFocus = Boolean(opts.refuseFocus);
      this.focused = false;
      this.lastFocusOptions = null;
      this.scrolledIntoView = false;
    }

    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      allElements.push(child);
      return child;
    }

    addText(text, rangeRect) {
      this.textNodes.push({ nodeType: 3, nodeValue: text, parentElement: this, _rangeRect: rangeRect });
    }

    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    }

    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name);
    }

    matches(sel) {
      if (this._matches.has(sel)) return true;
      for (const part of sel.split(",").map((s) => s.trim())) {
        if (part === "*") return true;
        if (part === this.tagName.toLowerCase()) return true;
        if (part === "a[href]" && this.tagName === "A" && this.hasAttribute("href")) return true;
        if (part === "[tabindex]" && this.hasAttribute("tabindex")) return true;
        if (part === "[inert]" && this.hasAttribute("inert")) return true;
        if (part === "[hidden]" && this.hasAttribute("hidden")) return true;
        if (part === "dialog:not([open])" && this.tagName === "DIALOG" && !this.hasAttribute("open") && !this._matches.has("dialog:modal")) return true;
        if (part === "fieldset:disabled" && this.tagName === "FIELDSET" && (this.disabled || this.hasAttribute("disabled"))) return true;
        if (part === '[contenteditable=""]' && this.getAttribute("contenteditable") === "") return true;
        if (part === '[contenteditable="true"]' && this.getAttribute("contenteditable") === "true") return true;
      }
      return false;
    }

    closest(sel) {
      let cur = this;
      while (cur) {
        if (cur.matches(sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }

    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentElement;
      }
      return false;
    }

    getBoundingClientRect() {
      const r = typeof this._rect === "function" ? this._rect() : this._rect;
      return {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        right: r.right ?? r.left + r.width,
        bottom: r.bottom ?? r.top + r.height,
      };
    }

    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => {
        for (const ch of node.children) {
          if (ch.matches(sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    }

    focus(opts) {
      this.lastFocusOptions = opts ?? null;
      if (this.refuseFocus) return;
      this.focused = true;
      activeElement = this;
    }

    scrollIntoView() {
      this.scrolledIntoView = true;
    }
  }

  const documentElement = new FakeElement("html", {
    rect: { left: 0, top: 0, width: viewport.width, height: viewport.height },
    scrollWidth: viewport.width,
    clientWidth: viewport.width,
  });
  const body = new FakeElement("body", {
    rect: { left: 0, top: 0, width: viewport.width, height: viewport.height },
    scrollWidth: viewport.width,
    clientWidth: viewport.width,
  });
  body.parentElement = documentElement;
  documentElement.children.push(body);
  activeElement = body;

  const document = {
    documentElement,
    body,
    visibilityState: "visible",
    hasFocus: () => true,
    get activeElement() { return activeElement; },
    set activeElement(el) { activeElement = el; },
    querySelector: (sel) => (sel === "body" ? body : allElements.find((el) => el.id && `#${el.id}` === sel) || null),
    querySelectorAll: (sel) => documentElement.querySelectorAll(sel),
    getAnimations: () => animations.slice(),
    createTreeWalker(root) {
      const nodes = [];
      const walk = (el) => {
        for (const t of el.textNodes) nodes.push(t);
        for (const ch of el.children) walk(ch);
      };
      walk(root);
      let idx = 0;
      return { nextNode: () => (idx < nodes.length ? nodes[idx++] : null) };
    },
    createRange() {
      let current = null;
      return {
        selectNodeContents(node) { current = node; },
        getBoundingClientRect() {
          const r = current._rangeRect;
          return { left: r.left, top: r.top, width: r.width, height: r.height, right: r.left + r.width, bottom: r.top + r.height };
        },
        getClientRects() { return [this.getBoundingClientRect()]; },
      };
    },
  };

  const windowObj = {
    innerWidth: viewport.width,
    innerHeight: viewport.height,
    devicePixelRatio: 1,
    scrollX: 0,
    scrollY: 0,
    matchMedia: () => ({ matches: false }),
    scrollTo: () => {},
    document,
    NodeFilter: { SHOW_TEXT: 4 },
    getComputedStyle: (el) => (typeof el._style === "function" ? el._style() : el._style),
    setTimeout,
  };
  windowObj.window = windowObj;

  const context = vm.createContext(windowObj);
  vm.runInContext(probeSource, context);

  return {
    UiProbe: context.window.UiProbe,
    document,
    body,
    FakeElement,
    setAnimations: (list) => { animations = list; },
  };
}

test("ui probe runtime: stepAnimations catches parent-fade child snap, height snap with opacity fade, and post-finish cleanup snap", async () => {
  // Case A: Parent has active opacity/background-color animation while child button teleports 48px
  //         and panel height snaps 400 -> 260 while fading opacity.
  {
    const { UiProbe, body, FakeElement, setAnimations } = createProbeHarness();
    const panel = body.appendChild(new FakeElement("div", {
      id: "panel",
      rect: { left: 0, top: 100, width: 400, height: 400 },
    }));
    const childBtn = panel.appendChild(new FakeElement("button", {
      id: "action-btn",
      rect: { left: 20, top: 200, width: 120, height: 40 },
    }));

    let progress = 0;
    const fakeFadeAnim = {
      playState: "running",
      transitionProperty: "opacity",
      effect: {
        target: panel,
        getComputedTiming: () => ({ endTime: 200 }),
        getKeyframes: () => [{ opacity: "0" }, { opacity: "1" }],
      },
      pause() { this.playState = "paused"; },
      set currentTime(t) {
        progress = t / 200;
        panel._style.opacity = String(progress);
      },
      finish() {
        progress = 1;
        panel._style.opacity = "1";
        this.playState = "finished";
      },
    };

    const res = await UiProbe.stepAnimations(() => {
      // Geometry snaps immediately in frame 0 while only opacity animates on parent panel.
      panel._rect = { left: 0, top: 100, width: 400, height: 260 };
      childBtn._rect = { left: 20, top: 248, width: 120, height: 40 };
      panel._style.opacity = "0";
      setAnimations([fakeFadeAnim]);
    });

    assert.equal(res.ok, false);
    assert.equal(res.snappedCount, 2);
    const panelSnap = res.snapped.find((s) => s.selector === "div#panel");
    const childSnap = res.snapped.find((s) => s.selector === "button#action-btn");
    assert.ok(panelSnap);
    assert.equal(panelSnap.changeKind, "layout-snap");
    assert.ok(childSnap);
    assert.equal(childSnap.deltaPx, 48);
  }

  // Case B: Smooth height transition 400 -> 300 followed by a post-finish cleanup jump to 260.
  {
    const { UiProbe, body, FakeElement, setAnimations } = createProbeHarness();
    const shell = body.appendChild(new FakeElement("div", {
      id: "step-shell",
      rect: { left: 0, top: 100, width: 400, height: 400 },
    }));

    const heightAnim = {
      playState: "running",
      transitionProperty: "height",
      effect: {
        target: shell,
        getComputedTiming: () => ({ endTime: 200 }),
        getKeyframes: () => [{ height: "400px" }, { height: "300px" }],
      },
      pause() { this.playState = "paused"; },
      set currentTime(t) {
        const frac = t / 200;
        shell._rect = { left: 0, top: 100, width: 400, height: 400 - 100 * frac };
      },
      finish() {
        this.playState = "finished";
        // Simulate transitionend cleanup releasing explicit height to auto -> sudden 40px drop.
        setTimeout(() => {
          shell._rect = { left: 0, top: 100, width: 400, height: 260 };
        }, 0);
      },
    };

    const res = await UiProbe.stepAnimations(() => {
      setAnimations([heightAnim]);
    });

    assert.equal(res.ok, false);
    assert.equal(res.snappedCount, 1);
    assert.equal(res.snapped[0].selector, "div#step-shell");
    assert.equal(res.snapped[0].changeKind, "cleanup-snap");
    assert.equal(res.snapped[0].cleanupDeltaPx, 40);
  }

  // Case C: In-place content transition inside a stable-bounds container is reported separately from unchanged.
  {
    const { UiProbe, body, FakeElement, setAnimations } = createProbeHarness();
    const shell = body.appendChild(new FakeElement("div", {
      id: "stable-shell",
      rect: { left: 0, top: 100, width: 400, height: 320 },
    }));
    const content = shell.appendChild(new FakeElement("section", {
      id: "step-content",
      rect: { left: 16, top: 116, width: 368, height: 288 },
    }));

    const contentAnim = {
      playState: "running",
      transitionProperty: "opacity",
      effect: {
        target: content,
        getComputedTiming: () => ({ endTime: 200 }),
        getKeyframes: () => [{ opacity: "0" }, { opacity: "1" }],
      },
      pause() { this.playState = "paused"; },
      set currentTime(t) {
        content._style.opacity = String(t / 200);
      },
      finish() {
        content._style.opacity = "1";
        this.playState = "finished";
      },
    };

    const res = await UiProbe.stepAnimations(() => {
      content._style.opacity = "0";
      setAnimations([contentAnim]);
    });

    assert.equal(res.ok, true);
    assert.equal(res.contentTransitionCount, 1);
    assert.equal(res.contentTransitions[0].selector, "section#step-content");
    assert.equal(res.unchangedCount, 1);
  }
});

test("ui probe runtime: ignores sr-only elements, respects top-layer dialog/popover and z-index, and skips programmatic focus anchors", () => {
  const { UiProbe, document, body, FakeElement } = createProbeHarness();

  // 1. Visually-hidden .sr-only elements (both clip: rect(0,0,0,0) and clip-path: inset(50%))
  //    plus a nested span inside .sr-only must be ignored by scrollContainers, textOverhang and sweepFocus.
  const srClip = body.appendChild(new FakeElement("caption", {
    id: "sr-caption",
    classes: ["sr-only"],
    rect: { left: 0, top: 0, width: 1, height: 1 },
    scrollWidth: 180,
    clientWidth: 1,
    scrollHeight: 20,
    clientHeight: 1,
    style: { position: "absolute", overflowX: "hidden", overflowY: "hidden", clip: "rect(0px, 0px, 0px, 0px)" },
  }));
  srClip.addText("Table summary", { left: 0, top: 0, width: 120, height: 18 });

  const srInset = body.appendChild(new FakeElement("div", {
    id: "sr-region",
    classes: ["sr-only"],
    rect: { left: 0, top: 0, width: 1, height: 1 },
    scrollWidth: 140,
    clientWidth: 1,
    scrollHeight: 18,
    clientHeight: 1,
    style: { position: "absolute", overflowX: "hidden", overflowY: "hidden", clipPath: "inset(50%)" },
  }));
  const srNestedSpan = srInset.appendChild(new FakeElement("span", {
    id: "sr-nested",
    rect: { left: 0, top: 0, width: 1, height: 1 },
    style: { overflowX: "hidden", overflowY: "hidden" },
  }));
  srNestedSpan.addText("Nested screen reader text", { left: 0, top: 0, width: 150, height: 18 });

  const srRadio = body.appendChild(new FakeElement("input", {
    id: "hidden-radio",
    classes: ["sr-only"],
    rect: { left: 0, top: 0, width: 1, height: 1 },
    style: {
      position: "absolute",
      overflowX: "hidden",
      overflowY: "hidden",
      clipPath: "inset(50%)",
      outlineStyle: "none",
      outlineWidth: "0px",
    },
  }));
  assert.ok(srRadio);

  // Genuine visible clipped container and tight label should still be flagged when present.
  assert.equal(UiProbe.scrollContainers().ok, true);
  assert.equal(UiProbe.scrollContainers().issues.length, 0);
  assert.equal(UiProbe.textOverhang().count, 0);

  // 2. Top-layer <dialog>:modal and [popover]:popover-open ignore external sticky/fixed headers
  //    and external overflow: hidden ancestors, while still flagging sticky headers INSIDE the top layer.
  const pageHeader = body.appendChild(new FakeElement("header", {
    id: "site-header",
    rect: { left: 0, top: 0, width: 1440, height: 72 },
    style: { position: "sticky", zIndex: "40" },
  }));
  assert.ok(pageHeader);

  const skipLink = body.appendChild(new FakeElement("a", {
    id: "skip-link",
    attrs: { href: "#main" },
    rect: { left: 16, top: 12, width: 140, height: 40 },
    style: { position: "fixed", zIndex: "200" },
  }));
  assert.equal(UiProbe.focusRing(skipLink).ok, true);
  assert.equal(UiProbe.focusRing(skipLink).overlayClips.length, 0);

  const pageShell = body.appendChild(new FakeElement("div", {
    id: "app-shell",
    rect: { left: 0, top: 100, width: 500, height: 200 },
    style: { overflowX: "hidden", overflowY: "hidden" },
  }));
  const modal = pageShell.appendChild(new FakeElement("dialog", {
    id: "booking-dialog",
    matches: ["dialog:modal"],
    rect: { left: 200, top: 10, width: 600, height: 500 },
    style: { position: "fixed" },
  }));
  const closeBtn = modal.appendChild(new FakeElement("button", {
    id: "btn-close-modal",
    rect: { left: 740, top: 20, width: 44, height: 44 },
  }));
  const modalFocus = UiProbe.focusRing(closeBtn);
  assert.equal(modalFocus.ok, true, modalFocus.failures.join("; "));
  assert.equal(modalFocus.overlayClips.length, 0);
  assert.equal(modalFocus.ancestorClips.length, 0);

  // A sticky bar INSIDE the modal covering the button IS still reported.
  const innerSticky = modal.appendChild(new FakeElement("div", {
    id: "modal-sticky-bar",
    rect: { left: 200, top: 10, width: 600, height: 60 },
    style: { position: "sticky" },
  }));
  assert.ok(innerSticky);
  const modalInnerCover = UiProbe.focusRing(closeBtn);
  assert.equal(modalInnerCover.ok, false);
  assert.equal(modalInnerCover.overlayClips.length, 1);
  assert.equal(modalInnerCover.overlayClips[0].overlay, "div#modal-sticky-bar");
  // Move innerSticky out of the way for remaining checks.
  innerSticky._rect = { left: 200, top: 450, width: 600, height: 40 };

  // Open [popover]:popover-open also ignores external background sticky header.
  const popover = body.appendChild(new FakeElement("div", {
    id: "menu-popover",
    attrs: { popover: "auto" },
    matches: ["[popover]:popover-open"],
    rect: { left: 100, top: 16, width: 240, height: 180 },
    style: { position: "fixed" },
  }));
  const popBtn = popover.appendChild(new FakeElement("button", {
    id: "pop-action",
    rect: { left: 120, top: 24, width: 120, height: 36 },
  }));
  const popFocus = UiProbe.focusRing(popBtn);
  assert.equal(popFocus.ok, true, popFocus.failures.join("; "));
  assert.equal(popFocus.overlayClips.length, 0);

  // 3. Non-interactive programmatic focus anchors (h2/section with tabindex="-1") are skipped in
  //    sweepFocus and do not fail focusRing when programmatically focused.
  const modalTitle = modal.appendChild(new FakeElement("h2", {
    id: "booking-modal-title",
    attrs: { tabindex: "-1" },
    rect: { left: 224, top: 80, width: 300, height: 32 },
    style: { outlineStyle: "none", outlineWidth: "0px" },
  }));
  const mainAnchor = body.appendChild(new FakeElement("section", {
    id: "main-anchor",
    attrs: { tabindex: "-1" },
    rect: { left: 0, top: 120, width: 800, height: 400 },
    style: { outlineStyle: "none", outlineWidth: "0px" },
  }));
  assert.ok(mainAnchor);

  // Active programmatic heading anchor passes focusRing without ring; interactive button[tabindex="-1"] without ring still fails.
  document.activeElement = modalTitle;
  const headingFocus = UiProbe.focusRing();
  assert.equal(headingFocus.ok, true);
  assert.equal(headingFocus.programmaticAnchor, true);

  const unstyledBtn = modal.appendChild(new FakeElement("button", {
    id: "roving-btn",
    attrs: { tabindex: "-1" },
    rect: { left: 224, top: 140, width: 120, height: 40 },
    style: { outlineStyle: "none", outlineWidth: "0px" },
  }));
  assert.equal(UiProbe.focusRing(unstyledBtn).ok, false);

  // sweepFocus skips sr-only radio, h2[tabindex="-1"], section[tabindex="-1"], and button[tabindex="-1"],
  // focusing only visible tabbable interactive controls (skipLink, closeBtn, popBtn).
  document.activeElement = body;
  const sweep = UiProbe.sweepFocus("body");
  assert.equal(sweep.ok, true, JSON.stringify(sweep.results));
  assert.equal(sweep.totalFocusable, 3);
  assert.deepEqual(
    Array.from(sweep.results, (r) => r.selector).sort(),
    ["a#skip-link", "button#btn-close-modal", "button#pop-action"],
  );
  assert.equal(modalTitle.focused, false);
  assert.equal(srRadio.focused, false);

  // audit() supports both documented sweepFocus and legacy runSweepFocus options.
  const auditDoc = UiProbe.audit({ root: "body", sweepFocus: true });
  assert.equal(auditDoc.focus.checked, 3);
  assert.equal(auditDoc.verdict.ok, true);
  const auditLegacy = UiProbe.audit({ root: "body", runSweepFocus: true });
  assert.equal(auditLegacy.focus.checked, 3);
  assert.equal(auditLegacy.verdict.ok, true);

  // Genuine visible overflow-x: hidden clip and tight text overhang are still caught.
  const realClipped = body.appendChild(new FakeElement("div", {
    id: "real-clipped",
    rect: { left: 0, top: 300, width: 200, height: 16 },
    scrollWidth: 260,
    clientWidth: 200,
    scrollHeight: 16,
    clientHeight: 16,
    style: { overflowX: "hidden", overflowY: "hidden", lineHeight: "16px" },
  }));
  realClipped.addText("até 07:59", { left: 0, top: 299.5, width: 80, height: 17 });
  assert.equal(UiProbe.scrollContainers().ok, false);
  assert.equal(UiProbe.scrollContainers().issues[0].selector, "div#real-clipped");
  assert.equal(UiProbe.textOverhang().count, 1);
  assert.equal(UiProbe.textOverhang().candidates[0].selector, "div#real-clipped");
});

test("ui probe runtime: sweepFocus skips closed dialogs, disabled fieldsets (except first legend) and focus-refusing inert elements", () => {
  const { UiProbe, document, body, FakeElement } = createProbeHarness();
  const noRing = { outlineStyle: "none", outlineWidth: "0px" };

  // 1. Closed <dialog> descendant must be excluded before focus attempts.
  const closedDialog = body.appendChild(new FakeElement("dialog", {
    id: "closed-dialog",
    rect: { left: 20, top: 20, width: 320, height: 200 },
  }));
  const closedDialogBtn = closedDialog.appendChild(new FakeElement("button", {
    id: "closed-dialog-btn",
    rect: { left: 40, top: 40, width: 100, height: 36 },
    style: noRing,
  }));

  // Open <dialog open> descendant remains focusable and audited.
  const openDialog = body.appendChild(new FakeElement("dialog", {
    id: "open-dialog",
    attrs: { open: "" },
    rect: { left: 20, top: 240, width: 320, height: 120 },
  }));
  const openDialogBtn = openDialog.appendChild(new FakeElement("button", {
    id: "open-dialog-btn",
    rect: { left: 40, top: 260, width: 120, height: 36 },
  }));

  // 2. Disabled <fieldset>: controls inside first <legend> remain focusable per HTML spec,
  //    while direct controls, second <legend> controls, and nested disabled controls are skipped.
  const disabledFs = body.appendChild(new FakeElement("fieldset", {
    id: "billing-fieldset",
    disabled: true,
    rect: { left: 20, top: 380, width: 400, height: 200 },
  }));
  const firstLegend = disabledFs.appendChild(new FakeElement("legend", {
    id: "first-legend",
    rect: { left: 24, top: 384, width: 200, height: 32 },
  }));
  const legendToggle = firstLegend.appendChild(new FakeElement("input", {
    id: "legend-enable-toggle",
    rect: { left: 28, top: 388, width: 24, height: 24 },
  }));
  const secondLegend = disabledFs.appendChild(new FakeElement("legend", {
    id: "second-legend",
    rect: { left: 24, top: 420, width: 200, height: 32 },
  }));
  const secondLegendBtn = secondLegend.appendChild(new FakeElement("button", {
    id: "second-legend-btn",
    rect: { left: 28, top: 424, width: 100, height: 28 },
    style: noRing,
  }));
  const disabledInput = disabledFs.appendChild(new FakeElement("input", {
    id: "disabled-card-input",
    rect: { left: 28, top: 460, width: 240, height: 36 },
    style: noRing,
  }));
  const innerFs = disabledFs.appendChild(new FakeElement("fieldset", {
    id: "inner-enabled-fieldset",
    rect: { left: 28, top: 510, width: 300, height: 60 },
  }));
  const innerLegend = innerFs.appendChild(new FakeElement("legend", {
    id: "inner-legend",
    rect: { left: 32, top: 514, width: 180, height: 28 },
  }));
  const innerLegendBtn = innerLegend.appendChild(new FakeElement("button", {
    id: "inner-legend-btn",
    rect: { left: 36, top: 516, width: 100, height: 24 },
    style: noRing,
  }));

  // 3. Background control that refuses focus (e.g. inert behind an open top-layer modal)
  //    must be skipped when document.activeElement !== el instead of falsely failing focusRing.
  const inertBgBtn = body.appendChild(new FakeElement("button", {
    id: "bg-inert-btn",
    rect: { left: 460, top: 40, width: 120, height: 40 },
    style: noRing,
    refuseFocus: true,
  }));

  // 4. Ordinary visible focusable control gets audited normally.
  const activeBtn = body.appendChild(new FakeElement("button", {
    id: "visible-action",
    rect: { left: 460, top: 100, width: 120, height: 40 },
  }));

  document.activeElement = body;
  const sweep = UiProbe.sweepFocus("body");
  assert.equal(sweep.ok, true, JSON.stringify(sweep.results));
  assert.equal(sweep.totalFocusable, 4);
  assert.equal(sweep.checked, 3);
  assert.equal(sweep.skippedUnfocusable, 1);
  assert.equal(sweep.failedCount, 0);
  assert.deepEqual(
    Array.from(sweep.results, (r) => r.selector).sort(),
    ["button#open-dialog-btn", "button#visible-action", "input#legend-enable-toggle"],
  );
  assert.equal(activeBtn.lastFocusOptions?.preventScroll, true);
  assert.equal(closedDialogBtn.focused, false);
  assert.equal(secondLegendBtn.focused, false);
  assert.equal(disabledInput.focused, false);
  assert.equal(innerLegendBtn.focused, false);
  assert.equal(inertBgBtn.focused, false);
  assert.equal(openDialogBtn.focused, true);
  assert.equal(legendToggle.focused, true);

  // A genuinely focusable button with no focus indicator still fails the sweep.
  const badFocusable = body.appendChild(new FakeElement("button", {
    id: "missing-ring-btn",
    rect: { left: 460, top: 160, width: 120, height: 40 },
    style: noRing,
  }));
  const sweepWithFailure = UiProbe.sweepFocus("body");
  assert.equal(sweepWithFailure.ok, false);
  assert.equal(sweepWithFailure.checked, 4);
  assert.equal(sweepWithFailure.skippedUnfocusable, 1);
  assert.equal(sweepWithFailure.failedCount, 1);
  assert.equal(sweepWithFailure.results[0].selector, "button#missing-ring-btn");
  assert.equal(badFocusable.focused, true);
});

test("ui probe: typographyReflow catches digit-split, trailing-unit, split-word and display word-gap without false positives", () => {
  const flagged = uiProbe.evaluateTypographyReflow({
    selector: "h1.hero-title",
    text: "245.50 MB Typography Rocks",
    isHeading: true,
    fontSize: 48,
    letterSpacing: -3.2,
    wordSpacing: 0,
    digitSpans: [{ text: "245.50", rects: [{ top: 10, height: 20, width: 30 }, { top: 36, height: 20, width: 20 }] }],
    unitSpans: [{ text: "245.50 MB", rects: [{ top: 10, height: 20, width: 50 }, { top: 36, height: 20, width: 24 }] }],
    wordSpans: [{ text: "Typography", rects: [{ top: 10, height: 48, width: 120 }, { top: 62, height: 48, width: 80 }] }],
    wordGapSamples: [{ leftX: 100, rightX: 105, leftY: 10, rightY: 10, leftHeight: 46 }],
  });
  assert.deepEqual(
    flagged.map((item) => item.kind),
    ["digit-split", "trailing-unit", "split-word", "word-gap"],
  );

  // Clean single-line spans, manual/soft hyphens, RTL, ellipsis and visually-hidden text do not false-positive.
  const clean = uiProbe.evaluateTypographyReflow({
    selector: "h2.clean",
    text: "1 200 MB Co-op\u00adDesign",
    isHeading: true,
    fontSize: 48,
    letterSpacing: -1,
    wordSpacing: 0,
    digitSpans: [{ text: "1 200", rects: [{ top: 10, height: 20, width: 50 }] }],
    unitSpans: [{ text: "200 MB", rects: [{ top: 10, height: 20, width: 64 }] }],
    wordSpans: [
      { text: "Co-op", rects: [{ top: 10, height: 48, width: 40 }, { top: 62, height: 48, width: 40 }] },
      { text: "soft\u00adbreak", rects: [{ top: 10, height: 48, width: 40 }, { top: 62, height: 48, width: 40 }] },
    ],
    wordGapSamples: [{ leftX: 100, rightX: 114, leftY: 10, rightY: 10, leftHeight: 46 }],
  });
  assert.deepEqual(clean, []);

  assert.deepEqual(
    uiProbe.evaluateTypographyReflow({
      selector: "p.ellipsized",
      intentionalEllipsis: true,
      digitSpans: [{ text: "9999", rects: [{ top: 0, height: 16, width: 20 }, { top: 20, height: 16, width: 20 }] }],
    }),
    [],
  );

  assert.deepEqual(
    uiProbe.evaluateTypographyReflow({
      selector: "h1.rtl",
      isHeading: true,
      fontSize: 48,
      letterSpacing: -3.2,
      direction: "rtl",
      wordGapSamples: [{ leftX: 100, rightX: 105, leftY: 10, rightY: 10, leftHeight: 46 }],
    }),
    [],
  );

  // Typography findings are candidates (verdict.ok remains true); occlusion findings fail verdict.ok.
  const candVerdict = uiProbe.check({ typography: { count: flagged.length, candidates: flagged } });
  assert.equal(candVerdict.ok, true);
  assert.equal(candVerdict.candidates.length, 4);

  const occVerdict = uiProbe.check({
    occlusion: {
      ok: false,
      covered: [{ selector: "button#buy", coveredBy: "div.sticky-banner" }],
    },
  });
  assert.equal(occVerdict.ok, false);
  assert.match(occVerdict.defaultFindings[0], /covered interactive control button#buy/);
});

test("ui probe: visualViewport clipping and transparent own-label radio/checkbox occlusion rules", () => {
  assert.deepEqual(
    uiProbe.clipToVisualViewport(
      { left: 20, top: 80, right: 200, bottom: 140 },
      { offsetLeft: 50, offsetTop: 100, width: 320, height: 400 },
    ),
    { left: 50, top: 100, right: 200, bottom: 140, width: 150, height: 40 },
  );
  assert.equal(
    uiProbe.clipToVisualViewport(
      { left: 0, top: 0, right: 40, bottom: 40 },
      { offsetLeft: 100, offsetTop: 100, width: 320, height: 400 },
    ),
    null,
  );

  // Allowed: opacity: 0 native radio/checkbox belonging to the same label directly over the target span.
  assert.equal(
    uiProbe.isTransparentOwnLabelControl({
      topIsNativeCheckOrRadio: true,
      topOpacity: 0,
      topIsOwnLabelControl: true,
      nextHitInsideTarget: true,
    }),
    true,
  );
  // Disallowed: opaque cover, unrelated control, or non-matching element underneath.
  assert.equal(
    uiProbe.isTransparentOwnLabelControl({
      topIsNativeCheckOrRadio: true,
      topOpacity: 1,
      topIsOwnLabelControl: true,
      nextHitInsideTarget: true,
    }),
    false,
  );
  assert.equal(
    uiProbe.isTransparentOwnLabelControl({
      topIsNativeCheckOrRadio: true,
      topOpacity: 0,
      topIsOwnLabelControl: false,
      nextHitInsideTarget: true,
    }),
    false,
  );
  assert.equal(
    uiProbe.isTransparentOwnLabelControl({
      topIsNativeCheckOrRadio: true,
      topOpacity: 0,
      topIsOwnLabelControl: true,
      nextHitInsideTarget: false,
    }),
    false,
  );
});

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
  assert.deepEqual(Object.keys(dock).sort(), ["buildSearch", "dockPosition", "followTarget", "resolveState"]);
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
    "evaluateFocusClip",
    "evaluateScrollContainer",
    "evaluateTextRange",
    "parseOutwardShadowHalo",
  ]);
});

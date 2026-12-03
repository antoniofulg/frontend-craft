#!/usr/bin/env node
// check-redesign-parity.mjs - snapshot and compare redesign parity across markup, scripts, and CSS.
//
// Independently authored under CC BY 4.0. Inspired by the --before/--kept redesign-parity
// workflow in Nutlope/hallmark (MIT); implemented from scratch without upstream code.
//
// Read-only (except when --out <file> is explicitly passed) and dependency-free.
// Needs Node 18 or newer.
//
// Heuristic scan, not a full HTML/JSX/JS/CSS AST parser:
// - Extracts static literal links, form fields, hidden inputs, submit controls, forms,
//   event handler counts, test/analytics hooks, external scripts, JS-queried selectors,
//   [hidden] CSS toggle risk, headings, numeric figures, images, IDs, and visible word count.
// - Known limits: dynamically constructed URLs/selectors/field names (template expressions,
//   variables, CSS-in-JS runtime rules, or spread props) are ignored; JSX visible text
//   extraction is heuristic and strips `{...}` expressions; CSS `[hidden]` detection checks
//   static CSS rules rather than computed styles.
//
// Usage:
//   node check-redesign-parity.mjs --snapshot <file|dir>... [--out <file.json>]
//   node check-redesign-parity.mjs --compare <before.json> <after-file|dir|json>... [--json] [--strict-soft]
//
// Exit codes:
//   0 = hard parity intact (and soft parity intact when --strict-soft)
//   1 = parity regression found
//   2 = bad input or arguments

import { lstatSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { argv, exit } from "node:process";
import { pathToFileURL } from "node:url";

const EXTENSIONS = new Set([
  ".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro",
  ".js", ".mjs", ".ts", ".css",
]);
const MARKUP_EXTS = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const JSX_EXTS = new Set([".jsx", ".tsx"]);
const SCRIPT_EXTS = new Set([".js", ".mjs", ".ts", ".jsx", ".tsx"]);
const SKIP_DIRS = new Set([
  "node_modules", "dist", "build", "out", ".git", "coverage", "storybook-static",
]);
const MAX_BYTES = 1_000_000;

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);
const NON_NAV_LINK_RELS = new Set([
  "stylesheet", "icon", "shortcut icon", "apple-touch-icon",
  "preconnect", "preload", "prefetch", "dns-prefetch", "manifest", "modulepreload",
]);
const HTML_EVENT_ATTRS = new Set([
  "onclick", "ondblclick", "onsubmit", "onchange", "oninput",
  "onkeydown", "onkeyup", "onkeypress", "onfocus", "onblur",
  "onmousedown", "onmouseup", "onmouseenter", "onmouseleave",
  "onpointerdown", "onpointerup", "ontouchstart", "ontouchend",
  "onscroll", "onreset", "oninvalid", "ontoggle", "onload", "onerror",
]);
const HOOK_ATTR_RE = /^data-(?:testid|test|cy|qa|track[\w-]*|analytics[\w-]*|event[\w-]*|gtm[\w-]*)$/i;
const TRACKED_DOM_ATTR_RE = /^(?:data-|aria-|role$|name$|type$|rel$|target$|method$)/i;
const FIGURE_RE =
  /(?<![A-Za-z0-9_-])[$€£¥]?\d+(?:,\d{3})*(?:\.\d+)?(?:\/\d+)?(?:%|\+|(?:\s?(?:days?|hours?|hrs?|minutes?|mins?|seconds?|secs?|months?|years?|yrs?|weeks?|ms|gb|tb|mb|k|m|b)\b))?(?![A-Za-z0-9_])/gi;

const HELP = `check-redesign-parity.mjs - snapshot and verify functional/content parity across redesigns.

Usage:
  node check-redesign-parity.mjs --snapshot <file|dir>... [--out <file.json>]
  node check-redesign-parity.mjs --compare <before.json> <after-file|dir|json>... [--json] [--strict-soft]

Modes:
  --snapshot <file|dir>...    Scan files/directories and output a deterministic JSON inventory.
  --compare <before.json>     Compare a saved before-snapshot against after files, dirs, or JSON.

Options:
  --out <file.json>           Write --snapshot JSON to a file instead of stdout.
  --json                      Output --compare results as JSON.
  --strict-soft               Fail (exit 1) on soft parity warnings in addition to hard regressions.
  -h, --help                  Show this help and exit 0.

Exit codes: 0 = pass; 1 = parity regression; 2 = bad input.`;

class InputError extends Error {}

const cmpAscii = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = iter => [...new Set(iter)].sort(cmpAscii);

function sortedObject(map) {
  const out = {};
  for (const key of [...map.keys()].sort(cmpAscii)) out[key] = map.get(key);
  return out;
}

export function parseArgs(args) {
  const out = {
    mode: null,
    beforePath: null,
    paths: [],
    outPath: null,
    json: false,
    strictSoft: false,
    help: false,
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-h" || a === "--help") {
      out.help = true;
    } else if (a === "--snapshot") {
      if (out.mode) throw new InputError("Cannot combine --snapshot and --compare.");
      out.mode = "snapshot";
    } else if (a === "--compare") {
      if (out.mode) throw new InputError("Cannot combine --snapshot and --compare.");
      if (i + 1 >= args.length || args[i + 1].startsWith("-")) {
        throw new InputError("--compare requires a <before.json> path.");
      }
      out.mode = "compare";
      out.beforePath = args[++i];
    } else if (a === "--out") {
      if (i + 1 >= args.length || args[i + 1].startsWith("-")) {
        throw new InputError("--out requires a file path.");
      }
      out.outPath = args[++i];
    } else if (a === "--json") {
      out.json = true;
    } else if (a === "--strict-soft") {
      out.strictSoft = true;
    } else if (a.startsWith("-")) {
      throw new InputError(`Unknown argument: ${a}`);
    } else {
      out.paths.push(a);
    }
  }
  return out;
}

// Strip JS/TS comments while preserving quoted and template string literals.
function stripJsComments(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"' || ch === "'" || ch === "`") {
      const end = skipQuoted(text, i, ch, ch === "`");
      out += text.slice(i, end);
      i = end;
    } else if (ch === "/" && next === "/") {
      i += 2;
      while (i < n && text[i] !== "\n") i++;
    } else if (ch === "/" && next === "*") {
      i += 2;
      while (i < n && !(text[i] === "*" && text[i + 1] === "/")) {
        if (text[i] === "\n") out += "\n";
        i++;
      }
      i += 2;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

// Strip CSS /* ... */ comments while preserving quoted strings.
function stripCssComments(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      const end = skipQuoted(text, i, ch);
      out += text.slice(i, end);
      i = end;
    } else if (ch === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < n && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i += 2;
      out += " ";
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function skipQuoted(str, start, quote, allowNewline = true) {
  let i = start + 1;
  const n = str.length;
  while (i < n) {
    if (str[i] === "\\") {
      i += 2;
      continue;
    }
    if (!allowNewline && (str[i] === "\n" || str[i] === "\r")) return i;
    if (str[i] === quote) return i + 1;
    i++;
  }
  return n;
}

function skipBraced(str, start) {
  let depth = 0;
  let i = start;
  const n = str.length;
  while (i < n) {
    const ch = str[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      i = skipQuoted(str, i, ch);
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i + 1;
    }
    i++;
  }
  return n;
}

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–");
}

function parseTagAttributes(attrStr) {
  const attrs = [];
  let i = 0;
  const n = attrStr.length;
  while (i < n) {
    while (i < n && /[\s/]/.test(attrStr[i])) i++;
    if (i >= n) break;
    if (attrStr[i] === "{") {
      i = skipBraced(attrStr, i);
      continue;
    }
    const nameStart = i;
    while (i < n && !/[\s=/>"'`]/.test(attrStr[i])) i++;
    if (i === nameStart) {
      i++;
      continue;
    }
    const name = attrStr.slice(nameStart, i);
    while (i < n && /\s/.test(attrStr[i])) i++;
    if (i >= n || attrStr[i] !== "=") {
      attrs.push({ name, value: null, isLiteral: false });
      continue;
    }
    i++; // '='
    while (i < n && /\s/.test(attrStr[i])) i++;
    if (i >= n) {
      attrs.push({ name, value: "", isLiteral: false });
      break;
    }
    const ch = attrStr[i];
    if (ch === '"' || ch === "'") {
      const end = skipQuoted(attrStr, i, ch);
      const raw = attrStr.slice(i + 1, end - 1);
      const isLiteral = !raw.includes("${") && !raw.includes("{") && !raw.includes("}");
      attrs.push({ name, value: raw, isLiteral });
      i = end;
    } else if (ch === "{") {
      const end = skipBraced(attrStr, i);
      const inner = attrStr.slice(i + 1, end - 1).trim();
      const lit = inner.match(/^(["'])([\s\S]*)\1$/);
      if (lit && !lit[2].includes("${") && !lit[2].includes("{") && !lit[2].includes("}")) {
        attrs.push({ name, value: lit[2], isLiteral: true });
      } else {
        attrs.push({ name, value: null, isLiteral: false });
      }
      i = end;
    } else {
      const valStart = i;
      while (i < n && !/[\s/>]/.test(attrStr[i])) i++;
      const raw = attrStr.slice(valStart, i);
      const isLiteral = !raw.includes("${") && !raw.includes("{") && !raw.includes("}");
      attrs.push({ name, value: raw, isLiteral });
    }
  }
  return attrs;
}

// Scan HTML/JSX opening and closing tags cleanly, respecting quotes and JSX `{...}` props.
function scanTags(text, isJsx) {
  const tags = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    if (text[i] !== "<") {
      i++;
      continue;
    }
    // Skip HTML comments
    if (text.startsWith("<!--", i)) {
      const end = text.indexOf("-->", i + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    // Skip doctype / processing instructions
    if (text[i + 1] === "!" || text[i + 1] === "?") {
      const end = text.indexOf(">", i + 2);
      i = end === -1 ? n : end + 1;
      continue;
    }
    // Fragment <> or </>
    if (text[i + 1] === ">") {
      tags.push({ kind: "open", name: "", start: i, end: i + 2, selfClosing: false, attrs: [] });
      i += 2;
      continue;
    }
    if (text[i + 1] === "/" && text[i + 2] === ">") {
      tags.push({ kind: "close", name: "", start: i, end: i + 3, selfClosing: false, attrs: [] });
      i += 3;
      continue;
    }
    const closing = text[i + 1] === "/";
    const nameStart = closing ? i + 2 : i + 1;
    if (nameStart >= n || !/[A-Za-z]/.test(text[nameStart])) {
      i++;
      continue;
    }
    // In JSX/TSX, ignore TypeScript generics like useState<string>(...) or Array<T>.
    if (isJsx && !closing && i > 0 && /[A-Za-z0-9_$)\]]/.test(text[i - 1])) {
      i++;
      continue;
    }
    let j = nameStart;
    while (j < n && /[A-Za-z0-9_.:-]/.test(text[j])) j++;
    const rawName = text.slice(nameStart, j);
    // Tag name must be followed by whitespace, /, or >
    if (j < n && !/[\s/>]/.test(text[j])) {
      i++;
      continue;
    }
    const attrStart = j;
    let braceDepth = 0;
    let foundEnd = -1;
    while (j < n) {
      const ch = text[j];
      if (ch === '"' || ch === "'" || (isJsx && ch === "`")) {
        j = skipQuoted(text, j, ch);
        continue;
      }
      if (ch === "{") {
        braceDepth++;
        j++;
        continue;
      }
      if (ch === "}" && braceDepth > 0) {
        braceDepth--;
        j++;
        continue;
      }
      if (ch === ">" && braceDepth === 0) {
        foundEnd = j + 1;
        break;
      }
      j++;
    }
    if (foundEnd === -1) {
      i++;
      continue;
    }
    const beforeGt = text.slice(attrStart, foundEnd - 1);
    const selfClosing = !closing && /\/\s*$/.test(beforeGt);
    const attrSlice = selfClosing ? beforeGt.replace(/\/\s*$/, "") : beforeGt;
    tags.push({
      kind: closing ? "close" : "open",
      name: rawName,
      lowerName: rawName.toLowerCase(),
      start: i,
      end: foundEnd,
      selfClosing,
      attrs: closing ? [] : parseTagAttributes(attrSlice),
    });
    i = foundEnd;
  }
  return tags;
}

function normalizeHandlerName(attrName) {
  if (/^on[A-Z][a-zA-Z0-9]*$/.test(attrName)) return attrName;
  if (HTML_EVENT_ATTRS.has(attrName)) return attrName;
  const vueShort = attrName.match(/^(@[a-z][\w-]*)(?:\.|$)/i);
  if (vueShort) return vueShort[1].toLowerCase();
  const directive = attrName.match(/^((?:v-on|on|x-on):[a-z][\w-]*)(?:\.|$)/i);
  if (directive) return directive[1].toLowerCase();
  return null;
}

function extractSelectorTokens(selector, targetSet) {
  if (!selector || selector.includes("${")) return;
  let rest = selector.replace(
    /\[([A-Za-z_][\w:-]*)(?:\s*([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/g,
    (_, attr, op, dq, sq, bare) => {
      const name = attr.toLowerCase();
      if (op === "=") {
        const val = dq ?? sq ?? (bare ?? "").trim();
        targetSet.add(`[${name}="${val}"]`);
      } else {
        targetSet.add(`[${name}]`);
      }
      return " ";
    },
  );
  for (const m of rest.matchAll(/#([A-Za-z_][\w-]*)/g)) targetSet.add(`#${m[1]}`);
  for (const m of rest.matchAll(/\.([A-Za-z_][\w-]*)/g)) targetSet.add(`.${m[1]}`);
}

function scanScriptText(rawText, acc) {
  const text = stripJsComments(rawText);

  // React Hook Form register("field")
  for (const m of text.matchAll(/\bregister\s*\(\s*(["'])([^"'${}\n]+)\1/g)) {
    const field = m[2].trim();
    if (field) acc.fields.add(field);
  }

  // getElementById("id")
  for (const m of text.matchAll(/\bgetElementById\s*\(\s*(["'])([^"'${}\n]+)\1/g)) {
    const id = m[2].trim();
    if (id) acc.queriedSelectors.add(`#${id}`);
  }

  // getElementsByClassName("a b")
  for (const m of text.matchAll(/\bgetElementsByClassName\s*\(\s*(["'])([^"'${}\n]+)\1/g)) {
    for (const cls of m[2].trim().split(/\s+/)) {
      if (/^[A-Za-z_][\w-]*$/.test(cls)) acc.queriedSelectors.add(`.${cls}`);
    }
  }

  // querySelector / querySelectorAll / closest / matches
  for (const m of text.matchAll(/\b(?:querySelector(?:All)?|closest|matches)\s*\(\s*(["'])([^"'${}\n]+)\1/g)) {
    extractSelectorTokens(m[2], acc.queriedSelectors);
  }

  // Hidden attribute toggling
  if (
    /\.hidden\s*=/.test(text) ||
    /\b(?:setAttribute|removeAttribute|toggleAttribute)\s*\(\s*["']hidden["']/.test(text)
  ) {
    acc.usesHiddenToggle = true;
  }
}

function scanCssText(rawText, acc) {
  const text = stripCssComments(rawText);
  for (const m of text.matchAll(/\[hidden\][^{}]*\{([^{}]*)\}/gi)) {
    if (/\bdisplay\s*:\s*none\b/i.test(m[1])) {
      acc.hasHiddenCssRule = true;
      break;
    }
  }
}

function stripTemplateInterpolations(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    if (text[i] === "{") {
      i = skipBraced(text, i);
      out += " ";
    } else {
      out += text[i++];
    }
  }
  return out;
}

function collectVisibleText(text, tags, isJsx) {
  if (isJsx) {
    let depth = 0;
    let out = "";
    for (let idx = 0; idx < tags.length; idx++) {
      const t = tags[idx];
      if (t.kind === "open" && !t.selfClosing && !VOID_TAGS.has(t.lowerName)) depth++;
      else if (t.kind === "close" && depth > 0) depth--;
      if (depth > 0 && idx + 1 < tags.length) {
        const between = text.slice(t.end, tags[idx + 1].start);
        if (between) out += " " + stripTemplateInterpolations(between);
      }
    }
    return decodeEntities(out);
  }
  // HTML / Vue / Svelte / Astro template: keep everything outside tags.
  let out = "";
  let pos = 0;
  for (const t of tags) {
    if (t.start > pos) out += " " + text.slice(pos, t.start);
    pos = t.end;
  }
  if (pos < text.length) out += " " + text.slice(pos);
  // Strip HTML comments and template interpolations ({{...}} / {...})
  out = out.replace(/<!--[\s\S]*?-->/g, " ");
  out = stripTemplateInterpolations(out);
  return decodeEntities(out);
}

function extractHeadings(text, tags, isJsx, targetSet) {
  const stack = [];
  for (const t of tags) {
    if (t.kind === "open" && /^h[1-6]$/.test(t.lowerName) && !t.selfClosing) {
      stack.push(t);
    } else if (t.kind === "close" && /^h[1-6]$/.test(t.lowerName)) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].lowerName === t.lowerName) {
          const open = stack.splice(k, 1)[0];
          const inner = text.slice(open.end, t.start);
          const innerTags = scanTags(inner, isJsx);
          let plain = "";
          let pos = 0;
          for (const it of innerTags) {
            if (it.start > pos) plain += inner.slice(pos, it.start);
            if (it.lowerName === "br") plain += " ";
            pos = it.end;
          }
          if (pos < inner.length) plain += inner.slice(pos);
          plain = plain.replace(/<!--[\s\S]*?-->/g, " ");
          plain = stripTemplateInterpolations(plain);
          plain = decodeEntities(plain).replace(/\s+/g, " ").trim();
          if (plain) targetSet.add(plain);
          break;
        }
      }
    }
  }
}

function scanMarkupFile(rawText, ext, acc) {
  const isJsx = JSX_EXTS.has(ext);
  let markup = rawText;

  if (ext === ".astro") {
    const fm = markup.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (fm) {
      scanScriptText(fm[1], acc);
      markup = markup.slice(fm[0].length);
    }
  }

  if (!isJsx) {
    // Strip HTML comments before locating script/style blocks.
    markup = markup.replace(/<!--[\s\S]*?-->/g, " ");

    // Extract <script> tags (preserve src attr + scan inline body) and remove body from visible text.
    markup = markup.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrStr, body) => {
      const attrs = parseTagAttributes(attrStr);
      const srcAttr = attrs.find(a => a.name.toLowerCase() === "src");
      if (srcAttr?.isLiteral && srcAttr.value.trim()) acc.scripts.add(srcAttr.value.trim());
      if (body.trim()) scanScriptText(body, acc);
      return " ";
    });

    // Extract <style> blocks and scan CSS.
    markup = markup.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, body) => {
      if (body.trim()) scanCssText(body, acc);
      return " ";
    });

    // For Vue SFCs, focus template markup if <template> is present.
    if (ext === ".vue") {
      const tpl = markup.match(/<template\b[^>]*>([\s\S]*)<\/template>/i);
      if (tpl) markup = tpl[1];
    }
  } else {
    // JSX/TSX contains both JS logic and JSX markup.
    scanScriptText(rawText, acc);
    markup = stripJsComments(rawText);
  }

  const tags = scanTags(markup, isJsx);

  for (const tag of tags) {
    if (tag.kind !== "open") continue;
    const tagName = tag.lowerName;
    const attrs = tag.attrs;

    if (tagName === "form") acc.forms++;

    const typeAttr = attrs.find(a => a.name.toLowerCase() === "type");
    const typeVal = typeAttr?.isLiteral ? typeAttr.value.trim().toLowerCase() : null;
    const nameAttr = attrs.find(a => a.name.toLowerCase() === "name");
    const nameVal = nameAttr?.isLiteral ? nameAttr.value.trim() : null;
    const relAttr = attrs.find(a => a.name.toLowerCase() === "rel");
    const relVal = relAttr?.isLiteral ? relAttr.value.trim().toLowerCase() : null;

    if ((tagName === "button" || tagName === "input") && typeVal === "submit") {
      acc.submitControls++;
    }

    if ((tagName === "input" || tagName === "select" || tagName === "textarea") && nameVal) {
      acc.fields.add(nameVal);
    }

    if (tagName === "input" && typeVal === "hidden" && nameVal) {
      acc.hiddenInputs.add(nameVal);
    }

    const skipLinksOnTag =
      tagName === "animate" ||
      tagName === "set" ||
      (tagName === "link" && relVal !== null && NON_NAV_LINK_RELS.has(relVal));

    for (const attr of attrs) {
      const lowerAttr = attr.name.toLowerCase();

      // DOM attributes lookup (for queriedSelectors verification)
      acc.domAttrs.add(lowerAttr);
      if (attr.isLiteral && attr.value !== null && TRACKED_DOM_ATTR_RE.test(lowerAttr)) {
        acc.domAttrs.add(`${lowerAttr}="${attr.value}"`);
      }

      // Links
      if (!skipLinksOnTag && (lowerAttr === "href" || lowerAttr === "to" || lowerAttr === "action")) {
        if (attr.isLiteral) {
          const val = attr.value.trim();
          if (val && val !== "#") acc.links.add(val);
        }
      }

      // Handlers
      const handler = normalizeHandlerName(attr.name);
      if (handler) {
        acc.handlers.set(handler, (acc.handlers.get(handler) ?? 0) + 1);
      }

      // Test & analytics hooks
      if (HOOK_ATTR_RE.test(attr.name) && attr.isLiteral && attr.value.trim()) {
        acc.hooks.add(`${lowerAttr}="${attr.value.trim()}"`);
      }

      // External scripts (for self-closing or JSX <script src="..." />)
      if (tagName === "script" && lowerAttr === "src" && attr.isLiteral && attr.value.trim()) {
        acc.scripts.add(attr.value.trim());
      }

      // Images
      if (tagName === "img" && lowerAttr === "src" && attr.isLiteral && attr.value.trim()) {
        acc.images.add(attr.value.trim());
      }

      // IDs
      if (lowerAttr === "id" && attr.isLiteral && attr.value.trim()) {
        acc.ids.add(attr.value.trim());
      }

      // Classes
      if ((lowerAttr === "class" || attr.name === "className") && attr.isLiteral) {
        for (const cls of attr.value.trim().split(/\s+/)) {
          if (cls) acc.domClasses.add(cls);
        }
      } else if (attr.name.startsWith("class:")) {
        const cls = attr.name.slice("class:".length);
        if (cls) acc.domClasses.add(cls);
      }
    }
  }

  // Headings
  extractHeadings(markup, tags, isJsx, acc.headings);

  // Visible text -> wordCount & figures
  const visible = collectVisibleText(markup, tags, isJsx);
  const words = visible.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu);
  if (words) acc.wordCount += words.length;

  for (const m of visible.matchAll(FIGURE_RE)) {
    const fig = m[0].replace(/\s+/g, " ").trim();
    if (fig) acc.figures.add(fig);
  }
}

export function scanSources(sources) {
  const acc = {
    filesScanned: 0,
    links: new Set(),
    fields: new Set(),
    hiddenInputs: new Set(),
    forms: 0,
    submitControls: 0,
    handlers: new Map(),
    hooks: new Set(),
    scripts: new Set(),
    queriedSelectors: new Set(),
    usesHiddenToggle: false,
    hasHiddenCssRule: false,
    headings: new Set(),
    figures: new Set(),
    images: new Set(),
    ids: new Set(),
    wordCount: 0,
    domClasses: new Set(),
    domAttrs: new Set(),
  };

  for (const src of sources) {
    const ext = src.ext.toLowerCase();
    if (!EXTENSIONS.has(ext)) continue;
    acc.filesScanned++;
    if (ext === ".css") {
      scanCssText(src.text, acc);
    } else if (MARKUP_EXTS.has(ext)) {
      scanMarkupFile(src.text, ext, acc);
    } else if (SCRIPT_EXTS.has(ext)) {
      scanScriptText(src.text, acc);
    }
  }

  return {
    version: 1,
    filesScanned: acc.filesScanned,
    hard: {
      links: sortedUnique(acc.links),
      fields: sortedUnique(acc.fields),
      hiddenInputs: sortedUnique(acc.hiddenInputs),
      forms: acc.forms,
      submitControls: acc.submitControls,
      handlers: sortedObject(acc.handlers),
      hooks: sortedUnique(acc.hooks),
      scripts: sortedUnique(acc.scripts),
      queriedSelectors: sortedUnique(acc.queriedSelectors),
      hiddenToggleRisk: acc.usesHiddenToggle && !acc.hasHiddenCssRule,
    },
    soft: {
      headings: sortedUnique(acc.headings),
      figures: sortedUnique(acc.figures),
      images: sortedUnique(acc.images),
      ids: sortedUnique(acc.ids),
      wordCount: acc.wordCount,
    },
    dom: {
      classes: sortedUnique(acc.domClasses),
      attrs: sortedUnique(acc.domAttrs),
    },
  };
}

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  entries.sort((a, b) => cmpAscii(a.name, b.name));
  for (const e of entries) {
    if (e.isSymbolicLink()) continue;
    const full = join(dir, e.name);
    let st;
    try {
      st = lstatSync(full);
    } catch {
      continue;
    }
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) yield* walk(full);
    } else if (st.isFile()) {
      yield { path: full, size: st.size };
    }
  }
}

export function scanFiles(paths) {
  const sources = [];
  const seen = new Set();

  for (const root of paths) {
    let st;
    try {
      st = lstatSync(root);
    } catch {
      throw new InputError(`No such file or directory: ${root}`);
    }
    if (st.isSymbolicLink()) continue;

    const candidates = st.isDirectory()
      ? walk(root)
      : st.isFile()
        ? [{ path: root, size: st.size }]
        : [];

    for (const file of candidates) {
      if (seen.has(file.path)) continue;
      seen.add(file.path);
      if (file.size > MAX_BYTES) continue;
      if (/\.d\.ts$/i.test(file.path)) continue;
      const ext = extname(file.path).toLowerCase();
      if (!EXTENSIONS.has(ext)) continue;
      try {
        sources.push({ path: file.path, ext, text: readFileSync(file.path, "utf8") });
      } catch {
        // Ignore unreadable files
      }
    }
  }

  return scanSources(sources);
}

function loadSnapshot(filePath) {
  let st;
  try {
    st = lstatSync(filePath);
  } catch {
    throw new InputError(`Snapshot file not found: ${filePath}`);
  }
  if (!st.isFile() || st.isSymbolicLink()) {
    throw new InputError(`Snapshot path must be a regular file: ${filePath}`);
  }
  let data;
  try {
    data = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (e) {
    throw new InputError(`Invalid JSON in ${filePath}: ${e.message}`);
  }
  if (!data || typeof data !== "object" || !data.hard || !data.soft) {
    throw new InputError(`Invalid snapshot format in ${filePath}: expected { hard, soft }.`);
  }
  return data;
}

function selectorExistsInDom(selector, after) {
  if (selector.startsWith("#")) {
    const id = selector.slice(1);
    return new Set(after.soft?.ids ?? []).has(id);
  }
  if (selector.startsWith(".")) {
    const cls = selector.slice(1);
    return new Set(after.dom?.classes ?? []).has(cls);
  }
  if (selector.startsWith("[") && selector.endsWith("]")) {
    const inner = selector.slice(1, -1).toLowerCase();
    const attrs = new Set(after.dom?.attrs ?? []);
    return attrs.has(inner);
  }
  return true;
}

function missingItems(beforeList = [], afterList = []) {
  const afterSet = new Set(afterList);
  return beforeList.filter(item => !afterSet.has(item));
}

export function compareInventories(before, after) {
  const hardFailures = [];
  const softWarnings = [];
  const notes = [];

  // Hard parity checks
  for (const link of missingItems(before.hard?.links, after.hard?.links)) {
    hardFailures.push(`Missing link: ${link}`);
  }
  for (const field of missingItems(before.hard?.fields, after.hard?.fields)) {
    hardFailures.push(`Missing form field: ${field}`);
  }
  for (const hidden of missingItems(before.hard?.hiddenInputs, after.hard?.hiddenInputs)) {
    hardFailures.push(`Missing hidden input: ${hidden}`);
  }
  const beforeForms = before.hard?.forms ?? 0;
  const afterForms = after.hard?.forms ?? 0;
  if (afterForms < beforeForms) {
    hardFailures.push(`Form count decreased: ${beforeForms} -> ${afterForms}`);
  }
  const beforeSubmits = before.hard?.submitControls ?? 0;
  const afterSubmits = after.hard?.submitControls ?? 0;
  if (afterSubmits < beforeSubmits) {
    hardFailures.push(`Submit control count decreased: ${beforeSubmits} -> ${afterSubmits}`);
  }
  const beforeHandlers = before.hard?.handlers ?? {};
  const afterHandlers = after.hard?.handlers ?? {};
  for (const name of Object.keys(beforeHandlers).sort(cmpAscii)) {
    const bCount = beforeHandlers[name] ?? 0;
    const aCount = afterHandlers[name] ?? 0;
    if (aCount < bCount) {
      hardFailures.push(`Event handler "${name}" count decreased: ${bCount} -> ${aCount}`);
    }
  }
  for (const hook of missingItems(before.hard?.hooks, after.hard?.hooks)) {
    hardFailures.push(`Missing test/analytics hook: ${hook}`);
  }
  for (const script of missingItems(before.hard?.scripts, after.hard?.scripts)) {
    hardFailures.push(`Missing script: ${script}`);
  }

  // Verify queried selectors still resolve in after markup/attributes
  const queried = sortedUnique([
    ...(before.hard?.queriedSelectors ?? []),
    ...(after.hard?.queriedSelectors ?? []),
  ]);
  for (const sel of queried) {
    if (!selectorExistsInDom(sel, after)) {
      hardFailures.push(`Missing JS-queried selector target in after markup: ${sel}`);
    }
  }

  // Hidden toggle risk warning / note
  const hiddenToggleRisk = Boolean(after.hard?.hiddenToggleRisk);
  if (hiddenToggleRisk) {
    notes.push(
      "hiddenToggleRisk: scripts toggle .hidden / hidden attribute without a [hidden] { display: none } rule in scanned CSS.",
    );
  }

  // Soft parity checks
  for (const heading of missingItems(before.soft?.headings, after.soft?.headings)) {
    softWarnings.push(`Missing heading: ${heading}`);
  }
  for (const figure of missingItems(before.soft?.figures, after.soft?.figures)) {
    softWarnings.push(`Missing figure: ${figure}`);
  }
  for (const img of missingItems(before.soft?.images, after.soft?.images)) {
    softWarnings.push(`Missing image: ${img}`);
  }
  for (const id of missingItems(before.soft?.ids, after.soft?.ids)) {
    softWarnings.push(`Missing id: ${id}`);
  }
  const beforeWords = before.soft?.wordCount ?? 0;
  const afterWords = after.soft?.wordCount ?? 0;
  if (beforeWords >= 20 && afterWords < beforeWords * 0.6) {
    const dropPct = Math.round(((beforeWords - afterWords) / beforeWords) * 100);
    softWarnings.push(`Visible word count dropped >40%: ${beforeWords} -> ${afterWords} (-${dropPct}%)`);
  }

  const ok = hardFailures.length === 0;
  const strictOk = ok && softWarnings.length === 0;

  return {
    ok,
    strictOk,
    hardFailures,
    softWarnings,
    notes,
    hiddenToggleRisk,
    before: { filesScanned: before.filesScanned ?? 0, wordCount: beforeWords },
    after: { filesScanned: after.filesScanned ?? 0, wordCount: afterWords },
  };
}

function formatCompareReport(report, strictSoft) {
  const passed = strictSoft ? report.strictOk : report.ok;
  const status = passed
    ? report.softWarnings.length > 0 || report.notes.length > 0
      ? "PASS (with warnings/notes)"
      : "PASS"
    : "FAIL";
  const lines = [`Redesign parity: ${status}`];

  lines.push(
    report.hardFailures.length === 0
      ? "  Hard parity: OK"
      : `  Hard parity: ${report.hardFailures.length} regression(s)`,
  );
  for (const f of report.hardFailures) lines.push(`    - ${f}`);

  lines.push(
    report.softWarnings.length === 0
      ? "  Soft parity: OK"
      : `  Soft parity: ${report.softWarnings.length} warning(s)`,
  );
  for (const w of report.softWarnings) lines.push(`    - ${w}`);

  if (report.notes.length > 0) {
    lines.push("  Notes:");
    for (const n of report.notes) lines.push(`    - ${n}`);
  }

  return lines.join("\n");
}

function main() {
  try {
    const args = parseArgs(argv.slice(2));
    if (args.help) {
      console.log(HELP);
      return 0;
    }
    if (!args.mode) {
      throw new InputError("Specify --snapshot or --compare. See --help.");
    }

    if (args.mode === "snapshot") {
      if (args.strictSoft || args.json) {
        throw new InputError("--json and --strict-soft are only valid with --compare.");
      }
      if (args.paths.length === 0) {
        throw new InputError("--snapshot requires at least one file or directory.");
      }
      const snapshot = scanFiles(args.paths);
      const serialized = JSON.stringify(snapshot, null, 2) + "\n";
      if (args.outPath) {
        writeFileSync(args.outPath, serialized, "utf8");
      } else {
        process.stdout.write(serialized);
      }
      return 0;
    }

    // --compare
    if (args.outPath) {
      throw new InputError("--out is only valid with --snapshot.");
    }
    if (args.paths.length === 0) {
      throw new InputError("--compare requires at least one after file, directory, or JSON snapshot.");
    }

    const before = loadSnapshot(args.beforePath);
    const after =
      args.paths.length === 1 && args.paths[0].toLowerCase().endsWith(".json")
        ? loadSnapshot(args.paths[0])
        : scanFiles(args.paths);

    const report = compareInventories(before, after);
    if (args.json) {
      process.stdout.write(JSON.stringify(report, null, 2) + "\n");
    } else {
      console.log(formatCompareReport(report, args.strictSoft));
    }

    const passed = args.strictSoft ? report.strictOk : report.ok;
    return passed ? 0 : 1;
  } catch (e) {
    if (!(e instanceof InputError)) throw e;
    console.error(e.message);
    return 2;
  }
}

// Run only as a script; importing the file (for tests) has no side effects.
if (argv[1] && import.meta.url === pathToFileURL(realpathSync(argv[1])).href) exit(main());

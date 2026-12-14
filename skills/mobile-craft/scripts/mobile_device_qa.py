#!/usr/bin/env python3
"""Zero-dependency iOS Simulator / Android Emulator QA capture, tree auditor and HTML report builder.

Subcommands:
  env         Read-only check of local xcrun simctl, adb, maestro and agent-device availability.
  audit-tree  Offline deterministic audit of Android UIAutomator XML or Maestro/iOS hierarchy JSON
              (px->dp density conversion, sub-44pt/48dp targets, unlabeled interactive controls with
              subtree text inspection, clipped nodes, sibling overlap, safe-area intrusion, and
              default-vs-large-text content-loss diff).
  capture     Clear stale captures (with --clean), toggle appearance/font-scale with automatic
              restoration in finally, validate PNG header, dump hierarchy when a provider exists
              (never faking iOS coverage), run audit-tree and update manifest.json.
  report      Build a zero-CDN, HTML-escaped local review.html matrix from a captures directory.

Exit codes: 0 = pass, 1 = audit findings present, 2 = bad input / runtime error.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
import html
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET


BOUNDS_RE = re.compile(r"\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]")
PNG_SIG = b"\x89PNG\r\n\x1a\n"
MIN_TARGET = {"ios": 44.0, "android": 48.0}
SYSTEM_UI_PACKAGES = frozenset({"com.android.systemui"})
INTERACTIVE_IOS_TRAITS = frozenset({
    "button", "link", "switch", "toggle", "tab", "textfield", "searchfield",
    "adjustable", "menuitem", "checkbox", "radio", "slider",
})


@dataclass
class Node:
    node_id: str
    kind: str
    left: float
    top: float
    right: float
    bottom: float
    interactive: bool
    text: str
    label: str
    package: str
    visible: bool
    children: list["Node"]

    @property
    def width(self) -> float:
        return max(0.0, self.right - self.left)

    @property
    def height(self) -> float:
        return max(0.0, self.bottom - self.top)

    @property
    def own_accessible_name(self) -> str:
        return (self.label or self.text).strip()

    def subtree_accessible_name(self) -> str:
        if self.own_accessible_name:
            return self.own_accessible_name
        parts = []
        for child in self.children:
            name = child.subtree_accessible_name()
            if name:
                parts.append(name)
        return " ".join(parts).strip()


def validate_png(path: Path) -> tuple[bool, tuple[int, int] | None, str | None]:
    """Verify file starts with PNG signature and has valid non-zero IHDR dimensions."""
    try:
        data = path.read_bytes()
    except OSError as exc:
        return False, None, f"unreadable file: {exc}"
    if len(data) < 24 or not data.startswith(PNG_SIG):
        return False, None, "invalid or truncated PNG header"
    if data[12:16] != b"IHDR":
        return False, None, "missing PNG IHDR chunk"
    width, height = struct.unpack(">II", data[16:24])
    if width <= 0 or height <= 0:
        return False, None, f"zero PNG dimensions ({width}x{height})"
    return True, (width, height), None


def parse_viewport(raw: str | None) -> tuple[float, float] | None:
    if not raw:
        return None
    m = re.match(r"^\s*(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)\s*$", raw.lower())
    if not m:
        raise ValueError(f"invalid viewport {raw!r}; expected WxH (e.g. 390x844)")
    return float(m.group(1)), float(m.group(2))


def parse_uiautomator_xml(xml_text: str, density: float) -> tuple[list[Node], dict]:
    root = ET.fromstring(xml_text)
    scale = density if density > 0 else 1.0
    counter = [0]
    system_bars = {"top": 0.0, "bottom_y": None}

    def build(elem: ET.Element) -> Node | None:
        if elem.tag != "node":
            return None
        counter[0] += 1
        bounds = elem.attrib.get("bounds", "")
        m = BOUNDS_RE.match(bounds)
        l = t = r = b = 0.0
        if m:
            l, t, r, b = (int(m.group(i)) / scale for i in range(1, 5))
        pkg = elem.attrib.get("package", "")
        res_id = elem.attrib.get("resource-id", "")
        cls = elem.attrib.get("class", "node")
        clickable = elem.attrib.get("clickable", "false").lower() == "true"
        checkable = elem.attrib.get("checkable", "false").lower() == "true"
        enabled = elem.attrib.get("enabled", "true").lower() == "true"
        text = elem.attrib.get("text", "").strip()
        desc = elem.attrib.get("content-desc", "").strip()

        if pkg in SYSTEM_UI_PACKAGES:
            if "statusBar" in res_id or (t == 0 and 0 < b <= 80):
                system_bars["top"] = max(system_bars["top"], b)
            elif "navigationBar" in res_id:
                system_bars["bottom_y"] = t if system_bars["bottom_y"] is None else min(system_bars["bottom_y"], t)

        kids = [c for child in elem if (c := build(child)) is not None]
        node_id = res_id or f"{cls.split('.')[-1]}#{counter[0]}"
        return Node(
            node_id=node_id,
            kind=cls.split(".")[-1],
            left=round(l, 2),
            top=round(t, 2),
            right=round(r, 2),
            bottom=round(b, 2),
            interactive=(clickable or checkable) and enabled,
            text=text,
            label=desc,
            package=pkg,
            visible=(r > l and b > t),
            children=kids,
        )

    roots = [n for child in root if (n := build(child)) is not None]
    return roots, system_bars


def _parse_json_bounds(obj: dict, scale: float) -> tuple[float, float, float, float]:
    attrs = obj.get("attributes") if isinstance(obj.get("attributes"), dict) else {}
    raw_bounds = obj.get("bounds") or attrs.get("bounds")
    if isinstance(raw_bounds, str):
        m = BOUNDS_RE.match(raw_bounds)
        if m:
            return tuple(round(int(m.group(i)) / scale, 2) for i in range(1, 5))  # type: ignore[return-value]
    if isinstance(raw_bounds, dict):
        if "left" in raw_bounds and "right" in raw_bounds:
            return (
                round(float(raw_bounds["left"]) / scale, 2),
                round(float(raw_bounds["top"]) / scale, 2),
                round(float(raw_bounds["right"]) / scale, 2),
                round(float(raw_bounds["bottom"]) / scale, 2),
            )
        if "x" in raw_bounds and "width" in raw_bounds:
            x, y = float(raw_bounds["x"]) / scale, float(raw_bounds["y"]) / scale
            w, h = float(raw_bounds["width"]) / scale, float(raw_bounds["height"]) / scale
            return (round(x, 2), round(y, 2), round(x + w, 2), round(y + h, 2))
    frame = obj.get("frame") or attrs.get("frame")
    if isinstance(frame, dict) and "x" in frame and "width" in frame:
        x, y = float(frame["x"]) / scale, float(frame["y"]) / scale
        w, h = float(frame["width"]) / scale, float(frame["height"]) / scale
        return (round(x, 2), round(y, 2), round(x + w, 2), round(y + h, 2))
    return (0.0, 0.0, 0.0, 0.0)


def parse_hierarchy_json(json_text: str, scale: float = 1.0) -> list[Node]:
    data = json.loads(json_text)
    counter = [0]

    def build(obj: dict) -> Node:
        counter[0] += 1
        attrs = obj.get("attributes") if isinstance(obj.get("attributes"), dict) else {}
        l, t, r, b = _parse_json_bounds(obj, scale)
        role = str(obj.get("type") or obj.get("role") or attrs.get("type") or attrs.get("class") or "element")
        role_low = role.lower()
        traits = {str(x).lower() for x in (obj.get("traits") or attrs.get("traits") or [])}
        clickable = (
            str(obj.get("clickable", attrs.get("clickable", ""))).lower() == "true"
            or bool(obj.get("interactive"))
            or any(tr in role_low for tr in INTERACTIVE_IOS_TRAITS)
            or bool(traits & INTERACTIVE_IOS_TRAITS)
        )
        enabled = str(obj.get("enabled", attrs.get("enabled", "true"))).lower() != "false"
        text = str(obj.get("text") or attrs.get("text") or attrs.get("value") or "").strip()
        label = str(
            obj.get("accessibilityLabel")
            or obj.get("label")
            or attrs.get("accessibilityText")
            or attrs.get("accessibilityLabel")
            or attrs.get("content-desc")
            or ""
        ).strip()
        node_id = str(
            obj.get("id")
            or obj.get("testID")
            or attrs.get("resource-id")
            or attrs.get("accessibilityIdentifier")
            or f"{role}#{counter[0]}"
        )
        pkg = str(obj.get("package") or attrs.get("package") or "")
        raw_kids = obj.get("children") or []
        kids = [build(k) for k in raw_kids if isinstance(k, dict)]
        return Node(
            node_id=node_id,
            kind=role,
            left=l, top=t, right=r, bottom=b,
            interactive=clickable and enabled,
            text=text,
            label=label,
            package=pkg,
            visible=(r > l and b > t),
            children=kids,
        )

    if isinstance(data, list):
        return [build(item) for item in data if isinstance(item, dict)]
    if isinstance(data, dict):
        return [build(data)]
    raise ValueError("hierarchy JSON must be an object or array")


def load_tree(path: Path, platform: str, density: float | None) -> tuple[list[Node], dict, list[str]]:
    text = path.read_text(encoding="utf-8")
    warnings: list[str] = []
    if text.lstrip().startswith("<"):
        if platform == "android" and density is None:
            warnings.append("Android UIAutomator XML audited without --density; assuming 1.0 (pass device density for accurate dp checks)")
        roots, sys_bars = parse_uiautomator_xml(text, density or 1.0)
        return roots, sys_bars, warnings
    roots = parse_hierarchy_json(text, density or 1.0)
    return roots, {"top": 0.0, "bottom_y": None}, warnings


def overlap_ratio(a: Node, b: Node) -> float:
    w = max(0.0, min(a.right, b.right) - max(a.left, b.left))
    h = max(0.0, min(a.bottom, b.bottom) - max(a.top, b.top))
    inter = w * h
    if inter <= 0:
        return 0.0
    smaller = min(a.width * a.height, b.width * b.height)
    return (inter / smaller) if smaller > 0 else 0.0


def audit_tree_nodes(
    roots: list[Node],
    platform: str,
    viewport: tuple[float, float] | None = None,
    safe_top: float = 0.0,
    safe_bottom: float = 0.0,
    system_bars: dict | None = None,
    default_roots: list[Node] | None = None,
    warnings: list[str] | None = None,
) -> dict:
    min_dim = MIN_TARGET[platform]
    unit = "pt" if platform == "ios" else "dp"
    findings: list[dict] = []
    out_warnings = list(warnings or [])

    eff_safe_top = max(safe_top, float((system_bars or {}).get("top") or 0.0))
    eff_safe_bottom = safe_bottom
    if viewport and (system_bars or {}).get("bottom_y") is not None:
        inferred_bottom = max(0.0, viewport[1] - float(system_bars["bottom_y"]))
        eff_safe_bottom = max(eff_safe_bottom, inferred_bottom)

    # Walk tree tracking ancestor relationships to avoid ancestor-child overlap false positives.
    all_nodes: list[tuple[Node, set[int]]] = []

    def walk(node: Node, ancestors: set[int]) -> None:
        if node.package in SYSTEM_UI_PACKAGES:
            return
        nid = id(node)
        all_nodes.append((node, set(ancestors)))
        next_anc = ancestors | {nid}
        for child in node.children:
            walk(child, next_anc)

    for root in roots:
        walk(root, set())

    app_visible = [(n, anc) for n, anc in all_nodes if n.visible]
    interactive_count = 0

    for node, _ in app_visible:
        if node.interactive:
            interactive_count += 1
            if node.width < min_dim - 0.5 or node.height < min_dim - 0.5:
                findings.append({
                    "kind": "target_too_small",
                    "severity": "FAIL",
                    "node": node.node_id,
                    "size": f"{node.width}x{node.height}{unit}",
                    "message": f"{node.node_id} is {node.width}x{node.height}{unit} (minimum {min_dim}{unit} on {platform})",
                })
            if not node.subtree_accessible_name():
                findings.append({
                    "kind": "unlabeled_interactive",
                    "severity": "FAIL",
                    "node": node.node_id,
                    "message": f"interactive {node.node_id} ({node.kind}) has no accessible label or subtree text",
                })
            if eff_safe_top > 0 and node.top < eff_safe_top - 0.5:
                findings.append({
                    "kind": "safe_area_intrusion",
                    "severity": "FAIL",
                    "node": node.node_id,
                    "message": f"interactive {node.node_id} intrudes into top safe area (top={node.top}{unit} < {eff_safe_top}{unit})",
                })
            if viewport and eff_safe_bottom > 0 and node.bottom > (viewport[1] - eff_safe_bottom) + 0.5:
                findings.append({
                    "kind": "safe_area_intrusion",
                    "severity": "FAIL",
                    "node": node.node_id,
                    "message": f"interactive {node.node_id} intrudes into bottom safe area (bottom={node.bottom}{unit} > {round(viewport[1] - eff_safe_bottom, 2)}{unit})",
                })

        if viewport and (node.interactive or node.own_accessible_name):
            vw, vh = viewport
            if node.left < -1.0 or node.right > vw + 1.0 or node.top < -1.0 or node.bottom > vh + 1.0:
                findings.append({
                    "kind": "clipped_or_offscreen",
                    "severity": "FAIL",
                    "node": node.node_id,
                    "message": f"{node.node_id} extends outside {vw}x{vh}{unit} viewport ([{node.left},{node.top}]-[{node.right},{node.bottom}])",
                })

    # Sibling/non-ancestor overlap check on leaf text/interactive elements.
    leaf_items = [
        (n, anc) for n, anc in app_visible
        if (n.interactive and not any(c.interactive for c in n.children)) or (n.own_accessible_name and not n.children)
    ]
    for i in range(len(leaf_items)):
        a, anc_a = leaf_items[i]
        for j in range(i + 1, len(leaf_items)):
            b, anc_b = leaf_items[j]
            if id(a) in anc_b or id(b) in anc_a:
                continue
            ratio = overlap_ratio(a, b)
            if ratio >= 0.25:
                findings.append({
                    "kind": "text_overlap",
                    "severity": "FAIL",
                    "node": f"{a.node_id} <-> {b.node_id}",
                    "overlapRatio": round(ratio, 2),
                    "message": f"{a.node_id} and {b.node_id} overlap by {round(ratio * 100)}%",
                })

    # Optional default vs large-text content-loss diff.
    if default_roots is not None:
        def collect_names(node_list: list[Node]) -> set[str]:
            names: set[str] = set()
            stack = list(node_list)
            while stack:
                cur = stack.pop()
                if cur.package in SYSTEM_UI_PACKAGES:
                    continue
                if cur.visible and cur.interactive:
                    nm = cur.subtree_accessible_name()
                    if nm:
                        names.add(nm)
                stack.extend(cur.children)
            return names

        default_names = collect_names(default_roots)
        current_names = collect_names(roots)
        missing = sorted(default_names - current_names)
        for name in missing:
            findings.append({
                "kind": "large_text_content_loss",
                "severity": "FAIL",
                "node": name,
                "message": f'interactive control "{name}" visible at default text size is missing or off-screen at large text',
            })

    return {
        "ok": len(findings) == 0,
        "platform": platform,
        "unit": unit,
        "visibleNodes": len(app_visible),
        "interactiveCount": interactive_count,
        "findings": findings,
        "warnings": out_warnings,
    }


def _run_cmd(cmd: list[str], timeout: int = 15) -> tuple[int, str, str]:
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)
        return res.returncode, res.stdout.strip(), res.stderr.strip()
    except (OSError, subprocess.TimeoutExpired) as exc:
        return 1, "", str(exc)


def run_env() -> dict:
    tools = {
        "xcrun": shutil.which("xcrun") is not None,
        "adb": shutil.which("adb") is not None,
        "maestro": shutil.which("maestro") is not None,
        "agent-device": shutil.which("agent-device") is not None,
    }
    ios_booted: list[dict] = []
    if tools["xcrun"]:
        code, out, _ = _run_cmd(["xcrun", "simctl", "list", "devices", "booted", "-j"])
        if code == 0 and out:
            try:
                data = json.loads(out)
                for runtime, devs in (data.get("devices") or {}).items():
                    for dev in devs:
                        if dev.get("state") == "Booted":
                            ios_booted.append({"udid": dev.get("udid"), "name": dev.get("name"), "runtime": runtime})
            except ValueError:
                pass
    android_devices: list[str] = []
    if tools["adb"]:
        code, out, _ = _run_cmd(["adb", "devices"])
        if code == 0:
            for line in out.splitlines()[1:]:
                parts = line.split()
                if len(parts) >= 2 and parts[1] == "device":
                    android_devices.append(parts[0])
    return {
        "ok": True,
        "tools": tools,
        "iosBootedSimulators": ios_booted,
        "androidDevices": android_devices,
        "iosHierarchyProvider": "maestro" if tools["maestro"] else ("agent-device" if tools["agent-device"] else None),
    }


def run_capture(args: argparse.Namespace) -> dict:
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_name = re.sub(r"[^a-zA-Z0-9._-]+", "-", args.name).strip("-") or "screen"
    slug = f"{safe_name}-{args.platform}-{args.appearance or 'default'}-{args.font_scale or 'default'}"
    png_path = out_dir / f"{slug}.png"
    tree_path = out_dir / f"{slug}.tree.{'json' if args.platform == 'ios' else 'xml'}"

    if args.clean:
        for stale in (png_path, tree_path):
            if stale.exists():
                stale.unlink()

    manifest_path = out_dir / "manifest.json"
    manifest = {"captures": []}
    if manifest_path.is_file():
        try:
            loaded = json.loads(manifest_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict) and isinstance(loaded.get("captures"), list):
                manifest = loaded
        except ValueError:
            pass

    tree_audit: dict | str = "not_checked"
    density: float | None = None
    viewport_tuple: tuple[float, float] | None = None

    if args.platform == "ios":
        if not shutil.which("xcrun"):
            raise RuntimeError("xcrun not found; iOS Simulator capture requires Xcode command-line tools on macOS")
        udid = args.udid or "booted"
        try:
            if args.appearance:
                _run_cmd(["xcrun", "simctl", "ui", udid, "appearance", args.appearance])
            if args.font_scale:
                _run_cmd(["xcrun", "simctl", "ui", udid, "content_size", args.font_scale])
            if args.status_bar:
                _run_cmd(["xcrun", "simctl", "status_bar", udid, "override", "--time", "9:41", "--batteryState", "charged", "--batteryLevel", "100"])
            code, _, err = _run_cmd(["xcrun", "simctl", "io", udid, "screenshot", str(png_path)])
            if code != 0:
                raise RuntimeError(f"simctl screenshot failed: {err}")

            if args.tree_input:
                roots, sys_bars, warns = load_tree(Path(args.tree_input), "ios", 1.0)
                tree_audit = audit_tree_nodes(roots, "ios", warnings=warns, system_bars=sys_bars)
            elif shutil.which("maestro"):
                m_code, m_out, _ = _run_cmd(["maestro", "hierarchy"], timeout=20)
                if m_code == 0 and m_out.lstrip().startswith("{"):
                    tree_path.write_text(m_out, encoding="utf-8")
                    roots, sys_bars, warns = load_tree(tree_path, "ios", 1.0)
                    tree_audit = audit_tree_nodes(roots, "ios", warnings=warns, system_bars=sys_bars)
                else:
                    tree_audit = "not_checked (maestro hierarchy did not return JSON)"
            else:
                tree_audit = "not_checked (no iOS hierarchy provider; install maestro or pass --tree-input)"
        finally:
            if args.font_scale:
                _run_cmd(["xcrun", "simctl", "ui", udid, "content_size", "large"])
            if args.status_bar:
                _run_cmd(["xcrun", "simctl", "status_bar", udid, "clear"])
    else:
        if not shutil.which("adb"):
            raise RuntimeError("adb not found; Android Emulator capture requires Android platform-tools")
        adb_base = ["adb"] + (["-s", args.udid] if args.udid else [])
        _, prev_scale, _ = _run_cmd(adb_base + ["shell", "settings", "get", "system", "font_scale"])
        _, prev_night, _ = _run_cmd(adb_base + ["shell", "cmd", "uimode", "night"])
        _, wm_density, _ = _run_cmd(adb_base + ["shell", "wm", "density"])
        m_den = re.search(r"(\d+)\s*$", wm_density)
        density = (int(m_den.group(1)) / 160.0) if m_den else 1.0
        _, wm_size, _ = _run_cmd(adb_base + ["shell", "wm", "size"])
        m_sz = re.search(r"(\d+)x(\d+)\s*$", wm_size)
        if m_sz:
            viewport_tuple = (round(int(m_sz.group(1)) / density, 2), round(int(m_sz.group(2)) / density, 2))
        try:
            if args.appearance:
                _run_cmd(adb_base + ["shell", "cmd", "uimode", "night", "yes" if args.appearance == "dark" else "no"])
            if args.font_scale:
                _run_cmd(adb_base + ["shell", "settings", "put", "system", "font_scale", args.font_scale])
            raw_png = subprocess.run(adb_base + ["exec-out", "screencap", "-p"], capture_output=True, timeout=15, check=False)
            if raw_png.returncode != 0:
                raise RuntimeError(f"adb screencap failed: {raw_png.stderr.decode(errors='replace')}")
            png_path.write_bytes(raw_png.stdout)

            if args.tree_input:
                roots, sys_bars, warns = load_tree(Path(args.tree_input), "android", density)
                tree_audit = audit_tree_nodes(roots, "android", viewport=viewport_tuple, system_bars=sys_bars, warnings=warns)
            else:
                _run_cmd(adb_base + ["shell", "uiautomator", "dump", "/sdcard/window_dump.xml"])
                d_code, xml_out, _ = _run_cmd(adb_base + ["exec-out", "cat", "/sdcard/window_dump.xml"])
                if d_code == 0 and xml_out.lstrip().startswith("<"):
                    tree_path.write_text(xml_out, encoding="utf-8")
                    roots, sys_bars, warns = load_tree(tree_path, "android", density)
                    tree_audit = audit_tree_nodes(roots, "android", viewport=viewport_tuple, system_bars=sys_bars, warnings=warns)
                else:
                    tree_audit = "not_checked (uiautomator dump unavailable)"
        finally:
            if args.font_scale and prev_scale and prev_scale != "null":
                _run_cmd(adb_base + ["shell", "settings", "put", "system", "font_scale", prev_scale])
            if args.appearance and prev_night:
                rest = "yes" if "yes" in prev_night.lower() else "no"
                _run_cmd(adb_base + ["shell", "cmd", "uimode", "night", rest])

    valid_png, dims, png_err = validate_png(png_path)
    if not valid_png:
        raise RuntimeError(f"captured PNG invalid ({png_path.name}): {png_err}")

    entry = {
        "name": args.name,
        "platform": args.platform,
        "appearance": args.appearance or "default",
        "fontScale": args.font_scale or "default",
        "image": png_path.name,
        "dimensions": list(dims) if dims else None,
        "density": density,
        "treeAudit": tree_audit,
    }
    manifest["captures"] = [c for c in manifest["captures"] if c.get("image") != png_path.name] + [entry]
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    ok = isinstance(tree_audit, dict) and tree_audit.get("ok", True) or isinstance(tree_audit, str)
    return {"ok": ok, "capture": entry, "manifest": str(manifest_path)}


def build_report_html(captures_dir: Path, title: str) -> str:
    manifest_path = captures_dir / "manifest.json"
    captures: list[dict] = []
    if manifest_path.is_file():
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        captures = list(data.get("captures") or [])
    else:
        for png in sorted(captures_dir.glob("*.png")):
            valid, dims, _ = validate_png(png)
            if valid:
                captures.append({
                    "name": png.stem,
                    "platform": "unknown",
                    "appearance": "default",
                    "fontScale": "default",
                    "image": png.name,
                    "dimensions": list(dims) if dims else None,
                    "treeAudit": "not_checked",
                })

    cards = []
    for cap in captures:
        raw_img = str(cap.get("image") or "")
        img_name = Path(raw_img).name
        if not img_name or img_name != raw_img or ".." in raw_img:
            continue
        name = html.escape(str(cap.get("name", img_name)))
        plat = html.escape(str(cap.get("platform", "unknown")))
        app = html.escape(str(cap.get("appearance", "default")))
        fscale = html.escape(str(cap.get("fontScale", "default")))
        dims = cap.get("dimensions")
        dims_str = f"{dims[0]}×{dims[1]}" if isinstance(dims, list) and len(dims) == 2 else "unknown"
        audit = cap.get("treeAudit")
        if isinstance(audit, dict):
            n_fail = len(audit.get("findings") or [])
            badge_cls = "pass" if audit.get("ok") else "fail"
            badge_txt = "PASS" if audit.get("ok") else f"FAIL ({n_fail})"
            findings_html = "".join(
                f"<li><strong>{html.escape(str(f.get('kind', '')))}</strong>: {html.escape(str(f.get('message', '')))}</li>"
                for f in (audit.get("findings") or [])
            )
            details = f"<ul class='findings'>{findings_html}</ul>" if findings_html else "<p class='muted'>0 hierarchy findings</p>"
        else:
            badge_cls = "warn"
            badge_txt = "NOT CHECKED"
            details = f"<p class='muted'>{html.escape(str(audit or 'not_checked'))}</p>"

        img_esc = html.escape(img_name)
        cards.append(
            f"<article class='card'>"
            f"<header><h2>{name}</h2><span class='badge {badge_cls}'>{badge_txt}</span></header>"
            f"<div class='meta'>{plat} · {app} · text: {fscale} · {html.escape(dims_str)}</div>"
            f"<a href='{img_esc}' target='_blank' rel='noopener'><img src='{img_esc}' alt='{name} ({plat})' loading='lazy'></a>"
            f"{details}</article>"
        )

    body_html = "\n".join(cards) if cards else "<p class='muted'>No captures found in manifest.json or directory.</p>"
    safe_title = html.escape(title)
    return (
        "<!doctype html>\n<html lang='en'>\n<head>\n<meta charset='utf-8'>\n"
        f"<title>{safe_title}</title>\n"
        "<style>"
        "body{font-family:system-ui,-apple-system,sans-serif;margin:24px;background:#0f1115;color:#eef1f6}"
        "h1{font-size:20px;margin:0 0 16px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}"
        ".card{background:#181c24;border:1px solid #2a3140;border-radius:10px;padding:12px}"
        ".card header{display:flex;justify-content:space-between;align-items:center;gap:8px}"
        ".card h2{font-size:15px;margin:0}.meta{font-size:12px;color:#9aa4b5;margin:4px 0 10px}"
        ".card img{width:100%;height:auto;border-radius:6px;border:1px solid #2a3140;display:block}"
        ".badge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px}"
        ".pass{background:#134e2a;color:#9ef0b8}.fail{background:#5c1922;color:#ffb3bc}.warn{background:#4d3b12;color:#ffe08a}"
        ".findings{margin:10px 0 0;padding-left:18px;font-size:12px;color:#ffb3bc}.muted{font-size:12px;color:#9aa4b5;margin:10px 0 0}"
        "</style>\n</head>\n<body>\n"
        f"<h1>{safe_title}</h1>\n<section class='grid'>\n{body_html}\n</section>\n</body>\n</html>\n"
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Mobile Simulator/Emulator QA capture, hierarchy auditor and HTML report.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_env = sub.add_parser("env", help="List available local mobile QA tools and booted simulators/emulators.")
    p_env.add_argument("--json", action="store_true")

    p_audit = sub.add_parser("audit-tree", help="Audit an Android UIAutomator XML or Maestro/iOS JSON hierarchy dump.")
    p_audit.add_argument("--input", required=True, help="Path to XML or JSON hierarchy dump.")
    p_audit.add_argument("--platform", choices=["ios", "android"], required=True)
    p_audit.add_argument("--viewport", help="Logical viewport WxH in pt (iOS) or dp (Android), e.g. 390x844.")
    p_audit.add_argument("--density", type=float, help="Android density scale factor (dpi / 160, e.g. 3.0 for 480dpi).")
    p_audit.add_argument("--safe-top", type=float, default=0.0, help="Top safe-area inset in pt/dp.")
    p_audit.add_argument("--safe-bottom", type=float, default=0.0, help="Bottom safe-area inset in pt/dp.")
    p_audit.add_argument("--compare-default", help="Path to default-text-size hierarchy dump to detect large-text content loss.")
    p_audit.add_argument("--json", action="store_true")

    p_cap = sub.add_parser("capture", help="Capture a screenshot and hierarchy audit from a running simulator/emulator.")
    p_cap.add_argument("--platform", choices=["ios", "android"], required=True)
    p_cap.add_argument("--out", required=True, help="Output directory for captures and manifest.json.")
    p_cap.add_argument("--name", required=True, help="Screen or state label.")
    p_cap.add_argument("--udid", help="Target simulator UDID or adb device serial.")
    p_cap.add_argument("--appearance", choices=["light", "dark"])
    p_cap.add_argument("--font-scale", help="iOS content_size (e.g. accessibility-extra-extra-extra-large) or Android font_scale (e.g. 2.0).")
    p_cap.add_argument("--status-bar", action="store_true", help="Override iOS simulator status bar to clean 9:41 / 100%.")
    p_cap.add_argument("--clean", action="store_true", help="Remove stale files for this capture before retaking.")
    p_cap.add_argument("--tree-input", help="Optional pre-captured hierarchy XML/JSON to audit alongside the PNG.")
    p_cap.add_argument("--json", action="store_true")

    p_rep = sub.add_parser("report", help="Generate a zero-CDN local review.html matrix from a captures directory.")
    p_rep.add_argument("--dir", required=True, help="Captures directory containing manifest.json and PNGs.")
    p_rep.add_argument("--out", required=True, help="Output HTML file path.")
    p_rep.add_argument("--title", default="Mobile QA Review Matrix")

    try:
        args = parser.parse_args(argv)
    except SystemExit as exc:
        return exc.code if isinstance(exc.code, int) else 2

    try:
        if args.command == "env":
            res = run_env()
            print(json.dumps(res, indent=2) if args.json else f"tools={res['tools']} ios={len(res['iosBootedSimulators'])} android={len(res['androidDevices'])}")
            return 0
        if args.command == "audit-tree":
            inp = Path(args.input)
            if not inp.is_file():
                print(f"Error: hierarchy file not found: {inp}", file=sys.stderr)
                return 2
            vp = parse_viewport(args.viewport)
            roots, sys_bars, warns = load_tree(inp, args.platform, args.density)
            default_roots = None
            if args.compare_default:
                def_path = Path(args.compare_default)
                if not def_path.is_file():
                    print(f"Error: default hierarchy file not found: {def_path}", file=sys.stderr)
                    return 2
                default_roots, _, _ = load_tree(def_path, args.platform, args.density)
            report = audit_tree_nodes(
                roots, args.platform, viewport=vp, safe_top=args.safe_top,
                safe_bottom=args.safe_bottom, system_bars=sys_bars,
                default_roots=default_roots, warnings=warns,
            )
            if args.json:
                print(json.dumps(report, indent=2))
            else:
                status = "PASS" if report["ok"] else "FAIL"
                print(f"audit-tree ({args.platform}): {status} ({len(report['findings'])} findings, {report['interactiveCount']} interactive)")
                for f in report["findings"]:
                    print(f"  [{f['severity']}] {f['kind']} {f['node']}: {f['message']}")
                for w in report["warnings"]:
                    print(f"  [WARN] {w}")
            return 0 if report["ok"] else 1
        if args.command == "capture":
            res = run_capture(args)
            print(json.dumps(res, indent=2) if args.json else f"Captured {res['capture']['image']} (ok={res['ok']})")
            return 0 if res["ok"] else 1
        if args.command == "report":
            cap_dir = Path(args.dir)
            if not cap_dir.is_dir():
                print(f"Error: captures directory not found: {cap_dir}", file=sys.stderr)
                return 2
            html_out = build_report_html(cap_dir.resolve(), args.title)
            out_path = Path(args.out)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(html_out, encoding="utf-8")
            print(f"Wrote {out_path}")
            return 0
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2
    return 2


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Zero-dependency static preflight and hygiene auditor for iOS and Android apps.

Subcommands:
  store-check <dir>   Inspect Info.plist, PrivacyInfo.xcprivacy, AndroidManifest.xml,
                      build.gradle(.kts), app.json and native .so presence for common
                      App Store and Google Play rejection traps.
  hygiene-scan <dir>  Scan source files for deterministic mobile craft traps (disabled
                      font scaling, dp text sizes, unvirtualized ScrollView+.map, etc.).

Exit codes: 0 = pass (no FAIL findings), 1 = FAIL findings present, 2 = bad input.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import plistlib
import re
import sys
import xml.etree.ElementTree as ET


ANDROID_NS = "{http://schemas.android.com/apk/res/android}"
SKIP_DIRS = frozenset({
    ".git", "node_modules", "build", "dist", ".gradle", "Pods", "DerivedData",
    ".expo", ".next", ".turbo", "__pycache__", ".venv", "venv", "vendor",
})
SOURCE_EXTS = frozenset({".ts", ".tsx", ".js", ".jsx", ".swift", ".kt", ".kts", ".java", ".xml"})

RESTRICTED_ANDROID_PERMS = {
    "android.permission.QUERY_ALL_PACKAGES": "restricted visibility permission; requires core-use Play declaration",
    "android.permission.ACCESS_BACKGROUND_LOCATION": "restricted background location; requires prominent in-app disclosure and Play approval",
    "android.permission.REQUEST_INSTALL_PACKAGES": "restricted install permission; frequently rejected outside app-store/enterprise tools",
    "android.permission.READ_MEDIA_IMAGES": "broad photo permission; use Android Photo Picker for one-time or infrequent media picking",
    "android.permission.READ_MEDIA_VIDEO": "broad video permission; use Android Photo Picker for one-time or infrequent media picking",
}

SOCIAL_LOGIN_TOKENS = (
    "@react-native-google-signin", "expo-auth-session/providers/google",
    "GoogleSignIn", "FBSDKLoginKit", "react-native-fbsdk",
)
APPLE_SIGNIN_TOKENS = (
    "expo-apple-authentication", "@invertase/react-native-apple-authentication",
    "ASAuthorizationAppleIDProvider", "AuthenticationServices",
)
TRACKING_SDK_TOKENS = (
    "react-native-google-mobile-ads", "expo-tracking-transparency",
    "AppTrackingTransparency", "FBSDKCoreKit", "AppsFlyer", "Adjust",
)

PLACEHOLDER_PURPOSE_RE = re.compile(
    r"^(?:todo|tbd|placeholder|test|app needs \w+|we need \w+|for \w+\.?)$", re.I
)
HARDCODED_SIGNING_RE = re.compile(
    r"""\b(?:storePassword|keyPassword)\s*(?:=|\s)\s*["']([^"'\s$]{3,})["']"""
)
TARGET_SDK_RE = re.compile(r"\btargetSdk(?:Version)?\s*(?:=|\s)\s*(\d+)")
ALLOW_FONT_SCALING_FALSE_RE = re.compile(r"\ballowFontScaling\s*(?:=\s*\{\s*false\s*\}|:\s*false\b)")
LOW_MAX_FONT_RE = re.compile(r"\bmaxFontSizeMultiplier\s*(?:=\s*\{\s*([0-9.]+)\s*\}|:\s*([0-9.]+))")
COMPOSE_TEXT_DP_RE = re.compile(r"\bfontSize\s*=\s*\d+(?:\.\d+)?\.dp\b")
XML_TEXT_DP_RE = re.compile(r"""android:textSize\s*=\s*["']\d+(?:\.\d+)?dp["']""")
FIXED_DYNAMIC_TYPE_RE = re.compile(r"\.dynamicTypeSize\(\s*\.[a-zA-Z0-9_]+\s*\)")
SCROLLVIEW_MAP_RE = re.compile(r"<ScrollView\b[\s\S]{0,600}?\.map\s*\(")
RN_SAFE_AREA_IMPORT_RE = re.compile(r"""import\s*\{[^}]*\bSafeAreaView\b[^}]*\}\s*from\s*["']react-native["']""")
CLEARTEXT_HTTP_RE = re.compile(r"""["']http://(?!localhost\b|127\.0\.0\.1\b|10\.0\.2\.2\b)[^"'\s]+["']""")


def walk_project(root: Path):
    """Yield regular non-symlink files under root, skipping vendor/build directories."""
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        current = Path(dirpath)
        kept = []
        for name in sorted(dirnames):
            if name in SKIP_DIRS:
                continue
            cand = current / name
            if not cand.is_symlink():
                kept.append(name)
        dirnames[:] = kept
        for fname in sorted(filenames):
            path = current / fname
            if not path.is_symlink() and path.is_file():
                yield path


def finding(severity: str, platform: str, code: str, path: str, message: str) -> dict:
    return {
        "severity": severity,
        "platform": platform,
        "code": code,
        "path": path,
        "message": message,
    }


def check_ios_plist(plist_path: Path, rel: str, findings: list[dict], has_tracking_sdk: bool) -> None:
    try:
        data = plistlib.loads(plist_path.read_bytes())
    except Exception as exc:
        findings.append(finding("WARN", "ios", "plist-parse-error", rel, f"Could not parse plist: {exc}"))
        return
    if not isinstance(data, dict):
        return

    ats = data.get("NSAppTransportSecurity")
    if isinstance(ats, dict) and ats.get("NSAllowsArbitraryLoads") is True:
        findings.append(finding(
            "FAIL", "ios", "ats-arbitrary-loads", rel,
            "NSAllowsArbitraryLoads is true; scope TLS exceptions to justified domains only",
        ))

    if "ITSAppUsesNonExemptEncryption" not in data:
        findings.append(finding(
            "WARN", "ios", "export-compliance-missing", rel,
            "ITSAppUsesNonExemptEncryption not declared in Info.plist; TestFlight/App Store uploads may stall for manual compliance answers",
        ))

    for key, value in sorted(data.items()):
        if key.startswith("NS") and key.endswith("UsageDescription"):
            text = str(value).strip() if value is not None else ""
            if not text or len(text) < 12 or PLACEHOLDER_PURPOSE_RE.match(text):
                findings.append(finding(
                    "FAIL", "ios", "weak-purpose-string", rel,
                    f"{key} is empty or placeholder ({text!r}); write a specific plain-language user benefit",
                ))

    if has_tracking_sdk and "NSUserTrackingUsageDescription" not in data:
        findings.append(finding(
            "WARN", "ios", "att-purpose-missing", rel,
            "Ad/tracking SDK detected without NSUserTrackingUsageDescription; verify App Tracking Transparency requirements",
        ))


def check_android_manifest(manifest_path: Path, rel: str, findings: list[dict]) -> None:
    try:
        tree = ET.parse(manifest_path)
        root = tree.getroot()
    except ET.ParseError as exc:
        findings.append(finding("WARN", "android", "manifest-parse-error", rel, f"Could not parse AndroidManifest.xml: {exc}"))
        return

    perms = set()
    for elem in root.findall("uses-permission"):
        name = elem.attrib.get(f"{ANDROID_NS}name", "")
        if name:
            perms.add(name)
            if name in RESTRICTED_ANDROID_PERMS:
                findings.append(finding(
                    "WARN", "android", "restricted-permission", rel,
                    f"{name}: {RESTRICTED_ANDROID_PERMS[name]}",
                ))

    has_fgs_perm = any(p.startswith("android.permission.FOREGROUND_SERVICE") for p in perms)

    app = root.find("application")
    if app is None:
        return

    if app.attrib.get(f"{ANDROID_NS}debuggable", "").lower() == "true":
        findings.append(finding(
            "FAIL", "android", "android-debuggable", rel,
            'android:debuggable="true" in manifest; release builds must never be debuggable',
        ))
    if app.attrib.get(f"{ANDROID_NS}usesCleartextTraffic", "").lower() == "true":
        findings.append(finding(
            "FAIL", "android", "android-cleartext-traffic", rel,
            'android:usesCleartextTraffic="true" permits unencrypted HTTP; use HTTPS or a scoped networkSecurityConfig',
        ))
    if app.attrib.get(f"{ANDROID_NS}allowBackup", "").lower() == "true":
        findings.append(finding(
            "WARN", "android", "android-allow-backup", rel,
            'android:allowBackup="true"; verify sensitive tokens/data are excluded via fullBackupContent/dataExtractionRules',
        ))
    if app.attrib.get(f"{ANDROID_NS}enableOnBackInvokedCallback", "").lower() != "true":
        findings.append(finding(
            "WARN", "android", "predictive-back-unset", rel,
            'android:enableOnBackInvokedCallback="true" not set on <application>; verify Predictive Back support',
        ))
    if app.attrib.get(f"{ANDROID_NS}resizeableActivity", "").lower() == "false":
        findings.append(finding(
            "WARN", "android", "non-resizeable-activity", rel,
            'android:resizeableActivity="false" restricts large-screen/foldable adaptability',
        ))

    for tag in ("activity", "activity-alias", "service", "receiver"):
        for comp in app.findall(tag):
            comp_name = comp.attrib.get(f"{ANDROID_NS}name", f"<{tag}>")
            has_intent_filter = comp.find("intent-filter") is not None
            exported = comp.attrib.get(f"{ANDROID_NS}exported")
            if has_intent_filter and exported is None:
                findings.append(finding(
                    "FAIL", "android", "missing-android-exported", rel,
                    f'{tag} "{comp_name}" has <intent-filter> without explicit android:exported="true|false"',
                ))
            if tag == "activity":
                if comp.attrib.get(f"{ANDROID_NS}resizeableActivity", "").lower() == "false":
                    findings.append(finding(
                        "WARN", "android", "non-resizeable-activity", rel,
                        f'activity "{comp_name}" sets resizeableActivity="false"',
                    ))
                orient = comp.attrib.get(f"{ANDROID_NS}screenOrientation", "")
                if orient in {"portrait", "landscape", "locked"}:
                    findings.append(finding(
                        "WARN", "android", "locked-orientation", rel,
                        f'activity "{comp_name}" locks screenOrientation="{orient}"; verify tablet/foldable policy',
                    ))
            if tag == "service" and has_fgs_perm and f"{ANDROID_NS}foregroundServiceType" not in comp.attrib:
                findings.append(finding(
                    "FAIL", "android", "missing-foreground-service-type", rel,
                    f'service "{comp_name}" lacks android:foregroundServiceType required on Android 14+ when foreground service permissions are declared',
                ))


def check_gradle(gradle_path: Path, rel: str, min_target_sdk: int, findings: list[dict]) -> None:
    text = gradle_path.read_text(encoding="utf-8", errors="replace")
    for m in TARGET_SDK_RE.finditer(text):
        sdk = int(m.group(1))
        if sdk < min_target_sdk:
            findings.append(finding(
                "FAIL", "android", "low-target-sdk", rel,
                f"targetSdk {sdk} is below required minimum {min_target_sdk}",
            ))
    for m in HARDCODED_SIGNING_RE.finditer(text):
        val = m.group(1)
        if not val.startswith(("$", "System.getenv", "project.")):
            findings.append(finding(
                "FAIL", "android", "hardcoded-signing-secret", rel,
                "Hardcoded signing password literal found in Gradle config; load from environment or local secrets",
            ))


def check_app_json(app_json_path: Path, rel: str, findings: list[dict]) -> None:
    try:
        data = json.loads(app_json_path.read_text(encoding="utf-8"))
    except Exception as exc:
        findings.append(finding("WARN", "cross-platform", "app-json-parse-error", rel, f"Could not parse JSON: {exc}"))
        return
    if not isinstance(data, dict):
        return
    expo = data.get("expo") if isinstance(data.get("expo"), dict) else data
    ios = expo.get("ios") if isinstance(expo.get("ios"), dict) else {}
    android = expo.get("android") if isinstance(expo.get("android"), dict) else {}

    if isinstance(ios, dict) and ios and not ios.get("bundleIdentifier"):
        findings.append(finding("WARN", "ios", "missing-bundle-id", rel, "iOS config is missing bundleIdentifier"))
    if isinstance(android, dict) and android:
        if not android.get("package"):
            findings.append(finding("WARN", "android", "missing-android-package", rel, "Android config is missing package name"))
        if android.get("edgeToEdgeEnabled") is False:
            findings.append(finding("WARN", "android", "edge-to-edge-disabled", rel, "edgeToEdgeEnabled is false; verify API 35+ edge-to-edge compatibility"))
    raw = app_json_path.read_text(encoding="utf-8", errors="replace")
    if CLEARTEXT_HTTP_RE.search(raw):
        findings.append(finding("WARN", "cross-platform", "cleartext-url", rel, "Non-local http:// URL found in app config"))


def run_store_check(root: Path, platform: str, min_target_sdk: int) -> dict:
    findings: list[dict] = []
    files = list(walk_project(root))
    rel_map = {p: p.relative_to(root).as_posix() for p in files}

    dep_blob = ""
    for p in files:
        if p.name in {"package.json", "Podfile", "Package.swift", "build.gradle", "build.gradle.kts"}:
            dep_blob += "\n" + p.read_text(encoding="utf-8", errors="replace")

    has_social_login = any(tok in dep_blob for tok in SOCIAL_LOGIN_TOKENS)
    has_apple_signin = any(tok in dep_blob for tok in APPLE_SIGNIN_TOKENS)
    has_tracking_sdk = any(tok in dep_blob for tok in TRACKING_SDK_TOKENS)
    has_webview = any(tok in dep_blob for tok in ("react-native-webview", "WKWebView", "android.webkit.WebView"))

    ios_plists = [p for p in files if p.name == "Info.plist"]
    privacy_manifests = [p for p in files if p.name == "PrivacyInfo.xcprivacy"]
    android_manifests = [p for p in files if p.name == "AndroidManifest.xml"]
    gradle_files = [p for p in files if p.name in {"build.gradle", "build.gradle.kts"}]
    app_jsons = [p for p in files if p.name == "app.json"]
    so_files = [p for p in files if p.suffix == ".so"]

    if platform in ("all", "ios"):
        for plist in ios_plists:
            check_ios_plist(plist, rel_map[plist], findings, has_tracking_sdk)
        if ios_plists and not privacy_manifests:
            findings.append(finding(
                "WARN", "ios", "privacy-manifest-missing", "ios/",
                "Info.plist found without PrivacyInfo.xcprivacy; declare required-reason APIs before App Store submission",
            ))
        if has_social_login and not has_apple_signin:
            findings.append(finding(
                "WARN", "ios", "sign-in-with-apple-parity", "dependencies",
                "Third-party social login SDK detected without Sign in with Apple; verify App Store Guideline 4.8 parity",
            ))
        if has_webview:
            findings.append(finding(
                "WARN", "ios", "webview-minimum-functionality", "dependencies",
                "WebView dependency detected; confirm core flows are native (App Store 4.2) and OAuth uses ASWebAuthenticationSession/Custom Tabs",
            ))

    if platform in ("all", "android"):
        for manifest in android_manifests:
            check_android_manifest(manifest, rel_map[manifest], findings)
        for gradle in gradle_files:
            check_gradle(gradle, rel_map[gradle], min_target_sdk, findings)
        if so_files:
            findings.append(finding(
                "WARN", "android", "android-16kb-page-size", rel_map[so_files[0]],
                f"{len(so_files)} native .so library file(s) found; verify 16 KB ELF page-size alignment before Play release",
            ))

    for app_json in app_jsons:
        check_app_json(app_json, rel_map[app_json], findings)

    checked_surfaces = {
        "ios_plists": len(ios_plists),
        "privacy_manifests": len(privacy_manifests),
        "android_manifests": len(android_manifests),
        "gradle_files": len(gradle_files),
        "app_jsons": len(app_jsons),
        "native_so_files": len(so_files),
    }
    fail_count = sum(1 for item in findings if item["severity"] == "FAIL")
    warn_count = sum(1 for item in findings if item["severity"] == "WARN")
    return {
        "ok": fail_count == 0,
        "command": "store-check",
        "platform": platform,
        "checked": checked_surfaces,
        "failCount": fail_count,
        "warnCount": warn_count,
        "findings": findings,
    }


def run_hygiene_scan(root: Path) -> dict:
    findings: list[dict] = []
    files = list(walk_project(root))
    pkg_json = root / "package.json"
    has_safe_area_ctx = False
    if pkg_json.is_file():
        has_safe_area_ctx = "react-native-safe-area-context" in pkg_json.read_text(encoding="utf-8", errors="replace")

    scanned = 0
    for path in files:
        if path.suffix.lower() not in SOURCE_EXTS:
            continue
        scanned += 1
        rel = path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8", errors="replace")

        if ALLOW_FONT_SCALING_FALSE_RE.search(text):
            findings.append(finding(
                "FAIL", "cross-platform", "font-scaling-disabled", rel,
                "allowFontScaling={false} disables OS Dynamic Type / fontScale accessibility",
            ))
        if COMPOSE_TEXT_DP_RE.search(text):
            findings.append(finding(
                "FAIL", "android", "compose-text-dp", rel,
                "Text fontSize uses .dp instead of .sp, preventing Android font scaling",
            ))
        if path.suffix.lower() == ".xml" and XML_TEXT_DP_RE.search(text):
            findings.append(finding(
                "FAIL", "android", "xml-text-dp", rel,
                "android:textSize uses dp instead of sp, preventing Android font scaling",
            ))
        if has_safe_area_ctx and RN_SAFE_AREA_IMPORT_RE.search(text):
            findings.append(finding(
                "FAIL", "cross-platform", "deprecated-rn-safe-area", rel,
                "Imports SafeAreaView from react-native while react-native-safe-area-context is installed",
            ))
        if SCROLLVIEW_MAP_RE.search(text):
            findings.append(finding(
                "WARN", "cross-platform", "scrollview-map-list", rel,
                "ScrollView with .map() found; verify item count is strictly bounded or switch to a virtualized list",
            ))
        for m in LOW_MAX_FONT_RE.finditer(text):
            raw_num = m.group(1) or m.group(2)
            try:
                if float(raw_num) < 1.3:
                    findings.append(finding(
                        "WARN", "cross-platform", "low-max-font-multiplier", rel,
                        f"maxFontSizeMultiplier={raw_num} caps scaling tightly; verify at AX5/200% via audit-tree",
                    ))
            except ValueError:
                pass
        if FIXED_DYNAMIC_TYPE_RE.search(text):
            findings.append(finding(
                "WARN", "ios", "fixed-dynamic-type", rel,
                "Single-value .dynamicTypeSize(...) lock found; verify whether a range or reflowable layout fits instead",
            ))

    fail_count = sum(1 for item in findings if item["severity"] == "FAIL")
    warn_count = sum(1 for item in findings if item["severity"] == "WARN")
    return {
        "ok": fail_count == 0,
        "command": "hygiene-scan",
        "filesScanned": scanned,
        "failCount": fail_count,
        "warnCount": warn_count,
        "findings": findings,
    }


def format_text(report: dict) -> str:
    lines = [
        f"mobile_preflight ({report['command']}): {'PASS' if report['ok'] else 'FAIL'} "
        f"({report['failCount']} fail, {report['warnCount']} warn)"
    ]
    for item in report["findings"]:
        lines.append(f"  [{item['severity']}] ({item['platform']}) {item['code']} {item['path']}: {item['message']}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Static App Store / Google Play preflight and mobile hygiene scanner.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_store = sub.add_parser("store-check", help="Check native iOS/Android manifests and release config.")
    p_store.add_argument("directory", help="Project root directory to inspect.")
    p_store.add_argument("--platform", choices=["all", "ios", "android"], default="all")
    p_store.add_argument("--min-target-sdk", type=int, default=35)
    p_store.add_argument("--json", action="store_true")

    p_hyg = sub.add_parser("hygiene-scan", help="Scan source files for mobile craft/a11y traps.")
    p_hyg.add_argument("directory", help="Project root directory to scan.")
    p_hyg.add_argument("--json", action="store_true")

    try:
        args = parser.parse_args(argv)
    except SystemExit as exc:
        return exc.code if isinstance(exc.code, int) else 2

    target = Path(args.directory)
    if not target.is_dir():
        print(f"Error: directory not found: {target}", file=sys.stderr)
        return 2

    if args.command == "store-check":
        report = run_store_check(target.resolve(), args.platform, args.min_target_sdk)
    else:
        report = run_hygiene_scan(target.resolve())

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(format_text(report))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())

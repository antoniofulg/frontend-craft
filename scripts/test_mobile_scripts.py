#!/usr/bin/env python3
"""Offline unit tests for skills/mobile-craft/scripts/ (no simulator/emulator required)."""

from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import plistlib
import struct
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "skills" / "mobile-craft" / "scripts"


def load_module(name: str):
    spec = spec_from_file_location(name, SCRIPTS / f"{name}.py")
    mod = module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


preflight = load_module("mobile_preflight")
qa = load_module("mobile_device_qa")


def make_png_bytes(width: int = 390, height: int = 844) -> bytes:
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + struct.pack(">I", len(ihdr)) + b"IHDR" + ihdr + b"\x00\x00\x00\x00"


class MobilePreflightTests(unittest.TestCase):
    def test_store_check_flags_ios_and_android_rejection_traps(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "ios").mkdir()
            (root / "android" / "app" / "src" / "main").mkdir(parents=True)
            (root / "android" / "app" / "src" / "main" / "jniLibs" / "arm64-v8a").mkdir(parents=True)

            # Risky Info.plist
            plist_data = {
                "NSAppTransportSecurity": {"NSAllowsArbitraryLoads": True},
                "NSCameraUsageDescription": "TODO",
            }
            (root / "ios" / "Info.plist").write_bytes(plistlib.dumps(plist_data))
            (root / "package.json").write_text(json.dumps({
                "dependencies": {
                    "@react-native-google-signin/google-signin": "^13.0.0",
                    "react-native-google-mobile-ads": "^14.0.0",
                }
            }), encoding="utf-8")

            # Risky AndroidManifest.xml
            (root / "android" / "app" / "src" / "main" / "AndroidManifest.xml").write_text(
                """<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.example.app">
  <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
  <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
  <application android:debuggable="true" android:usesCleartextTraffic="true" android:allowBackup="true">
    <activity android:name=".MainActivity">
      <intent-filter><action android:name="android.intent.action.MAIN"/></intent-filter>
    </activity>
    <service android:name=".SyncService" />
  </application>
</manifest>""",
                encoding="utf-8",
            )
            (root / "android" / "app" / "build.gradle.kts").write_text(
                'android { defaultConfig { targetSdk = 33 } signingConfigs { create("release") { storePassword = "secret123" } } }\n',
                encoding="utf-8",
            )
            (root / "android" / "app" / "src" / "main" / "jniLibs" / "arm64-v8a" / "libfoo.so").write_bytes(b"\x7fELF")

            report = preflight.run_store_check(root, "all", 35)
            self.assertFalse(report["ok"])
            codes = {f["code"] for f in report["findings"]}
            for expected in (
                "ats-arbitrary-loads", "weak-purpose-string", "privacy-manifest-missing",
                "sign-in-with-apple-parity", "att-purpose-missing",
                "android-debuggable", "android-cleartext-traffic", "missing-android-exported",
                "missing-foreground-service-type", "low-target-sdk", "hardcoded-signing-secret",
                "restricted-permission", "android-16kb-page-size",
            ):
                self.assertIn(expected, codes, f"Missing {expected} in {codes}")

    def test_store_check_passes_clean_project(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "ios").mkdir()
            (root / "android" / "app" / "src" / "main").mkdir(parents=True)
            plist_data = {
                "ITSAppUsesNonExemptEncryption": False,
                "NSCameraUsageDescription": "Scan QR codes on court booking confirmations.",
            }
            (root / "ios" / "Info.plist").write_bytes(plistlib.dumps(plist_data))
            (root / "ios" / "PrivacyInfo.xcprivacy").write_text("<plist/>", encoding="utf-8")
            (root / "android" / "app" / "src" / "main" / "AndroidManifest.xml").write_text(
                """<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.example.app">
  <application android:allowBackup="false" android:enableOnBackInvokedCallback="true">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter><action android:name="android.intent.action.MAIN"/></intent-filter>
    </activity>
  </application>
</manifest>""",
                encoding="utf-8",
            )
            (root / "android" / "app" / "build.gradle.kts").write_text(
                'android { defaultConfig { targetSdk = 35 } }\n', encoding="utf-8"
            )
            report = preflight.run_store_check(root, "all", 35)
            self.assertTrue(report["ok"], report["findings"])
            self.assertEqual(report["failCount"], 0)
            self.assertEqual(report["warnCount"], 0)

    def test_hygiene_scan_separates_deterministic_fails_from_warns_and_skips_symlinks(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "src").mkdir()
            (root / "node_modules").mkdir()
            (root / "package.json").write_text('{"dependencies":{"react-native-safe-area-context":"^5.0.0"}}', encoding="utf-8")
            (root / "src" / "Bad.tsx").write_text(
                'import { SafeAreaView, ScrollView, Text } from "react-native";\n'
                'export const X = ({items}) => <ScrollView>{items.map(i => <Text allowFontScaling={false} maxFontSizeMultiplier={1.1}>{i}</Text>)}</ScrollView>;\n',
                encoding="utf-8",
            )
            (root / "src" / "Screen.kt").write_text('Text("Hi", fontSize = 14.dp)\n', encoding="utf-8")
            (root / "src" / "row.xml").write_text('<TextView android:textSize="14dp" />\n', encoding="utf-8")
            # Ignored paths
            (root / "node_modules" / "ignored.tsx").write_text('allowFontScaling={false}\n', encoding="utf-8")
            outside = root / "outside.tsx"
            outside.write_text('allowFontScaling={false}\n', encoding="utf-8")
            os.symlink(outside, root / "src" / "linked.tsx")
            outside.unlink()

            report = preflight.run_hygiene_scan(root)
            self.assertFalse(report["ok"])
            fails = {f["code"] for f in report["findings"] if f["severity"] == "FAIL"}
            warns = {f["code"] for f in report["findings"] if f["severity"] == "WARN"}
            self.assertEqual(fails, {"font-scaling-disabled", "deprecated-rn-safe-area", "compose-text-dp", "xml-text-dp"})
            self.assertEqual(warns, {"scrollview-map-list", "low-max-font-multiplier"})
            self.assertEqual(preflight.main(["store-check", str(root / "missing")]), 2)


class MobileDeviceQaTests(unittest.TestCase):
    def test_android_xml_px_to_dp_density_composite_rows_and_systemui(self):
        # 3.0 density (480dpi): 120px = 40dp (FAIL < 48dp); 150px = 50dp (PASS).
        # Status bar is 72px = 24dp tall; top button at y=30px = 10dp intrudes safe area.
        xml = """<hierarchy rotation="0">
  <node package="com.android.systemui" resource-id="com.android.systemui:id/statusBarBackground" bounds="[0,0][1080,72]" clickable="false" />
  <node package="com.example.app" class="android.widget.LinearLayout" bounds="[0,0][1080,2400]" clickable="false">
    <node package="com.example.app" resource-id="com.example.app:id/tiny_btn" class="android.widget.Button" text="Go" clickable="true" bounds="[30,30][150,150]" />
    <node package="com.example.app" resource-id="com.example.app:id/icon_only" class="android.widget.ImageButton" text="" content-desc="" clickable="true" bounds="[30,240][180,390]" />
    <node package="com.example.app" resource-id="com.example.app:id/composite_row" class="android.view.ViewGroup" text="" content-desc="" clickable="true" bounds="[30,450][990,630]">
      <node package="com.example.app" class="android.widget.TextView" text="Court A - R$ 90" clickable="false" bounds="[60,480][600,570]" />
    </node>
  </node>
</hierarchy>"""
        roots, sys_bars = qa.parse_uiautomator_xml(xml, density=3.0)
        report = qa.audit_tree_nodes(roots, "android", viewport=(360.0, 800.0), system_bars=sys_bars)
        self.assertFalse(report["ok"])
        by_kind = {(f["kind"], f["node"]) for f in report["findings"]}
        self.assertIn(("target_too_small", "com.example.app:id/tiny_btn"), by_kind)
        self.assertIn(("safe_area_intrusion", "com.example.app:id/tiny_btn"), by_kind)
        self.assertIn(("unlabeled_interactive", "com.example.app:id/icon_only"), by_kind)
        # Composite row inherits child text and must NOT be flagged as unlabeled.
        self.assertNotIn(("unlabeled_interactive", "com.example.app:id/composite_row"), by_kind)

    def test_ios_json_overlap_clipping_and_large_text_content_loss(self):
        default_json = json.dumps({
            "type": "Application",
            "bounds": {"x": 0, "y": 0, "width": 390, "height": 844},
            "children": [
                {"id": "save-cta", "type": "Button", "label": "Confirm booking", "bounds": {"x": 16, "y": 700, "width": 358, "height": 50}},
                {"id": "price", "type": "StaticText", "text": "R$ 120", "bounds": {"x": 16, "y": 200, "width": 100, "height": 24}},
            ],
        })
        large_json = json.dumps({
            "type": "Application",
            "bounds": {"x": 0, "y": 0, "width": 390, "height": 844},
            "children": [
                {"id": "small-chip", "type": "Button", "label": "Filter", "bounds": {"x": 16, "y": 100, "width": 60, "height": 36}},
                {"id": "title-a", "type": "StaticText", "text": "Long title", "bounds": {"x": 16, "y": 200, "width": 200, "height": 40}},
                {"id": "title-b", "type": "StaticText", "text": "Price", "bounds": {"x": 150, "y": 205, "width": 100, "height": 30}},
                {"id": "clipped-card", "type": "StaticText", "text": "Cut off", "bounds": {"x": 320, "y": 300, "width": 120, "height": 24}},
            ],
        })
        default_roots = qa.parse_hierarchy_json(default_json)
        large_roots = qa.parse_hierarchy_json(large_json)
        report = qa.audit_tree_nodes(large_roots, "ios", viewport=(390.0, 844.0), default_roots=default_roots)
        self.assertFalse(report["ok"])
        kinds = {f["kind"] for f in report["findings"]}
        self.assertEqual(kinds, {"target_too_small", "text_overlap", "clipped_or_offscreen", "large_text_content_loss"})

    def test_png_validation_and_safe_html_report(self):
        with tempfile.TemporaryDirectory() as tmp:
            cap_dir = Path(tmp)
            good_png = cap_dir / "home-ios-light-default.png"
            good_png.write_bytes(make_png_bytes(390, 844))
            bad_png = cap_dir / "bad.png"
            bad_png.write_bytes(b"not-a-png")

            ok, dims, err = qa.validate_png(good_png)
            self.assertTrue(ok)
            self.assertEqual(dims, (390, 844))
            self.assertIsNone(err)
            ok2, _, _ = qa.validate_png(bad_png)
            self.assertFalse(ok2)

            manifest = {
                "captures": [
                    {
                        "name": "<script>alert(1)</script>Home",
                        "platform": "ios",
                        "appearance": "light",
                        "fontScale": "default",
                        "image": "home-ios-light-default.png",
                        "dimensions": [390, 844],
                        "treeAudit": "not_checked (no iOS hierarchy provider)",
                    },
                    {
                        "name": "Traversal",
                        "platform": "android",
                        "image": "../evil.png",
                        "treeAudit": {"ok": True, "findings": []},
                    },
                ]
            }
            (cap_dir / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
            html_out = qa.build_report_html(cap_dir, "QA <Matrix>")
            self.assertNotIn("<script>alert(1)</script>", html_out)
            self.assertIn("&lt;script&gt;alert(1)&lt;/script&gt;Home", html_out)
            self.assertNotIn("../evil.png", html_out)
            self.assertIn("NOT CHECKED", html_out)
            self.assertNotIn("http://", html_out)
            self.assertNotIn("https://", html_out)

    def test_env_command_succeeds_offline(self):
        self.assertEqual(qa.main(["env", "--json"]), 0)


if __name__ == "__main__":
    unittest.main()

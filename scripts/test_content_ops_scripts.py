#!/usr/bin/env python3
"""Unit and CLI integration tests for skills/content-ops/scripts/content_ledger.py.

Runs cleanly under `python3 -I scripts/test_content_ops_scripts.py -v` with
Python 3.9+ standard library only and zero external fixture files.
"""

from __future__ import annotations

import contextlib
from importlib.util import module_from_spec, spec_from_file_location
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock


ROOT = Path(__file__).resolve().parents[1]
SCRIPT_PATH = ROOT / "skills" / "content-ops" / "scripts" / "content_ledger.py"


def load_ledger_module():
    """Load content_ledger.py by path so tests work under `python3 -I`."""
    spec = spec_from_file_location("content_ledger", SCRIPT_PATH)
    module = module_from_spec(spec)
    assert spec is not None and spec.loader is not None
    spec.loader.exec_module(module)
    return module


cl = load_ledger_module()


def _run_cli(argv):
    stdout = io.StringIO()
    stderr = io.StringIO()
    with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
        code = cl.main(argv)
    return code, stdout.getvalue(), stderr.getvalue()


def _write_json(path: Path, data) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return path


def _make_bundle(
    tmp: Path,
    *,
    name: str = "bundle.json",
    channel: str = "linkedin",
    account_id: str = "acct_acme_01",
    scheduled_at: str = "2026-12-03T15:00:00Z",
    policy_version: str = "2026.12",
    canonical_text: str = "Shipping zero-dependency content verification today.",
    schedule_window=None,
    ymyl: bool = False,
    assets=None,
) -> Path:
    payload = {
        "channel": channel,
        "account_id": account_id,
        "scheduled_at": scheduled_at,
        "policy_version": policy_version,
        "canonical_text": canonical_text,
        "ymyl": ymyl,
    }
    if schedule_window is not None:
        payload["schedule_window"] = schedule_window
    if assets is not None:
        payload["assets"] = assets
    return _write_json(tmp / name, payload)


# ---------------------------------------------------------------------------
# Subcommand 1: hash
# ---------------------------------------------------------------------------

class TestHashSubcommand(unittest.TestCase):
    def test_deterministic_hashes_and_asset_order_invariance(self):
        with tempfile.TemporaryDirectory() as tmp_str:
            tmp = Path(tmp_str)
            media_dir = tmp / "media"
            media_dir.mkdir()
            asset_a = media_dir / "hero.png"
            asset_b = media_dir / "clip.mp4"
            asset_a.write_bytes(b"\x89PNG\r\n\x1a\nHERO-BYTES")
            asset_b.write_bytes(b"\x00\x00\x00\x18ftypmp42CLIP-BYTES")

            b1 = _make_bundle(
                tmp,
                name="b1.json",
                canonical_text="Olá mundo — deterministic UTF-8 binding.",
                schedule_window="2026-12-03T15:00Z/PT1H",
                assets=["media/hero.png", "media/clip.mp4"],
            )
            # Reordered assets list must yield identical hashes
            b2 = _make_bundle(
                tmp,
                name="b2.json",
                canonical_text="Olá mundo — deterministic UTF-8 binding.",
                schedule_window="2026-12-03T15:00Z/PT1H",
                assets=["media/clip.mp4", "media/hero.png"],
            )

            code1, out1, err1 = _run_cli(["hash", "--bundle", str(b1), "--json"])
            code2, out2, err2 = _run_cli(["hash", "--bundle", str(b2), "--json"])
            self.assertEqual(code1, 0, msg=err1)
            self.assertEqual(code2, 0, msg=err2)

            d1 = json.loads(out1)
            d2 = json.loads(out2)
            self.assertRegex(d1["approval_hash"], r"^[0-9a-f]{64}$")
            self.assertRegex(d1["content_hash"], r"^[0-9a-f]{64}$")
            self.assertRegex(d1["idempotency_key"], r"^[0-9a-f]{64}$")
            self.assertEqual(d1["approval_hash"], d2["approval_hash"])
            self.assertEqual(d1["content_hash"], d2["content_hash"])
            self.assertEqual(d1["idempotency_key"], d2["idempotency_key"])
            self.assertEqual(d1["asset_count"], 2)
            self.assertEqual(d1["schedule_window"], "2026-12-03T15:00Z/PT1H")

            # Distinct schedule_window changes idempotency_key without changing content_hash or approval_hash
            b3 = _make_bundle(
                tmp,
                name="b3.json",
                canonical_text="Olá mundo — deterministic UTF-8 binding.",
                schedule_window="2026-12-03T16:00Z/PT1H",
                assets=["media/hero.png", "media/clip.mp4"],
            )
            code3, out3, _ = _run_cli(["hash", "--bundle", str(b3), "--json"])
            self.assertEqual(code3, 0)
            d3 = json.loads(out3)
            self.assertEqual(d3["content_hash"], d1["content_hash"])
            self.assertEqual(d3["approval_hash"], d1["approval_hash"])
            self.assertNotEqual(d3["idempotency_key"], d1["idempotency_key"])

    def test_missing_asset_exits_2(self):
        with tempfile.TemporaryDirectory() as tmp_str:
            tmp = Path(tmp_str)
            bundle = _make_bundle(tmp, assets=["media/missing.png"])
            code, _out, err = _run_cli(["hash", "--bundle", str(bundle)])
            self.assertEqual(code, 2)
            self.assertIn("not found", err.lower())

    def test_relative_symlink_and_traversal_escape_exit_2(self):
        with tempfile.TemporaryDirectory() as outer_str:
            outer = Path(outer_str)
            secret = outer / "outside_secret.txt"
            secret.write_text("top-secret", encoding="utf-8")

            bundle_dir = outer / "staged"
            bundle_dir.mkdir()
            inside_file = bundle_dir / "real.png"
            inside_file.write_bytes(b"real-image-bytes")

            # Escaping symlink inside bundle_dir -> outside_secret.txt
            escape_link = bundle_dir / "escape.png"
            escape_link.symlink_to(secret)
            b_escape = _make_bundle(bundle_dir, name="b_escape.json", assets=["escape.png"])
            code, _out, err = _run_cli(["hash", "--bundle", str(b_escape)])
            self.assertEqual(code, 2)
            self.assertIn("escapes bundle directory", err.lower())

            # Direct ../ traversal
            b_trav = _make_bundle(bundle_dir, name="b_trav.json", assets=["../outside_secret.txt"])
            code_t, _out, err_t = _run_cli(["hash", "--bundle", str(b_trav)])
            self.assertEqual(code_t, 2)
            self.assertIn("escapes bundle directory", err_t.lower())

            # Internal symlink staying inside bundle_dir is allowed
            internal_link = bundle_dir / "alias.png"
            internal_link.symlink_to(inside_file)
            b_ok = _make_bundle(bundle_dir, name="b_ok.json", assets=["alias.png"])
            code_ok, out_ok, err_ok = _run_cli(["hash", "--bundle", str(b_ok), "--json"])
            self.assertEqual(code_ok, 0, msg=err_ok)
            self.assertEqual(json.loads(out_ok)["asset_count"], 1)

            # Explicit absolute asset path is allowed
            b_abs = _make_bundle(bundle_dir, name="b_abs.json", assets=[str(secret)])
            code_abs, out_abs, err_abs = _run_cli(["hash", "--bundle", str(b_abs), "--json"])
            self.assertEqual(code_abs, 0, msg=err_abs)
            self.assertEqual(json.loads(out_abs)["asset_count"], 1)

    def test_remote_url_and_missing_required_fields_exit_2(self):
        with tempfile.TemporaryDirectory() as tmp_str:
            tmp = Path(tmp_str)
            code, _out, err = _run_cli(["hash", "--bundle", "https://example.com/bundle.json"])
            self.assertEqual(code, 2)
            self.assertIn("local files only", err.lower())

            b_bad = _write_json(tmp / "incomplete.json", {"channel": "x"})
            code2, _out, err2 = _run_cli(["hash", "--bundle", str(b_bad)])
            self.assertEqual(code2, 2)
            self.assertIn("required", err2.lower())


# ---------------------------------------------------------------------------
# Subcommand 2: verify
# ---------------------------------------------------------------------------

class TestVerifySubcommand(unittest.TestCase):
    def setUp(self):
        self._tmpdir = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmpdir.name)
        self.asset = self.tmp / "card.png"
        self.asset.write_bytes(b"PNG-DATA-V1")
        self.bundle = _make_bundle(self.tmp, assets=["card.png"], ymyl=False)
        code, out, err = _run_cli(["hash", "--bundle", str(self.bundle), "--json"])
        assert code == 0, err
        self.bindings = json.loads(out)

    def tearDown(self):
        self._tmpdir.cleanup()

    def test_verify_happy_path_expected_hash_and_approval_json(self):
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": "0"}, clear=False):
            code, out, err = _run_cli([
                "verify",
                "--bundle", str(self.bundle),
                "--expected-hash", self.bindings["approval_hash"],
                "--json",
            ])
        self.assertEqual(code, 0, msg=err)
        data = json.loads(out)
        self.assertTrue(data["verified"])
        self.assertEqual(data["reasons"], [])

        approval = _write_json(self.tmp / "approval.json", {
            "approval_hash": self.bindings["approval_hash"],
            "content_hash": self.bindings["content_hash"],
            "idempotency_key": self.bindings["idempotency_key"],
            "autonomy_level": "L1",
            "reviewer_id": "rev_01",
        })
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code2, out2, err2 = _run_cli([
                "verify",
                "--bundle", str(self.bundle),
                "--approval", str(approval),
                "--kill-switch", str(self.tmp / "NON_EXISTENT_KILL_SWITCH"),
                "--json",
            ])
        self.assertEqual(code2, 0, msg=err2)
        self.assertTrue(json.loads(out2)["verified"])

    def test_verify_detects_text_tamper_and_asset_byte_drift(self):
        # Text changed after approval
        tampered_bundle = _make_bundle(
            self.tmp,
            name="tampered.json",
            canonical_text="Shipping zero-dependency content verification today!",
            assets=["card.png"],
        )
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code, out, _ = _run_cli([
                "verify",
                "--bundle", str(tampered_bundle),
                "--expected-hash", self.bindings["approval_hash"],
                "--json",
            ])
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertFalse(data["verified"])
        self.assertIn("approval_hash_mismatch", data["reasons"])

        # Asset single-byte drift after approval
        self.asset.write_bytes(b"PNG-DATA-V2")
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code2, out2, _ = _run_cli([
                "verify",
                "--bundle", str(self.bundle),
                "--expected-hash", self.bindings["approval_hash"],
                "--json",
            ])
        self.assertEqual(code2, 1)
        data2 = json.loads(out2)
        self.assertFalse(data2["verified"])
        self.assertIn("approval_hash_mismatch", data2["reasons"])

    def test_verify_kill_switch_file_and_env(self):
        ks_file = self.tmp / "KILL_SWITCH"
        ks_file.write_text("incident-42", encoding="utf-8")

        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code_f, out_f, _ = _run_cli([
                "verify",
                "--bundle", str(self.bundle),
                "--expected-hash", self.bindings["approval_hash"],
                "--kill-switch", str(ks_file),
                "--json",
            ])
        self.assertEqual(code_f, 1)
        df = json.loads(out_f)
        self.assertIn("kill_switch_active", df["reasons"])
        self.assertTrue(df["kill_switch"]["file_active"])

        for env_val in ("1", "true", "TRUE"):
            with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": env_val}, clear=False):
                code_e, out_e, _ = _run_cli([
                    "verify",
                    "--bundle", str(self.bundle),
                    "--expected-hash", self.bindings["approval_hash"],
                    "--json",
                ])
            self.assertEqual(code_e, 1, msg=f"Failed for env={env_val}")
            de = json.loads(out_e)
            self.assertIn("kill_switch_active", de["reasons"])
            self.assertTrue(de["kill_switch"]["env_active"])

    def test_verify_ymyl_l2_hard_block_and_l1_credentialed_pass(self):
        ymyl_bundle = _make_bundle(
            self.tmp,
            name="ymyl_bundle.json",
            canonical_text="Dosage guidance reviewed by licensed clinician.",
            assets=["card.png"],
            ymyl=True,
        )
        code_h, out_h, _ = _run_cli(["hash", "--bundle", str(ymyl_bundle), "--json"])
        self.assertEqual(code_h, 0)
        ymyl_hash = json.loads(out_h)["approval_hash"]

        # YMYL + L2 must ALWAYS fail even with reviewer_id and reviewer_credential
        app_l2 = _write_json(self.tmp / "app_l2.json", {
            "approval_hash": ymyl_hash,
            "autonomy_level": "L2",
            "reviewer_id": "dr_house",
            "reviewer_credential": "MD-LICENSE-99881",
        })
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code_l2, out_l2, _ = _run_cli([
                "verify",
                "--bundle", str(ymyl_bundle),
                "--approval", str(app_l2),
                "--json",
            ])
        self.assertEqual(code_l2, 1)
        d_l2 = json.loads(out_l2)
        self.assertFalse(d_l2["verified"])
        self.assertIn("ymyl_l2_forbidden", d_l2["reasons"])
        self.assertNotIn("MD-LICENSE-99881", out_l2)

        # YMYL + L1 without reviewer_credential must fail
        app_missing_cred = _write_json(self.tmp / "app_no_cred.json", {
            "approval_hash": ymyl_hash,
            "autonomy_level": "L1",
            "reviewer_id": "dr_house",
            "reviewer_credential": "   ",
        })
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code_nc, out_nc, _ = _run_cli([
                "verify",
                "--bundle", str(ymyl_bundle),
                "--approval", str(app_missing_cred),
                "--json",
            ])
        self.assertEqual(code_nc, 1)
        self.assertIn("ymyl_missing_reviewer_credential", json.loads(out_nc)["reasons"])

        # YMYL + L1 WITH credentialed reviewer must PASS (exit 0) and not leak credential
        app_l1_ok = _write_json(self.tmp / "app_l1_ok.json", {
            "approval_hash": ymyl_hash,
            "autonomy_level": "L1",
            "reviewer_id": "dr_house",
            "reviewer_credential": "MD-LICENSE-99881",
        })
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            code_ok, out_ok, err_ok = _run_cli([
                "verify",
                "--bundle", str(ymyl_bundle),
                "--approval", str(app_l1_ok),
                "--json",
            ])
        self.assertEqual(code_ok, 0, msg=err_ok)
        d_ok = json.loads(out_ok)
        self.assertTrue(d_ok["verified"])
        self.assertTrue(d_ok["ymyl"])
        self.assertEqual(d_ok["autonomy_level"], "L1")
        self.assertTrue(d_ok["has_reviewer_id"])
        self.assertTrue(d_ok["has_reviewer_credential"])
        self.assertNotIn("MD-LICENSE-99881", out_ok)

    def test_verify_requires_approval_or_expected_hash(self):
        code, _out, err = _run_cli(["verify", "--bundle", str(self.bundle)])
        self.assertEqual(code, 2)
        self.assertIn("--approval", err)


# ---------------------------------------------------------------------------
# Subcommand 3: ledger
# ---------------------------------------------------------------------------

class TestLedgerSubcommand(unittest.TestCase):
    def setUp(self):
        self._tmpdir = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmpdir.name)
        self.ledger = self.tmp / "publish.jsonl"

    def tearDown(self):
        self._tmpdir.cleanup()

    def _record(self, key: str, state: str, extra=None):
        args = [
            "ledger",
            "--ledger", str(self.ledger),
            "--action", "record",
            "--idempotency-key", key,
            "--state", state,
            "--json",
        ]
        if extra:
            args.extend(extra)
        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": ""}, clear=False):
            return _run_cli(args)

    def test_full_lifecycle_and_retraction_and_retry(self):
        key = "idem_happy_001"
        ah = "a" * 64

        for state, extra in (
            ("drafted", ["--channel", "linkedin", "--autonomy-level", "L1"]),
            ("checked", ["--note", "policy-pass"]),
            ("approved", ["--approval-hash", ah]),
            ("dispatching", ["--approval-hash", ah]),
            ("failed_retryable", ["--note", "http-503"]),
            ("dispatching", ["--approval-hash", ah]),
            ("published", ["--remote-id", "urn:li:share:123", "--url", "https://linkedin.com/feed/update/123"]),
            ("retracted", ["--note", "retracted-by-editor"]),
        ):
            code, out, err = self._record(key, state, extra)
            self.assertEqual(code, 0, msg=f"state={state} err={err} out={out}")
            data = json.loads(out)
            self.assertTrue(data["recorded"])
            self.assertEqual(data["state"], state)

        # Status check shows retracted and no stuck keys
        code_s, out_s, err_s = _run_cli([
            "ledger", "--ledger", str(self.ledger), "--action", "status",
            "--idempotency-key", key, "--json",
        ])
        self.assertEqual(code_s, 0, msg=err_s)
        status = json.loads(out_s)
        self.assertTrue(status["found"])
        self.assertEqual(status["entry"]["state"], "retracted")
        self.assertEqual(status["entry"]["event_count"], 8)
        self.assertFalse(status["needs_reconciliation"])

    def test_invalid_transitions_including_drafted_to_approved_blocked(self):
        key = "idem_bad_trans"

        # Starting directly at approved (not drafted) is blocked
        code0, out0, _ = self._record(key, "approved")
        self.assertEqual(code0, 1)
        self.assertIn("invalid_state_transition", json.loads(out0)["reasons"])

        # drafted -> approved without checked MUST be blocked
        code1, _, _ = self._record(key, "drafted")
        self.assertEqual(code1, 0)
        code2, out2, _ = self._record(key, "approved")
        self.assertEqual(code2, 1)
        reasons = json.loads(out2)["reasons"]
        self.assertIn("missing_checked_gate", reasons)
        self.assertIn("invalid_state_transition", reasons)

        # Terminal state cannot transition further
        self.assertEqual(self._record(key, "checked")[0], 0)
        self.assertEqual(self._record(key, "approved")[0], 0)
        self.assertEqual(self._record(key, "dispatching")[0], 0)
        self.assertEqual(self._record(key, "failed_terminal")[0], 0)
        code_term, out_term, _ = self._record(key, "dispatching")
        self.assertEqual(code_term, 1)
        self.assertIn("invalid_state_transition", json.loads(out_term)["reasons"])

    def test_duplicate_idempotency_key_dispatch_blocked_and_stuck_detection(self):
        key = "idem_dup_001"
        self.assertEqual(self._record(key, "drafted", ["--channel", "x"])[0], 0)
        self.assertEqual(self._record(key, "checked")[0], 0)
        self.assertEqual(self._record(key, "approved")[0], 0)
        self.assertEqual(self._record(key, "dispatching")[0], 0)

        # Second dispatching while already dispatching MUST be blocked
        code_dup1, out_dup1, _ = self._record(key, "dispatching")
        self.assertEqual(code_dup1, 1)
        self.assertIn("duplicate_dispatch_blocked", json.loads(out_dup1)["reasons"])

        # Status flags stuck dispatching key for crash-recovery reconciliation
        code_st, out_st, _ = _run_cli([
            "ledger", "--ledger", str(self.ledger), "--action", "status", "--json",
        ])
        self.assertEqual(code_st, 0)
        st_data = json.loads(out_st)
        self.assertTrue(st_data["needs_reconciliation"])
        self.assertEqual(st_data["stuck_dispatching"], [key])
        self.assertTrue(st_data["entries"][0]["needs_reconciliation"])

        # After published, dispatching again MUST also be blocked
        self.assertEqual(self._record(key, "published", ["--remote-id", "post_99"])[0], 0)
        code_dup2, out_dup2, _ = self._record(key, "dispatching")
        self.assertEqual(code_dup2, 1)
        self.assertIn("duplicate_dispatch_blocked", json.loads(out_dup2)["reasons"])

    def test_ledger_blocks_dispatching_on_kill_switch_and_ymyl_l2(self):
        # Kill switch via file and env
        key_ks = "idem_ks"
        self.assertEqual(self._record(key_ks, "drafted")[0], 0)
        self.assertEqual(self._record(key_ks, "checked")[0], 0)
        self.assertEqual(self._record(key_ks, "approved")[0], 0)

        ks_file = self.tmp / "KILL_SWITCH"
        ks_file.write_text("1", encoding="utf-8")
        code_ks_f, out_ks_f, _ = self._record(key_ks, "dispatching", ["--kill-switch", str(ks_file)])
        self.assertEqual(code_ks_f, 1)
        self.assertIn("kill_switch_active", json.loads(out_ks_f)["reasons"])

        with mock.patch.dict(os.environ, {"CONTENT_OPS_KILL_SWITCH": "true"}, clear=False):
            code_ks_e, out_ks_e, _ = _run_cli([
                "ledger", "--ledger", str(self.ledger), "--action", "record",
                "--idempotency-key", key_ks, "--state", "dispatching", "--json",
            ])
        self.assertEqual(code_ks_e, 1)
        self.assertIn("kill_switch_active", json.loads(out_ks_e)["reasons"])

        # YMYL + L2 hard block (including sticky ymyl inherited from drafted)
        key_ymyl = "idem_ymyl_l2"
        self.assertEqual(self._record(key_ymyl, "drafted", ["--ymyl"])[0], 0)
        self.assertEqual(self._record(key_ymyl, "checked")[0], 0)
        self.assertEqual(self._record(key_ymyl, "approved")[0], 0)

        # Even if --ymyl is omitted on dispatching, sticky ymyl + L2 is STILL blocked
        code_y2, out_y2, _ = self._record(key_ymyl, "dispatching", ["--autonomy-level", "L2"])
        self.assertEqual(code_y2, 1)
        self.assertIn("ymyl_l2_forbidden", json.loads(out_y2)["reasons"])

        # YMYL + L1 succeeds
        code_y1, out_y1, err_y1 = self._record(key_ymyl, "dispatching", ["--autonomy-level", "L1"])
        self.assertEqual(code_y1, 0, msg=err_y1)
        self.assertTrue(json.loads(out_y1)["recorded"])

    def test_ledger_blocks_approval_hash_drift_on_dispatching(self):
        key = "idem_hash_drift"
        self.assertEqual(self._record(key, "drafted")[0], 0)
        self.assertEqual(self._record(key, "checked")[0], 0)
        self.assertEqual(self._record(key, "approved", ["--approval-hash", "1" * 64])[0], 0)
        code, out, _ = self._record(key, "dispatching", ["--approval-hash", "2" * 64])
        self.assertEqual(code, 1)
        self.assertIn("approval_hash_mismatch", json.loads(out)["reasons"])

    def test_corrupt_ledger_exits_2(self):
        self.ledger.write_text("{not-valid-json\n", encoding="utf-8")
        code, _out, err = _run_cli([
            "ledger", "--ledger", str(self.ledger), "--action", "status",
        ])
        self.assertEqual(code, 2)
        self.assertIn("invalid json", err.lower())


# ---------------------------------------------------------------------------
# Subcommand 4: loop-check
# ---------------------------------------------------------------------------

class TestLoopCheckSubcommand(unittest.TestCase):
    def setUp(self):
        self._tmpdir = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmpdir.name)

    def tearDown(self):
        self._tmpdir.cleanup()

    def _base_state(self, **overrides):
        state = {
            "last_run": "2026-12-03T06:00:00Z",
            "cursor": "d8559437-7d8f-4cc0-88f5-90baef81e520",
            "handled": ["post_001", "post_002", "@acme_brand"],
            "cooldowns": {
                "channel:linkedin": "2026-12-03T08:00:00Z",
            },
            "in_flight": [],
            "counters": {
                "runs": 12,
                "acted": 4,
                "consecutive_failures": 0,
            },
        }
        state.update(overrides)
        return state

    def _write_run_log(self, entries, name="runs.jsonl") -> Path:
        path = self.tmp / name
        lines = [json.dumps(e) for e in entries]
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        return path

    def test_healthy_loop_state_and_cooldown_classification(self):
        state = self._base_state(
            cooldowns={
                "active_key": "2026-12-03T09:00:00Z",
                "expired_key": "2026-12-03T05:00:00Z",
            }
        )
        state_path = _write_json(self.tmp / "loop.json", state)
        run_log = self._write_run_log([
            {"status": "ok", "acted": 0},
            {"status": "ok", "acted": 2},
            {"status": "ok", "acted": 0},
            {"status": "ok", "acted": 1},
            {"status": "ok", "acted": 0},
        ])

        code, out, err = _run_cli([
            "loop-check",
            "--state", str(state_path),
            "--run-log", str(run_log),
            "--now", "2026-12-03T07:00:00Z",
            "--json",
        ])
        self.assertEqual(code, 0, msg=err)
        data = json.loads(out)
        self.assertTrue(data["healthy"])
        self.assertEqual(data["violations"], [])
        self.assertEqual(len(data["cooldowns"]["active"]), 1)
        self.assertEqual(data["cooldowns"]["active"][0]["key"], "active_key")
        self.assertEqual(len(data["cooldowns"]["expired"]), 1)
        self.assertEqual(data["cooldowns"]["expired"][0]["key"], "expired_key")
        self.assertIn("expired_cooldowns_present", data["warnings"])
        self.assertFalse(data["vanity_loop"]["detected"])
        self.assertFalse(data["pii"]["detected"])

    def test_in_flight_overlap_fails_exit_1(self):
        state = self._base_state(in_flight=["run_987"])
        state_path = _write_json(self.tmp / "overlap.json", state)
        code, out, _ = _run_cli(["loop-check", "--state", str(state_path), "--json"])
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertFalse(data["healthy"])
        self.assertIn("in_flight_overlap", data["violations"])
        self.assertTrue(data["in_flight"]["active"])
        self.assertEqual(data["in_flight"]["count"], 1)

    def test_repeat_failure_circuit_breaker_from_counters_and_run_log(self):
        # Via state counters
        s1 = _write_json(self.tmp / "cb_state.json", self._base_state(
            counters={"consecutive_failures": 2}
        ))
        code1, out1, _ = _run_cli(["loop-check", "--state", str(s1), "--json"])
        self.assertEqual(code1, 1)
        d1 = json.loads(out1)
        self.assertIn("circuit_breaker_tripped", d1["violations"])
        self.assertTrue(d1["circuit_breaker"]["tripped"])

        # Via trailing failures in run log even if counter was not incremented
        s2 = _write_json(self.tmp / "cb_clean.json", self._base_state())
        log2 = self._write_run_log([
            {"status": "ok", "acted": 1},
            {"status": "failed", "acted": 0},
            {"status": "error", "acted": 0},
        ])
        code2, out2, _ = _run_cli([
            "loop-check", "--state", str(s2), "--run-log", str(log2), "--json",
        ])
        self.assertEqual(code2, 1)
        d2 = json.loads(out2)
        self.assertIn("circuit_breaker_tripped", d2["violations"])
        self.assertEqual(d2["circuit_breaker"]["consecutive_failures"], 2)

    def test_vanity_loop_warnings_all_idle_and_always_acting(self):
        s_path = _write_json(self.tmp / "healthy_state.json", self._base_state())

        # Last 5 runs all acted=0 -> warning (exit 0 when no hard violations)
        idle_log = self._write_run_log(
            [{"status": "ok", "acted": 0} for _ in range(5)],
            name="idle.jsonl",
        )
        code_idle, out_idle, err_idle = _run_cli([
            "loop-check", "--state", str(s_path), "--run-log", str(idle_log),
            "--now", "2026-12-03T07:00:00Z", "--json",
        ])
        self.assertEqual(code_idle, 0, msg=err_idle)
        d_idle = json.loads(out_idle)
        self.assertTrue(d_idle["healthy"])
        self.assertTrue(d_idle["vanity_loop"]["detected"])
        self.assertIn("vanity_loop_all_idle", d_idle["warnings"])

        # Last 5 runs all acted>0 -> warning (exit 0 when no hard violations)
        busy_log = self._write_run_log(
            [{"status": "ok", "acted": 3} for _ in range(5)],
            name="busy.jsonl",
        )
        code_busy, out_busy, err_busy = _run_cli([
            "loop-check", "--state", str(s_path), "--run-log", str(busy_log),
            "--now", "2026-12-03T07:00:00Z", "--json",
        ])
        self.assertEqual(code_busy, 0, msg=err_busy)
        d_busy = json.loads(out_busy)
        self.assertTrue(d_busy["healthy"])
        self.assertTrue(d_busy["vanity_loop"]["detected"])
        self.assertIn("vanity_loop_always_acting", d_busy["warnings"])

    def test_raw_pii_rejected_and_never_logged_in_output(self):
        raw_email = "private.customer@example.org"
        raw_phone = "+1-415-555-0199"
        raw_local_phone = "(212) 555-0147"
        state = self._base_state(
            handled=[f"reply:{raw_email}", f"sms:{raw_phone}"],
            cursor=f"contact:{raw_local_phone}",
        )
        state_path = _write_json(self.tmp / "pii_state.json", state)

        code, out, err = _run_cli(["loop-check", "--state", str(state_path), "--json"])
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertFalse(data["healthy"])
        self.assertIn("raw_pii_detected", data["violations"])
        rules = [f["rule"] for f in data["pii"]["findings"]]
        self.assertIn("email_pii", rules)
        self.assertIn("phone_pii", rules)

        # Raw PII MUST NEVER be echoed to stdout or stderr
        combined = out + err
        self.assertNotIn(raw_email, combined)
        self.assertNotIn(raw_phone, combined)
        self.assertNotIn(raw_local_phone, combined)

        # PII inside run log is also rejected and never echoed
        clean_state = _write_json(self.tmp / "clean_for_log.json", self._base_state())
        pii_log = self._write_run_log([
            {"status": "ok", "acted": 1, "note": "emailed user@secret-domain.io"}
        ], name="pii_runs.jsonl")
        code_l, out_l, err_l = _run_cli([
            "loop-check", "--state", str(clean_state), "--run-log", str(pii_log), "--json",
        ])
        self.assertEqual(code_l, 1)
        self.assertIn("raw_pii_detected", json.loads(out_l)["violations"])
        self.assertNotIn("user@secret-domain.io", out_l + err_l)

    def test_missing_schema_fields_exit_1(self):
        incomplete = _write_json(self.tmp / "missing_fields.json", {
            "last_run": "2026-12-03T06:00:00Z",
            "cursor": "c1",
        })
        code, out, _ = _run_cli(["loop-check", "--state", str(incomplete), "--json"])
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertIn("missing_required_fields", data["violations"])
        self.assertEqual(
            set(data["schema"]["missing_fields"]),
            {"handled", "cooldowns", "in_flight", "counters"},
        )


# ---------------------------------------------------------------------------
# CLI Help & Isolated Subprocess (`python3 -I`) Smoke Tests
# ---------------------------------------------------------------------------

class TestCliContractsAndIsolatedSubprocess(unittest.TestCase):
    def test_help_exits_zero(self):
        for args in (
            ["--help"],
            ["-h"],
            ["hash", "--help"],
            ["verify", "--help"],
            ["ledger", "--help"],
            ["loop-check", "--help"],
        ):
            code, out, _err = _run_cli(args)
            self.assertEqual(code, 0, msg=f"Expected exit 0 for {args}")
            self.assertIn("usage:", out.lower())

    def test_isolated_python_subprocess_end_to_end(self):
        with tempfile.TemporaryDirectory() as tmp_str:
            tmp = Path(tmp_str)
            asset = tmp / "banner.bin"
            asset.write_bytes(b"isolated-test-bytes")
            bundle = _make_bundle(tmp, assets=["banner.bin"], ymyl=False)
            ledger = tmp / "ledger.jsonl"
            loop_state = _write_json(tmp / "loop.json", {
                "last_run": "2026-12-03T06:00:00Z",
                "cursor": "cur_1",
                "handled": [],
                "cooldowns": {},
                "in_flight": [],
                "counters": {"consecutive_failures": 0},
            })

            def run_sub(args):
                env = dict(os.environ)
                env.pop("CONTENT_OPS_KILL_SWITCH", None)
                return subprocess.run(
                    [sys.executable, "-I", str(SCRIPT_PATH), *args],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    env=env,
                    check=False,
                )

            p_hash = run_sub(["hash", "--bundle", str(bundle), "--json"])
            self.assertEqual(p_hash.returncode, 0, msg=p_hash.stderr)
            h = json.loads(p_hash.stdout)

            p_ver = run_sub([
                "verify", "--bundle", str(bundle),
                "--expected-hash", h["approval_hash"], "--json",
            ])
            self.assertEqual(p_ver.returncode, 0, msg=p_ver.stderr)
            self.assertTrue(json.loads(p_ver.stdout)["verified"])

            for st in ("drafted", "checked", "approved", "dispatching", "published"):
                p_rec = run_sub([
                    "ledger", "--ledger", str(ledger), "--action", "record",
                    "--idempotency-key", h["idempotency_key"],
                    "--approval-hash", h["approval_hash"],
                    "--state", st, "--json",
                ])
                self.assertEqual(p_rec.returncode, 0, msg=p_rec.stderr)

            p_loop = run_sub(["loop-check", "--state", str(loop_state), "--json"])
            self.assertEqual(p_loop.returncode, 0, msg=p_loop.stderr)
            self.assertTrue(json.loads(p_loop.stdout)["healthy"])


if __name__ == "__main__":
    unittest.main()

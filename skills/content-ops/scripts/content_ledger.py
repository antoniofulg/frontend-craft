#!/usr/bin/env python3
"""content_ledger.py - zero-dependency local cryptographic binding, publishing ledger, and loop-check CLI.

Original code for the content-ops skill, licensed CC BY 4.0.
Zero third-party dependencies: uses Python 3.9+ standard library only (`python3 -I` safe).

Safety contract:
  - Local files only: rejects remote URLs, never makes network requests, never
    installs packages, and never reads or writes outside explicit CLI paths.
  - Privacy-first logging: never logs raw secrets, credentials, canonical body
    text, or detected PII values (reports rule names and field paths only).
  - Hard Human Gate: YMYL content is permanently blocked from L2 auto-publish
    in both `verify` and `ledger`.

Subcommands:
  hash --bundle <bundle.json> [--json]
      Compute deterministic SHA-256 content_hash, approval_hash, and
      idempotency_key over canonical JSON and live local asset bytes.

  verify --bundle <bundle.json> (--approval <approval.json> | --expected-hash <sha256>)
         [--kill-switch <path>] [--json]
      Pre-dispatch cryptographic approval-binding gate checking kill switch,
      exact approval_hash match, and YMYL credentialed human review policy.

  ledger --ledger <ledger.jsonl> --action <status|record> [options] [--json]
      Crash-safe append-only JSONL publishing state machine with transition
      enforcement, duplicate-dispatch protection, kill-switch checks, YMYL/L2
      hard blocking, and stuck-dispatching crash-recovery detection.

  loop-check --state <loop.json> [--run-log <runs.jsonl>] [--now <iso8601>]
             [--vanity-window <N>] [--max-consecutive-failures <N>] [--json]
      Validate a loop state file (and optional run log) for required schema
      fields, active in_flight overlaps, expired vs active cooldowns, repeat-
      failure circuit breaker, vanity-loop patterns, and raw email/phone PII.

Exit codes:
  0 = pass / verified / recorded / healthy (or --help / -h)
  1 = policy, safety, tamper, transition, overlap, circuit-breaker, or PII block
  2 = bad input, rejected URL, invalid flag, missing/escaping file, or corrupt JSON
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import sys
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

try:
    import fcntl
except ImportError:  # pragma: no cover - non-POSIX fallback
    fcntl = None  # type: ignore[assignment]


# ---------------------------------------------------------------------------
# Constants & Exceptions
# ---------------------------------------------------------------------------

SCHEMA_VERSION = 1
HASH_CHUNK_SIZE = 65536
KILL_SWITCH_ENV_VAR = "CONTENT_OPS_KILL_SWITCH"
KILL_SWITCH_TRUTHY = frozenset({"1", "true", "yes", "on"})

VALID_AUTONOMY_LEVELS: Tuple[str, ...] = ("L0", "L1", "L2")

VALID_STATES: Tuple[str, ...] = (
    "drafted",
    "checked",
    "approved",
    "dispatching",
    "published",
    "failed_retryable",
    "failed_terminal",
    "retracted",
)

VALID_TRANSITIONS: Dict[Optional[str], Tuple[str, ...]] = {
    None: ("drafted",),
    "drafted": ("checked",),
    "checked": ("approved",),
    "approved": ("dispatching",),
    "dispatching": ("published", "failed_retryable", "failed_terminal"),
    "failed_retryable": ("dispatching", "failed_terminal"),
    "failed_terminal": (),
    "published": ("retracted",),
    "retracted": (),
}

LOOP_REQUIRED_FIELDS: Tuple[str, ...] = (
    "last_run",
    "cursor",
    "handled",
    "cooldowns",
    "in_flight",
    "counters",
)

REMOTE_SCHEME_RE = re.compile(r"^(?:[a-zA-Z][a-zA-Z0-9+.-]*://|data:)", re.IGNORECASE)
SHA256_HEX_RE = re.compile(r"^[0-9a-f]{64}$")

EMAIL_PII_RE = re.compile(
    r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
)

# Phone patterns chosen to catch raw phone numbers (E.164, international, and
# NANP/formatted numbers) while avoiding ISO-8601 timestamps, UUIDs, and hashes.
PHONE_PII_PATTERNS: Tuple[re.Pattern, ...] = (
    # E.164 compact: +14155550199 (8-15 digits after +)
    re.compile(r"(?<![A-Za-z0-9_])\+[1-9]\d{7,14}\b"),
    # International formatted: +1-415-555-0199, +44 20 7946 0958, +55 (11) 91234-5678
    re.compile(
        r"(?<![A-Za-z0-9_])\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?"
        r"\d{2,5}(?:[\s.-]\d{2,5}){1,3}\b"
    ),
    # Local/NANP formatted: (415) 555-0199, 415-555-0199, 415.555.0199
    re.compile(
        r"(?<![A-Za-z0-9_-])(?:\(\d{3}\)\s*|\b\d{3}[-.\s])\d{3}[-.\s]\d{4}(?![A-Za-z0-9_-])"
    ),
)


class ContentLedgerError(Exception):
    """Base error with an associated process exit code."""

    exit_code: int = 2

    def __init__(self, message: str, exit_code: int = 2) -> None:
        super().__init__(message)
        self.exit_code = exit_code


class InputError(ContentLedgerError):
    """Invalid CLI argument, missing/escaping local file, or malformed JSON."""


# ---------------------------------------------------------------------------
# Generic Validation, Time, Hashing & Safety Helpers
# ---------------------------------------------------------------------------

def is_remote_url(value: str) -> bool:
    """Return True if value looks like a URL scheme (remote or data URI)."""
    return bool(REMOTE_SCHEME_RE.match(value.strip()))


def validate_local_path_arg(path_str: str, label: str) -> Path:
    """Validate that a CLI path argument is non-empty and not a remote URL."""
    if not path_str or not path_str.strip():
        raise InputError(f"{label}: path cannot be empty")
    if is_remote_url(path_str):
        raise InputError(
            f"{label}: remote URLs are not permitted (local files only)"
        )
    return Path(path_str).expanduser()


def validate_existing_file(path_str: str, label: str) -> Path:
    """Validate that path_str points to an existing regular local file."""
    path = validate_local_path_arg(path_str, label)
    if not path.exists():
        raise InputError(f"{label}: file not found: {path_str}")
    if not path.is_file():
        raise InputError(f"{label}: path is not a regular file: {path_str}")
    return path.resolve()


def read_json_object(path: Path, label: str) -> Dict[str, Any]:
    """Read a UTF-8 JSON file and assert the top-level value is a JSON object."""
    try:
        raw = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise InputError(f"{label}: could not read file ({exc})") from exc
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise InputError(f"{label}: invalid JSON ({exc})") from exc
    if not isinstance(data, dict):
        raise InputError(f"{label}: expected a top-level JSON object")
    return data


def canonical_json_bytes(obj: Any) -> bytes:
    """Serialize obj as deterministic UTF-8 canonical JSON with sorted keys."""
    return json.dumps(
        obj,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode("utf-8")


def sha256_bytes(data: bytes) -> str:
    """Return lowercase hex SHA-256 digest of bytes."""
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> Tuple[str, int]:
    """Stream a local file and return (sha256_hex, byte_size)."""
    digest = hashlib.sha256()
    total_bytes = 0
    try:
        with path.open("rb") as handle:
            while True:
                chunk = handle.read(HASH_CHUNK_SIZE)
                if not chunk:
                    break
                digest.update(chunk)
                total_bytes += len(chunk)
    except OSError as exc:
        raise InputError(f"asset: could not read file {path.name} ({exc})") from exc
    return digest.hexdigest(), total_bytes


def is_within_directory(target: Path, base_dir: Path) -> bool:
    """Return True if resolved target path is inside or equal to resolved base_dir."""
    try:
        target.relative_to(base_dir)
        return True
    except ValueError:
        return False


def utc_now() -> datetime:
    """Return current UTC datetime."""
    return datetime.now(timezone.utc)


def format_utc_iso(dt: datetime) -> str:
    """Format a datetime as UTC ISO-8601 with trailing Z."""
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_iso_datetime(value: str) -> datetime:
    """Parse an ISO-8601 timestamp string (Python 3.9+ compatible) into UTC."""
    text = value.strip()
    if not text:
        raise ValueError("empty timestamp")
    if text.endswith(("Z", "z")):
        text = text[:-1] + "+00:00"
    dt = datetime.fromisoformat(text)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def check_kill_switch(kill_switch_path: Optional[str] = None) -> Dict[str, Any]:
    """Check environment variable and optional local file kill switch."""
    env_raw = os.environ.get(KILL_SWITCH_ENV_VAR, "")
    env_active = env_raw.strip().lower() in KILL_SWITCH_TRUTHY

    file_active = False
    file_checked = False
    if kill_switch_path is not None:
        ks_path = validate_local_path_arg(kill_switch_path, "--kill-switch")
        file_checked = True
        file_active = ks_path.exists()

    return {
        "active": bool(env_active or file_active),
        "env_active": env_active,
        "file_checked": file_checked,
        "file_active": file_active,
    }


def emit_output(payload: Dict[str, Any], human_lines: Sequence[str], as_json: bool) -> None:
    """Print deterministic JSON or concise human-readable lines to stdout."""
    if as_json:
        print(json.dumps(payload, indent=2, sort_keys=True, ensure_ascii=False))
    else:
        for line in human_lines:
            print(line)


# ---------------------------------------------------------------------------
# Subcommand 1: hash (Deterministic Bundle Bindings)
# ---------------------------------------------------------------------------

def resolve_and_hash_asset(raw_asset: Any, bundle_dir: Path) -> Dict[str, Any]:
    """Validate and hash a single asset entry from a bundle JSON."""
    if not isinstance(raw_asset, str) or not raw_asset.strip():
        raise InputError("bundle.assets: every asset entry must be a non-empty path string")
    if is_remote_url(raw_asset):
        raise InputError(f"bundle.assets: remote URLs are not permitted: {raw_asset}")

    asset_path = Path(raw_asset)
    if asset_path.is_absolute():
        candidate = asset_path
        resolved = candidate.resolve(strict=False)
    else:
        candidate = bundle_dir / asset_path
        resolved = candidate.resolve(strict=False)
        if not is_within_directory(resolved, bundle_dir):
            raise InputError(
                f"bundle.assets: relative asset escapes bundle directory: {raw_asset}"
            )

    if not candidate.exists() or not resolved.exists():
        raise InputError(f"bundle.assets: asset file not found: {raw_asset}")
    if not resolved.is_file():
        raise InputError(f"bundle.assets: asset path is not a regular file: {raw_asset}")

    digest, size_bytes = sha256_file(resolved)
    return {
        "path": raw_asset,
        "sha256": digest,
        "bytes": size_bytes,
    }


def compute_bundle_bindings(bundle_path: Path) -> Dict[str, Any]:
    """Load bundle.json, hash all referenced assets, and compute cryptographic bindings."""
    bundle = read_json_object(bundle_path, "--bundle")
    bundle_dir = bundle_path.parent.resolve()

    required_non_empty = ("channel", "account_id", "scheduled_at", "policy_version")
    for field in required_non_empty:
        val = bundle.get(field)
        if not isinstance(val, str) or not val.strip():
            raise InputError(f"bundle.{field}: required non-empty string")

    if "canonical_text" not in bundle or not isinstance(bundle["canonical_text"], str):
        raise InputError("bundle.canonical_text: required string")

    schedule_window_raw = bundle.get("schedule_window")
    if schedule_window_raw is not None:
        if not isinstance(schedule_window_raw, str) or not schedule_window_raw.strip():
            raise InputError("bundle.schedule_window: must be a non-empty string when provided")
        schedule_window = schedule_window_raw
    else:
        schedule_window = None

    ymyl_raw = bundle.get("ymyl", False)
    if not isinstance(ymyl_raw, bool):
        raise InputError("bundle.ymyl: must be a boolean when provided")

    assets_raw = bundle.get("assets", [])
    if assets_raw is None:
        assets_raw = []
    if not isinstance(assets_raw, list):
        raise InputError("bundle.assets: must be a list of file paths when provided")

    hashed_assets = [resolve_and_hash_asset(item, bundle_dir) for item in assets_raw]
    hashed_assets.sort(key=lambda item: (item["sha256"], item["path"]))
    sorted_asset_digests = sorted(item["sha256"] for item in hashed_assets)

    channel = bundle["channel"]
    account_id = bundle["account_id"]
    scheduled_at = bundle["scheduled_at"]
    policy_version = bundle["policy_version"]
    canonical_text = bundle["canonical_text"]
    effective_window = schedule_window if schedule_window is not None else scheduled_at

    content_payload = {
        "canonical_text": canonical_text,
        "sorted_asset_digests": sorted_asset_digests,
    }
    content_hash = sha256_bytes(canonical_json_bytes(content_payload))

    approval_payload = {
        "account_id": account_id,
        "canonical_text": canonical_text,
        "channel": channel,
        "policy_version": policy_version,
        "scheduled_at": scheduled_at,
        "sorted_asset_digests": sorted_asset_digests,
    }
    approval_hash = sha256_bytes(canonical_json_bytes(approval_payload))

    idempotency_payload = {
        "account_id": account_id,
        "channel": channel,
        "content_hash": content_hash,
        "schedule_window": effective_window,
    }
    idempotency_key = sha256_bytes(canonical_json_bytes(idempotency_payload))

    return {
        "schema_version": SCHEMA_VERSION,
        "command": "hash",
        "channel": channel,
        "account_id": account_id,
        "scheduled_at": scheduled_at,
        "schedule_window": effective_window,
        "policy_version": policy_version,
        "ymyl": ymyl_raw,
        "asset_count": len(hashed_assets),
        "assets": hashed_assets,
        "sorted_asset_digests": sorted_asset_digests,
        "content_hash": content_hash,
        "approval_hash": approval_hash,
        "idempotency_key": idempotency_key,
    }


def cmd_hash(args: argparse.Namespace) -> int:
    """Execute the `hash` subcommand."""
    bundle_path = validate_existing_file(args.bundle, "--bundle")
    result = compute_bundle_bindings(bundle_path)
    human = [
        f"approval_hash:   {result['approval_hash']}",
        f"content_hash:    {result['content_hash']}",
        f"idempotency_key: {result['idempotency_key']}",
        f"assets:          {result['asset_count']} (ymyl={result['ymyl']})",
    ]
    emit_output(result, human, as_json=bool(args.json))
    return 0


# ---------------------------------------------------------------------------
# Subcommand 2: verify (Pre-Dispatch Approval-Binding Gate)
# ---------------------------------------------------------------------------

def evaluate_verification(
    bundle_path: Path,
    *,
    approval_path: Optional[Path] = None,
    expected_hash: Optional[str] = None,
    kill_switch_path: Optional[str] = None,
) -> Dict[str, Any]:
    """Recompute bundle hashes and verify kill switch, hash match, and YMYL policy."""
    if approval_path is None and not expected_hash:
        raise InputError("verify requires --approval <approval.json> and/or --expected-hash <sha256>")

    bindings = compute_bundle_bindings(bundle_path)
    kill_switch = check_kill_switch(kill_switch_path)

    approval_data: Optional[Dict[str, Any]] = None
    approval_file_hash: Optional[str] = None
    if approval_path is not None:
        approval_data = read_json_object(approval_path, "--approval")
        raw_ah = approval_data.get("approval_hash")
        if raw_ah is not None:
            if not isinstance(raw_ah, str) or not raw_ah.strip():
                raise InputError("approval.approval_hash: must be a non-empty string")
            approval_file_hash = raw_ah.strip()
        elif not expected_hash:
            raise InputError("approval.approval_hash: required when --expected-hash is omitted")

    expected_cli_hash: Optional[str] = None
    if expected_hash is not None:
        if not isinstance(expected_hash, str) or not expected_hash.strip():
            raise InputError("--expected-hash: must be a non-empty SHA-256 hex string")
        expected_cli_hash = expected_hash.strip()

    reasons: List[str] = []

    # (a) Kill switch check
    if kill_switch["active"]:
        reasons.append("kill_switch_active")

    # (b) Exact byte-for-byte approval_hash match
    computed_approval = bindings["approval_hash"]
    hashes_to_check: List[Tuple[str, str]] = []
    if approval_file_hash is not None:
        hashes_to_check.append(("approval_file", approval_file_hash))
    if expected_cli_hash is not None:
        hashes_to_check.append(("expected_hash", expected_cli_hash))

    hash_matches = True
    for _source, candidate_hash in hashes_to_check:
        if not hmac.compare_digest(
            computed_approval.encode("utf-8"),
            candidate_hash.encode("utf-8"),
        ):
            hash_matches = False
    if not hash_matches:
        reasons.append("approval_hash_mismatch")

    # Optional secondary binding integrity checks if present in approval JSON
    if approval_data is not None:
        if "content_hash" in approval_data and approval_data["content_hash"] is not None:
            if not isinstance(approval_data["content_hash"], str) or not hmac.compare_digest(
                bindings["content_hash"].encode("utf-8"),
                approval_data["content_hash"].strip().encode("utf-8"),
            ):
                reasons.append("content_hash_mismatch")
        if "idempotency_key" in approval_data and approval_data["idempotency_key"] is not None:
            if not isinstance(approval_data["idempotency_key"], str) or not hmac.compare_digest(
                bindings["idempotency_key"].encode("utf-8"),
                approval_data["idempotency_key"].strip().encode("utf-8"),
            ):
                reasons.append("idempotency_key_mismatch")

    # (c) YMYL Hard Human Gate policy when --approval is provided
    ymyl = bool(bindings["ymyl"])
    autonomy_level: Optional[str] = None
    has_reviewer_id = False
    has_reviewer_credential = False

    if approval_data is not None:
        if approval_data.get("ymyl") is True:
            ymyl = True
        raw_level = approval_data.get("autonomy_level")
        if raw_level is not None:
            if not isinstance(raw_level, str) or raw_level.strip().upper() not in VALID_AUTONOMY_LEVELS:
                reasons.append("invalid_autonomy_level")
                autonomy_level = str(raw_level)
            else:
                autonomy_level = raw_level.strip().upper()

        reviewer_id = approval_data.get("reviewer_id")
        reviewer_credential = approval_data.get("reviewer_credential")
        has_reviewer_id = isinstance(reviewer_id, str) and bool(reviewer_id.strip())
        has_reviewer_credential = (
            isinstance(reviewer_credential, str) and bool(reviewer_credential.strip())
        )

        if ymyl:
            if not has_reviewer_id:
                reasons.append("ymyl_missing_reviewer_id")
            if not has_reviewer_credential:
                reasons.append("ymyl_missing_reviewer_credential")
            if autonomy_level == "L2":
                reasons.append("ymyl_l2_forbidden")

    verified = len(reasons) == 0
    return {
        "schema_version": SCHEMA_VERSION,
        "command": "verify",
        "verified": verified,
        "reasons": reasons,
        "kill_switch": kill_switch,
        "ymyl": ymyl,
        "autonomy_level": autonomy_level,
        "approval_checked": approval_data is not None,
        "has_reviewer_id": has_reviewer_id,
        "has_reviewer_credential": has_reviewer_credential,
        "computed": {
            "approval_hash": computed_approval,
            "content_hash": bindings["content_hash"],
            "idempotency_key": bindings["idempotency_key"],
        },
        "expected_hash": expected_cli_hash or approval_file_hash,
    }


def cmd_verify(args: argparse.Namespace) -> int:
    """Execute the `verify` subcommand."""
    bundle_path = validate_existing_file(args.bundle, "--bundle")
    approval_path = (
        validate_existing_file(args.approval, "--approval") if args.approval else None
    )
    result = evaluate_verification(
        bundle_path,
        approval_path=approval_path,
        expected_hash=args.expected_hash,
        kill_switch_path=args.kill_switch,
    )
    status = "VERIFIED" if result["verified"] else f"BLOCKED ({', '.join(result['reasons'])})"
    human = [
        f"Verify: {status}",
        f"approval_hash: {result['computed']['approval_hash']}",
    ]
    emit_output(result, human, as_json=bool(args.json))
    return 0 if result["verified"] else 1


# ---------------------------------------------------------------------------
# Subcommand 3: ledger (Crash-Safe Append-Only Publishing State Machine)
# ---------------------------------------------------------------------------

def _parse_ledger_lines(raw_text: str) -> List[Dict[str, Any]]:
    """Parse and validate JSONL lines from a ledger payload."""
    records: List[Dict[str, Any]] = []
    for idx, line in enumerate(raw_text.splitlines(), start=1):
        stripped = line.strip()
        if not stripped:
            continue
        try:
            item = json.loads(stripped)
        except json.JSONDecodeError as exc:
            raise InputError(f"--ledger: invalid JSON on line {idx} ({exc})") from exc
        if not isinstance(item, dict):
            raise InputError(f"--ledger: line {idx} must be a JSON object")
        key = item.get("idempotency_key")
        state = item.get("state")
        if not isinstance(key, str) or not key.strip():
            raise InputError(f"--ledger: line {idx} missing non-empty idempotency_key")
        if state not in VALID_STATES:
            raise InputError(f"--ledger: line {idx} has invalid state '{state}'")
        records.append(item)
    return records


def parse_ledger_records(ledger_path: Path) -> List[Dict[str, Any]]:
    """Read and validate all JSONL records from an existing ledger file."""
    if not ledger_path.exists():
        return []
    if not ledger_path.is_file():
        raise InputError(f"--ledger: path is not a regular file: {ledger_path}")

    try:
        raw_text = ledger_path.read_text(encoding="utf-8")
    except OSError as exc:
        raise InputError(f"--ledger: could not read file ({exc})") from exc
    return _parse_ledger_lines(raw_text)


def resolve_ledger_states(records: Sequence[Dict[str, Any]]) -> Dict[str, Dict[str, Any]]:
    """Fold append-only ledger records into resolved current state per idempotency_key."""
    resolved: Dict[str, Dict[str, Any]] = {}
    for rec in records:
        key = rec["idempotency_key"]
        prev = resolved.get(key)
        entry: Dict[str, Any] = {
            "idempotency_key": key,
            "state": rec["state"],
            "channel": rec.get("channel") or (prev["channel"] if prev else None),
            "approval_hash": rec.get("approval_hash") or (prev["approval_hash"] if prev else None),
            "approved_hash": (
                rec.get("approval_hash")
                if rec["state"] == "approved" and rec.get("approval_hash")
                else (prev["approved_hash"] if prev else None)
            ),
            "autonomy_level": (
                rec.get("autonomy_level")
                or (prev["autonomy_level"] if prev else None)
            ),
            "ymyl": bool(rec.get("ymyl")) or (bool(prev["ymyl"]) if prev else False),
            "remote_id": rec.get("remote_id") or (prev["remote_id"] if prev else None),
            "url": rec.get("url") or (prev["url"] if prev else None),
            "note": rec.get("note") if rec.get("note") is not None else (prev["note"] if prev else None),
            "updated_at": rec.get("timestamp"),
            "event_count": (prev["event_count"] + 1) if prev else 1,
            "needs_reconciliation": rec["state"] == "dispatching",
        }
        resolved[key] = entry
    return resolved


def validate_ledger_transition(
    *,
    current_entry: Optional[Dict[str, Any]],
    next_state: str,
    approval_hash: Optional[str],
    autonomy_level: Optional[str],
    ymyl: bool,
    kill_switch: Dict[str, Any],
) -> List[str]:
    """Validate state transition and dispatching safety gates. Return list of refusal reasons."""
    reasons: List[str] = []
    current_state = current_entry["state"] if current_entry else None

    effective_ymyl = bool(ymyl or (current_entry and current_entry.get("ymyl")))
    effective_autonomy = autonomy_level or (
        current_entry.get("autonomy_level") if current_entry else None
    )

    if next_state == "dispatching":
        if kill_switch["active"]:
            reasons.append("kill_switch_active")
        if current_state in ("dispatching", "published"):
            reasons.append("duplicate_dispatch_blocked")
        if effective_ymyl and effective_autonomy == "L2":
            reasons.append("ymyl_l2_forbidden")
        if (
            current_entry
            and current_entry.get("approved_hash")
            and approval_hash
            and not hmac.compare_digest(
                str(current_entry["approved_hash"]).encode("utf-8"),
                approval_hash.encode("utf-8"),
            )
        ):
            reasons.append("approval_hash_mismatch")

    allowed_next = VALID_TRANSITIONS.get(current_state, ())
    if next_state not in allowed_next:
        if current_state == "drafted" and next_state == "approved":
            reasons.append("missing_checked_gate")
        reasons.append("invalid_state_transition")

    return reasons


def append_ledger_record_safe(
    ledger_path: Path,
    *,
    idempotency_key: str,
    state: str,
    approval_hash: Optional[str] = None,
    channel: Optional[str] = None,
    autonomy_level: Optional[str] = None,
    ymyl: bool = False,
    remote_id: Optional[str] = None,
    url: Optional[str] = None,
    note: Optional[str] = None,
    kill_switch_path: Optional[str] = None,
) -> Tuple[bool, Dict[str, Any]]:
    """Atomically lock, validate, and fsync-append a state transition record."""
    if not idempotency_key or not idempotency_key.strip():
        raise InputError("--idempotency-key: required non-empty string for --action record")
    if state not in VALID_STATES:
        raise InputError(f"--state: invalid state '{state}'")
    if autonomy_level is not None and autonomy_level not in VALID_AUTONOMY_LEVELS:
        raise InputError(f"--autonomy-level: must be one of {', '.join(VALID_AUTONOMY_LEVELS)}")

    kill_switch = check_kill_switch(kill_switch_path)
    try:
        ledger_path.parent.mkdir(parents=True, exist_ok=True)
        handle = ledger_path.open("a+", encoding="utf-8")
    except OSError as exc:
        raise InputError(f"--ledger: could not open file ({exc})") from exc

    # Hold an advisory exclusive lock across read-validate-append so concurrent
    # dispatchers cannot race past duplicate-post protection.
    with handle:
        if fcntl is not None:
            fcntl.flock(handle.fileno(), fcntl.LOCK_EX)
        try:
            handle.seek(0)
            records = _parse_ledger_lines(handle.read())

            resolved = resolve_ledger_states(records)
            current_entry = resolved.get(idempotency_key)
            current_state = current_entry["state"] if current_entry else None

            reasons = validate_ledger_transition(
                current_entry=current_entry,
                next_state=state,
                approval_hash=approval_hash,
                autonomy_level=autonomy_level,
                ymyl=ymyl,
                kill_switch=kill_switch,
            )
            if reasons:
                return False, {
                    "schema_version": SCHEMA_VERSION,
                    "command": "ledger",
                    "action": "record",
                    "recorded": False,
                    "idempotency_key": idempotency_key,
                    "previous_state": current_state,
                    "requested_state": state,
                    "reasons": reasons,
                    "kill_switch": kill_switch,
                }

            effective_ymyl = bool(ymyl or (current_entry and current_entry.get("ymyl")))
            effective_autonomy = autonomy_level or (
                current_entry.get("autonomy_level") if current_entry else None
            )
            effective_channel = channel or (
                current_entry.get("channel") if current_entry else None
            )
            effective_approval = approval_hash or (
                current_entry.get("approval_hash") if current_entry else None
            )

            event: Dict[str, Any] = {
                "timestamp": format_utc_iso(utc_now()),
                "idempotency_key": idempotency_key,
                "state": state,
                "previous_state": current_state,
                "approval_hash": effective_approval,
                "channel": effective_channel,
                "autonomy_level": effective_autonomy,
                "ymyl": effective_ymyl,
                "remote_id": remote_id,
                "url": url,
                "note": note,
            }

            line_bytes = (
                json.dumps(event, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
                + "\n"
            )
            handle.seek(0, os.SEEK_END)
            handle.write(line_bytes)
            handle.flush()
            os.fsync(handle.fileno())

            return True, {
                "schema_version": SCHEMA_VERSION,
                "command": "ledger",
                "action": "record",
                "recorded": True,
                "idempotency_key": idempotency_key,
                "previous_state": current_state,
                "state": state,
                "event": event,
            }
        finally:
            if fcntl is not None:
                fcntl.flock(handle.fileno(), fcntl.LOCK_UN)


def cmd_ledger(args: argparse.Namespace) -> int:
    """Execute the `ledger` subcommand (`status` or `record`)."""
    ledger_path = validate_local_path_arg(args.ledger, "--ledger")

    if args.action == "status":
        records = parse_ledger_records(ledger_path)
        resolved = resolve_ledger_states(records)

        if args.idempotency_key:
            key = args.idempotency_key
            entry = resolved.get(key)
            stuck = [key] if (entry and entry["state"] == "dispatching") else []
            payload: Dict[str, Any] = {
                "schema_version": SCHEMA_VERSION,
                "command": "ledger",
                "action": "status",
                "idempotency_key": key,
                "found": entry is not None,
                "entry": entry,
                "stuck_dispatching": stuck,
                "needs_reconciliation": bool(stuck),
            }
            if entry is None:
                human = [f"Key {key}: not found"]
            else:
                flag = " [STUCK: NEEDS RECONCILIATION]" if entry["needs_reconciliation"] else ""
                human = [
                    f"Key {key}: state={entry['state']} events={entry['event_count']}{flag}"
                ]
            emit_output(payload, human, as_json=bool(args.json))
            return 0

        entries = [resolved[k] for k in sorted(resolved)]
        stuck_keys = [e["idempotency_key"] for e in entries if e["state"] == "dispatching"]
        payload = {
            "schema_version": SCHEMA_VERSION,
            "command": "ledger",
            "action": "status",
            "total_events": len(records),
            "total_keys": len(entries),
            "stuck_dispatching": stuck_keys,
            "needs_reconciliation": bool(stuck_keys),
            "entries": entries,
        }
        human_lines = [
            f"Ledger status: {len(entries)} keys, {len(records)} events, "
            f"stuck_dispatching={len(stuck_keys)}"
        ]
        for e in entries:
            flag = " [STUCK: NEEDS RECONCILIATION]" if e["needs_reconciliation"] else ""
            human_lines.append(
                f"  - {e['idempotency_key']}: {e['state']} (channel={e['channel']}){flag}"
            )
        emit_output(payload, human_lines, as_json=bool(args.json))
        return 0

    # action == "record"
    if not args.idempotency_key:
        raise InputError("--idempotency-key is required when --action record")
    if not args.state:
        raise InputError("--state is required when --action record")

    ok, payload = append_ledger_record_safe(
        ledger_path,
        idempotency_key=args.idempotency_key,
        state=args.state,
        approval_hash=args.approval_hash,
        channel=args.channel,
        autonomy_level=args.autonomy_level,
        ymyl=bool(args.ymyl),
        remote_id=args.remote_id,
        url=args.url,
        note=args.note,
        kill_switch_path=args.kill_switch,
    )
    if ok:
        human = [
            f"Recorded: {payload['idempotency_key']} "
            f"{payload['previous_state'] or 'NEW'} -> {payload['state']}"
        ]
    else:
        human = [
            f"Refused: {payload['idempotency_key']} "
            f"{payload['previous_state'] or 'NEW'} -> {payload['requested_state']} "
            f"({', '.join(payload['reasons'])})"
        ]
    emit_output(payload, human, as_json=bool(args.json))
    return 0 if ok else 1


# ---------------------------------------------------------------------------
# Subcommand 4: loop-check (Loop State & Run-Log Safety Validator)
# ---------------------------------------------------------------------------

def _contains_phone_pii(text: str) -> bool:
    """Return True if text matches a raw phone number pattern with 8-15 digits."""
    for pattern in PHONE_PII_PATTERNS:
        for match in pattern.finditer(text):
            digits = sum(ch.isdigit() for ch in match.group(0))
            if 8 <= digits <= 15:
                return True
    return False


def scan_object_for_pii(
    obj: Any,
    *,
    source: str = "state",
    prefix: str = "",
) -> List[Dict[str, str]]:
    """Recursively scan JSON data for raw email/phone PII without recording raw values."""
    findings: List[Dict[str, str]] = []

    def _scan_text(text: str, location: str) -> None:
        if EMAIL_PII_RE.search(text):
            findings.append({"rule": "email_pii", "location": location, "source": source})
        if _contains_phone_pii(text):
            findings.append({"rule": "phone_pii", "location": location, "source": source})

    def _walk(node: Any, path: str) -> None:
        if isinstance(node, str):
            _scan_text(node, path or "<root>")
        elif isinstance(node, dict):
            for k, v in node.items():
                key_str = str(k)
                child_path = f"{path}.{key_str}" if path else key_str
                _scan_text(key_str, f"{child_path}<key>")
                _walk(v, child_path)
        elif isinstance(node, list):
            for idx, item in enumerate(node):
                _walk(item, f"{path}[{idx}]")

    _walk(obj, prefix)
    return findings


def _parse_cooldown_expiry(value: Any) -> Optional[datetime]:
    """Parse cooldown expiry from ISO string, numeric unix timestamp, or dict."""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return datetime.fromtimestamp(float(value), tz=timezone.utc)
    if isinstance(value, str):
        try:
            return parse_iso_datetime(value)
        except ValueError:
            return None
    if isinstance(value, dict):
        for field in ("expires_at", "until", "until_ts"):
            if field in value:
                return _parse_cooldown_expiry(value[field])
    return None


def _is_run_failure(entry: Dict[str, Any]) -> bool:
    """Determine whether a run-log entry represents a failed loop execution."""
    status = str(entry.get("status", "")).strip().lower()
    if status in ("error", "failed", "failure"):
        return True
    if entry.get("failed") is True or entry.get("ok") is False:
        return True
    errors = entry.get("errors")
    if isinstance(errors, int) and not isinstance(errors, bool) and errors > 0:
        return True
    if isinstance(errors, list) and len(errors) > 0:
        return True
    return False


def _extract_acted_count(entry: Dict[str, Any]) -> Optional[int]:
    """Extract numeric acted count from a run-log entry if present."""
    for key in ("acted", "actions_taken"):
        val = entry.get(key)
        if isinstance(val, int) and not isinstance(val, bool) and val >= 0:
            return val
    return None


def parse_run_log(run_log_path: Path) -> List[Dict[str, Any]]:
    """Read an append-only JSONL loop run log."""
    try:
        raw_lines = run_log_path.read_text(encoding="utf-8").splitlines()
    except OSError as exc:
        raise InputError(f"--run-log: could not read file ({exc})") from exc

    entries: List[Dict[str, Any]] = []
    for idx, line in enumerate(raw_lines, start=1):
        stripped = line.strip()
        if not stripped:
            continue
        try:
            item = json.loads(stripped)
        except json.JSONDecodeError as exc:
            raise InputError(f"--run-log: invalid JSON on line {idx} ({exc})") from exc
        if not isinstance(item, dict):
            raise InputError(f"--run-log: line {idx} must be a JSON object")
        entries.append(item)
    return entries


def evaluate_loop_state(
    state_data: Dict[str, Any],
    *,
    run_log_entries: Optional[Sequence[Dict[str, Any]]] = None,
    now: Optional[datetime] = None,
    vanity_window: int = 5,
    max_consecutive_failures: int = 2,
) -> Dict[str, Any]:
    """Validate loop state schema, overlap, cooldowns, circuit breaker, vanity patterns, and PII."""
    if vanity_window < 1:
        raise InputError("--vanity-window must be >= 1")
    if max_consecutive_failures < 1:
        raise InputError("--max-consecutive-failures must be >= 1")

    ref_now = now.astimezone(timezone.utc) if now is not None else utc_now()
    violations: List[str] = []
    warnings: List[str] = []

    # 1. Required schema fields
    missing_fields = [f for f in LOOP_REQUIRED_FIELDS if f not in state_data]
    if missing_fields:
        violations.append("missing_required_fields")

    type_errors: List[str] = []
    last_run = state_data.get("last_run")
    if "last_run" in state_data and last_run is not None:
        if not isinstance(last_run, str):
            type_errors.append("last_run")
        else:
            try:
                parse_iso_datetime(last_run)
            except ValueError:
                type_errors.append("last_run")

    handled = state_data.get("handled")
    if "handled" in state_data and not isinstance(handled, (list, dict)):
        type_errors.append("handled")

    cooldowns = state_data.get("cooldowns")
    if "cooldowns" in state_data and not isinstance(cooldowns, dict):
        type_errors.append("cooldowns")

    counters = state_data.get("counters")
    if "counters" in state_data and not isinstance(counters, dict):
        type_errors.append("counters")

    if type_errors:
        violations.append("invalid_field_types")

    # 2. Active in_flight overlap
    in_flight = state_data.get("in_flight")
    in_flight_active = False
    in_flight_count = 0
    if isinstance(in_flight, (list, dict)):
        in_flight_count = len(in_flight)
        in_flight_active = in_flight_count > 0
    elif isinstance(in_flight, bool):
        in_flight_active = in_flight
        in_flight_count = 1 if in_flight else 0
    elif isinstance(in_flight, str):
        in_flight_active = bool(in_flight.strip())
        in_flight_count = 1 if in_flight_active else 0
    elif in_flight is not None:
        type_errors.append("in_flight")
        if "invalid_field_types" not in violations:
            violations.append("invalid_field_types")

    if in_flight_active:
        violations.append("in_flight_overlap")

    # 3. Cooldowns: active vs expired
    active_cooldowns: List[Dict[str, str]] = []
    expired_cooldowns: List[Dict[str, str]] = []
    unparseable_cooldowns: List[str] = []

    if isinstance(cooldowns, dict):
        for cd_key in sorted(cooldowns):
            expiry = _parse_cooldown_expiry(cooldowns[cd_key])
            if expiry is None:
                unparseable_cooldowns.append(str(cd_key))
            elif expiry > ref_now:
                active_cooldowns.append({
                    "key": str(cd_key),
                    "expires_at": format_utc_iso(expiry),
                })
            else:
                expired_cooldowns.append({
                    "key": str(cd_key),
                    "expires_at": format_utc_iso(expiry),
                })

    if expired_cooldowns:
        warnings.append("expired_cooldowns_present")
    if unparseable_cooldowns:
        warnings.append("unparseable_cooldowns_present")

    # 4. Repeat-failure circuit breaker (consecutive_failures >= max_consecutive_failures)
    state_consecutive_failures = 0
    if isinstance(counters, dict):
        raw_cf = counters.get("consecutive_failures", 0)
        if isinstance(raw_cf, int) and not isinstance(raw_cf, bool) and raw_cf >= 0:
            state_consecutive_failures = raw_cf

    log_entries: List[Dict[str, Any]] = list(run_log_entries) if run_log_entries is not None else []
    if not log_entries and isinstance(state_data.get("recent_runs"), list):
        log_entries = [r for r in state_data["recent_runs"] if isinstance(r, dict)]

    log_consecutive_failures = 0
    for entry in reversed(log_entries):
        if _is_run_failure(entry):
            log_consecutive_failures += 1
        else:
            break

    consecutive_failures = max(state_consecutive_failures, log_consecutive_failures)
    circuit_breaker_tripped = consecutive_failures >= max_consecutive_failures
    if circuit_breaker_tripped:
        violations.append("circuit_breaker_tripped")

    # 5. Vanity-loop pattern detection (warnings)
    vanity_patterns: List[str] = []
    acted_series = [
        count
        for count in (_extract_acted_count(e) for e in log_entries)
        if count is not None
    ]
    if len(acted_series) >= vanity_window:
        window = acted_series[-vanity_window:]
        if all(c == 0 for c in window):
            vanity_patterns.append("all_idle")
            warnings.append("vanity_loop_all_idle")
        elif all(c > 0 for c in window):
            vanity_patterns.append("always_acting")
            warnings.append("vanity_loop_always_acting")
    elif isinstance(counters, dict):
        cz = counters.get("consecutive_zero_acted", 0)
        cn = counters.get("consecutive_nonzero_acted", 0)
        if isinstance(cz, int) and not isinstance(cz, bool) and cz >= vanity_window:
            vanity_patterns.append("all_idle")
            warnings.append("vanity_loop_all_idle")
        if isinstance(cn, int) and not isinstance(cn, bool) and cn >= vanity_window:
            vanity_patterns.append("always_acting")
            warnings.append("vanity_loop_always_acting")

    # 6. Raw email/phone PII scan (state file + run log)
    pii_findings = scan_object_for_pii(state_data, source="state")
    if run_log_entries is not None:
        for idx, entry in enumerate(run_log_entries):
            pii_findings.extend(
                scan_object_for_pii(entry, source="run_log", prefix=f"run_log[{idx}]")
            )
    if pii_findings:
        violations.append("raw_pii_detected")

    healthy = len(violations) == 0
    return {
        "schema_version": SCHEMA_VERSION,
        "command": "loop-check",
        "healthy": healthy,
        "checked_at": format_utc_iso(ref_now),
        "violations": violations,
        "warnings": warnings,
        "schema": {
            "missing_fields": missing_fields,
            "type_errors": type_errors,
        },
        "in_flight": {
            "active": in_flight_active,
            "count": in_flight_count,
        },
        "cooldowns": {
            "active": active_cooldowns,
            "expired": expired_cooldowns,
            "unparseable": unparseable_cooldowns,
        },
        "circuit_breaker": {
            "tripped": circuit_breaker_tripped,
            "consecutive_failures": consecutive_failures,
            "threshold": max_consecutive_failures,
        },
        "vanity_loop": {
            "detected": bool(vanity_patterns),
            "patterns": vanity_patterns,
            "window": vanity_window,
            "runs_evaluated": len(acted_series),
        },
        "pii": {
            "detected": bool(pii_findings),
            "finding_count": len(pii_findings),
            "findings": pii_findings,
        },
    }


def cmd_loop_check(args: argparse.Namespace) -> int:
    """Execute the `loop-check` subcommand."""
    state_path = validate_existing_file(args.state, "--state")
    state_data = read_json_object(state_path, "--state")

    run_log_entries: Optional[List[Dict[str, Any]]] = None
    if args.run_log:
        run_log_path = validate_existing_file(args.run_log, "--run-log")
        run_log_entries = parse_run_log(run_log_path)

    ref_now: Optional[datetime] = None
    if args.now:
        try:
            ref_now = parse_iso_datetime(args.now)
        except ValueError as exc:
            raise InputError(f"--now: invalid ISO-8601 timestamp ({exc})") from exc

    result = evaluate_loop_state(
        state_data,
        run_log_entries=run_log_entries,
        now=ref_now,
        vanity_window=args.vanity_window,
        max_consecutive_failures=args.max_consecutive_failures,
    )

    status = "HEALTHY" if result["healthy"] else f"UNHEALTHY ({', '.join(result['violations'])})"
    human = [
        f"Loop check: {status}",
        (
            f"in_flight={result['in_flight']['count']}, "
            f"cooldowns_active={len(result['cooldowns']['active'])}, "
            f"cooldowns_expired={len(result['cooldowns']['expired'])}, "
            f"consecutive_failures={result['circuit_breaker']['consecutive_failures']}, "
            f"pii_findings={result['pii']['finding_count']}"
        ),
    ]
    if result["warnings"]:
        human.append(f"Warnings: {', '.join(result['warnings'])}")

    emit_output(result, human, as_json=bool(args.json))
    return 0 if result["healthy"] else 1


# ---------------------------------------------------------------------------
# CLI Parser & Entrypoint
# ---------------------------------------------------------------------------

def build_parser() -> argparse.ArgumentParser:
    """Build the top-level CLI parser with hash, verify, ledger, and loop-check subcommands."""
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument(
        "--json",
        action="store_true",
        default=argparse.SUPPRESS,
        help="Print machine-readable JSON output to stdout.",
    )

    parser = argparse.ArgumentParser(
        prog="content_ledger.py",
        description=(
            "Zero-dependency local cryptographic binding, crash-safe publishing ledger, "
            "and loop-state safety validator for content-ops. Local files only; zero network calls."
        ),
    )
    parser.add_argument(
        "--json",
        action="store_true",
        default=False,
        help="Print machine-readable JSON output to stdout.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    # hash
    p_hash = subparsers.add_parser(
        "hash",
        parents=[common],
        help="Compute deterministic approval_hash, content_hash, and idempotency_key for a bundle.",
    )
    p_hash.add_argument("--bundle", required=True, help="Path to local bundle JSON file.")
    p_hash.set_defaults(handler=cmd_hash)

    # verify
    p_verify = subparsers.add_parser(
        "verify",
        parents=[common],
        help="Verify kill switch, exact approval_hash binding, and YMYL human-gate policy.",
    )
    p_verify.add_argument("--bundle", required=True, help="Path to local bundle JSON file.")
    p_verify.add_argument(
        "--approval",
        help="Path to local approval JSON file (supports YMYL reviewer & autonomy_level checks).",
    )
    p_verify.add_argument(
        "--expected-hash",
        help="Expected SHA-256 approval_hash string.",
    )
    p_verify.add_argument(
        "--kill-switch",
        help="Optional path to local KILL_SWITCH file (also checks CONTENT_OPS_KILL_SWITCH env).",
    )
    p_verify.set_defaults(handler=cmd_verify)

    # ledger
    p_ledger = subparsers.add_parser(
        "ledger",
        parents=[common],
        help="Query or append to the crash-safe JSONL publishing state machine.",
    )
    p_ledger.add_argument("--ledger", required=True, help="Path to local ledger JSONL file.")
    p_ledger.add_argument(
        "--action",
        required=True,
        choices=("status", "record"),
        help="Ledger action: 'status' to inspect or 'record' to append a transition.",
    )
    p_ledger.add_argument("--idempotency-key", help="Content bundle idempotency key.")
    p_ledger.add_argument("--approval-hash", help="SHA-256 approval hash for the bundle.")
    p_ledger.add_argument(
        "--state",
        choices=VALID_STATES,
        help="Target state when --action record.",
    )
    p_ledger.add_argument("--channel", help="Publishing channel identifier.")
    p_ledger.add_argument(
        "--autonomy-level",
        choices=VALID_AUTONOMY_LEVELS,
        help="Autonomy level (L0, L1, or L2). YMYL is permanently blocked from L2.",
    )
    p_ledger.add_argument(
        "--ymyl",
        action="store_true",
        default=False,
        help="Mark item as YMYL (Your Money or Your Life; blocks L2 auto-publish).",
    )
    p_ledger.add_argument("--remote-id", help="Optional remote platform post ID.")
    p_ledger.add_argument("--url", help="Optional published remote URL.")
    p_ledger.add_argument("--note", help="Optional short operational note.")
    p_ledger.add_argument(
        "--kill-switch",
        help="Optional path to local KILL_SWITCH file (also checks CONTENT_OPS_KILL_SWITCH env).",
    )
    p_ledger.set_defaults(handler=cmd_ledger)

    # loop-check
    p_loop = subparsers.add_parser(
        "loop-check",
        parents=[common],
        help="Validate loop state JSON and optional run log for safety, overlap, and PII.",
    )
    p_loop.add_argument(
        "--state",
        required=True,
        help="Path to local loop state JSON file (e.g. .content-ops/loops/<loop>.json).",
    )
    p_loop.add_argument(
        "--run-log",
        help="Optional path to append-only JSONL loop run log.",
    )
    p_loop.add_argument(
        "--now",
        help="Optional ISO-8601 UTC timestamp for deterministic cooldown checks.",
    )
    p_loop.add_argument(
        "--vanity-window",
        type=int,
        default=5,
        help="Number of trailing runs to inspect for vanity-loop patterns (default: 5).",
    )
    p_loop.add_argument(
        "--max-consecutive-failures",
        type=int,
        default=2,
        help="Consecutive failure threshold for circuit breaker (default: 2).",
    )
    p_loop.set_defaults(handler=cmd_loop_check)

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    """CLI entrypoint returning exit code 0, 1, or 2."""
    parser = build_parser()
    try:
        args = parser.parse_args(argv)
    except SystemExit as exc:
        return exc.code if isinstance(exc.code, int) else 2

    try:
        return int(args.handler(args))
    except ContentLedgerError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return exc.exit_code


if __name__ == "__main__":
    sys.exit(main())

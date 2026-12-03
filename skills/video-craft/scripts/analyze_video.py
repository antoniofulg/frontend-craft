#!/usr/bin/env python3
"""analyze_video.py - local FFmpeg/ffprobe video analysis, comparison, and QA CLI.

Original code for the video-craft skill, licensed CC BY 4.0.
Zero third-party dependencies: uses Python 3 standard library plus local
`ffmpeg` and `ffprobe` binaries already on PATH.

Safety contract:
  - Local files only: rejects remote URLs, never downloads media, never invokes
    yt-dlp, never installs packages, and never makes network requests.
  - Telemetry off: always forces HYPERFRAMES_NO_TELEMETRY=1 in subprocess
    environments (including whenever --use-hyperframes is passed).

Subcommands:
  analyze <video> --out <dir>
      Probe geometry (rotation-aware), detect scene cuts, black/freeze frames,
      silence, loudness (ebur128), optional Whisper word timing & pause audio
      activity, pixel hex samples, and visual contact sheets.

  compare <ref-video-or-json> <out-video> --out <dir>
      Compare rhythm and aspect metrics against a reference video or saved
      report.json, check tolerance gates, and build a stacked comparison strip.

  qa <video> --out <dir>
      Full-stream decode check, black/freeze/loudness scan, optional expected
      duration drift check, optional WebVTT secret/PII leak scan, safe-zone
      9:16 overlay QA sheet, and motion-delta verification.

Exit codes:
  0 = pass (or --help / -h)
  1 = QA defect or comparison tolerance gate failure
  2 = bad input, rejected URL, invalid flag, or missing ffmpeg/ffprobe binary
"""

from __future__ import annotations

import argparse
import json
import math
import os
from pathlib import Path
import re
import shutil
import statistics
import subprocess
import sys
from typing import Any, Dict, List, Optional, Sequence, Tuple


# ---------------------------------------------------------------------------
# Constants & Exceptions
# ---------------------------------------------------------------------------

CUT_DEBOUNCE_MIN_GAP_S = 0.15
MAX_CUT_STRIPS = 24
SPEECH_PAUSE_MIN_S = 0.6
PAUSE_SILENCE_RATIO_THRESHOLD = 0.8
OVERVIEW_MIN_FRAMES = 8
OVERVIEW_MAX_FRAMES = 48
OVERVIEW_COLS = 8
MOTION_DELTA_S = 0.2
COMPARE_STRIP_FRAMES = 8
QA_FRAME_FRACTIONS = (0.0, 0.10, 0.25, 0.50, 0.75, 0.90)

# Standard 9:16 safe-zone reference canvas (1080x1920)
SAFE_ZONE_REF_W = 1080
SAFE_ZONE_REF_H = 1920
SAFE_ZONE_TOP_Y = 270
SAFE_ZONE_BOTTOM_Y = 1250
SAFE_ZONE_RIGHT_X = 875

REMOTE_SCHEME_RE = re.compile(r"^(?:[a-zA-Z][a-zA-Z0-9+.-]*://|data:)", re.IGNORECASE)

VTT_TIMESTAMP_RE = re.compile(
    r"^\s*(?:\d{2}:)?\d{2}:\d{2}\.\d{3}\s*-->\s*(?:\d{2}:)?\d{2}:\d{2}\.\d{3}"
)

# Secret / PII / internal-environment leak patterns for VTT caption text
VTT_LEAK_PATTERNS: Tuple[Tuple[str, re.Pattern], ...] = (
    (
        "db_connection_url",
        re.compile(
            r"\b(?:postgres(?:ql)?|mongodb(?:\+srv)?|rediss?|mysql|mariadb|amqp)://[^\s\"'<>]+",
            re.IGNORECASE,
        ),
    ),
    (
        "localhost_address",
        re.compile(
            r"\b(?:localhost(?::\d{1,5})?|127\.0\.0\.1(?::\d{1,5})?|0\.0\.0\.0(?::\d{1,5})?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "bearer_token",
        re.compile(r"\bBearer\s+[A-Za-z0-9._\-]{8,}\b", re.IGNORECASE),
    ),
    (
        "api_or_pat_token",
        re.compile(
            r"\b(?:sk-(?:proj-|live-|test-)?[A-Za-z0-9_\-]{12,}"
            r"|ghp_[A-Za-z0-9]{20,}"
            r"|gho_[A-Za-z0-9]{20,}"
            r"|github_pat_[A-Za-z0-9_]{20,}"
            r"|AKIA[0-9A-Z]{16})\b"
        ),
    ),
    (
        "otp_code",
        re.compile(r"(?<![#:\d.,/\-])\b\d{6}\b(?![:\d.,/\-])"),
    ),
)

_FILTER_SUPPORT_CACHE: Dict[Tuple[str, str], bool] = {}


class VideoToolError(Exception):
    """Base error with an associated process exit code."""

    exit_code: int = 2

    def __init__(self, message: str, exit_code: int = 2) -> None:
        super().__init__(message)
        self.exit_code = exit_code


class InputError(VideoToolError):
    """Invalid argument, missing local file, or rejected remote URL."""


class MissingBinaryError(VideoToolError):
    """Required local binary (ffmpeg or ffprobe) not found on PATH."""


class ProcessingError(VideoToolError):
    """FFmpeg or ffprobe invocation failed."""


# ---------------------------------------------------------------------------
# Safety & Environment Helpers
# ---------------------------------------------------------------------------

def is_remote_url(value: str) -> bool:
    """Return True if value looks like a URL scheme (remote or data URI)."""
    return bool(REMOTE_SCHEME_RE.match(value.strip()))


def validate_local_file(path_str: str, label: str = "input") -> Path:
    """Validate that path_str is an existing local file and not a remote URL."""
    if not path_str or not path_str.strip():
        raise InputError(f"{label}: path cannot be empty")
    if is_remote_url(path_str):
        raise InputError(
            f"{label}: remote URLs are not permitted (local files only): {path_str}"
        )
    path = Path(path_str).expanduser()
    if not path.exists():
        raise InputError(f"{label}: file not found: {path_str}")
    if not path.is_file():
        raise InputError(f"{label}: path is not a regular file: {path_str}")
    return path.resolve()


def build_safe_env(
    extra: Optional[Dict[str, str]] = None,
    use_hyperframes: bool = False,
) -> Dict[str, str]:
    """Build subprocess environment with HyperFrames telemetry forced off."""
    env = dict(os.environ)
    if extra:
        env.update(extra)
    # Always force telemetry off; especially required when --use-hyperframes is set.
    env["HYPERFRAMES_NO_TELEMETRY"] = "1"
    if use_hyperframes:
        os.environ["HYPERFRAMES_NO_TELEMETRY"] = "1"
    return env


def require_binary(name: str) -> str:
    """Locate a local binary on PATH without installing anything."""
    located = shutil.which(name)
    if not located:
        raise MissingBinaryError(
            f"Required binary '{name}' was not found on PATH. "
            "Install it manually before running this command."
        )
    return located


def run_process(
    cmd: Sequence[str],
    *,
    binary_output: bool = False,
    check: bool = True,
    use_hyperframes: bool = False,
) -> subprocess.CompletedProcess:
    """Run a local subprocess with safe env and no shell invocation."""
    try:
        proc = subprocess.run(
            list(cmd),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=build_safe_env(use_hyperframes=use_hyperframes),
            text=not binary_output,
            encoding=None if binary_output else "utf-8",
            errors=None if binary_output else "replace",
            check=False,
        )
    except FileNotFoundError as exc:
        raise MissingBinaryError(f"Executable not found: {cmd[0]}") from exc
    except OSError as exc:
        raise ProcessingError(f"Failed to run {cmd[0]}: {exc}") from exc

    if check and proc.returncode != 0:
        err_text = (
            proc.stderr.decode("utf-8", errors="replace")
            if binary_output and isinstance(proc.stderr, bytes)
            else str(proc.stderr or "")
        )
        tail = "\n".join(err_text.strip().splitlines()[-8:])
        raise ProcessingError(
            f"Command failed (exit {proc.returncode}): {cmd[0]}\n{tail}".strip()
        )
    return proc


def ffmpeg_supports_filter(ffmpeg_bin: str, filter_name: str) -> bool:
    """Check whether local ffmpeg reports support for a filter (cached)."""
    cache_key = (ffmpeg_bin, filter_name)
    if cache_key in _FILTER_SUPPORT_CACHE:
        return _FILTER_SUPPORT_CACHE[cache_key]
    proc = run_process([ffmpeg_bin, "-hide_banner", "-filters"], check=False)
    pattern = re.compile(rf"^\s*[T.S.C.]+\s+{re.escape(filter_name)}\s+", re.MULTILINE)
    supported = proc.returncode == 0 and bool(pattern.search(proc.stdout or ""))
    _FILTER_SUPPORT_CACHE[cache_key] = supported
    return supported


# ---------------------------------------------------------------------------
# Pure Parsing, Geometry, Rhythm, Transcript & Leak Helpers
# ---------------------------------------------------------------------------

def parse_fraction(value: Any) -> float:
    """Parse an ffprobe rational string like '30000/1001' into a float."""
    if value is None:
        return 0.0
    text = str(value).strip()
    if not text or text in ("0/0", "N/A"):
        return 0.0
    if "/" in text:
        num_s, den_s = text.split("/", 1)
        try:
            num = float(num_s)
            den = float(den_s)
        except ValueError:
            return 0.0
        if den == 0.0:
            return 0.0
        return num / den
    try:
        return float(text)
    except ValueError:
        return 0.0


def extract_rotation(video_stream: Dict[str, Any]) -> int:
    """Extract normalized rotation degrees (0, 90, 180, 270) from an ffprobe video stream."""
    raw_angle: Optional[float] = None

    for side_data in video_stream.get("side_data_list") or []:
        if isinstance(side_data, dict) and "rotation" in side_data:
            try:
                raw_angle = float(side_data["rotation"])
                break
            except (TypeError, ValueError):
                continue

    if raw_angle is None:
        tags = video_stream.get("tags") or {}
        if isinstance(tags, dict) and "rotate" in tags:
            try:
                raw_angle = float(tags["rotate"])
            except (TypeError, ValueError):
                raw_angle = None

    if raw_angle is None:
        return 0

    return int(round(raw_angle)) % 360


def classify_aspect(width: int, height: int, tolerance: float = 0.03) -> str:
    """Classify frame dimensions as '9:16', '16:9', '1:1', or 'WxH'."""
    if width <= 0 or height <= 0:
        return "unknown"
    ratio = width / float(height)
    named = (
        ("9:16", 9.0 / 16.0),
        ("16:9", 16.0 / 9.0),
        ("1:1", 1.0),
    )
    for label, target in named:
        if abs(ratio - target) / target <= tolerance:
            return label
    return f"{width}x{height}"


def parse_ffprobe_data(data: Dict[str, Any]) -> Dict[str, Any]:
    """Parse raw ffprobe JSON into rotation-aware media metadata."""
    streams = data.get("streams") or []
    fmt = data.get("format") or {}

    video_stream = next(
        (s for s in streams if isinstance(s, dict) and s.get("codec_type") == "video"),
        None,
    )
    if video_stream is None:
        raise ProcessingError("No video stream found in media file.")

    audio_stream = next(
        (s for s in streams if isinstance(s, dict) and s.get("codec_type") == "audio"),
        None,
    )

    raw_width = int(video_stream.get("width") or 0)
    raw_height = int(video_stream.get("height") or 0)
    rotation = extract_rotation(video_stream)

    if rotation in (90, 270):
        width, height = raw_height, raw_width
    else:
        width, height = raw_width, raw_height

    fps = parse_fraction(video_stream.get("avg_frame_rate"))
    if fps <= 0.0:
        fps = parse_fraction(video_stream.get("r_frame_rate"))

    duration = 0.0
    for candidate in (fmt.get("duration"), video_stream.get("duration")):
        if candidate is not None and str(candidate) != "N/A":
            try:
                val = float(candidate)
                if val > 0.0:
                    duration = val
                    break
            except (TypeError, ValueError):
                continue

    return {
        "width": width,
        "height": height,
        "raw_width": raw_width,
        "raw_height": raw_height,
        "rotation": rotation,
        "fps": round(fps, 3),
        "duration": round(duration, 3),
        "aspect": classify_aspect(width, height),
        "has_audio": audio_stream is not None,
        "video_codec": video_stream.get("codec_name"),
        "audio_codec": audio_stream.get("codec_name") if audio_stream else None,
    }


def parse_showinfo_pts(stderr: str) -> List[float]:
    """Extract pts_time floats from FFmpeg showinfo filter logs."""
    times: List[float] = []
    for line in stderr.splitlines():
        if "showinfo" not in line:
            continue
        match = re.search(r"pts_time:\s*(-?\d+(?:\.\d+)?)", line)
        if match:
            try:
                times.append(float(match.group(1)))
            except ValueError:
                continue
    return times


def debounce_cuts(
    raw_times: Sequence[float],
    min_gap_s: float = CUT_DEBOUNCE_MIN_GAP_S,
    duration: Optional[float] = None,
) -> List[float]:
    """Sort and debounce scene-cut timestamps so consecutive cuts are >= min_gap_s apart."""
    cleaned = sorted(
        t for t in raw_times
        if t > 0.0 and (duration is None or duration <= 0.0 or t < duration)
    )
    kept: List[float] = []
    for ts in cleaned:
        if not kept or (ts - kept[-1]) >= min_gap_s - 1e-9:
            kept.append(round(ts, 3))
    return kept


def build_shots(cut_times: Sequence[float], duration: float) -> List[Dict[str, Any]]:
    """Convert debounced cut timestamps and total duration into shot dicts."""
    if duration <= 0.0:
        return []
    boundaries = [0.0] + [t for t in cut_times if 0.0 < t < duration] + [duration]
    shots: List[Dict[str, Any]] = []
    for idx in range(len(boundaries) - 1):
        start = round(boundaries[idx], 3)
        end = round(boundaries[idx + 1], 3)
        dur = round(max(0.0, end - start), 3)
        shots.append({
            "index": idx,
            "start": start,
            "end": end,
            "duration": dur,
        })
    return shots


def compute_rhythm_metrics(
    shots: Sequence[Dict[str, Any]],
    cut_times: Sequence[float],
    duration: float,
    cuts_threshold: float,
) -> Dict[str, Any]:
    """Compute shot pacing summary statistics."""
    durations = [float(s["duration"]) for s in shots]
    cuts_per_10s = round((len(cut_times) / duration) * 10.0, 3) if duration > 0.0 else 0.0
    return {
        "cuts_threshold": cuts_threshold,
        "debounce_min_gap_s": CUT_DEBOUNCE_MIN_GAP_S,
        "cut_times": list(cut_times),
        "cut_count": len(cut_times),
        "shot_count": len(shots),
        "cuts_per_10s": cuts_per_10s,
        "shot_mean_s": round(statistics.mean(durations), 3) if durations else 0.0,
        "shot_median_s": round(statistics.median(durations), 3) if durations else 0.0,
        "shot_min_s": round(min(durations), 3) if durations else 0.0,
        "shot_max_s": round(max(durations), 3) if durations else 0.0,
        "shots": list(shots),
    }


def parse_blackdetect(stderr: str) -> List[Dict[str, float]]:
    """Parse FFmpeg blackdetect intervals from stderr."""
    intervals: List[Dict[str, float]] = []
    pattern = re.compile(
        r"black_start:\s*(-?[\d.]+)\s+black_end:\s*(-?[\d.]+)\s+black_duration:\s*([\d.]+)"
    )
    for match in pattern.finditer(stderr):
        start = max(0.0, float(match.group(1)))
        end = max(start, float(match.group(2)))
        dur = float(match.group(3))
        intervals.append({
            "start": round(start, 3),
            "end": round(end, 3),
            "duration": round(dur, 3),
        })
    return intervals


def parse_freezedetect(stderr: str, duration: float = 0.0) -> List[Dict[str, float]]:
    """Parse FFmpeg freezedetect intervals from stderr."""
    intervals: List[Dict[str, float]] = []
    current_start: Optional[float] = None
    current_dur: Optional[float] = None

    for line in stderr.splitlines():
        start_m = re.search(r"freeze_start:\s*(-?[\d.]+)", line)
        if start_m:
            current_start = max(0.0, float(start_m.group(1)))
            current_dur = None
            continue
        dur_m = re.search(r"freeze_duration:\s*([\d.]+)", line)
        if dur_m:
            current_dur = float(dur_m.group(1))
            continue
        end_m = re.search(r"freeze_end:\s*(-?[\d.]+)", line)
        if end_m and current_start is not None:
            end = max(current_start, float(end_m.group(1)))
            dur = current_dur if current_dur is not None else max(0.0, end - current_start)
            intervals.append({
                "start": round(current_start, 3),
                "end": round(end, 3),
                "duration": round(dur, 3),
            })
            current_start = None
            current_dur = None

    if current_start is not None and duration > current_start:
        intervals.append({
            "start": round(current_start, 3),
            "end": round(duration, 3),
            "duration": round(duration - current_start, 3),
        })
    return intervals


def parse_silencedetect(stderr: str, duration: float = 0.0) -> List[Dict[str, float]]:
    """Parse FFmpeg silencedetect intervals from stderr."""
    intervals: List[Dict[str, float]] = []
    current_start: Optional[float] = None

    for line in stderr.splitlines():
        start_m = re.search(r"silence_start:\s*(-?[\d.]+)", line)
        if start_m:
            current_start = max(0.0, float(start_m.group(1)))
            continue
        end_m = re.search(
            r"silence_end:\s*(-?[\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)", line
        )
        if end_m:
            end = max(0.0, float(end_m.group(1)))
            dur = float(end_m.group(2))
            start = current_start if current_start is not None else max(0.0, end - dur)
            intervals.append({
                "start": round(start, 3),
                "end": round(max(start, end), 3),
                "duration": round(dur, 3),
            })
            current_start = None

    if current_start is not None and duration > current_start:
        intervals.append({
            "start": round(current_start, 3),
            "end": round(duration, 3),
            "duration": round(duration - current_start, 3),
        })
    return intervals


def parse_ebur128(stderr: str) -> Dict[str, Optional[float]]:
    """Parse integrated loudness (LUFS), true peak (dBTP), and LRA from FFmpeg ebur128 output."""
    integrated: Optional[float] = None
    true_peak: Optional[float] = None
    lra: Optional[float] = None

    summary_idx = stderr.rfind("Summary:")
    section = stderr[summary_idx:] if summary_idx != -1 else stderr

    i_matches = re.findall(r"\bI:\s*(-?\d+(?:\.\d+)?)\s*LUFS\b", section)
    if i_matches:
        integrated = round(float(i_matches[-1]), 2)

    lra_matches = re.findall(r"\bLRA:\s*(-?\d+(?:\.\d+)?)\s*LU\b", section)
    if lra_matches:
        lra = round(float(lra_matches[-1]), 2)

    # True peak block reports `Peak: -1.2 dBFS` under `True peak:`
    tp_block = re.search(
        r"True peak:.*?Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS",
        section,
        re.DOTALL | re.IGNORECASE,
    )
    if tp_block:
        true_peak = round(float(tp_block.group(1)), 2)

    return {
        "integrated_lufs": integrated,
        "true_peak_dbtp": true_peak,
        "lra_lu": lra,
    }


def merge_intervals(intervals: Sequence[Tuple[float, float]]) -> List[Tuple[float, float]]:
    """Merge overlapping [start, end] intervals."""
    valid = sorted((a, b) for a, b in intervals if b > a)
    if not valid:
        return []
    merged = [valid[0]]
    for start, end in valid[1:]:
        prev_start, prev_end = merged[-1]
        if start <= prev_end:
            merged[-1] = (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))
    return merged


def interval_overlap(
    start: float,
    end: float,
    targets: Sequence[Tuple[float, float]],
) -> float:
    """Compute total overlap duration of [start, end] with merged target intervals."""
    if end <= start:
        return 0.0
    total = 0.0
    for t_start, t_end in merge_intervals(targets):
        lo = max(start, t_start)
        hi = min(end, t_end)
        if hi > lo:
            total += hi - lo
    return total


def parse_whisper_words(data: Any) -> List[Dict[str, Any]]:
    """Extract normalized word timestamps from common Whisper JSON layouts."""
    raw_words: List[Dict[str, Any]] = []

    if isinstance(data, dict):
        if isinstance(data.get("words"), list):
            raw_words.extend(w for w in data["words"] if isinstance(w, dict))
        elif isinstance(data.get("segments"), list):
            for seg in data["segments"]:
                if not isinstance(seg, dict):
                    continue
                seg_words = seg.get("words")
                if isinstance(seg_words, list) and seg_words:
                    raw_words.extend(w for w in seg_words if isinstance(w, dict))
                elif seg.get("text") and "start" in seg and "end" in seg:
                    tokens = str(seg["text"]).strip().split()
                    if tokens:
                        s_start = float(seg["start"])
                        s_end = float(seg["end"])
                        step = max(0.0, s_end - s_start) / len(tokens)
                        for i, tok in enumerate(tokens):
                            raw_words.append({
                                "word": tok,
                                "start": s_start + i * step,
                                "end": s_start + (i + 1) * step,
                            })
    elif isinstance(data, list):
        raw_words.extend(w for w in data if isinstance(w, dict))

    normalized: List[Dict[str, Any]] = []
    for item in raw_words:
        text = str(item.get("word", item.get("text", ""))).strip()
        if not text:
            continue
        if "start" not in item or "end" not in item:
            continue
        try:
            start = float(item["start"])
            end = float(item["end"])
        except (TypeError, ValueError):
            continue
        if end < start:
            end = start
        normalized.append({
            "word": text,
            "start": round(start, 3),
            "end": round(end, 3),
        })

    normalized.sort(key=lambda w: (w["start"], w["end"]))
    return normalized


def analyze_transcript(
    words: Sequence[Dict[str, Any]],
    shots: List[Dict[str, Any]],
    silence_intervals: Sequence[Dict[str, float]],
    duration: float,
    has_audio: bool = True,
    pause_min_s: float = SPEECH_PAUSE_MIN_S,
) -> Dict[str, Any]:
    """Attach spoken words to shots, compute pacing stats, pauses, and pause audio activity."""
    for shot in shots:
        shot["words"] = []

    for word in words:
        mid = (word["start"] + word["end"]) / 2.0
        assigned = False
        for idx, shot in enumerate(shots):
            is_last = idx == len(shots) - 1
            if shot["start"] <= mid < shot["end"] or (is_last and shot["start"] <= mid <= shot["end"]):
                shot["words"].append(word["word"])
                assigned = True
                break
        if not assigned and shots:
            if mid < shots[0]["start"]:
                shots[0]["words"].append(word["word"])
            else:
                shots[-1]["words"].append(word["word"])

    word_count = len(words)
    first_word_s = round(words[0]["start"], 3) if words else None
    last_word_s = round(words[-1]["end"], 3) if words else None
    words_per_sec = round(word_count / duration, 3) if duration > 0.0 else 0.0
    hook_words = [w["word"] for w in words if w["start"] < 3.0]

    silence_tuples = [(float(s["start"]), float(s["end"])) for s in silence_intervals]
    pauses: List[Dict[str, Any]] = []
    active_pauses = 0
    silent_pauses = 0

    for i in range(len(words) - 1):
        p_start = float(words[i]["end"])
        p_end = float(words[i + 1]["start"])
        p_dur = p_end - p_start
        if p_dur < pause_min_s - 1e-9:
            continue

        if not has_audio:
            overlap = 0.0
            silence_ratio = 1.0
            inferred = "no_audio_track"
            silent_pauses += 1
        else:
            overlap = interval_overlap(p_start, p_end, silence_tuples)
            silence_ratio = min(1.0, overlap / p_dur) if p_dur > 0.0 else 1.0
            if silence_ratio >= PAUSE_SILENCE_RATIO_THRESHOLD:
                inferred = "silent"
                silent_pauses += 1
            else:
                inferred = "active_audio"
                active_pauses += 1

        pauses.append({
            "start": round(p_start, 3),
            "end": round(p_end, 3),
            "duration": round(p_dur, 3),
            "silence_overlap_s": round(overlap, 3),
            "silence_ratio": round(silence_ratio, 3),
            "inferred_audio": inferred,
        })

    if not has_audio:
        status = "no_audio_track"
    elif not pauses:
        status = "no_pauses"
    elif active_pauses == len(pauses):
        status = "active"
    elif active_pauses == 0:
        status = "silent"
    else:
        status = "mixed"

    return {
        "word_count": word_count,
        "words_per_sec": words_per_sec,
        "first_word_s": first_word_s,
        "last_word_s": last_word_s,
        "hook_3s_words": len(hook_words),
        "hook_3s_text": " ".join(hook_words),
        "pauses": pauses,
        "audio_activity_in_pauses": {
            "status": status,
            "total_pauses": len(pauses),
            "active_pauses": active_pauses,
            "silent_pauses": silent_pauses,
            "likely_music_or_sfx": has_audio and active_pauses > 0,
        },
    }


def parse_micro_window(spec: str) -> Tuple[float, float]:
    """Parse a START:DUR micro-window specification."""
    parts = spec.strip().split(":")
    if len(parts) != 2:
        raise InputError(f"Invalid --micro-window '{spec}': expected START:DUR (e.g. 0.0:1.0)")
    try:
        start = float(parts[0])
        dur = float(parts[1])
    except ValueError as exc:
        raise InputError(f"Invalid --micro-window '{spec}': values must be numbers") from exc
    if start < 0.0 or dur <= 0.0:
        raise InputError(f"Invalid --micro-window '{spec}': START must be >= 0 and DUR > 0")
    return start, dur


def parse_sample_hex(spec: str) -> Tuple[int, int]:
    """Parse an X,Y pixel coordinate specification."""
    parts = spec.strip().split(",")
    if len(parts) != 2:
        raise InputError(f"Invalid --sample-hex '{spec}': expected X,Y (e.g. 120,240)")
    try:
        x = int(parts[0])
        y = int(parts[1])
    except ValueError as exc:
        raise InputError(f"Invalid --sample-hex '{spec}': X and Y must be integers") from exc
    if x < 0 or y < 0:
        raise InputError(f"Invalid --sample-hex '{spec}': X and Y must be >= 0")
    return x, y


def compute_overview_grid(duration: float) -> Tuple[float, int, int]:
    """Return (sample_fps, target_frames, rows) for a 1 fps overview clamped to 8-48 frames."""
    if duration <= 0.0:
        target = OVERVIEW_MIN_FRAMES
        sample_fps = 1.0
    elif duration < OVERVIEW_MIN_FRAMES:
        target = OVERVIEW_MIN_FRAMES
        sample_fps = OVERVIEW_MIN_FRAMES / duration
    elif duration > OVERVIEW_MAX_FRAMES:
        target = OVERVIEW_MAX_FRAMES
        sample_fps = OVERVIEW_MAX_FRAMES / duration
    else:
        target = max(OVERVIEW_MIN_FRAMES, min(OVERVIEW_MAX_FRAMES, int(math.ceil(duration))))
        sample_fps = 1.0
    rows = max(1, int(math.ceil(target / float(OVERVIEW_COLS))))
    return round(sample_fps, 4), target, rows


def compute_motion_delta_frame_index(fps: float, duration: float) -> int:
    """Compute second frame index N for a 0.2s motion-delta pair."""
    effective_fps = fps if fps > 0.0 else 30.0
    target_n = max(1, int(round(MOTION_DELTA_S * effective_fps)))
    if duration > 0.0:
        est_last_idx = max(1, int(math.floor(duration * effective_fps)) - 1)
        return min(target_n, est_last_idx)
    return target_n


def compute_proportional_timestamps(duration: float, count: int = COMPARE_STRIP_FRAMES) -> List[float]:
    """Compute centered proportional timestamps: dur * (i + 0.5) / count."""
    if duration <= 0.0 or count <= 0:
        return [0.0] * max(0, count)
    return [round(duration * (i + 0.5) / float(count), 4) for i in range(count)]


def compute_qa_timestamps(duration: float, fps: float) -> List[float]:
    """Compute QA sheet timestamps: 0%, 10%, 25%, 50%, 75%, 90%, and last frame."""
    if duration <= 0.0:
        return [0.0] * (len(QA_FRAME_FRACTIONS) + 1)
    effective_fps = fps if fps > 0.0 else 30.0
    last_t = max(0.0, duration - max(0.08, 2.0 / effective_fps))
    stamps = [round(min(last_t, duration * frac), 4) for frac in QA_FRAME_FRACTIONS]
    stamps.append(round(last_t, 4))
    return stamps


def build_safe_zone_9x16_filters() -> str:
    """Return FFmpeg drawbox filter chain for 9:16 safe-zone overlays scaled proportionally."""
    top_h = f"ih*{SAFE_ZONE_TOP_Y}/{SAFE_ZONE_REF_H}"
    bottom_y = f"ih*{SAFE_ZONE_BOTTOM_Y}/{SAFE_ZONE_REF_H}"
    bottom_h = f"ih*{SAFE_ZONE_REF_H - SAFE_ZONE_BOTTOM_Y}/{SAFE_ZONE_REF_H}"
    right_x = f"iw*{SAFE_ZONE_RIGHT_X}/{SAFE_ZONE_REF_W}"
    right_w = f"iw*{SAFE_ZONE_REF_W - SAFE_ZONE_RIGHT_X}/{SAFE_ZONE_REF_W}"
    mid_h = f"ih*{SAFE_ZONE_BOTTOM_Y - SAFE_ZONE_TOP_Y}/{SAFE_ZONE_REF_H}"
    return (
        f"drawbox=x=0:y=0:w=iw:h={top_h}:color=red@0.28:t=fill,"
        f"drawbox=x=0:y={bottom_y}:w=iw:h={bottom_h}:color=red@0.28:t=fill,"
        f"drawbox=x={right_x}:y={top_h}:w={right_w}:h={mid_h}:color=yellow@0.28:t=fill"
    )


def redact_match(text: str) -> str:
    """Partially redact a matched secret/PII string for safe reporting."""
    if len(text) <= 6:
        return text[:2] + "****"
    return f"{text[:4]}...{text[-2:]}"


def scan_vtt_leaks(vtt_text: str) -> List[Dict[str, Any]]:
    """Scan WebVTT caption text lines for secrets, DB URLs, localhost, tokens, and OTP codes."""
    findings: List[Dict[str, Any]] = []
    in_header = True
    for line_no, raw_line in enumerate(vtt_text.splitlines(), start=1):
        line = raw_line.strip()
        if not line:
            in_header = False
            continue
        if in_header and (line.upper().startswith("WEBVTT") or line.upper().startswith("NOTE")):
            continue
        if VTT_TIMESTAMP_RE.match(line):
            in_header = False
            continue
        # Skip pure cue identifier lines that are short sequential cue numbers (1..99999)
        if re.fullmatch(r"\d{1,5}", line):
            continue
        # Strip inline VTT tags like <c> or <00:00:01.000> before scanning
        clean_text = re.sub(r"<[^>]+>", "", line)
        for rule_name, pattern in VTT_LEAK_PATTERNS:
            for match in pattern.finditer(clean_text):
                findings.append({
                    "line": line_no,
                    "rule": rule_name,
                    "preview": redact_match(match.group(0)),
                })
    return findings


def extract_comparison_metrics(report: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize key rhythm and aspect fields from an analyze report dict."""
    media = report.get("media") or {}
    rhythm = report.get("rhythm") or {}
    transcript = report.get("transcript") or {}
    return {
        "aspect": media.get("aspect", "unknown"),
        "duration": float(media.get("duration") or 0.0),
        "shots": int(rhythm.get("shot_count") or 0),
        "avg_shot_s": float(rhythm.get("shot_mean_s") or 0.0),
        "cuts_per_10s": float(rhythm.get("cuts_per_10s") or 0.0),
        "words_per_sec": (
            float(transcript["words_per_sec"])
            if isinstance(transcript, dict) and transcript.get("words_per_sec") is not None
            else None
        ),
        "first_word_s": (
            float(transcript["first_word_s"])
            if isinstance(transcript, dict) and transcript.get("first_word_s") is not None
            else None
        ),
    }


def evaluate_comparison(
    ref_report: Dict[str, Any],
    out_report: Dict[str, Any],
    max_duration_drift: float = 0.15,
    max_shots_drift: float = 0.30,
) -> Dict[str, Any]:
    """Compare output metrics against a reference report and evaluate tolerance gates."""
    ref_m = extract_comparison_metrics(ref_report)
    out_m = extract_comparison_metrics(out_report)

    aspect_ok = ref_m["aspect"] == out_m["aspect"]

    ref_dur = ref_m["duration"]
    out_dur = out_m["duration"]
    if ref_dur > 0.0:
        duration_drift = abs(out_dur - ref_dur) / ref_dur
    else:
        duration_drift = 0.0 if out_dur <= 0.0 else float("inf")
    duration_ok = duration_drift <= max_duration_drift + 1e-9

    ref_shots = ref_m["shots"]
    out_shots = out_m["shots"]
    allowed_shots_delta = max(1, int(round(ref_shots * max_shots_drift)))
    shots_delta = abs(out_shots - ref_shots)
    shots_ok = shots_delta <= allowed_shots_delta

    gates = {
        "aspect": {
            "passed": aspect_ok,
            "reference": ref_m["aspect"],
            "output": out_m["aspect"],
        },
        "duration": {
            "passed": duration_ok,
            "reference_s": round(ref_dur, 3),
            "output_s": round(out_dur, 3),
            "drift_ratio": round(duration_drift, 4) if math.isfinite(duration_drift) else None,
            "max_drift_ratio": max_duration_drift,
        },
        "shots": {
            "passed": shots_ok,
            "reference": ref_shots,
            "output": out_shots,
            "delta": shots_delta,
            "max_delta": allowed_shots_delta,
            "max_drift_ratio": max_shots_drift,
        },
    }

    return {
        "passed": aspect_ok and duration_ok and shots_ok,
        "reference": ref_m,
        "output": out_m,
        "gates": gates,
    }


def format_comparison_table(comparison: Dict[str, Any]) -> str:
    """Format a readable side-by-side rhythm comparison table."""
    ref_m = comparison["reference"]
    out_m = comparison["output"]
    gates = comparison["gates"]

    def fmt_val(value: Any, suffix: str = "") -> str:
        if value is None:
            return "n/a"
        if isinstance(value, float):
            return f"{value:.3f}{suffix}"
        return f"{value}{suffix}"

    rows = [
        ("aspect", fmt_val(ref_m["aspect"]), fmt_val(out_m["aspect"]), "PASS" if gates["aspect"]["passed"] else "FAIL"),
        ("duration", fmt_val(ref_m["duration"], "s"), fmt_val(out_m["duration"], "s"), "PASS" if gates["duration"]["passed"] else "FAIL"),
        ("shots", fmt_val(ref_m["shots"]), fmt_val(out_m["shots"]), "PASS" if gates["shots"]["passed"] else "FAIL"),
        ("avg_shot_s", fmt_val(ref_m["avg_shot_s"], "s"), fmt_val(out_m["avg_shot_s"], "s"), "info"),
        ("cuts_per_10s", fmt_val(ref_m["cuts_per_10s"]), fmt_val(out_m["cuts_per_10s"]), "info"),
        ("words_per_sec", fmt_val(ref_m["words_per_sec"]), fmt_val(out_m["words_per_sec"]), "info"),
        ("first_word_s", fmt_val(ref_m["first_word_s"], "s"), fmt_val(out_m["first_word_s"], "s"), "info"),
    ]
    headers = ("Metric", "Reference", "Output", "Gate")
    widths = [
        max(len(headers[i]), *(len(row[i]) for row in rows))
        for i in range(len(headers))
    ]
    fmt = "  ".join(f"{{:<{w}}}" for w in widths)
    lines = [
        fmt.format(*headers),
        fmt.format(*("-" * w for w in widths)),
    ]
    for row in rows:
        lines.append(fmt.format(*row))
    verdict = "PASS" if comparison["passed"] else "FAIL"
    lines.append(f"\nComparison result: {verdict}")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# FFmpeg / ffprobe Execution Operations
# ---------------------------------------------------------------------------

def probe_video(video_path: Path, ffprobe_bin: str, use_hyperframes: bool = False) -> Dict[str, Any]:
    """Run ffprobe on a local video file and return parsed metadata."""
    proc = run_process(
        [
            ffprobe_bin,
            "-v", "error",
            "-print_format", "json",
            "-show_format",
            "-show_streams",
            str(video_path),
        ],
        use_hyperframes=use_hyperframes,
    )
    try:
        raw = json.loads(proc.stdout)
    except ValueError as exc:
        raise ProcessingError(f"ffprobe returned invalid JSON: {exc}") from exc
    return parse_ffprobe_data(raw)


def detect_scene_cuts(
    video_path: Path,
    ffmpeg_bin: str,
    threshold: float,
    duration: float,
    use_hyperframes: bool = False,
) -> List[float]:
    """Detect and debounce scene cuts using FFmpeg scene score + showinfo."""
    proc = run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i", str(video_path),
            "-vf", f"select='gt(scene,{threshold})',showinfo",
            "-an",
            "-f", "null",
            "-",
        ],
        use_hyperframes=use_hyperframes,
    )
    raw_times = parse_showinfo_pts(proc.stderr)
    return debounce_cuts(raw_times, min_gap_s=CUT_DEBOUNCE_MIN_GAP_S, duration=duration)


def detect_video_defects(
    video_path: Path,
    ffmpeg_bin: str,
    duration: float,
    use_hyperframes: bool = False,
) -> Tuple[List[Dict[str, float]], List[Dict[str, float]]]:
    """Run blackdetect and freezedetect in a single FFmpeg pass."""
    proc = run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i", str(video_path),
            "-vf", "blackdetect=d=0.1:pix_th=0.10,freezedetect=n=-60dB:d=2",
            "-an",
            "-f", "null",
            "-",
        ],
        use_hyperframes=use_hyperframes,
    )
    blacks = parse_blackdetect(proc.stderr)
    freezes = parse_freezedetect(proc.stderr, duration=duration)
    return blacks, freezes


def detect_audio_metrics(
    video_path: Path,
    ffmpeg_bin: str,
    duration: float,
    has_audio: bool,
    use_hyperframes: bool = False,
) -> Tuple[List[Dict[str, float]], Dict[str, Optional[float]]]:
    """Run silencedetect and ebur128 loudness scan when an audio stream exists."""
    if not has_audio:
        return [], {"integrated_lufs": None, "true_peak_dbtp": None, "lra_lu": None}
    proc = run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i", str(video_path),
            "-vn",
            "-af", "silencedetect=noise=-38dB:d=0.35,ebur128=peak=true",
            "-f", "null",
            "-",
        ],
        use_hyperframes=use_hyperframes,
    )
    silences = parse_silencedetect(proc.stderr, duration=duration)
    loudness = parse_ebur128(proc.stderr)
    return silences, loudness


def run_decode_check(
    video_path: Path,
    ffmpeg_bin: str,
    use_hyperframes: bool = False,
) -> Tuple[bool, List[str]]:
    """Run full-stream decode verification via ffmpeg -v error -c:v rawvideo -f null -."""
    proc = run_process(
        [
            ffmpeg_bin,
            "-v", "error",
            "-i", str(video_path),
            "-c:v", "rawvideo",
            "-f", "null",
            "-",
        ],
        check=False,
        use_hyperframes=use_hyperframes,
    )
    err_lines = [line.strip() for line in (proc.stderr or "").splitlines() if line.strip()]
    ok = proc.returncode == 0 and not err_lines
    return ok, err_lines


def render_overview_sheet(
    video_path: Path,
    out_path: Path,
    ffmpeg_bin: str,
    duration: float,
    use_hyperframes: bool = False,
) -> bool:
    """Render 1 fps overview contact sheet clamped to 8-48 frames (8 cols).

    Returns True if drawtext overlay succeeded, False if fallback tiles were used.
    """
    sample_fps, _target, rows = compute_overview_grid(duration)
    base_prefix = f"fps={sample_fps},scale=240:-2"
    tile_suffix = f"tile={OVERVIEW_COLS}x{rows}"

    if ffmpeg_supports_filter(ffmpeg_bin, "drawtext"):
        drawtext_filter = (
            f"{base_prefix},"
            "drawtext=text='%{n} %{pts\\:hms}':x=6:y=6:fontsize=14:"
            "fontcolor=white:box=1:boxcolor=black@0.65,"
            f"{tile_suffix}"
        )
        proc = run_process(
            [
                ffmpeg_bin,
                "-hide_banner",
                "-v", "error",
                "-y",
                "-i", str(video_path),
                "-vf", drawtext_filter,
                "-frames:v", "1",
                "-q:v", "3",
                str(out_path),
            ],
            check=False,
            use_hyperframes=use_hyperframes,
        )
        if proc.returncode == 0 and out_path.is_file() and out_path.stat().st_size > 0:
            return True

    # Fallback: clean tiles without drawtext (works even without libfreetype/fontconfig).
    run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-v", "error",
            "-y",
            "-i", str(video_path),
            "-vf", f"{base_prefix},{tile_suffix}",
            "-frames:v", "1",
            "-q:v", "3",
            str(out_path),
        ],
        use_hyperframes=use_hyperframes,
    )
    return False


def render_cut_strips(
    video_path: Path,
    cuts_dir: Path,
    ffmpeg_bin: str,
    cut_times: Sequence[float],
    fps: float,
    use_hyperframes: bool = False,
) -> List[str]:
    """Render 6-frame straddling strips for up to 24 detected cuts."""
    if not cut_times:
        return []
    cuts_dir.mkdir(parents=True, exist_ok=True)
    effective_fps = fps if fps > 0.0 else 30.0
    written: List[str] = []
    for idx, cut_t in enumerate(cut_times[:MAX_CUT_STRIPS], start=1):
        seek_t = max(0.0, cut_t - (3.0 / effective_fps))
        out_file = cuts_dir / f"cut-{idx:02d}.jpg"
        run_process(
            [
                ffmpeg_bin,
                "-hide_banner",
                "-v", "error",
                "-y",
                "-ss", f"{seek_t:.4f}",
                "-i", str(video_path),
                "-vf", "scale=240:-2,tile=6x1",
                "-frames:v", "1",
                "-q:v", "3",
                str(out_file),
            ],
            use_hyperframes=use_hyperframes,
        )
        written.append(f"cuts/{out_file.name}")
    return written


def render_motion_delta(
    video_path: Path,
    out_path: Path,
    ffmpeg_bin: str,
    fps: float,
    duration: float,
    use_hyperframes: bool = False,
) -> None:
    """Render a 2-frame side-by-side pair 0.2s apart to verify motion."""
    n_idx = compute_motion_delta_frame_index(fps, duration)
    vf = f"select='eq(n,0)+eq(n,{n_idx})',setpts=N/FRAME_RATE/TB,scale=480:-2,tile=2x1"
    run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-v", "error",
            "-y",
            "-i", str(video_path),
            "-vf", vf,
            "-frames:v", "1",
            "-q:v", "3",
            str(out_path),
        ],
        use_hyperframes=use_hyperframes,
    )


def render_micro_windows(
    video_path: Path,
    micro_dir: Path,
    ffmpeg_bin: str,
    windows: Sequence[Tuple[float, float]],
    use_hyperframes: bool = False,
) -> List[str]:
    """Render 12 fps tile=6x3 micro-contact-sheets for requested START:DUR windows."""
    if not windows:
        return []
    micro_dir.mkdir(parents=True, exist_ok=True)
    written: List[str] = []
    for idx, (start, dur) in enumerate(windows, start=1):
        out_file = micro_dir / f"micro-{idx:02d}.jpg"
        run_process(
            [
                ffmpeg_bin,
                "-hide_banner",
                "-v", "error",
                "-y",
                "-ss", f"{start:.4f}",
                "-t", f"{dur:.4f}",
                "-i", str(video_path),
                "-vf", "fps=12,scale=320:-2,tile=6x3",
                "-frames:v", "1",
                "-q:v", "3",
                str(out_file),
            ],
            use_hyperframes=use_hyperframes,
        )
        written.append(f"micro/{out_file.name}")
    return written


def sample_hex_color(
    video_path: Path,
    ffmpeg_bin: str,
    x: int,
    y: int,
    at_s: float,
    width: int,
    height: int,
    duration: float,
    fps: float,
    use_hyperframes: bool = False,
) -> Dict[str, Any]:
    """Deterministically sample an 8x8 crop scaled to 1x1 rgb24 and return #rrggbb."""
    if width > 0 and x >= width:
        raise InputError(f"--sample-hex x={x} is out of bounds for video width {width}")
    if height > 0 and y >= height:
        raise InputError(f"--sample-hex y={y} is out of bounds for video height {height}")

    crop_w = min(8, max(1, width - x)) if width > 0 else 8
    crop_h = min(8, max(1, height - y)) if height > 0 else 8
    effective_at = at_s
    if duration > 0.0 and effective_at >= duration:
        effective_at = max(0.0, duration - (1.0 / max(fps, 1.0)))

    proc = run_process(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-v", "error",
            "-ss", f"{effective_at:.4f}",
            "-i", str(video_path),
            "-vf", f"crop={crop_w}:{crop_h}:{x}:{y},scale=1:1:flags=area",
            "-frames:v", "1",
            "-f", "rawvideo",
            "-pix_fmt", "rgb24",
            "-",
        ],
        binary_output=True,
        use_hyperframes=use_hyperframes,
    )
    raw_bytes = proc.stdout
    if not isinstance(raw_bytes, (bytes, bytearray)) or len(raw_bytes) < 3:
        raise ProcessingError(
            f"Failed to sample RGB pixel at ({x},{y}) t={effective_at:.3f}s"
        )
    r, g, b = raw_bytes[0], raw_bytes[1], raw_bytes[2]
    return {
        "x": x,
        "y": y,
        "at_s": round(effective_at, 3),
        "hex": f"#{r:02x}{g:02x}{b:02x}",
        "rgb": [r, g, b],
    }


def render_compare_sheet(
    ref_video: Path,
    ref_duration: float,
    out_video: Path,
    out_duration: float,
    dest_path: Path,
    ffmpeg_bin: str,
    use_hyperframes: bool = False,
) -> None:
    """Stack two 8-frame proportional strips (reference top, output bottom) via scale2ref + vstack."""
    ref_stamps = compute_proportional_timestamps(ref_duration, COMPARE_STRIP_FRAMES)
    out_stamps = compute_proportional_timestamps(out_duration, COMPARE_STRIP_FRAMES)

    cmd: List[str] = [ffmpeg_bin, "-hide_banner", "-v", "error", "-y"]
    for t in ref_stamps:
        cmd.extend(["-ss", f"{t:.4f}", "-i", str(ref_video)])
    for t in out_stamps:
        cmd.extend(["-ss", f"{t:.4f}", "-i", str(out_video)])

    filters: List[str] = []
    ref_labels: List[str] = []
    out_labels: List[str] = []

    for i in range(COMPARE_STRIP_FRAMES):
        filters.append(f"[{i}:v]trim=end_frame=1,setpts=PTS-STARTPTS,scale=-2:180[r{i}]")
        ref_labels.append(f"[r{i}]")
    for i in range(COMPARE_STRIP_FRAMES):
        in_idx = COMPARE_STRIP_FRAMES + i
        filters.append(f"[{in_idx}:v]trim=end_frame=1,setpts=PTS-STARTPTS,scale=-2:180[o{i}]")
        out_labels.append(f"[o{i}]")

    filters.append(f"{''.join(ref_labels)}hstack=inputs={COMPARE_STRIP_FRAMES}[ref_strip]")
    filters.append(f"{''.join(out_labels)}hstack=inputs={COMPARE_STRIP_FRAMES}[out_strip]")
    filters.append(
        "[out_strip][ref_strip]scale2ref=w=iw:h=trunc(ow/mdar/2)*2[out_scaled][ref_ref]"
    )
    filters.append("[ref_ref][out_scaled]vstack=inputs=2[stacked]")

    cmd.extend([
        "-filter_complex", ";".join(filters),
        "-map", "[stacked]",
        "-frames:v", "1",
        "-q:v", "3",
        str(dest_path),
    ])
    run_process(cmd, use_hyperframes=use_hyperframes)


def render_qa_sheet(
    video_path: Path,
    dest_path: Path,
    ffmpeg_bin: str,
    duration: float,
    fps: float,
    apply_safe_zone_9x16: bool,
    use_hyperframes: bool = False,
) -> None:
    """Render 7-frame QA sheet (0%, 10%, 25%, 50%, 75%, 90%, last) with optional 9:16 safe zones."""
    stamps = compute_qa_timestamps(duration, fps)
    cmd: List[str] = [ffmpeg_bin, "-hide_banner", "-v", "error", "-y"]
    for t in stamps:
        cmd.extend(["-ss", f"{t:.4f}", "-i", str(video_path)])

    per_frame_chain = "trim=end_frame=1,setpts=PTS-STARTPTS,scale=270:-2"
    if apply_safe_zone_9x16:
        per_frame_chain = f"{per_frame_chain},{build_safe_zone_9x16_filters()}"

    filters: List[str] = []
    labels: List[str] = []
    for i in range(len(stamps)):
        filters.append(f"[{i}:v]{per_frame_chain}[f{i}]")
        labels.append(f"[f{i}]")
    filters.append(f"{''.join(labels)}hstack=inputs={len(stamps)}[qa_sheet]")

    cmd.extend([
        "-filter_complex", ";".join(filters),
        "-map", "[qa_sheet]",
        "-frames:v", "1",
        "-q:v", "3",
        str(dest_path),
    ])
    run_process(cmd, use_hyperframes=use_hyperframes)


def write_json(path: Path, payload: Dict[str, Any]) -> None:
    """Write deterministic formatted JSON."""
    path.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# Subcommand Handlers
# ---------------------------------------------------------------------------

def cmd_analyze(args: argparse.Namespace) -> int:
    """Execute the `analyze` subcommand."""
    video_path = validate_local_file(args.video, "video")
    if not (0.0 < args.cuts_threshold <= 1.0):
        raise InputError("--cuts-threshold must be in (0.0, 1.0]")
    if args.sample_at < 0.0:
        raise InputError("--sample-at must be >= 0.0")

    micro_windows = [parse_micro_window(spec) for spec in (args.micro_window or [])]
    hex_coords = [parse_sample_hex(spec) for spec in (args.sample_hex or [])]

    transcript_data: Any = None
    if args.transcript:
        transcript_path = validate_local_file(args.transcript, "--transcript")
        try:
            transcript_data = json.loads(transcript_path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            raise InputError(f"--transcript: invalid JSON ({exc})") from exc

    ffprobe_bin = require_binary("ffprobe")
    ffmpeg_bin = require_binary("ffmpeg")
    use_hf = bool(args.use_hyperframes)

    out_dir = Path(args.out).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    media = probe_video(video_path, ffprobe_bin, use_hyperframes=use_hf)
    duration = float(media["duration"])
    fps = float(media["fps"])

    cut_times = detect_scene_cuts(
        video_path, ffmpeg_bin, args.cuts_threshold, duration, use_hyperframes=use_hf
    )
    shots = build_shots(cut_times, duration)
    rhythm = compute_rhythm_metrics(shots, cut_times, duration, args.cuts_threshold)

    blacks, freezes = detect_video_defects(
        video_path, ffmpeg_bin, duration, use_hyperframes=use_hf
    )
    silences, loudness = detect_audio_metrics(
        video_path, ffmpeg_bin, duration, bool(media["has_audio"]), use_hyperframes=use_hf
    )

    transcript_report: Optional[Dict[str, Any]] = None
    if transcript_data is not None:
        words = parse_whisper_words(transcript_data)
        transcript_report = analyze_transcript(
            words=words,
            shots=rhythm["shots"],
            silence_intervals=silences,
            duration=duration,
            has_audio=bool(media["has_audio"]),
        )

    overview_path = out_dir / "overview.jpg"
    drawtext_used = render_overview_sheet(
        video_path, overview_path, ffmpeg_bin, duration, use_hyperframes=use_hf
    )
    cut_files = render_cut_strips(
        video_path, out_dir / "cuts", ffmpeg_bin, cut_times, fps, use_hyperframes=use_hf
    )
    motion_path = out_dir / "motion-delta.jpg"
    render_motion_delta(
        video_path, motion_path, ffmpeg_bin, fps, duration, use_hyperframes=use_hf
    )
    micro_files = render_micro_windows(
        video_path, out_dir / "micro", ffmpeg_bin, micro_windows, use_hyperframes=use_hf
    )

    hex_samples = [
        sample_hex_color(
            video_path=video_path,
            ffmpeg_bin=ffmpeg_bin,
            x=x,
            y=y,
            at_s=args.sample_at,
            width=int(media["width"]),
            height=int(media["height"]),
            duration=duration,
            fps=fps,
            use_hyperframes=use_hf,
        )
        for x, y in hex_coords
    ]

    report = {
        "schema_version": 1,
        "source_video": str(video_path),
        "media": media,
        "rhythm": rhythm,
        "video_checks": {
            "black_intervals": blacks,
            "freeze_intervals": freezes,
        },
        "audio_checks": {
            "silence_intervals": silences,
            "ebur128": loudness,
        },
        "transcript": transcript_report,
        "hex_samples": hex_samples,
        "outputs": {
            "overview": overview_path.name,
            "overview_drawtext": drawtext_used,
            "motion_delta": motion_path.name,
            "cuts": cut_files,
            "micro": micro_files,
        },
    }

    report_path = out_dir / "report.json"
    write_json(report_path, report)

    lufs_str = (
        f"{loudness['integrated_lufs']:.1f} LUFS"
        if loudness.get("integrated_lufs") is not None
        else "n/a"
    )
    print(
        f"Analyzed {video_path.name}: {media['width']}x{media['height']} ({media['aspect']}), "
        f"{duration:.2f}s @ {fps:.2f}fps, {rhythm['shot_count']} shots "
        f"({rhythm['cuts_per_10s']:.2f} cuts/10s), loudness={lufs_str}"
    )
    print(f"Report written to {report_path}")
    return 0


def _quick_analyze_for_compare(
    video_path: Path,
    ffmpeg_bin: str,
    ffprobe_bin: str,
    cuts_threshold: float,
    use_hyperframes: bool = False,
) -> Dict[str, Any]:
    """Probe and detect cuts for comparison without writing extra sheet artifacts."""
    media = probe_video(video_path, ffprobe_bin, use_hyperframes=use_hyperframes)
    duration = float(media["duration"])
    cut_times = detect_scene_cuts(
        video_path, ffmpeg_bin, cuts_threshold, duration, use_hyperframes=use_hyperframes
    )
    shots = build_shots(cut_times, duration)
    rhythm = compute_rhythm_metrics(shots, cut_times, duration, cuts_threshold)
    return {
        "source_video": str(video_path),
        "media": media,
        "rhythm": rhythm,
        "transcript": None,
    }


def cmd_compare(args: argparse.Namespace) -> int:
    """Execute the `compare` subcommand."""
    ref_path = validate_local_file(args.reference, "reference")
    out_video_path = validate_local_file(args.output_video, "output_video")
    if args.max_duration_drift < 0.0:
        raise InputError("--max-duration-drift must be >= 0.0")
    if args.max_shots_drift < 0.0:
        raise InputError("--max-shots-drift must be >= 0.0")

    ffprobe_bin = require_binary("ffprobe")
    ffmpeg_bin = require_binary("ffmpeg")
    use_hf = bool(args.use_hyperframes)

    out_dir = Path(args.out).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    ref_video_for_strip: Optional[Path] = None
    if ref_path.suffix.lower() == ".json":
        try:
            ref_report = json.loads(ref_path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            raise InputError(f"reference JSON is invalid: {exc}") from exc
        if not isinstance(ref_report, dict) or "media" not in ref_report or "rhythm" not in ref_report:
            raise InputError("reference JSON does not look like an analyze report.json")
        src = ref_report.get("source_video")
        if isinstance(src, str) and src and not is_remote_url(src):
            candidate = Path(src)
            if candidate.is_file():
                ref_video_for_strip = candidate.resolve()
    else:
        ref_report = _quick_analyze_for_compare(
            ref_path, ffmpeg_bin, ffprobe_bin, args.cuts_threshold, use_hyperframes=use_hf
        )
        ref_video_for_strip = ref_path

    out_report = _quick_analyze_for_compare(
        out_video_path, ffmpeg_bin, ffprobe_bin, args.cuts_threshold, use_hyperframes=use_hf
    )

    comparison = evaluate_comparison(
        ref_report,
        out_report,
        max_duration_drift=args.max_duration_drift,
        max_shots_drift=args.max_shots_drift,
    )

    compare_sheet: Optional[str] = None
    if ref_video_for_strip is not None:
        compare_path = out_dir / "compare.jpg"
        render_compare_sheet(
            ref_video=ref_video_for_strip,
            ref_duration=float(comparison["reference"]["duration"]),
            out_video=out_video_path,
            out_duration=float(comparison["output"]["duration"]),
            dest_path=compare_path,
            ffmpeg_bin=ffmpeg_bin,
            use_hyperframes=use_hf,
        )
        compare_sheet = compare_path.name

    payload = {
        "schema_version": 1,
        "reference_input": str(ref_path),
        "output_video": str(out_video_path),
        "compare_sheet": compare_sheet,
        **comparison,
    }
    write_json(out_dir / "comparison.json", payload)

    if args.json:
        print(json.dumps(payload, indent=2, sort_keys=True))
    else:
        print(format_comparison_table(comparison))

    return 0 if comparison["passed"] else 1


def cmd_qa(args: argparse.Namespace) -> int:
    """Execute the `qa` subcommand."""
    video_path = validate_local_file(args.video, "video")
    if args.max_duration_drift < 0.0:
        raise InputError("--max-duration-drift must be >= 0.0")
    if args.expected_duration is not None and args.expected_duration <= 0.0:
        raise InputError("--expected-duration must be > 0.0")

    vtt_text: Optional[str] = None
    vtt_path: Optional[Path] = None
    if args.vtt:
        vtt_path = validate_local_file(args.vtt, "--vtt")
        try:
            vtt_text = vtt_path.read_text(encoding="utf-8", errors="replace")
        except OSError as exc:
            raise InputError(f"--vtt: could not read file ({exc})") from exc

    ffprobe_bin = require_binary("ffprobe")
    ffmpeg_bin = require_binary("ffmpeg")
    use_hf = bool(args.use_hyperframes)

    out_dir = Path(args.out).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    media = probe_video(video_path, ffprobe_bin, use_hyperframes=use_hf)
    duration = float(media["duration"])
    fps = float(media["fps"])

    decode_ok, decode_errors = run_decode_check(
        video_path, ffmpeg_bin, use_hyperframes=use_hf
    )
    blacks, freezes = detect_video_defects(
        video_path, ffmpeg_bin, duration, use_hyperframes=use_hf
    )
    _silences, loudness = detect_audio_metrics(
        video_path, ffmpeg_bin, duration, bool(media["has_audio"]), use_hyperframes=use_hf
    )

    duration_check: Dict[str, Any] = {
        "checked": args.expected_duration is not None,
        "expected_s": args.expected_duration,
        "actual_s": duration,
        "drift_s": None,
        "max_drift_s": args.max_duration_drift,
        "passed": True,
    }
    if args.expected_duration is not None:
        drift_s = abs(duration - args.expected_duration)
        duration_check["drift_s"] = round(drift_s, 3)
        duration_check["passed"] = drift_s <= args.max_duration_drift + 1e-9

    vtt_leaks = scan_vtt_leaks(vtt_text) if vtt_text is not None else []

    apply_safe_zone = bool(args.safe_zone_9x16 and media["aspect"] == "9:16")
    qa_sheet_path = out_dir / "qa_sheet.jpg"
    render_qa_sheet(
        video_path=video_path,
        dest_path=qa_sheet_path,
        ffmpeg_bin=ffmpeg_bin,
        duration=duration,
        fps=fps,
        apply_safe_zone_9x16=apply_safe_zone,
        use_hyperframes=use_hf,
    )
    motion_path = out_dir / "motion-delta.jpg"
    render_motion_delta(
        video_path, motion_path, ffmpeg_bin, fps, duration, use_hyperframes=use_hf
    )

    defects: List[str] = []
    if not decode_ok:
        defects.append("decode_error")
    if blacks:
        defects.append("black_frames")
    if not duration_check["passed"]:
        defects.append("duration_drift")
    if vtt_leaks:
        defects.append("vtt_leaks")

    warnings: List[str] = []
    if freezes:
        warnings.append(f"freeze_frames_detected ({len(freezes)})")
    if args.safe_zone_9x16 and media["aspect"] != "9:16":
        warnings.append(f"safe_zone_9x16_skipped_for_aspect_{media['aspect']}")

    passed = len(defects) == 0
    payload = {
        "schema_version": 1,
        "source_video": str(video_path),
        "passed": passed,
        "defects": defects,
        "warnings": warnings,
        "media": media,
        "decode": {
            "ok": decode_ok,
            "errors": decode_errors,
        },
        "black_intervals": blacks,
        "freeze_intervals": freezes,
        "ebur128": loudness,
        "duration_check": duration_check,
        "vtt": {
            "checked": vtt_path is not None,
            "source": str(vtt_path) if vtt_path is not None else None,
            "leaks": vtt_leaks,
        },
        "outputs": {
            "qa_sheet": qa_sheet_path.name,
            "safe_zone_overlay_applied": apply_safe_zone,
            "motion_delta": motion_path.name,
        },
    }

    write_json(out_dir / "qa.json", payload)

    if args.json:
        print(json.dumps(payload, indent=2, sort_keys=True))
    else:
        status = "PASS" if passed else f"FAIL ({', '.join(defects)})"
        print(
            f"QA {status}: {video_path.name} ({media['width']}x{media['height']}, "
            f"{duration:.2f}s, blacks={len(blacks)}, freezes={len(freezes)}, "
            f"vtt_leaks={len(vtt_leaks)})"
        )
        print(f"QA report written to {out_dir / 'qa.json'}")

    return 0 if passed else 1


# ---------------------------------------------------------------------------
# CLI Parser & Entrypoint
# ---------------------------------------------------------------------------

def build_parser() -> argparse.ArgumentParser:
    """Build the top-level CLI parser with analyze, compare, and qa subcommands."""
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument(
        "--use-hyperframes",
        action="store_true",
        default=argparse.SUPPRESS,
        help="Ensure HYPERFRAMES_NO_TELEMETRY=1 is forced when coordinating with HyperFrames.",
    )

    parser = argparse.ArgumentParser(
        prog="analyze_video.py",
        description=(
            "Local FFmpeg/ffprobe video analysis, reference comparison, and QA tool. "
            "Local files only; zero network calls."
        ),
    )
    parser.add_argument(
        "--use-hyperframes",
        action="store_true",
        default=False,
        help="Ensure HYPERFRAMES_NO_TELEMETRY=1 is forced when coordinating with HyperFrames.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    # analyze
    p_analyze = subparsers.add_parser(
        "analyze",
        parents=[common],
        help="Analyze a local video and produce report.json + contact sheets.",
    )
    p_analyze.add_argument("video", help="Local video file path.")
    p_analyze.add_argument("--out", required=True, help="Output directory for artifacts and report.json.")
    p_analyze.add_argument(
        "--cuts-threshold",
        type=float,
        default=0.25,
        help="FFmpeg scene-change score threshold in (0, 1] (default: 0.25).",
    )
    p_analyze.add_argument(
        "--micro-window",
        action="append",
        metavar="START:DUR",
        help="Repeatable 12 fps 6x3 micro-contact-sheet window, e.g. 0.0:1.0.",
    )
    p_analyze.add_argument(
        "--sample-hex",
        action="append",
        metavar="X,Y",
        help="Repeatable X,Y coordinate for 8x8 -> 1x1 RGB hex color sampling.",
    )
    p_analyze.add_argument(
        "--sample-at",
        type=float,
        default=0.5,
        help="Timestamp in seconds for --sample-hex sampling (default: 0.5).",
    )
    p_analyze.add_argument(
        "--transcript",
        metavar="WHISPER_JSON",
        help="Optional local Whisper JSON file with word-level timestamps.",
    )
    p_analyze.set_defaults(handler=cmd_analyze)

    # compare
    p_compare = subparsers.add_parser(
        "compare",
        parents=[common],
        help="Compare an output video against a reference video or report.json.",
    )
    p_compare.add_argument("reference", help="Local reference video file or saved report.json.")
    p_compare.add_argument("output_video", help="Local output video file to evaluate.")
    p_compare.add_argument("--out", required=True, help="Output directory for comparison.json and compare.jpg.")
    p_compare.add_argument(
        "--cuts-threshold",
        type=float,
        default=0.25,
        help="FFmpeg scene-change threshold when analyzing video inputs (default: 0.25).",
    )
    p_compare.add_argument(
        "--max-duration-drift",
        type=float,
        default=0.15,
        help="Maximum allowed relative duration drift fraction (default: 0.15).",
    )
    p_compare.add_argument(
        "--max-shots-drift",
        type=float,
        default=0.30,
        help="Maximum allowed relative shot-count drift fraction (default: 0.30).",
    )
    p_compare.add_argument("--json", action="store_true", help="Print JSON result to stdout.")
    p_compare.set_defaults(handler=cmd_compare)

    # qa
    p_qa = subparsers.add_parser(
        "qa",
        parents=[common],
        help="Run decode, black/freeze/loudness, duration, VTT leak, and visual QA checks.",
    )
    p_qa.add_argument("video", help="Local video file path.")
    p_qa.add_argument("--out", required=True, help="Output directory for qa.json, qa_sheet.jpg, motion-delta.jpg.")
    p_qa.add_argument(
        "--expected-duration",
        type=float,
        default=None,
        help="Optional expected duration in seconds.",
    )
    p_qa.add_argument(
        "--max-duration-drift",
        type=float,
        default=0.6,
        help="Maximum allowed absolute duration drift in seconds (default: 0.6).",
    )
    p_qa.add_argument(
        "--safe-zone-9x16",
        action="store_true",
        help="Overlay 9:16 social safe-zone guide boxes on qa_sheet.jpg when aspect is 9:16.",
    )
    p_qa.add_argument(
        "--vtt",
        metavar="CAPTIONS_VTT",
        help="Optional local WebVTT file to scan for potential secret/PII leaks.",
    )
    p_qa.add_argument("--json", action="store_true", help="Print JSON result to stdout.")
    p_qa.set_defaults(handler=cmd_qa)

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    """CLI entrypoint returning exit code 0, 1, or 2."""
    parser = build_parser()
    try:
        args = parser.parse_args(argv)
    except SystemExit as exc:
        code = exc.code if isinstance(exc.code, int) else 2
        return code

    if getattr(args, "use_hyperframes", False):
        os.environ["HYPERFRAMES_NO_TELEMETRY"] = "1"

    try:
        return int(args.handler(args))
    except VideoToolError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return exc.exit_code


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Unit and integration tests for skills/video-craft/scripts/analyze_video.py.

Runs cleanly under `python3 -I scripts/test_video_scripts.py -v` with Python 3
standard library only and zero external fixture files.

- Pure-Python unit tests always run, even when ffmpeg/ffprobe are absent.
- End-to-end FFmpeg integration tests automatically run whenever local `ffmpeg`
  and `ffprobe` binaries are found on PATH, and gracefully skip otherwise.
"""

from __future__ import annotations

import contextlib
from importlib.util import module_from_spec, spec_from_file_location
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest import mock


ROOT = Path(__file__).resolve().parents[1]
SCRIPT_PATH = ROOT / "skills" / "video-craft" / "scripts" / "analyze_video.py"


def load_analyze_module():
    """Load analyze_video.py by path so tests work under `python3 -I`."""
    spec = spec_from_file_location("analyze_video", SCRIPT_PATH)
    module = module_from_spec(spec)
    assert spec is not None and spec.loader is not None
    spec.loader.exec_module(module)
    return module


av = load_analyze_module()

FFMPEG_BIN = shutil.which("ffmpeg")
FFPROBE_BIN = shutil.which("ffprobe")
HAS_FFMPEG = bool(FFMPEG_BIN and FFPROBE_BIN)


# ---------------------------------------------------------------------------
# Pure-Python Unit Tests (always run)
# ---------------------------------------------------------------------------

class TestCutDebouncingAndRhythm(unittest.TestCase):
    def test_debounce_collapses_flash_under_150ms(self):
        raw = [1.00, 1.04, 1.12, 1.149, 2.50, 2.65, 2.70]
        debounced = av.debounce_cuts(raw, min_gap_s=0.15, duration=5.0)
        # 1.00 kept; 1.04, 1.12, 1.149 all < 0.15s from 1.00 -> dropped
        # 2.50 kept; 2.65 is exactly +0.15s -> kept; 2.70 is +0.05s from 2.65 -> dropped
        self.assertEqual(debounced, [1.0, 2.5, 2.65])

    def test_debounce_sorts_and_drops_out_of_bounds(self):
        raw = [5.0, -0.2, 0.0, 3.2, 1.1, 6.4]
        debounced = av.debounce_cuts(raw, min_gap_s=0.15, duration=5.0)
        self.assertEqual(debounced, [1.1, 3.2])

    def test_build_shots_and_metrics(self):
        cuts = [2.0, 5.0]
        shots = av.build_shots(cuts, duration=10.0)
        self.assertEqual(len(shots), 3)
        self.assertEqual(shots[0], {"index": 0, "start": 0.0, "end": 2.0, "duration": 2.0})
        self.assertEqual(shots[1], {"index": 1, "start": 2.0, "end": 5.0, "duration": 3.0})
        self.assertEqual(shots[2], {"index": 2, "start": 5.0, "end": 10.0, "duration": 5.0})

        metrics = av.compute_rhythm_metrics(shots, cuts, duration=10.0, cuts_threshold=0.25)
        self.assertEqual(metrics["shot_count"], 3)
        self.assertEqual(metrics["cut_count"], 2)
        self.assertAlmostEqual(metrics["cuts_per_10s"], 2.0)
        self.assertAlmostEqual(metrics["shot_mean_s"], 3.333)
        self.assertAlmostEqual(metrics["shot_median_s"], 3.0)
        self.assertAlmostEqual(metrics["shot_min_s"], 2.0)
        self.assertAlmostEqual(metrics["shot_max_s"], 5.0)


class TestGeometryAndRotation(unittest.TestCase):
    def test_classify_aspect_labels(self):
        self.assertEqual(av.classify_aspect(1080, 1920), "9:16")
        self.assertEqual(av.classify_aspect(1920, 1080), "16:9")
        self.assertEqual(av.classify_aspect(1080, 1080), "1:1")
        self.assertEqual(av.classify_aspect(1200, 1500), "1200x1500")
        self.assertEqual(av.classify_aspect(0, 1080), "unknown")

    def test_rotation_swaps_from_side_data_minus_90(self):
        probe_json = {
            "format": {"duration": "12.5"},
            "streams": [
                {
                    "codec_type": "video",
                    "codec_name": "h264",
                    "width": 1920,
                    "height": 1080,
                    "avg_frame_rate": "30000/1001",
                    "side_data_list": [{"side_data_type": "Display Matrix", "rotation": -90}],
                },
                {"codec_type": "audio", "codec_name": "aac"},
            ],
        }
        meta = av.parse_ffprobe_data(probe_json)
        self.assertEqual(meta["rotation"], 270)
        self.assertEqual(meta["width"], 1080)
        self.assertEqual(meta["height"], 1920)
        self.assertEqual(meta["aspect"], "9:16")
        self.assertAlmostEqual(meta["fps"], 29.97)
        self.assertAlmostEqual(meta["duration"], 12.5)
        self.assertTrue(meta["has_audio"])

    def test_rotation_swaps_from_tags_rotate_90_and_not_180(self):
        probe_90 = {
            "format": {"duration": "4.0"},
            "streams": [
                {
                    "codec_type": "video",
                    "width": 1280,
                    "height": 720,
                    "avg_frame_rate": "24/1",
                    "tags": {"rotate": "90"},
                }
            ],
        }
        meta_90 = av.parse_ffprobe_data(probe_90)
        self.assertEqual(meta_90["width"], 720)
        self.assertEqual(meta_90["height"], 1280)
        self.assertEqual(meta_90["aspect"], "9:16")
        self.assertFalse(meta_90["has_audio"])

        probe_180 = {
            "format": {"duration": "4.0"},
            "streams": [
                {
                    "codec_type": "video",
                    "width": 1280,
                    "height": 720,
                    "avg_frame_rate": "24/1",
                    "tags": {"rotate": "180"},
                }
            ],
        }
        meta_180 = av.parse_ffprobe_data(probe_180)
        self.assertEqual(meta_180["width"], 1280)
        self.assertEqual(meta_180["height"], 720)
        self.assertEqual(meta_180["aspect"], "16:9")


class TestTranscriptAndPauseAudioInference(unittest.TestCase):
    def setUp(self):
        self.whisper = {
            "segments": [
                {
                    "start": 0.2,
                    "end": 4.8,
                    "words": [
                        {"word": "Stop", "start": 0.2, "end": 0.5},
                        {"word": "scrolling", "start": 0.55, "end": 0.9},
                        # 1.1s pause: 0.9 -> 2.0
                        {"word": "watch", "start": 2.0, "end": 2.3},
                        {"word": "this", "start": 2.4, "end": 2.7},
                        # 1.3s pause: 2.7 -> 4.0
                        {"word": "demo", "start": 4.0, "end": 4.8},
                    ],
                }
            ]
        }
        self.words = av.parse_whisper_words(self.whisper)

    def test_music_or_sfx_inferred_when_pauses_not_silent(self):
        shots = av.build_shots([2.0], duration=5.0)
        silences = []  # No silence intervals -> music/SFX bed playing during speech pauses
        report = av.analyze_transcript(
            words=self.words,
            shots=shots,
            silence_intervals=silences,
            duration=5.0,
            has_audio=True,
        )
        self.assertEqual(shots[0]["words"], ["Stop", "scrolling"])
        self.assertEqual(shots[1]["words"], ["watch", "this", "demo"])
        self.assertEqual(report["word_count"], 5)
        self.assertAlmostEqual(report["words_per_sec"], 1.0)
        self.assertAlmostEqual(report["first_word_s"], 0.2)
        self.assertAlmostEqual(report["last_word_s"], 4.8)
        self.assertEqual(report["hook_3s_words"], 4)
        self.assertEqual(len(report["pauses"]), 2)
        self.assertEqual(report["audio_activity_in_pauses"]["status"], "active")
        self.assertTrue(report["audio_activity_in_pauses"]["likely_music_or_sfx"])
        self.assertEqual(report["audio_activity_in_pauses"]["active_pauses"], 2)

    def test_silent_pauses_detected_when_overlapped_by_silencedetect(self):
        shots = av.build_shots([2.0], duration=5.0)
        silences = [
            {"start": 0.85, "end": 2.05, "duration": 1.2},
            {"start": 2.7, "end": 4.0, "duration": 1.3},
        ]
        report = av.analyze_transcript(
            words=self.words,
            shots=shots,
            silence_intervals=silences,
            duration=5.0,
            has_audio=True,
        )
        self.assertEqual(report["audio_activity_in_pauses"]["status"], "silent")
        self.assertFalse(report["audio_activity_in_pauses"]["likely_music_or_sfx"])
        self.assertEqual(report["audio_activity_in_pauses"]["silent_pauses"], 2)

    def test_mixed_pause_activity_and_no_audio_track(self):
        shots = av.build_shots([], duration=5.0)
        # Only first pause is silent; second pause has background audio
        silences = [{"start": 0.9, "end": 2.0, "duration": 1.1}]
        mixed = av.analyze_transcript(
            words=self.words,
            shots=shots,
            silence_intervals=silences,
            duration=5.0,
            has_audio=True,
        )
        self.assertEqual(mixed["audio_activity_in_pauses"]["status"], "mixed")
        self.assertTrue(mixed["audio_activity_in_pauses"]["likely_music_or_sfx"])

        no_audio = av.analyze_transcript(
            words=self.words,
            shots=av.build_shots([], duration=5.0),
            silence_intervals=[],
            duration=5.0,
            has_audio=False,
        )
        self.assertEqual(no_audio["audio_activity_in_pauses"]["status"], "no_audio_track")
        self.assertFalse(no_audio["audio_activity_in_pauses"]["likely_music_or_sfx"])


class TestVttLeakScanner(unittest.TestCase):
    def test_detects_db_urls_localhost_tokens_and_otp(self):
        vtt = "\n".join([
            "WEBVTT",
            "",
            "1",
            "00:00:00.000 --> 00:00:02.000",
            "Connect to postgres://admin:pass@db.internal:5432/prod",
            "",
            "2",
            "00:00:02.000 --> 00:00:04.000",
            "Also check mongodb+srv://user:pw@cluster.example.net/app and redis://:secret@cache:6379",
            "",
            "3",
            "00:00:04.000 --> 00:00:06.000",
            "Open http://localhost:3000 or 127.0.0.1:8080 in your browser",
            "",
            "4",
            "00:00:06.000 --> 00:00:08.000",
            "Header Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig and sk-live-abcdef1234567890",
            "",
            "5",
            "00:00:08.000 --> 00:00:10.000",
            "Token ghp_abcdefghijklmnopqrstuvwxyz123456 and verification code 482910",
        ])
        findings = av.scan_vtt_leaks(vtt)
        rules = [f["rule"] for f in findings]
        self.assertEqual(rules.count("db_connection_url"), 3)
        self.assertEqual(rules.count("localhost_address"), 2)
        self.assertEqual(rules.count("bearer_token"), 1)
        self.assertEqual(rules.count("api_or_pat_token"), 2)
        self.assertEqual(rules.count("otp_code"), 1)

    def test_clean_vtt_produces_zero_findings(self):
        vtt = "\n".join([
            "WEBVTT",
            "",
            "1",
            "00:00:00.000 --> 00:00:02.500",
            "Ship faster in 2026 with brand accent #123456.",
            "",
            "2",
            "00:00:02.500 --> 00:00:05.000",
            "Visit example.com/pricing for full plans.",
        ])
        self.assertEqual(av.scan_vtt_leaks(vtt), [])


class TestComparisonToleranceLogic(unittest.TestCase):
    def _make_report(self, aspect="9:16", duration=20.0, shots=10, wps=2.5, first_word=0.4):
        return {
            "media": {"aspect": aspect, "duration": duration},
            "rhythm": {
                "shot_count": shots,
                "shot_mean_s": round(duration / shots, 3) if shots else 0.0,
                "cuts_per_10s": round(((shots - 1) / duration) * 10.0, 3) if duration else 0.0,
            },
            "transcript": {"words_per_sec": wps, "first_word_s": first_word},
        }

    def test_comparison_passes_within_tolerances(self):
        ref = self._make_report(aspect="9:16", duration=20.0, shots=10)
        out = self._make_report(aspect="9:16", duration=22.5, shots=13)  # 12.5% dur, +3 shots (<=3)
        res = av.evaluate_comparison(ref, out, max_duration_drift=0.15, max_shots_drift=0.30)
        self.assertTrue(res["passed"])
        self.assertTrue(res["gates"]["aspect"]["passed"])
        self.assertTrue(res["gates"]["duration"]["passed"])
        self.assertTrue(res["gates"]["shots"]["passed"])

        table = av.format_comparison_table(res)
        for metric in ("aspect", "duration", "shots", "avg_shot_s", "cuts_per_10s", "words_per_sec", "first_word_s"):
            self.assertIn(metric, table)

    def test_comparison_fails_on_aspect_duration_and_shots(self):
        ref = self._make_report(aspect="9:16", duration=20.0, shots=10)
        bad_aspect = self._make_report(aspect="16:9", duration=20.0, shots=10)
        bad_dur = self._make_report(aspect="9:16", duration=24.0, shots=10)  # 20% > 15%
        bad_shots = self._make_report(aspect="9:16", duration=20.0, shots=14)  # +4 > 3

        r1 = av.evaluate_comparison(ref, bad_aspect)
        self.assertFalse(r1["passed"])
        self.assertFalse(r1["gates"]["aspect"]["passed"])

        r2 = av.evaluate_comparison(ref, bad_dur)
        self.assertFalse(r2["passed"])
        self.assertFalse(r2["gates"]["duration"]["passed"])

        r3 = av.evaluate_comparison(ref, bad_shots)
        self.assertFalse(r3["passed"])
        self.assertFalse(r3["gates"]["shots"]["passed"])


class TestFfmpegParsersAndBuilders(unittest.TestCase):
    def test_stderr_parsers(self):
        stderr_cuts = (
            "[Parsed_showinfo_1 @ 0x1] n:0 pts:1000 pts_time:1.250 pos:123\n"
            "[Parsed_showinfo_1 @ 0x1] n:1 pts:2000 pts_time:1.300 pos:456\n"
            "[Parsed_showinfo_1 @ 0x1] n:2 pts:3000 pts_time:3.500 pos:789\n"
        )
        self.assertEqual(av.parse_showinfo_pts(stderr_cuts), [1.25, 1.3, 3.5])

        stderr_defects = (
            "[blackdetect @ 0x1] black_start:0 black_end:0.35 black_duration:0.35\n"
            "[freezedetect @ 0x2] lavfi.freezedetect.freeze_start: 2.0\n"
            "[freezedetect @ 0x2] lavfi.freezedetect.freeze_duration: 2.5\n"
            "[freezedetect @ 0x2] lavfi.freezedetect.freeze_end: 4.5\n"
        )
        blacks = av.parse_blackdetect(stderr_defects)
        freezes = av.parse_freezedetect(stderr_defects, duration=6.0)
        self.assertEqual(blacks, [{"start": 0.0, "end": 0.35, "duration": 0.35}])
        self.assertEqual(freezes, [{"start": 2.0, "end": 4.5, "duration": 2.5}])

        stderr_audio = (
            "[silencedetect @ 0x3] silence_start: 1.0\n"
            "[silencedetect @ 0x3] silence_end: 2.2 | silence_duration: 1.2\n"
            "Summary:\n"
            "  Integrated loudness:\n"
            "    I:         -14.3 LUFS\n"
            "    Threshold: -24.5 LUFS\n"
            "  Loudness range:\n"
            "    LRA:         5.1 LU\n"
            "  True peak:\n"
            "    Peak:       -1.2 dBFS\n"
        )
        silences = av.parse_silencedetect(stderr_audio, duration=5.0)
        ebur = av.parse_ebur128(stderr_audio)
        self.assertEqual(silences, [{"start": 1.0, "end": 2.2, "duration": 1.2}])
        self.assertEqual(ebur, {"integrated_lufs": -14.3, "true_peak_dbtp": -1.2, "lra_lu": 5.1})

    def test_grid_and_safe_zone_helpers(self):
        # Short clip clamps up to 8 frames
        fps_short, frames_short, rows_short = av.compute_overview_grid(2.0)
        self.assertEqual(frames_short, 8)
        self.assertEqual(rows_short, 1)
        self.assertAlmostEqual(fps_short, 4.0)

        # Mid clip uses 1 fps
        fps_mid, frames_mid, rows_mid = av.compute_overview_grid(20.0)
        self.assertEqual(frames_mid, 20)
        self.assertEqual(rows_mid, 3)
        self.assertAlmostEqual(fps_mid, 1.0)

        # Long clip clamps down to 48 frames
        fps_long, frames_long, rows_long = av.compute_overview_grid(120.0)
        self.assertEqual(frames_long, 48)
        self.assertEqual(rows_long, 6)
        self.assertAlmostEqual(fps_long, 0.4)

        sz = av.build_safe_zone_9x16_filters()
        self.assertIn("270/1920", sz)
        self.assertIn("1250/1920", sz)
        self.assertIn("875/1080", sz)


class TestSafetyAndCliContracts(unittest.TestCase):
    def _run_cli(self, argv):
        stdout = io.StringIO()
        stderr = io.StringIO()
        with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
            code = av.main(argv)
        return code, stdout.getvalue(), stderr.getvalue()

    def test_help_exits_zero(self):
        for args in (["--help"], ["-h"], ["analyze", "--help"], ["compare", "--help"], ["qa", "--help"]):
            code, out, _err = self._run_cli(args)
            self.assertEqual(code, 0, msg=f"Expected exit 0 for {args}")
            self.assertIn("usage:", out.lower())

    def test_remote_urls_rejected_with_exit_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            for url in ("https://example.com/video.mp4", "http://127.0.0.1/a.mp4", "rtsp://host/stream"):
                code, _out, err = self._run_cli(["analyze", url, "--out", tmp])
                self.assertEqual(code, 2)
                self.assertIn("local files only", err.lower())

    def test_missing_file_and_bad_flags_exit_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            code, _out, err = self._run_cli(["analyze", str(Path(tmp) / "nope.mp4"), "--out", tmp])
            self.assertEqual(code, 2)
            self.assertIn("file not found", err.lower())

            dummy = Path(tmp) / "dummy.mp4"
            dummy.write_bytes(b"")

            code, _out, _err = self._run_cli(["analyze", str(dummy), "--out", tmp, "--micro-window", "bad"])
            self.assertEqual(code, 2)

            code, _out, _err = self._run_cli(["analyze", str(dummy), "--out", tmp, "--sample-hex", "10"])
            self.assertEqual(code, 2)

            code, _out, _err = self._run_cli(["analyze", str(dummy), "--out", tmp, "--cuts-threshold", "1.5"])
            self.assertEqual(code, 2)

    def test_missing_binary_exits_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            dummy = Path(tmp) / "dummy.mp4"
            dummy.write_bytes(b"00")
            with mock.patch.object(av.shutil, "which", return_value=None):
                code, _out, err = self._run_cli(["qa", str(dummy), "--out", tmp])
            self.assertEqual(code, 2)
            self.assertIn("not found on path", err.lower())

    def test_hyperframes_no_telemetry_always_forced(self):
        with mock.patch.dict(os.environ, {"HYPERFRAMES_NO_TELEMETRY": "0"}, clear=False):
            env_default = av.build_safe_env()
            self.assertEqual(env_default["HYPERFRAMES_NO_TELEMETRY"], "1")

            env_hf = av.build_safe_env(use_hyperframes=True)
            self.assertEqual(env_hf["HYPERFRAMES_NO_TELEMETRY"], "1")
            self.assertEqual(os.environ["HYPERFRAMES_NO_TELEMETRY"], "1")

    def test_overview_drawtext_fallback_when_drawtext_unavailable(self):
        with tempfile.TemporaryDirectory() as tmp:
            video = Path(tmp) / "clip.mp4"
            video.write_bytes(b"stub")
            out_img = Path(tmp) / "overview.jpg"
            calls = []

            def fake_run(cmd, **_kwargs):
                calls.append(cmd)
                Path(cmd[-1]).write_bytes(b"jpeg")
                return subprocess.CompletedProcess(cmd, 0, "", "")

            with mock.patch.object(av, "ffmpeg_supports_filter", return_value=False), \
                    mock.patch.object(av, "run_process", side_effect=fake_run):
                used_drawtext = av.render_overview_sheet(video, out_img, "ffmpeg", duration=10.0)

            self.assertFalse(used_drawtext)
            self.assertEqual(len(calls), 1)
            vf_arg = calls[0][calls[0].index("-vf") + 1]
            self.assertNotIn("drawtext", vf_arg)
            self.assertIn("tile=8x2", vf_arg)


class TestMockedOrchestration(unittest.TestCase):
    """Exercise full analyze, compare, and qa subcommand flows with mocked ffmpeg/ffprobe."""

    def _run_cli(self, argv):
        stdout = io.StringIO()
        stderr = io.StringIO()
        with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
            code = av.main(argv)
        return code, stdout.getvalue(), stderr.getvalue()

    def _make_fake_runner(
        self,
        *,
        width=1080,
        height=1920,
        duration=4.0,
        cuts_stderr="[Parsed_showinfo_1] pts_time:1.500\n[Parsed_showinfo_1] pts_time:1.540\n",
        defects_stderr="",
        audio_stderr="Summary:\n  Integrated loudness:\n    I: -14.0 LUFS\n  True peak:\n    Peak: -1.0 dBFS\n",
        decode_rc=0,
        decode_stderr="",
        sample_rgb=bytes([0xFF, 0x44, 0x22]),
    ):
        probe_payload = json.dumps({
            "format": {"duration": str(duration)},
            "streams": [
                {
                    "codec_type": "video",
                    "codec_name": "h264",
                    "width": width,
                    "height": height,
                    "avg_frame_rate": "30/1",
                },
                {"codec_type": "audio", "codec_name": "aac"},
            ],
        })

        def fake_run(cmd, *, binary_output=False, check=True, use_hyperframes=False):
            exe = Path(cmd[0]).name
            if exe == "ffprobe":
                return subprocess.CompletedProcess(cmd, 0, probe_payload, "")
            if "-filters" in cmd:
                return subprocess.CompletedProcess(cmd, 0, " T.. drawtext V->V\n", "")
            if "-pix_fmt" in cmd and "rgb24" in cmd:
                return subprocess.CompletedProcess(cmd, 0, sample_rgb, b"")
            if "-c:v" in cmd and "rawvideo" in cmd:
                return subprocess.CompletedProcess(cmd, decode_rc, "", decode_stderr)
            if "-vf" in cmd:
                vf = cmd[cmd.index("-vf") + 1]
                if "showinfo" in vf:
                    return subprocess.CompletedProcess(cmd, 0, "", cuts_stderr)
                if "blackdetect" in vf:
                    return subprocess.CompletedProcess(cmd, 0, "", defects_stderr)
                Path(cmd[-1]).write_bytes(b"\xff\xd8\xff\xd9")
                return subprocess.CompletedProcess(cmd, 0, "", "")
            if "-af" in cmd:
                return subprocess.CompletedProcess(cmd, 0, "", audio_stderr)
            if "-filter_complex" in cmd:
                Path(cmd[-1]).write_bytes(b"\xff\xd8\xff\xd9")
                return subprocess.CompletedProcess(cmd, 0, "", "")
            return subprocess.CompletedProcess(cmd, 0, "", "")

        return fake_run

    def test_analyze_compare_and_qa_end_to_end_mocked(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            vid = tmp_path / "sample.mp4"
            vid.write_bytes(b"mp4")
            transcript = tmp_path / "whisper.json"
            transcript.write_text(json.dumps({
                "words": [
                    {"word": "Hook", "start": 0.2, "end": 0.5},
                    {"word": "line", "start": 1.6, "end": 2.0},
                ]
            }), encoding="utf-8")

            analyze_out = tmp_path / "out_analyze"
            runner = self._make_fake_runner()
            av._FILTER_SUPPORT_CACHE.clear()
            with mock.patch.object(av.shutil, "which", side_effect=lambda n: f"/usr/bin/{n}"), \
                    mock.patch.object(av, "run_process", side_effect=runner):
                code, _out, err = self._run_cli([
                    "analyze", str(vid),
                    "--out", str(analyze_out),
                    "--micro-window", "0.0:1.0",
                    "--sample-hex", "10,10",
                    "--sample-at", "1.5",
                    "--transcript", str(transcript),
                    "--use-hyperframes",
                ])
            self.assertEqual(code, 0, msg=err)
            report = json.loads((analyze_out / "report.json").read_text(encoding="utf-8"))
            self.assertEqual(report["media"]["aspect"], "9:16")
            self.assertEqual(report["rhythm"]["cut_times"], [1.5])
            self.assertEqual(report["hex_samples"][0]["hex"], "#ff4422")
            self.assertEqual(report["transcript"]["audio_activity_in_pauses"]["status"], "active")
            self.assertTrue((analyze_out / "overview.jpg").is_file())
            self.assertTrue((analyze_out / "motion-delta.jpg").is_file())
            self.assertTrue((analyze_out / "cuts" / "cut-01.jpg").is_file())
            self.assertTrue((analyze_out / "micro" / "micro-01.jpg").is_file())

            # Compare using saved report.json -> PASS (exit 0)
            compare_out = tmp_path / "out_compare"
            with mock.patch.object(av.shutil, "which", side_effect=lambda n: f"/usr/bin/{n}"), \
                    mock.patch.object(av, "run_process", side_effect=runner):
                code, out, err = self._run_cli([
                    "compare", str(analyze_out / "report.json"), str(vid), "--out", str(compare_out),
                ])
            self.assertEqual(code, 0, msg=err)
            self.assertIn("Comparison result: PASS", out)
            self.assertTrue((compare_out / "compare.jpg").is_file())
            self.assertTrue((compare_out / "comparison.json").is_file())

            # QA clean pass with 9:16 safe-zone overlay -> exit 0
            qa_ok_out = tmp_path / "out_qa_ok"
            with mock.patch.object(av.shutil, "which", side_effect=lambda n: f"/usr/bin/{n}"), \
                    mock.patch.object(av, "run_process", side_effect=runner):
                code, _out, err = self._run_cli([
                    "qa", str(vid), "--out", str(qa_ok_out),
                    "--expected-duration", "4.0", "--safe-zone-9x16",
                ])
            self.assertEqual(code, 0, msg=err)
            qa_ok = json.loads((qa_ok_out / "qa.json").read_text(encoding="utf-8"))
            self.assertTrue(qa_ok["passed"])
            self.assertTrue(qa_ok["outputs"]["safe_zone_overlay_applied"])

            # QA failure on decode error + black frames + duration drift + VTT leak -> exit 1
            bad_vtt = tmp_path / "bad.vtt"
            bad_vtt.write_text("WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nCode 123456 on localhost:3000\n", encoding="utf-8")
            bad_runner = self._make_fake_runner(
                defects_stderr="[blackdetect] black_start:0.0 black_end:0.5 black_duration:0.5\n",
                decode_rc=1,
                decode_stderr="corrupt frame at pts=100",
            )
            qa_fail_out = tmp_path / "out_qa_fail"
            with mock.patch.object(av.shutil, "which", side_effect=lambda n: f"/usr/bin/{n}"), \
                    mock.patch.object(av, "run_process", side_effect=bad_runner):
                code, _out, _err = self._run_cli([
                    "qa", str(vid), "--out", str(qa_fail_out),
                    "--expected-duration", "10.0", "--vtt", str(bad_vtt), "--json",
                ])
            self.assertEqual(code, 1)
            qa_fail = json.loads((qa_fail_out / "qa.json").read_text(encoding="utf-8"))
            self.assertFalse(qa_fail["passed"])
            self.assertEqual(
                set(qa_fail["defects"]),
                {"decode_error", "black_frames", "duration_drift", "vtt_leaks"},
            )


# ---------------------------------------------------------------------------
# End-to-End Integration Tests (auto-run whenever ffmpeg & ffprobe are present)
# ---------------------------------------------------------------------------

def _synthesize_test_mp4(dest: Path, *, width: int = 320, height: int = 180, duration: float = 2.0, cut_hex: str = "0xff4422"):
    """Synthesize a tiny MP4 via ffmpeg lavfi (testsrc2 -> solid cut_hex + sine tone)."""
    half = duration / 2.0
    cmd = [
        FFMPEG_BIN,
        "-hide_banner",
        "-v", "error",
        "-y",
        "-f", "lavfi", "-i", f"testsrc2=size={width}x{height}:rate=25:duration={half:.3f}",
        "-f", "lavfi", "-i", f"color=c={cut_hex}:size={width}x{height}:rate=25:duration={half:.3f}",
        "-f", "lavfi", "-i", f"sine=frequency=440:duration={duration:.3f}",
        "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
        "-map", "[v]",
        "-map", "2:a",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-shortest",
        str(dest),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


@unittest.skipUnless(HAS_FFMPEG, "ffmpeg and ffprobe are required for integration tests")
class TestEndToEndIntegration(unittest.TestCase):
    def setUp(self):
        self._tmpdir = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmpdir.name)
        self.vid_a = self.tmp / "clip_a.mp4"
        self.vid_b = self.tmp / "clip_b.mp4"
        self.vid_vertical = self.tmp / "clip_vertical.mp4"
        _synthesize_test_mp4(self.vid_a, width=320, height=180, duration=2.0, cut_hex="0xff4422")
        _synthesize_test_mp4(self.vid_b, width=320, height=180, duration=2.0, cut_hex="0x2288ff")
        _synthesize_test_mp4(self.vid_vertical, width=180, height=320, duration=2.0, cut_hex="0xff4422")

    def tearDown(self):
        self._tmpdir.cleanup()

    def _run_subprocess(self, args):
        return subprocess.run(
            [sys.executable, "-I", str(SCRIPT_PATH), *args],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            check=False,
        )

    def test_analyze_with_micro_window_and_hex_sample(self):
        out_dir = self.tmp / "analyze_out"
        proc = self._run_subprocess([
            "analyze",
            str(self.vid_a),
            "--out", str(out_dir),
            "--micro-window", "0.0:1.0",
            "--sample-hex", "40,40",
            "--sample-at", "1.5",
        ])
        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        report_path = out_dir / "report.json"
        self.assertTrue(report_path.is_file())
        self.assertTrue((out_dir / "overview.jpg").is_file())
        self.assertTrue((out_dir / "motion-delta.jpg").is_file())
        self.assertTrue((out_dir / "micro" / "micro-01.jpg").is_file())

        report = json.loads(report_path.read_text(encoding="utf-8"))
        self.assertEqual(report["media"]["aspect"], "16:9")
        self.assertTrue(report["media"]["has_audio"])
        self.assertGreaterEqual(report["rhythm"]["cut_count"], 1)
        self.assertTrue((out_dir / "cuts" / "cut-01.jpg").is_file())

        # Verify sampled hex color matches #ff4422 within YUV420p quantization tolerance
        self.assertEqual(len(report["hex_samples"]), 1)
        sample = report["hex_samples"][0]
        self.assertRegex(sample["hex"], r"^#[0-9a-f]{6}$")
        r, g, b = sample["rgb"]
        self.assertLessEqual(abs(r - 0xFF), 8, msg=f"Unexpected red channel in {sample}")
        self.assertLessEqual(abs(g - 0x44), 8, msg=f"Unexpected green channel in {sample}")
        self.assertLessEqual(abs(b - 0x22), 8, msg=f"Unexpected blue channel in {sample}")

    def test_compare_pass_and_fail(self):
        pass_dir = self.tmp / "compare_pass"
        proc_ok = self._run_subprocess([
            "compare", str(self.vid_a), str(self.vid_b), "--out", str(pass_dir),
        ])
        self.assertEqual(proc_ok.returncode, 0, msg=proc_ok.stderr)
        self.assertTrue((pass_dir / "comparison.json").is_file())
        self.assertTrue((pass_dir / "compare.jpg").is_file())
        comp_ok = json.loads((pass_dir / "comparison.json").read_text(encoding="utf-8"))
        self.assertTrue(comp_ok["passed"])

        fail_dir = self.tmp / "compare_fail"
        proc_fail = self._run_subprocess([
            "compare", str(self.vid_a), str(self.vid_vertical), "--out", str(fail_dir), "--json",
        ])
        self.assertEqual(proc_fail.returncode, 1)
        comp_fail = json.loads((fail_dir / "comparison.json").read_text(encoding="utf-8"))
        self.assertFalse(comp_fail["passed"])
        self.assertFalse(comp_fail["gates"]["aspect"]["passed"])

    def test_qa_pass_vtt_leak_and_duration_drift(self):
        clean_dir = self.tmp / "qa_clean"
        proc_clean = self._run_subprocess([
            "qa", str(self.vid_vertical),
            "--out", str(clean_dir),
            "--expected-duration", "2.0",
            "--max-duration-drift", "0.6",
            "--safe-zone-9x16",
        ])
        self.assertEqual(proc_clean.returncode, 0, msg=proc_clean.stderr)
        self.assertTrue((clean_dir / "qa.json").is_file())
        self.assertTrue((clean_dir / "qa_sheet.jpg").is_file())
        self.assertTrue((clean_dir / "motion-delta.jpg").is_file())
        qa_clean = json.loads((clean_dir / "qa.json").read_text(encoding="utf-8"))
        self.assertTrue(qa_clean["passed"])
        self.assertTrue(qa_clean["outputs"]["safe_zone_overlay_applied"])

        # VTT leak failure
        leaky_vtt = self.tmp / "leaky.vtt"
        leaky_vtt.write_text(
            "WEBVTT\n\n00:00:00.000 --> 00:00:01.500\nUse postgres://root:pw@localhost:5432/db code 918273\n",
            encoding="utf-8",
        )
        vtt_dir = self.tmp / "qa_vtt_fail"
        proc_vtt = self._run_subprocess([
            "qa", str(self.vid_a), "--out", str(vtt_dir), "--vtt", str(leaky_vtt), "--json",
        ])
        self.assertEqual(proc_vtt.returncode, 1)
        qa_vtt = json.loads((vtt_dir / "qa.json").read_text(encoding="utf-8"))
        self.assertIn("vtt_leaks", qa_vtt["defects"])

        # Duration drift failure
        drift_dir = self.tmp / "qa_drift_fail"
        proc_drift = self._run_subprocess([
            "qa", str(self.vid_a),
            "--out", str(drift_dir),
            "--expected-duration", "5.0",
            "--max-duration-drift", "0.6",
        ])
        self.assertEqual(proc_drift.returncode, 1)
        qa_drift = json.loads((drift_dir / "qa.json").read_text(encoding="utf-8"))
        self.assertIn("duration_drift", qa_drift["defects"])


if __name__ == "__main__":
    unittest.main()

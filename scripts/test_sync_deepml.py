"""Tests for sync_deepml.py. Run: python -m unittest discover scripts"""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from http.client import IncompleteRead
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))

import sync_deepml as sync  # noqa: E402

ITEM = {
    "kind": "problem",
    "id": "9",
    "title": "Matrix times Matrix ",
    "difficulty": "medium",
    "category": "Linear Algebra",
    "url": "https://www.deep-ml.com/problems/9",
    "path": "problems/0009-matrix-times-matrix",
    "first_solved_at": "2026-12-20T18:30:00.000Z",
    "language": "python",
}
HOSTILE = "a]{.x} <script>alert(1)</script> {{< env TOKEN >}} `x` $y$ [b](c) \\ @d"


def progress(items: dict | list) -> bytes:
    return json.dumps({"items": items}).encode()


class ParseItemTest(unittest.TestCase):
    def test_an_entry_carries_what_the_lists_show(self):
        self.assertEqual(sync.parse_item(ITEM), {
            "title": "Matrix times Matrix",
            "path": "https://www.deep-ml.com/problems/9",
            "problem-id": "9",
            "set": "Coding",
            "difficulty": "medium",
            "topic": "Linear Algebra",
            "subtopic": "",
            "tab": "math",
            "solved": "2026-12-21",  # 18:30 UTC on the 20th is already the 21st at UTC+7
            "solved-at": "2026-12-20T18:30:00+00:00",
        })

    def test_rejects_a_link_outside_deep_ml(self):
        for url in ("https://example.com/problems/9", "http://www.deep-ml.com/problems/9", "javascript:alert(1)",
                    "https://www.deep-ml.com.evil.com/x", "//www.deep-ml.com/problems/9"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                sync.parse_item({**ITEM, "url": url})

    def test_rejects_a_link_that_carries_markup(self):
        for tail in ('9" onclick="x', "9'><script>", "9\n", "9){.x}"):
            with self.subTest(tail=tail), self.assertRaises(ValueError):
                sync.parse_item({**ITEM, "url": "https://www.deep-ml.com/problems/" + tail})

    def test_title_and_topic_lose_every_character_that_could_become_markup(self):
        solve = sync.parse_item({**ITEM, "title": HOSTILE, "category": HOSTILE})
        for text in (solve["title"], solve["topic"]):
            self.assertNotRegex(text, r"[<>{}\[\]`$\\@]")

    def test_ordinary_punctuation_in_a_title_survives(self):
        for title in ("Matrix Determinant & Trace", "How much does it stretch?", "What\u2019s typical", "K-Means (k=2): 50%"):
            with self.subTest(title=title):
                self.assertEqual(sync.parse_item({**ITEM, "title": title})["title"], title)

    def test_rejects_a_title_with_nothing_readable(self):
        with self.assertRaises(ValueError):
            sync.parse_item({**ITEM, "title": "<>{}"})

    def test_a_section_deep_ml_adds_later_is_still_listed(self):
        self.assertEqual(sync.parse_item({**ITEM, "kind": "quiz"})["set"], "Quiz")

    def test_rejects_an_unknown_difficulty(self):
        with self.assertRaises(ValueError):
            sync.parse_item({**ITEM, "difficulty": "impossible"})

    def test_an_id_that_is_not_a_number_is_left_out(self):
        self.assertEqual(sync.parse_item({**ITEM, "id": "fair-share"})["problem-id"], "")

    def test_deep_ml_labels_the_owner_moved_under_a_topic(self):
        cases = {
            "What\u2019s typical": ("Statistics", "Typical"),
            "What's typical": ("Statistics", "Typical"),
            "Shapes in space": ("Linear Algebra", "Shapes in space"),
            "Calculus": ("Calculus", ""),
        }
        for label, expected in cases.items():
            with self.subTest(label):
                solve = sync.parse_item({**ITEM, "kind": "intuition", "category": label})
                self.assertEqual((solve["topic"], solve["subtopic"]), expected)
                self.assertEqual(solve["tab"], "math")

    def test_every_solve_belongs_to_the_math_or_the_machine_learning_tab(self):
        cases = {
            ("problem", "Linear Algebra"): "math",
            ("problem", "Deep Learning"): "ml",
            ("problem", "Machine Learning"): "ml",
            ("problem", "A topic added later"): "ml",
            ("math", "Deep Learning Theory"): "math",
            ("intuition", "What\u2019s typical"): "math",
            ("intuition", "Computer vision"): "ml",
            ("lab", "Linear Algebra"): "math",
        }
        for (kind, topic), expected in cases.items():
            with self.subTest(kind=kind, topic=topic):
                self.assertEqual(sync.parse_item({**ITEM, "kind": kind, "category": topic})["tab"], expected)


class ReadProgressTest(unittest.TestCase):
    def test_lists_every_solve_newest_first(self):
        older = {**ITEM, "title": "Older", "first_solved_at": "2026-12-01T00:00:00Z"}
        solves = sync.read_progress(progress({"a": older, "b": ITEM}))
        self.assertEqual([solve["title"] for solve in solves], ["Matrix times Matrix", "Older"])

    def test_one_bad_item_does_not_hide_the_others(self):
        for bad in ({**ITEM, "url": "/etc/passwd"}, {"kind": "problem"}, "text", None, {**ITEM, "first_solved_at": 5},
                    {**ITEM, "first_solved_at": "9999-12-31T23:00:00Z"}):  # past the last day Python can hold
            with self.subTest(bad=bad), mock.patch.object(sync, "warn") as warned:
                self.assertEqual(len(sync.read_progress(progress({"bad": bad, "good": ITEM}))), 1)
                warned.assert_called_once()

    def test_an_unexpected_layout_is_a_clear_error(self):
        for data in (progress([ITEM]), b"[]", b"{}", b"<html>", b"\xff\xfe"):
            with self.subTest(data=data), self.assertRaises(ValueError):
                sync.read_progress(data)

    def test_a_skipped_item_is_reported_on_the_github_run(self):
        with mock.patch.dict("os.environ", {"GITHUB_ACTIONS": "true"}), mock.patch("builtins.print") as printed:
            sync.read_progress(progress({"x\n::error::y": {**ITEM, "url": ""}}))
        message = printed.call_args.args[0]
        self.assertTrue(message.startswith("::warning::"))
        self.assertNotIn("\n", message)


class DownloadTest(unittest.TestCase):
    def setUp(self):
        patch = mock.patch.object(sync.time, "sleep")
        patch.start()
        self.addCleanup(patch.stop)

    @staticmethod
    def response(data: bytes) -> mock.MagicMock:
        opened = mock.MagicMock()
        opened.__enter__.return_value.read.side_effect = lambda size: data[:size]
        return opened

    def test_retries_after_a_brief_outage(self):
        replies = [OSError("reset"), IncompleteRead(b""), self.response(b"{}")]
        with mock.patch.object(sync.urllib.request, "urlopen", side_effect=replies):
            self.assertEqual(sync.download(), b"{}")

    def test_gives_up_after_the_last_attempt(self):
        with mock.patch.object(sync.urllib.request, "urlopen", side_effect=OSError("down")) as opened:
            with self.assertRaises(OSError):
                sync.download()
        self.assertEqual(opened.call_count, sync.DOWNLOAD_ATTEMPTS)

    def test_refuses_a_file_over_the_size_limit(self):
        with mock.patch.object(sync, "MAX_BYTES", 4):
            with mock.patch.object(sync.urllib.request, "urlopen", return_value=self.response(b"12345")):
                with self.assertRaises(ValueError):
                    sync.download()


class MainTest(unittest.TestCase):
    def setUp(self):
        self.output = Path(self.enterContext(tempfile.TemporaryDirectory())) / "problems.yml"
        self.enterContext(mock.patch.object(sync, "OUTPUT", self.output))
        self.enterContext(mock.patch.dict("os.environ", {}, clear=False))
        sync.os.environ.pop("QUARTO_PROJECT_DIR", None)

    def run_with(self, **download: object) -> int:
        with mock.patch.object(sync, "download", **download):
            return sync.main()

    def test_writes_a_list_quarto_can_read(self):
        self.assertEqual(self.run_with(return_value=progress({"a": {**ITEM, "title": "K-Means: k=2"}})), 0)
        marker, _, body = self.output.read_text(encoding="utf-8").partition("\n")
        self.assertTrue(marker.startswith("#"))
        self.assertEqual(json.loads(body)[0]["title"], "K-Means: k=2")  # JSON is valid YAML

    def test_an_unchanged_list_is_not_rewritten(self):
        self.run_with(return_value=progress({"a": ITEM}))
        with mock.patch.object(Path, "write_text") as write:
            self.run_with(return_value=progress({"a": ITEM}))
        write.assert_not_called()

    def test_offline_with_no_list_fails_the_build(self):
        self.assertEqual(self.run_with(side_effect=OSError("offline")), 1)

    def test_offline_or_empty_keeps_the_last_list(self):
        self.output.write_text("[]", encoding="utf-8")
        cases = {
            "offline": {"side_effect": OSError("offline")},
            "empty": {"return_value": progress({})},
            "not JSON": {"return_value": b"oops"},
            "nested too deeply to read": {"return_value": b"[" * 200_000},
        }
        for case, download in cases.items():
            with self.subTest(case):
                self.assertEqual(self.run_with(**download), 0)
                self.assertEqual(self.output.read_text(encoding="utf-8"), "[]")

    def test_a_single_page_preview_downloads_only_a_missing_list(self):
        with mock.patch.dict("os.environ", {"QUARTO_PROJECT_DIR": "x"}):
            sync.os.environ.pop("QUARTO_PROJECT_RENDER_ALL", None)
            with mock.patch.object(sync, "download", return_value=progress({"a": ITEM})) as download:
                self.assertEqual([sync.main(), sync.main()], [0, 0])
        download.assert_called_once()
        self.assertTrue(self.output.is_file())


if __name__ == "__main__":
    unittest.main()

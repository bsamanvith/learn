"""Publication regressions. Run python3 -m unittest discover -s tools/courses."""
import json
import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

import course


class PublicationTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.dest = str(self.root / "public")
        self.source = self.root / "draft.json"
        self.draft = json.loads(course.EXAMPLE.read_text())
        self.source.write_text(json.dumps(self.draft))
        self.db = self.enterContext(closing(sqlite3.connect(":memory:")))
        self.db.execute("CREATE TABLE courses (slug TEXT PRIMARY KEY, entry TEXT NOT NULL)")

    def publish(self):
        course.publish(self.db, self.dest, self.source)

    def catalog(self):
        return json.loads((Path(self.dest) / "catalog.json").read_text())["courses"]

    def test_revision_and_media(self):
        blocks = self.draft["lessons"][0]["blocks"]
        for kind, name in [("image", "photo.png"), ("video", "clip.mp4")]:
            (self.root / name).write_bytes(name.encode())
            blocks.append({"type": kind, "file": name, "caption": kind})
        self.source.write_text(json.dumps(self.draft))
        self.publish()
        original, = self.catalog()
        manifest = Path(self.dest) / original["manifest"]
        first, second = json.loads(manifest.read_text())["lessons"]
        images = [b for b in first["blocks"] if "src" in b] + second["blocks"][1]["frames"]
        self.assertEqual(len(images), 6)
        for frame in images:
            self.assertTrue((manifest.parent / frame["src"]).is_file())
        self.publish()
        self.assertEqual(self.catalog(), [original])
        self.draft["title"] = "Revised"
        self.source.write_text(json.dumps(self.draft))
        self.publish()
        revised, = self.catalog()
        self.assertNotEqual(original["manifest"], revised["manifest"])
        self.assertTrue(manifest.is_file())

    def test_recover_catalog_after_interrupted_publication(self):
        self.publish()
        original = self.catalog()
        self.draft["slug"] = "second-course"
        self.source.write_text(json.dumps(self.draft))
        put = course.put

        def interrupt(file, dest, key, mutable=False):
            if mutable:
                raise OSError("catalog unavailable")
            put(file, dest, key)

        with patch.object(course, "put", side_effect=interrupt), self.assertRaises(OSError):
            self.publish()
        self.assertEqual(self.catalog(), original)
        course.publish(self.db, self.dest, None)
        self.assertEqual([row["slug"] for row in self.catalog()], ["moon-phases", "second-course"])

    def test_motion_layers_and_invalid_timing(self):
        block = next(b for b in self.draft["lessons"][1]["blocks"] if b["type"] == "motion")
        (self.root / "sprite.webp").write_bytes(b"sprite")
        block["layers"].append({"file": "sprite.webp", "keyframes": [
            {"at": 0, "scale": 0.5}, {"at": 3, "x": 40, "opacity": 0.75}, {"at": 6, "y": 20}]})
        self.source.write_text(json.dumps(self.draft))
        self.publish()
        original = self.catalog()
        manifest = Path(self.dest) / original[0]["manifest"]
        blocks = json.loads(manifest.read_text())["lessons"][1]["blocks"]
        scene = next(b for b in blocks if b["type"] == "motion")
        static, orbit, sprite = scene["layers"]
        self.assertNotIn("keyframes", static)
        self.assertNotIn("<rect", (manifest.parent / orbit["src"]).read_text())
        self.assertEqual((manifest.parent / sprite["src"]).read_bytes(), b"sprite")
        self.assertEqual(sprite["keyframes"][-1], {"at": 6, "x": 40, "y": 20, "rotate": 0, "scale": 0.5, "opacity": 0.75})
        for times in [(0, 4, 3, 6), (0, 3, 3, 6), (0, 5), (1, 6)]:
            with self.subTest(times=times):
                block["layers"][-1]["keyframes"] = [{"at": t} for t in times]
                self.source.write_text(json.dumps(self.draft))
                with self.assertRaisesRegex(ValueError, "keyframe"):
                    self.publish()
                self.assertEqual(self.catalog(), original)

    def test_invalid_draft_leaves_catalog_intact(self):
        self.publish()
        original = self.catalog()
        self.draft["lessons"].append(self.draft["lessons"][0])
        self.source.write_text(json.dumps(self.draft))
        with self.assertRaisesRegex(ValueError, "Duplicate lesson"):
            self.publish()
        self.assertEqual(self.catalog(), original)

    def test_generate_validates_model_output_before_saving(self):
        output = self.root / "generated.json"
        def response(draft):
            return json.dumps({"stopReason": "end_turn", "output": {"message": {
                "content": [{"text": json.dumps(draft)}]}}}).encode()

        with patch.object(course.subprocess, "check_output", return_value=response(self.draft)):
            course.generate("Moon phases", "test-model", output)
        self.assertEqual(json.loads(output.read_text()), self.draft)
        self.draft["lessons"][0]["blocks"] = [{"type": "image", "file": "private.png", "caption": "data"}]
        invalid = self.root / "invalid.json"
        with patch.object(course.subprocess, "check_output", return_value=response(self.draft)), self.assertRaises(ValueError):
            course.generate("Moon phases", "test-model", invalid)
        self.assertFalse(invalid.exists())


if __name__ == "__main__":
    unittest.main()

import gzip
import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


SPEC = importlib.util.spec_from_file_location("validator", Path(__file__).with_name("validate-sitemap-mirror.py"))
validator = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(validator)
ORIGIN = "https://weathervio.com"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


class MirrorTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.index = self.root / "sitemap.xml"

    def index_with(self, *children):
        body = "".join(f"<sitemap><loc>{ORIGIN}/{name}</loc></sitemap>" for name in children)
        self.index.write_text(f'<sitemapindex xmlns="{NS}">{body}</sitemapindex>', encoding="utf-8")

    def child(self, name, *urls):
        body = "".join(f"<url><loc>{url}</loc><lastmod>2026-12-07</lastmod></url>" for url in urls)
        xml = f'<urlset xmlns="{NS}">{body}</urlset>'
        path = self.root / name
        if name.endswith(".gz"):
            path.write_bytes(gzip.compress(xml.encode("utf-8")))
        else:
            path.write_text(xml, encoding="utf-8")

    def validate(self, limit=None):
        return validator.validate(self.index, ("https", "weathervio.com"), limit)

    def test_parses_xml_and_gzip_and_decodes_entities(self):
        self.index_with("one.xml", "two.xml.gz")
        self.child("one.xml", f"{ORIGIN}/ro/loc?a=1&amp;b=2")
        self.child("two.xml.gz", f"{ORIGIN}/pl/Łódź")
        result = self.validate()
        self.assertTrue(result["complete"])
        self.assertEqual(result["validFiles"], 2)
        self.assertEqual(result["pageEntriesInParsedFiles"], 2)

    def test_rejects_cross_file_duplicates_and_off_origin_targets(self):
        self.index_with("one.xml", "two.xml")
        self.child("one.xml", f"{ORIGIN}/weather")
        self.child("two.xml", f"{ORIGIN}/weather", "https://example.com/weather")
        result = self.validate()
        self.assertEqual(result["issueCount"], 2)
        self.assertIn("duplicate loc", result["issues"][0]["message"])
        self.assertIn("configured origin", result["issues"][1]["message"])

    def test_rejects_invalid_structure_and_path_traversal(self):
        self.index_with("one.xml", "%2e%2e/outside.xml")
        (self.root / "one.xml").write_text(f'<sitemapindex xmlns="{NS}"/>', encoding="utf-8")
        result = self.validate()
        self.assertFalse(result["complete"])
        self.assertEqual(result["issueCount"], 2)

    def test_enforces_uncompressed_size_and_reports_partial_coverage(self):
        self.index_with("one.xml.gz", "two.xml")
        self.child("one.xml.gz", f"{ORIGIN}/" + "a" * 1000)
        with patch.object(validator, "MAX_BYTES", 400):
            result = self.validate(limit=1)
        self.assertFalse(result["complete"])
        self.assertEqual(result["filesChecked"], 1)
        self.assertIn("uncompressed", result["issues"][0]["message"])

    def test_enforces_entry_limit_and_rejects_doctype(self):
        self.child("one.xml", f"{ORIGIN}/first", f"{ORIGIN}/second")
        self.index_with("one.xml")
        with patch.object(validator, "MAX_ENTRIES", 1):
            self.assertIn("entry limit", self.validate()["issues"][0]["message"])
        (self.root / "one.xml").write_text(f'<!DOCTYPE urlset><urlset xmlns="{NS}"/>', encoding="utf-8")
        self.assertIn("document types", self.validate()["issues"][0]["message"])


if __name__ == "__main__":
    unittest.main()

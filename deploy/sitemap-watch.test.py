#!/usr/bin/env python3
"""Tests fuer deploy/sitemap-watch.py — gegen einen lokalen Fake-Server, ohne Netz.

    python3 deploy/sitemap-watch.test.py
"""
import gzip
import http.server
import importlib.util
import os
import random
import threading
import unittest

_spec = importlib.util.spec_from_file_location(
    "sitemap_watch", os.path.join(os.path.dirname(os.path.abspath(__file__)), "sitemap-watch.py"))
sw = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sw)

ROUTES = {}  # path -> (status, headers, body-bytes)


class _Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        status, headers, body = ROUTES.get(self.path, (404, {}, b"not found"))
        self.send_response(status)
        for k, v in headers.items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


def page(base, path, robots="index, follow", canonical="self", extra_body=""):
    head = f'<meta name="robots" content="{robots}"/>' if robots else ""
    if canonical == "self":
        head += f'<link rel="canonical" href="{base}{path}"/>'
    elif canonical:
        head += f'<link rel="canonical" href="{canonical}"/>'
    return f"<!DOCTYPE html><html><head><title>x</title>{head}</head><body>{extra_body}</body></html>".encode()


class WatchTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _Handler)
        cls.base = f"http://127.0.0.1:{cls.srv.server_address[1]}"
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        b = cls.base
        html = {"Content-Type": "text/html"}
        ROUTES.update({
            "/ok/a": (200, html, page(b, "/ok/a")),
            "/ok/b": (200, html, page(b, "/ok/b")),
            "/ok/c": (200, html, page(b, "/ok/c", robots=None)),         # no robots meta = indexable
            "/ni": (200, html, page(b, "/ni", robots="noindex, follow")),  # the 15.09.2026 case
            "/xr": (200, {**html, "X-Robots-Tag": "noindex"}, page(b, "/xr")),
            "/rd": (301, {"Location": b + "/ok/a"}, b""),
            "/gone": (404, html, b"gone"),
            "/cn": (200, html, page(b, "/cn", canonical=b + "/ok/a")),
            "/nc": (200, html, page(b, "/nc", canonical=None)),
            # A noindex-shaped string inside an RSC payload is NOT this page's head.
            "/rsc": (200, html, page(b, "/rsc", extra_body=(
                '<script>self.__next_f.push([1,"<meta name=\\"robots\\" content=\\"noindex\\"/>"])</script>'))),
            "/gz": (200, {**html, "Content-Encoding": "gzip"}, gzip.compress(page(b, "/gz"))),
            "/amp?x=1&y=2": (200, html, page(b, "/amp?x=1&amp;y=2")),     # &amp; in the href
        })

        def urlset(paths):
            return ("<urlset>" + "".join(f"<url><loc>{b}{p}</loc></url>" for p in paths) + "</urlset>").encode()

        ROUTES.update({
            "/sitemaps/core-0.xml": (200, {}, urlset(["/ok/a", "/ok/b", "/ok/c", "/rsc", "/gz", "/amp?x=1&y=2"])),
            "/sitemaps/cities-0.xml": (200, {}, urlset(["/ni", "/xr", "/ok/a"])),
            "/sitemaps/cities-1.xml": (200, {}, urlset(["/ni", "/xr", "/ok/a"])),
            "/sitemaps/other-0.xml": (200, {}, urlset(["/rd", "/gone", "/cn", "/nc"])),
            "/sitemap.xml": (200, {}, ("<sitemapindex>" + "".join(
                f"<sitemap><loc>{b}/sitemaps/{c}.xml</loc></sitemap>"
                for c in ("core-0", "cities-0", "cities-1", "other-0")) + "</sitemapindex>").encode()),
        })

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def issue(self, path):
        return sw.check(self.base + path, timeout=5)["issue"]

    def test_clean_pages_pass(self):
        for p in ("/ok/a", "/ok/c", "/gz", "/amp?x=1&y=2"):
            self.assertIsNone(self.issue(p), p)

    def test_noindex_in_meta_or_header(self):
        self.assertEqual(self.issue("/ni"), "noindex")
        self.assertEqual(self.issue("/xr"), "noindex")

    def test_rsc_payload_is_not_the_head(self):
        self.assertIsNone(self.issue("/rsc"))

    def test_redirect_is_a_finding_not_followed(self):
        r = sw.check(self.base + "/rd", timeout=5)
        self.assertEqual(r["issue"], "redirect")
        self.assertIn("/ok/a", r["detail"])

    def test_status_and_canonical(self):
        self.assertEqual(self.issue("/gone"), "status")
        self.assertEqual(self.issue("/cn"), "canonical")
        self.assertEqual(self.issue("/nc"), "no-canonical")

    def test_unreachable_is_an_error(self):
        self.assertEqual(sw.check("http://127.0.0.1:9/x", timeout=2)["issue"], "error")

    def test_one_chunk_per_family_and_cities_always_in(self):
        urls = [f"{self.base}/sitemaps/{c}.xml" for c in ("core-0", "cities-0", "cities-1", "other-0", "x-0")]
        for seed in range(20):
            picked = sw.pick_chunks(urls, 1, random.Random(seed))
            self.assertEqual([f for f, _ in picked], ["cities"])
        picked = sw.pick_chunks(urls, 10, random.Random(1))
        fams = [f for f, _ in picked]
        self.assertEqual(sorted(fams), ["cities", "core", "other", "x"])
        self.assertEqual(len(fams), len(set(fams)))

    def test_run_alarms_above_threshold_and_names_the_findings(self):
        code, rep = sw.run(self.base, sample=100, chunks=10, workers=2, max_bad_pct=2, seed=3, log=lambda *a: None)
        self.assertEqual(code, 1)
        issues = {f["issue"] for f in rep["findings"]}
        self.assertTrue({"noindex", "redirect", "status", "canonical", "no-canonical"} <= issues, issues)
        self.assertEqual(rep["by_family"]["core"].get("sampled"), 6)
        self.assertNotIn("noindex", rep["by_family"]["core"])

    def test_run_is_ok_within_both_thresholds(self):
        code, rep = sw.run(self.base, sample=100, chunks=10, max_bad_pct=100, max_family_pct=100, seed=3,
                           log=lambda *a: None)
        self.assertEqual(code, 0)
        self.assertEqual(rep["verdict"], "OK")

    def test_one_broken_family_alarms_even_when_the_total_is_low(self):
        # 15.09.2026: cities 9 of 13 noindex, total only 4.5 %. With a lenient overall threshold the
        # family rule alone must still raise the alarm, and name the family.
        code, rep = sw.run(self.base, sample=100, chunks=10, max_bad_pct=100, family_min=2, seed=3,
                           log=lambda *a: None)
        self.assertEqual(code, 1)
        self.assertIn("cities", rep["broken_families"])
        self.assertNotIn("core", rep["broken_families"])

    def test_family_rule_needs_enough_samples(self):
        code, rep = sw.run(self.base, sample=100, chunks=10, max_bad_pct=100, family_min=1000, seed=3,
                           log=lambda *a: None)
        self.assertEqual(code, 0)
        self.assertEqual(rep["broken_families"], {})

    def test_cities_get_their_share_of_the_sample(self):
        alloc = sw.allocate(["cities", "a", "b", "c"], 200, must_share=0.25)
        self.assertEqual(alloc["cities"], 50)
        self.assertEqual(sum(alloc.values()), 200)
        self.assertEqual(sorted(alloc[f] for f in "abc"), [50, 50, 50])
        self.assertEqual(sw.allocate(["a", "b"], 10), {"a": 5, "b": 5})          # no cities: even split
        self.assertEqual(sw.allocate(["cities"], 10), {"cities": 10})           # only cities: all of it

    def test_unreadable_index_exits_2(self):
        code, rep = sw.run(self.base + "/nothing-here", log=lambda *a: None)
        self.assertEqual(code, 2)
        self.assertIsNone(rep)


if __name__ == "__main__":
    unittest.main(verbosity=1)

#!/usr/bin/env python3
"""Tests fuer deploy/indexnow-push.py — ohne Netz, mit In-Memory-DB.

    python3 deploy/indexnow-push.test.py
"""
import importlib.util
import os
import unittest

_spec = importlib.util.spec_from_file_location(
    "indexnow_push", os.path.join(os.path.dirname(os.path.abspath(__file__)), "indexnow-push.py"))
ip = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ip)
ip.log = lambda msg: None  # Testausgabe ruhig halten

S = ip.SITE


def index_xml(entries):
    rows = "".join('<sitemap><loc>%s/sitemaps/%s.xml</loc><lastmod>%sT00:00:00.000Z</lastmod></sitemap>'
                   % (S, f, d) for f, d in entries)
    return '<?xml version="1.0"?><sitemapindex>%s</sitemapindex>' % rows


def chunk_xml(paths, langs=("de", "ru", "tr")):
    rows = []
    for p in paths:
        alts = '<xhtml:link rel="alternate" hreflang="x-default" href="%s%s"/>' % (S, p)
        alts += '<xhtml:link rel="alternate" hreflang="en" href="%s%s"/>' % (S, p)
        alts += "".join('<xhtml:link rel="alternate" hreflang="%s" href="%s/%s%s"/>' % (l, S, l, p) for l in langs)
        rows.append("<url><loc>%s%s</loc><lastmod>x</lastmod>%s</url>" % (S, p, alts))
    return '<urlset xmlns="x">%s</urlset>' % "\n".join(rows)


class ParseTest(unittest.TestCase):
    def test_index_is_ranked_top_cities_before_tail(self):
        idx = ip.parse_index(index_xml([
            ("variants-0", "2026-09-13"), ("cities-5", "2026-09-05"), ("cities-0", "2026-09-13"),
            ("countries-0", "2026-09-05"), ("core-0", "2026-09-13"), ("wind-energy-0", "2026-09-05")]))
        self.assertEqual([f for f, *_ in idx],
                         ["core-0.xml", "cities-0.xml", "countries-0.xml", "cities-5.xml",
                          "variants-0.xml", "wind-energy-0.xml"])
        self.assertEqual(idx[0][3], "2026-09-13")

    def test_chunk_groups_loc_then_wanted_langs_no_duplicates(self):
        g = ip.parse_chunk(chunk_xml(["/weather/a/b"]), {"ru", "tr"})
        self.assertEqual(g, [[S + "/weather/a/b", S + "/ru/weather/a/b", S + "/tr/weather/a/b"]])
        self.assertEqual(ip.parse_chunk(chunk_xml(["/x"]), set()), [[S + "/x"]])
        self.assertEqual(len(ip.parse_chunk(chunk_xml(["/x"]), {"all"})[0]), 4)  # loc + de ru tr

    def test_entities_are_unescaped(self):
        g = ip.parse_chunk("<url><loc>%s/a?x=1&amp;y=2</loc></url>" % S, set())
        self.assertEqual(g, [[S + "/a?x=1&y=2"]])


class PlanTest(unittest.TestCase):
    def setUp(self):
        self.db = ip.open_db(":memory:")
        self.chunks = {
            "core-0.xml": chunk_xml(["/c1", "/c2"], ()),
            "cities-0.xml": chunk_xml(["/w%d" % i for i in range(5)], ()),
            "cities-9.xml": chunk_xml(["/t%d" % i for i in range(5)], ()),
        }
        self.fetched = []

    def get(self, f):
        self.fetched.append(f)
        return self.chunks[f]

    def idx(self, day_daily="2026-09-13", day_epoch="2026-09-05"):
        return ip.parse_index(index_xml([("cities-9", day_epoch), ("cities-0", day_daily), ("core-0", day_daily)]))

    def mark(self, urls, day):
        self.db.executemany("INSERT INTO urls VALUES(?,?,?,1)", [(u, day, day) for u in urls])

    def test_budget_takes_priority_order_and_stops_fetching(self):
        new, ref, seen = ip.plan(self.db, self.idx(), self.get, "2026-09-13", 4, 1, 7, 7, set())
        self.assertEqual(new, [S + "/c1", S + "/c2", S + "/w0", S + "/w1"])
        self.assertEqual(ref, [])
        self.assertEqual(self.fetched, ["core-0.xml", "cities-0.xml"])  # Schwanz nicht geholt

    def test_recently_sent_is_not_resubmitted_even_if_lastmod_is_newer(self):
        self.mark([S + "/c1", S + "/c2"], "2026-09-10")  # vor 3 Tagen
        new, ref, _ = ip.plan(self.db, self.idx(), self.get, "2026-09-13", 3, 1, 7, 7, set())
        self.assertNotIn(S + "/c1", new + ref)
        self.assertEqual(new, [S + "/w0", S + "/w1", S + "/w2"])

    def test_old_and_changed_is_refreshed_within_share(self):
        self.mark([S + "/c1", S + "/c2"], "2026-09-01")  # 12 Tage, Chunk-lastmod heute
        new, ref, _ = ip.plan(self.db, self.idx(), self.get, "2026-09-13", 4, 1, 7, 7, set())
        self.assertEqual(ref, [S + "/c1"])  # Anteil 1
        self.assertEqual(len(new), 3)

    def test_unchanged_chunk_is_never_refreshed(self):
        tail = [S + "/t%d" % i for i in range(5)]
        self.mark(tail, "2026-09-06")  # nach dem Epoch-lastmod 09-05 gemeldet
        new, ref, _ = ip.plan(self.db, self.idx(), self.get, "2026-10-30", 100, 50, 7, 7, set())
        self.assertFalse(set(tail) & set(new + ref))

    def test_leftover_budget_fills_with_refresh(self):
        self.mark([S + "/c1", S + "/c2"] + [S + "/w%d" % i for i in range(5)], "2026-09-01")
        self.mark([S + "/t%d" % i for i in range(5)], "2026-09-06")  # nach dem Epoch-lastmod gemeldet
        new, ref, _ = ip.plan(self.db, self.idx(), self.get, "2026-09-13", 10, 1, 7, 7, set())
        self.assertEqual(new, [])
        self.assertEqual(len(ref), 7)  # nur core + cities-0 sind geaendert; der Schwanz nicht

    def test_done_chunk_is_skipped_without_fetch(self):
        new, _, seen = ip.plan(self.db, self.idx(), self.get, "2026-09-13", 100, 0, 7, 7, set())
        self.mark(new, "2026-09-13")
        ip.book_chunks(self.db, seen, "2026-09-13")
        self.fetched.clear()
        new2, ref2, _ = ip.plan(self.db, self.idx("2026-09-14"), self.get, "2026-09-14", 100, 25, 7, 7, set())
        self.assertEqual((new2, ref2, self.fetched), ([], [], []))
        # Nach recheck_days wird wieder nachgesehen (neue Staedte im Chunk?)
        ip.plan(self.db, self.idx("2026-09-20"), self.get, "2026-09-20", 100, 25, 7, 7, set())
        self.assertEqual(sorted(self.fetched), ["cities-0.xml", "cities-9.xml", "core-0.xml"])


class SubmitTest(unittest.TestCase):
    def setUp(self):
        self.db = ip.open_db(":memory:")
        self.calls = []

    def post_seq(self, statuses):
        it = iter(statuses)

        def post(url, payload):
            self.calls.append(payload)
            st = next(it)
            return st, "" if st in (200, 202) else "Too Many Requests"
        return post

    def test_accepted_marks_urls_and_logs_batch(self):
        batches = [("neu", [S + "/a", S + "/b"]), ("erneut", [S + "/c"])]
        ok, last = ip.submit(self.db, batches, "k" * 32, self.post_seq([202, 200]), "2026-09-13", False, 0)
        self.assertEqual((ok, last), (3, 200))
        self.assertEqual(self.calls[0]["host"], "weathervio.com")
        self.assertEqual(self.calls[0]["keyLocation"], S + "/indexnow-key.txt")
        self.assertEqual(ip.sent_on(self.db, "2026-09-13"), 3)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM urls").fetchone()[0], 3)

    def test_rejection_stops_and_does_not_mark(self):
        batches = [("neu", [S + "/a"]), ("neu", [S + "/b"]), ("neu", [S + "/c"])]
        ok, last = ip.submit(self.db, batches, "k" * 32, self.post_seq([200, 429]), "2026-09-13", False, 0)
        self.assertEqual((ok, last, len(self.calls)), (1, 429, 2))
        self.assertEqual([r[0] for r in self.db.execute("SELECT url FROM urls")], [S + "/a"])
        row = self.db.execute("SELECT status, ok, body FROM batches ORDER BY id DESC").fetchone()
        self.assertEqual(row, (429, 0, "Too Many Requests"))
        self.assertEqual(ip.sent_on(self.db, "2026-09-13"), 1)  # Fehlversuche zaehlen nicht

    def test_dry_run_sends_and_stores_nothing(self):
        ok, last = ip.submit(self.db, [("neu", [S + "/a"])], "k" * 32, self.post_seq([]), "2026-09-13", True, 0)
        self.assertEqual((ok, last, self.calls), (0, None, []))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM batches").fetchone()[0], 0)


if __name__ == "__main__":
    unittest.main()

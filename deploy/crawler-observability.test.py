import importlib.util
import ipaddress
from datetime import datetime
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch


def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


feeds = load("crawler-identities")
report = load("crawler-report")


class IdentityTests(unittest.TestCase):
    def test_published_formats_and_duplicate_prefixes(self):
        raw = '{"prefixes":[{"ipv4Prefix":"66.249.66.0/24"},{"ip_prefix":"66.249.66.0/24"},' \
              '{"ipv6Prefix":"2607:f8b0:4000::/36"}]}'
        expected = {"66.249.66.0/24", "2607:f8b0:4000::/36"}
        self.assertEqual({str(network) for network in feeds.parse_feed(raw, "https://example.com")}, expected)
        html = '<code>{&quot;creationTime&quot;:&quot;2026-12-01&quot;,&quot;prefixes&quot;:' \
               '[{&quot;ipv4Prefix&quot;:&quot;3.82.67.224&quot;}]}</code>'
        self.assertEqual({str(network) for network in feeds.parse_feed(
            html, "https://developer.amazon.com/amazonbot/test/")}, {"3.82.67.224/32"})

    def test_rejects_empty_or_broad_feeds(self):
        for body in ('{"prefixes":[]}', '{"prefixes":["0.0.0.0/0"]}',
                     '{"prefixes":["127.0.0.1/32"]}', '{"prefixes":["74.0.0.0/8"]}'):
            with self.subTest(body=body), self.assertRaises(ValueError):
                feeds.parse_feed(body, "https://example.com")

    def test_dns_requires_vendor_suffix_and_forward_confirmation(self):
        address = ipaddress.ip_address("87.250.224.187")
        suffixes = ["yandex.com"]
        with patch.object(feeds.socket, "gethostbyaddr", return_value=("bot.yandex.com.", [], [])), \
             patch.object(feeds.socket, "getaddrinfo", return_value=[(0, 0, 0, "", (str(address), 0))]):
            self.assertTrue(feeds.verified_dns(address, suffixes))
        with patch.object(feeds.socket, "gethostbyaddr", return_value=("notyandex.com", [], [])), \
             patch.object(feeds.socket, "getaddrinfo") as lookup:
            self.assertFalse(feeds.verified_dns(address, suffixes))
            lookup.assert_not_called()
        with patch.object(feeds.socket, "gethostbyaddr", return_value=("bot.yandex.com", [], [])), \
             patch.object(feeds.socket, "getaddrinfo", return_value=[(0, 0, 0, "", ("87.250.224.1", 0))]):
            self.assertFalse(feeds.verified_dns(address, suffixes))

    def test_writes_sorted_files_and_does_not_replace_unchanged_results(self):
        with tempfile.TemporaryDirectory() as root:
            destination = Path(root) / "crawler-example.map"
            nets = {ipaddress.ip_network("66.249.66.0/24"), ipaddress.ip_network("3.82.67.224")}
            feeds.stage(destination, nets, "example")
            previous = destination.stat().st_mtime_ns
            feeds.stage(destination, nets, "example")
            self.assertEqual(destination.stat().st_mtime_ns, previous)
            self.assertEqual(destination.read_text().splitlines()[1:], ["3.82.67.224/32 1;", "66.249.66.0/24 1;"])


class ReportTests(unittest.TestCase):
    def test_preserves_cache_rate_referral_and_direct_provider_attribution(self):
        rid = "a" * 32

        def edge(path, *, status=200, cache="HIT", upstream="-", category="search",
                 identity="claimed", bot="googlebot", rate="PASSED", referral=""):
            return f'2026-12-13T10:00:00+01:00 127.0.0.1 "GET {path} HTTP/1.1" status={status} ' \
                   f'bytes=100 rt=0.010 ut=- us={upstream} uaddr=- host=weathervio.com agent="Example" ' \
                   f'rl={rate} cl=- pf=0 cache={cache} bot={bot} bot_category={category} ' \
                   f'bot_identity={identity} ai_ref={referral} html=1 rid={rid}\n'

        provider = f"2026-12-13 09:00:00.001 DEBUG [{rid}] c.w.a.o.UpstreamLatencyInterceptor - " \
                   "upstream GET api.open-meteo.com -> 200 in 5ms\n"
        rows = [edge("/"), edge("/api/v1/forecast", cache="-", upstream="200"),
                edge("/", status=429, cache="-", rate="REJECTED"),
                edge("/", category="unclassified", identity="unclassified", bot="unclassified", referral="chatgpt")]
        stats = report.collect(rows, [provider], datetime.fromisoformat("2026-12-13T08:55:00+00:00"),
                               datetime.fromisoformat("2026-12-13T09:05:00+00:00"), True)
        bot = stats["bots"][0]
        self.assertEqual(bot["statuses"], {200: 2, 429: 1})
        self.assertEqual(bot["cache_hit_rate"], 1.0)
        self.assertEqual(bot["p95_ms"], 10)
        self.assertEqual(bot["edge_upstream_attempts"], 1)
        self.assertEqual(bot["spring_requests"], 1)
        self.assertEqual(bot["edge_rate_limit_events"], 1)
        self.assertEqual(bot["direct_spring_provider_calls"], {"api.open-meteo.com": 1})
        self.assertEqual(stats["ai_website_referral_requests"], {"chatgpt": 1})


if __name__ == "__main__":
    unittest.main()

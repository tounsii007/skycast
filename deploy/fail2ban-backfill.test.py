#!/usr/bin/env python3
"""Tests fuer deploy/fail2ban-backfill.py — gegen die ECHTE Filterdatei des Repos, ohne fail2ban.

    python3 deploy/fail2ban-backfill.test.py

Der Kern ist der Test `test_filter_des_repos_wird_gelesen`: er laedt `failregex` aus
deploy/fail2ban/filter.d/weathervio-exploit.conf. Wird der Filter erweitert, ohne dass das Parsen
noch funktioniert, faellt das hier auf — und nicht erst, wenn der Nachtrag monatelang still nichts
mehr gefunden hat.
"""
import importlib.util
import ipaddress
import os
import unittest

HIER = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location(
    "fail2ban_backfill", os.path.join(HIER, "fail2ban-backfill.py"))
bf = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bf)

FILTER = os.path.join(HIER, "fail2ban", "filter.d", "weathervio-exploit.conf")

# Echte Zeilen aus logs/nginx/errors-2026-09-22.log, gekuerzt auf das, was der Filter sieht.
SONDEN = [
    '2026-09-22T04:29:04+00:00 34.94.199.242 "GET /.env HTTP/1.1" status=444 bytes=0',
    '2026-09-22T05:39:54+00:00 185.177.72.38 "GET /.git/config HTTP/1.1" status=444 bytes=0',
    '2026-09-22T07:05:15+00:00 104.23.217.136 "GET /wp-admin/install.php?step=1 HTTP/1.1" status=444 bytes=0',
    '2026-09-22T10:44:01+00:00 103.168.147.235 "GET /administrator/components/com_jce/jce.xml HTTP/1.1" status=444 bytes=0',
    '2026-09-22T10:44:02+00:00 103.168.147.235 "GET /plugins/system/jcemediabox/js/jcemediabox.js HTTP/1.1" status=444 bytes=0',
    '2026-09-22T13:41:57+00:00 39.173.76.6 "GET /getConfig/listPopFrame.do HTTP/1.1" status=404 bytes=24',
    '2026-09-22T16:13:37+00:00 45.138.12.51 "GET /.gitlab-ci.yml HTTP/1.1" status=444 bytes=0',
    '2026-09-22T11:25:01+00:00 195.177.94.18 "GET /backend/.env HTTP/1.1" status=444 bytes=0',
]

# Ebenso echt — und jede einzelne davon MUSS durchfallen. Die ersten drei sind die Fehlalarme,
# wegen derer es die ROOT-ONLY-Stufe ueberhaupt gibt (Ortsnamen, die Exploit-Woerter enthalten).
HARMLOS = [
    '2026-09-22T05:46:52+00:00 192.178.4.66 "GET /cs/mountain-weather/united-states/shell-lake HTTP/2.0" status=200 bytes=91234',
    '2026-09-22T06:01:08+00:00 40.77.167.157 "GET /ca/mountains/telescope-peak HTTP/2.0" status=200 bytes=88123',
    '2026-09-22T02:55:51+00:00 40.77.167.130 "GET /beach-weather/shell-beach-st-barth HTTP/2.0" status=200 bytes=77123',
    '2026-09-22T06:07:43+00:00 107.20.236.150 "GET /og/city?c=Shellharbour&cc=au HTTP/2.0" status=200 bytes=51234',
    '2026-09-22T00:00:00+00:00 158.46.196.191 "GET /rain-nowcast/belgium/brussels?_rsc=2r9X HTTP/2.0" status=200 bytes=281',
    '2026-09-22T12:06:30+00:00 123.58.212.216 "GET /favicon.ico HTTP/1.1" status=404 bytes=3429',
    '2026-09-22T07:11:37+00:00 172.20.0.7 "GET /best-time-to-visit/hudson-square HTTP/1.1" status=200 bytes=64000',
]


class TestFilterLesen(unittest.TestCase):
    def setUp(self):
        self.regexe = bf.lade_failregex(FILTER)

    def test_filter_des_repos_wird_gelesen(self):
        # Zwei Stufen (ANYWHERE + ROOT-ONLY), und <HOST> ist zur benannten Gruppe geworden.
        self.assertEqual(len(self.regexe), 2)
        for rx in self.regexe:
            self.assertIn("host", rx.groupindex)

    def _trifft(self, zeile):
        ohne = bf.TS.sub("", zeile)
        for rx in self.regexe:
            m = rx.search(ohne)
            if m:
                return m.group("host")
        return None

    def test_sonden_treffen(self):
        for zeile in SONDEN:
            with self.subTest(zeile=zeile[:70]):
                self.assertIsNotNone(self._trifft(zeile), "Sonde nicht erkannt")

    def test_echte_seiten_treffen_nicht(self):
        for zeile in HARMLOS:
            with self.subTest(zeile=zeile[:70]):
                self.assertIsNone(self._trifft(zeile), "Fehlalarm auf echtem Verkehr")

    def test_die_ip_wird_richtig_herausgeloest(self):
        self.assertEqual(self._trifft(SONDEN[0]), "34.94.199.242")
        self.assertEqual(self._trifft(SONDEN[3]), "103.168.147.235")

    def test_ohne_zeitstempel_entfernen_matcht_nichts(self):
        # Die Falle, die der Kommentarkopf des Filters beschreibt: fail2ban entfernt den
        # Zeitstempel VOR dem Anwenden. Wer das nicht nachbaut, bekommt stumm null Treffer.
        for rx in self.regexe:
            self.assertIsNone(rx.search(SONDEN[0]))


class TestIgnoreip(unittest.TestCase):
    def test_v6_praefix_deckt_rotierenden_hostteil(self):
        netze = [ipaddress.ip_network("2001:fd8:b647:ec00::/64")]
        self.assertTrue(bf.wird_ignoriert("2001:fd8:b647:ec00:80cd:6dee:dc0d:5ded", netze))
        self.assertTrue(bf.wird_ignoriert("2001:fd8:b647:ec00::1", netze))
        self.assertFalse(bf.wird_ignoriert("2001:fd8:b647:ec01::1", netze))

    def test_docker_gateway_und_private_netze(self):
        netze = [ipaddress.ip_network("172.20.0.0/16"), ipaddress.ip_network("127.0.0.1/32")]
        self.assertTrue(bf.wird_ignoriert("172.20.0.1", netze))
        self.assertTrue(bf.wird_ignoriert("172.20.0.7", netze))
        self.assertFalse(bf.wird_ignoriert("34.94.199.242", netze))

    def test_unsinn_faellt_nicht_um(self):
        self.assertFalse(bf.wird_ignoriert("keine-ip", [ipaddress.ip_network("10.0.0.0/8")]))


if __name__ == "__main__":
    unittest.main(verbosity=2)

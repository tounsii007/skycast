import hashlib
from contextlib import closing
import importlib.util
from pathlib import Path
import sqlite3
import struct
import tempfile
import unittest
from unittest.mock import patch
import zipfile

spec = importlib.util.spec_from_file_location("model_import", Path(__file__).with_name("import-weather-model.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def section(number, size):
    value = bytearray(size)
    value[:4] = size.to_bytes(4, "big")
    value[4] = number
    return value


def grib_fixture():
    issue = section(1, 21)
    issue[12:19] = (2026).to_bytes(2, "big") + bytes((12, 13, 12, 0, 0))
    grid = section(3, 72)
    grid[6:10] = (2).to_bytes(4, "big")
    grid[30:34] = (2).to_bytes(4, "big")
    grid[34:38] = (1).to_bytes(4, "big")
    grid[46:50] = (50_000_000).to_bytes(4, "big")
    grid[50:54] = (8_000_000).to_bytes(4, "big")
    grid[63:67] = (100_000).to_bytes(4, "big")
    product = section(4, 34)
    product[17] = 1
    product[18:22] = (3).to_bytes(4, "big")
    product[22] = 103
    packed = section(5, 21)
    packed[5:9] = (2).to_bytes(4, "big")
    packed[11:15] = struct.pack(">f", 273.15)
    packed[19] = 8
    bitmap = section(6, 6)
    bitmap[5] = 255
    data = section(7, 7)
    data[5:] = bytes((0, 5))
    payload = issue + grid + product + packed + bitmap + data + b"7777"
    return b"GRIB\x00\x00\x00\x02" + (len(payload) + 16).to_bytes(8, "big") + payload


class FixtureTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.dest = self.root / "installed"

    def install(self, source, kind):
        return module.install(source, self.dest, kind, hashlib.sha256(source.read_bytes()).hexdigest())

    def test_noaa_and_ecmwf_subsets_verify_and_install_independently(self):
        source = self.root / "slice.grib2"
        source.write_bytes(grib_fixture())
        for kind in ("noaa", "ecmwf"):
            self.assertEqual(self.install(source, kind), 2)
            with closing(sqlite3.connect(self.dest / f"{kind}.sqlite")) as db:
                self.assertEqual(db.execute("SELECT source, rows FROM model").fetchone(), (kind, 2))
                rows = db.execute("SELECT lon, value FROM grid_forecast ORDER BY lon").fetchall()
                self.assertEqual(db.execute("SELECT DISTINCT forecast_time_utc FROM grid_forecast").fetchone(),
                                 ("2026-12-13T15:00:00+00:00",))
                self.assertAlmostEqual(rows[1][0], 8.1)
                self.assertAlmostEqual(rows[1][1] - rows[0][1], 5)

    def test_mosmix_station_and_missing_value(self):
        source = self.root / "local.kmz"
        with zipfile.ZipFile(source, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            archive.writestr("station.kml", f"""<?xml version="1.0"?>
                <kml xmlns="{module.KML[1:-1]}" xmlns:dwd="{module.DWD[1:-1]}">
                  <Document><ExtendedData><dwd:TimeStep>2026-12-13T12:00:00Z</dwd:TimeStep>
                    <dwd:TimeStep>2026-12-13T13:00:00Z</dwd:TimeStep></ExtendedData>
                    <Placemark><name>fixture</name><Point><coordinates>8.77,50.809,220</coordinates></Point>
                      <ExtendedData><dwd:Forecast dwd:elementName="TTT"><dwd:value>273.15 -</dwd:value></dwd:Forecast>
                      </ExtendedData></Placemark></Document></kml>""")
        self.assertEqual(self.install(source, "dwd"), 2)
        with closing(sqlite3.connect(self.dest / "dwd.sqlite")) as db:
            self.assertEqual(db.execute("SELECT elevation_m FROM station").fetchone(), (220,))
            self.assertEqual(db.execute("SELECT value FROM station_forecast ORDER BY timestamp_utc").fetchall(),
                             [(273.15,), (None,)])

    def test_corruption_full_disk_lock_and_bad_checksum_preserve_previous_run(self):
        source = self.root / "slice.grib2"
        source.write_bytes(grib_fixture())
        self.install(source, "noaa")
        installed = self.dest / "noaa.sqlite"
        before = installed.read_bytes()
        with patch.object(module, "MIN_FREE", 1 << 62), self.assertRaisesRegex(ValueError, "disk"):
            self.install(source, "noaa")
        lock = self.dest / ".weather-model-import.lock"
        lock.touch()
        with self.assertRaises(FileExistsError):
            self.install(source, "noaa")
        lock.unlink()
        with self.assertRaisesRegex(ValueError, "checksum"):
            module.install(source, self.dest, "noaa", "0" * 64)
        source.write_bytes(grib_fixture()[:-1])
        with self.assertRaisesRegex(ValueError, "truncated"):
            self.install(source, "noaa")
        self.assertEqual(installed.read_bytes(), before)

    def test_xml_entities_and_archive_traversal_are_rejected(self):
        source = self.root / "bad.kmz"
        for name in ("../escape.kml", "valid.kml"):
            with zipfile.ZipFile(source, "w") as archive:
                archive.writestr(name, '<!DOCTYPE kml [<!ENTITY x SYSTEM "file:///example">]><kml/>')
            with self.assertRaises(ValueError):
                self.install(source, "dwd")


if __name__ == "__main__":
    unittest.main()

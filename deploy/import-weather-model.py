#!/usr/bin/env python3
"""Import one local, bounded model fixture into an atomically replaced SQLite database."""

import argparse
from contextlib import closing
from datetime import datetime, timedelta, timezone
import hashlib
import math
import os
from pathlib import Path
import shutil
import sqlite3
import struct
import tempfile
import xml.etree.ElementTree as ET
import zipfile

MAX_BYTES = 16 * 1024 * 1024
MIN_FREE = 128 * 1024 * 1024
KML = "{http://www.opengis.net/kml/2.2}"
DWD = "{https://opendata.dwd.de/weather/lib/pointforecast_dwd_extension_V1_0.xsd}"
MODEL_FIELDS = {(0, 0): "temperature_k", (1, 1): "humidity_pct"}


def bounded_checksum(path):
    digest = hashlib.sha256()
    total = 0
    with path.open("rb") as source:
        for block in iter(lambda: source.read(65536), b""):
            total += len(block)
            if total > MAX_BYTES:
                raise ValueError("model exceeds compressed size limit")
            digest.update(block)
    if not total:
        raise ValueError("empty model")
    return digest.hexdigest()


def mosmix(path, connection):
    parser = ET.XMLPullParser(events=("end",))
    timesteps = []
    count = 0
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        if len(entries) != 1:
            raise ValueError("expected one MOSMIX KML entry")
        entry = entries[0]
        if (
            Path(entry.filename).name != entry.filename
            or chr(92) in entry.filename
            or not entry.filename.lower().endswith(".kml")
            or entry.file_size > MAX_BYTES
        ):
            raise ValueError("invalid MOSMIX archive entry")
        with archive.open(entry) as source:
            total = 0
            last_byte = b""
            for block in iter(lambda: source.read(65536), b""):
                total += len(block)
                if total > MAX_BYTES or b"\x00" in block or b"<!" in last_byte + block:
                    raise ValueError("unsupported MOSMIX XML declarations or size")
                last_byte = block[-1:]
                parser.feed(block)
                for _, node in parser.read_events():
                    if node.tag == DWD + "TimeStep":
                        time = datetime.fromisoformat(node.text or "")
                        if time.utcoffset() is None or len(timesteps) >= 300:
                            raise ValueError("invalid MOSMIX time axis")
                        timesteps.append(time.astimezone(timezone.utc).isoformat())
                        node.clear()
                    if node.tag == KML + "Placemark":
                        count += save_mosmix_station(node, timesteps, connection)
                        node.clear()
        parser.close()
    return count


def save_mosmix_station(place, timesteps, connection):
    station = place.findtext(KML + "name", "").strip()
    coordinate = place.findtext(f"{KML}Point/{KML}coordinates", "").strip().split(",")
    if not station or len(station) > 40 or len(coordinate) != 3 or not timesteps:
        raise ValueError("invalid MOSMIX station or time axis")
    lon, lat, elevation = map(float, coordinate)
    if not -180 <= lon <= 180 or not -90 <= lat <= 90 or not -500 <= elevation <= 9000:
        raise ValueError("invalid MOSMIX coordinates")
    connection.execute("INSERT INTO station VALUES (?,?,?,?)", (station, lat, lon, elevation))
    count = 0
    for forecast in place.iter(DWD + "Forecast"):
        element = forecast.get(DWD + "elementName")
        if element not in ("TTT", "DD", "FF"):
            continue
        values = forecast.findtext(DWD + "value", "").split()
        if len(values) != len(timesteps):
            raise ValueError("MOSMIX forecast does not match the time axis")
        rows = []
        for time, value in zip(timesteps, values):
            number = None if value == "-" else float(value)
            if number is not None and not math.isfinite(number):
                raise ValueError("invalid MOSMIX value")
            rows.append((station, time, element, number))
        connection.executemany("INSERT INTO station_forecast VALUES (?,?,?,?)", rows)
        count += len(rows)
    return count


def integer(data, start, size, signed=False):
    octets = data[start:start + size]
    if len(octets) != size:
        raise ValueError("truncated GRIB2 scalar")
    value = int.from_bytes(octets)
    high_bit = 1 << (size * 8 - 1)
    return -(value & (high_bit - 1)) if signed and value & high_bit else value


def decode_grib_message(header, data, connection):
    sections = {}
    offset = 0
    while offset < len(data) - 4:
        length = integer(data, offset, 4)
        if length < 5 or offset + length > len(data) - 4:
            raise ValueError("invalid GRIB2 section length")
        section = data[offset + 4]
        if section not in range(1, 8) or section in sections:
            raise ValueError("multiple fields per GRIB2 message are unsupported")
        sections[section] = data[offset:offset + length]
        offset += length
    if data[offset:] != b"7777" or set(sections) - {2} != {1, 3, 4, 5, 6, 7}:
        raise ValueError("incomplete GRIB2 message")
    grid, product, packing = sections[3], sections[4], sections[5]
    if len(grid) != 72 or integer(grid, 12, 2) != 0 or grid[71] & 0x3F:
        raise ValueError("only simple regular lat/lon grids are supported")
    if integer(grid, 38, 4) != 0 or integer(product, 7, 2) != 0 or packing[9:11] != b"\x00\x00":
        raise ValueError("unsupported GRIB2 coordinates, product or packing template")
    if sections[6] != b"\x00\x00\x00\x06\x06\xff" or header[6] != 0:
        raise ValueError("bitmap and non-meteorological GRIB2 fields are unsupported")
    field = MODEL_FIELDS.get((product[9], product[10]))
    if not field or product[22] not in (1, 103):
        raise ValueError("GRIB2 parameter or level is outside this import profile")
    nx, ny = integer(grid, 30, 4), integer(grid, 34, 4)
    points = nx * ny
    if not 0 < points <= 20000 or points != integer(packing, 5, 4) or points != integer(grid, 6, 4):
        raise ValueError("GRIB2 geographic subset exceeds the point limit")
    lat, lon = integer(grid, 46, 4, True) / 1e6, integer(grid, 50, 4, True) / 1e6
    dx, dy = integer(grid, 63, 4) / 1e6, integer(grid, 67, 4) / 1e6
    if dx * (nx - 1) > 10 or dy * (ny - 1) > 10:
        raise ValueError("GRIB2 subset exceeds the geographic limit")
    reference = struct.unpack(">f", packing[11:15])[0]
    binary, decimal = integer(packing, 15, 2, True), integer(packing, 17, 2, True)
    bits = packing[19]
    packed = sections[7][5:]
    if bits > 24 or abs(binary) > 50 or abs(decimal) > 12 or len(packed) != (points * bits + 7) // 8:
        raise ValueError("GRIB2 packing is outside the supported bounds")
    latitude_step = dy if grid[71] & 0x40 else -dy
    longitude_step = -dx if grid[71] & 0x80 else dx
    issue = sections[1]
    reference_time = datetime(integer(issue, 12, 2), *issue[14:19], tzinfo=timezone.utc)
    seconds_per_unit = {0: 60, 1: 3600, 2: 86400, 10: 10800, 11: 21600, 12: 43200, 13: 1}
    if product[17] not in seconds_per_unit:
        raise ValueError("unsupported GRIB2 lead-time unit")
    lead = integer(product, 18, 4) * seconds_per_unit[product[17]]
    if lead > 16 * 86400:
        raise ValueError("GRIB2 lead exceeds 16 days")
    forecast_time = reference_time + timedelta(seconds=lead)
    rows = []
    for index in range(points):
        bit_index = index * bits
        start, stop = bit_index // 8, (bit_index + bits + 7) // 8
        code = (int.from_bytes(packed[start:stop]) >> (stop * 8 - bit_index - bits)) & ((1 << bits) - 1)
        value = (reference + code * 2.0**binary) * 10.0**(-decimal)
        if not math.isfinite(value):
            raise ValueError("non-finite GRIB2 value")
        point_lat = lat + index // nx * latitude_step
        point_lon = lon + index % nx * longitude_step
        if not -90 <= point_lat <= 90 or not -180 <= point_lon <= 360:
            raise ValueError("GRIB2 coordinate outside the allowed domain")
        rows.append((field, reference_time.isoformat(), forecast_time.isoformat(), point_lat,
                     (point_lon + 180) % 360 - 180, value))
    connection.executemany("INSERT INTO grid_forecast VALUES (?,?,?,?,?,?)", rows)
    return len(rows)


def import_grib(path, connection):
    count = 0
    with path.open("rb") as source:
        for _ in range(100):
            header = source.read(16)
            if not header:
                return count
            if len(header) != 16 or header[:4] != b"GRIB" or header[7] != 2:
                raise ValueError("invalid GRIB2 indicator section")
            length = integer(header, 8, 8)
            if not 20 <= length <= MAX_BYTES:
                raise ValueError("invalid GRIB2 message length")
            data = source.read(length - 16)
            if len(data) != length - 16:
                raise ValueError("truncated GRIB2 message")
            count += decode_grib_message(header, data, connection)
    raise ValueError("too many GRIB2 messages")


def install(source, destination, kind, expected_sha256):
    destination.mkdir(parents=True, exist_ok=True)
    if shutil.disk_usage(destination).free < MIN_FREE:
        raise ValueError("insufficient free disk space")
    lock = destination / ".weather-model-import.lock"
    with lock.open("x", encoding="ascii") as marker:
        marker.write(str(os.getpid()))
    temporary = None
    try:
        with tempfile.TemporaryDirectory(dir=destination, prefix=".weather-source-") as directory:
            snapshot = Path(directory) / "model"
            with source.open("rb") as original, snapshot.open("wb") as copy:
                for block in iter(lambda: original.read(65536), b""):
                    if copy.tell() + len(block) > MAX_BYTES:
                        raise ValueError("model exceeds compressed size limit")
                    copy.write(block)
            if bounded_checksum(snapshot) != expected_sha256.lower():
                raise ValueError("checksum mismatch")
            with tempfile.NamedTemporaryFile(dir=destination, prefix=f".{kind}-", delete=False) as handle:
                temporary = Path(handle.name)
            with closing(sqlite3.connect(temporary)) as db, db:
                db.executescript("""
                    CREATE TABLE station(id PRIMARY KEY, lat REAL, lon REAL, elevation_m REAL);
                    CREATE TABLE station_forecast(station_id, timestamp_utc, field, value REAL,
                        PRIMARY KEY(station_id,timestamp_utc,field));
                    CREATE TABLE grid_forecast(field, reference_time_utc, forecast_time_utc,
                        lat REAL, lon REAL, value REAL);
                    CREATE TABLE model(source PRIMARY KEY, sha256, rows INTEGER);
                    """)
                count = (mosmix if kind == "dwd" else import_grib)(snapshot, db)
                if not count:
                    raise ValueError("no usable model data")
                db.execute("INSERT INTO model VALUES (?,?,?)", (kind, expected_sha256.lower(), count))
            os.replace(temporary, destination / f"{kind}.sqlite")
            return count
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
        lock.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=("dwd", "noaa", "ecmwf"))
    parser.add_argument("fixture", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--sha256", required=True)
    args = parser.parse_args()
    print(install(args.fixture, args.destination, args.kind, args.sha256))


if __name__ == "__main__":
    main()

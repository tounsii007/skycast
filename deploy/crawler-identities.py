#!/usr/bin/env python3
"""Stage published crawler CIDRs and forward-confirmed Yandex addresses for nginx."""
import argparse
from datetime import datetime, timezone
from html import unescape
import ipaddress
import json
from pathlib import Path
import re
import socket
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen

POLICY = Path(__file__).resolve().parents[1] / "web/src/lib/seo/crawler-policy.json"
FIELDS = ("ipv4Prefix", "ipv6Prefix", "ip_prefix", "ip_address")
MAX_BYTES = 2_000_000


def parse_feed(body, url):
    if url.startswith("https://developer.amazon.com/amazonbot/"):
        html = unescape(body)
        for block in re.findall(r"<code\b[^>]*>(.*?)</code>", html, re.DOTALL):
            if '"creationTime"' in block and '"prefixes"' in block:
                body = re.sub(r"<[^>]*>", "", block).strip()
                break
        else:
            raise ValueError("Amazon crawler feed missing from code blocks")
    data = json.loads(body)
    records = data.get("prefixes") or data.get("ips")
    if not isinstance(records, list) or not records:
        raise ValueError("Crawler feed is empty or has an unknown format")
    networks = set()
    for entry in records:
        raw = entry if isinstance(entry, str) else next((entry[k] for k in FIELDS if k in entry), "")
        network = ipaddress.ip_network(raw)
        min_prefix = 16 if network.version == 4 else 32
        if not network.network_address.is_global or network.prefixlen < min_prefix:
            raise ValueError(f"Unexpected crawler prefix {raw}")
        networks.add(network)
    return networks


def fetch(url):
    request = Request(url, headers={"User-Agent": "Weathervio crawler identity refresh/1.0"})
    with urlopen(request, timeout=15) as response:
        if not response.url.startswith("https://"):
            raise ValueError("Crawler feed redirected away from HTTPS")
        raw = response.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("Crawler feed exceeds the size limit")
    return parse_feed(raw.decode("utf-8-sig"), url)


def verified_dns(address, suffixes):
    """Use only the primary PTR, an exact DNS suffix and a matching forward address."""
    if not address.is_global:
        return False
    try:
        name = socket.gethostbyaddr(str(address))[0].lower().rstrip(".")
        if not any(name.endswith("." + suffix) for suffix in suffixes):
            return False
        candidates = socket.getaddrinfo(name, None, family=socket.AF_INET if address.version == 4 else socket.AF_INET6)
    except OSError:
        return False
    return any(ipaddress.ip_address(candidate[4][0]) == address for candidate in candidates)


def stage(destination, networks, identity):
    ordered = sorted(networks, key=lambda net: (net.version, net.network_address, net.prefixlen))
    data = "".join(f"{net} 1;\n" for net in ordered)
    if destination.exists():
        previous = [
            line.split(";", 1)[0].strip()
            for line in destination.read_text(encoding="utf-8").splitlines()
            if line and not line.startswith("#")
        ]
        if previous == [f"{net} 1" for net in ordered]:
            return
    stamp = datetime.now(timezone.utc).isoformat()
    # Temporary files cannot match the nginx *.map includes.
    with tempfile.NamedTemporaryFile(mode="w", dir=destination.parent, prefix=".crawler-", encoding="utf-8",
                                     delete=False) as handle:
        temp = Path(handle.name)
        handle.write(f"# {identity}: {len(ordered)} entries, validated {stamp}\n")
        handle.write(data)
    try:
        temp.replace(destination)
    finally:
        temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, default=Path("runtime"))
    parser.add_argument("--dry-run", action="store_true", help="Download and validate without writing")
    parser.add_argument("--dns-only", action="store_true")
    parser.add_argument("--yandex-ip", action="append", type=ipaddress.ip_address, default=[])
    args = parser.parse_args()
    policy = json.loads(POLICY.read_text(encoding="utf-8"))
    if not args.dry_run:
        args.directory.mkdir(parents=True, exist_ok=True)
    failed = False
    if not args.dns_only:
        with ThreadPoolExecutor(max_workers=8) as executor:
            pending = {name: [executor.submit(fetch, url) for url in urls]
                       for name, urls in policy["feedUrls"].items()}
            for identity, jobs in pending.items():
                filename = "google-nets.map" if identity == "google" else f"crawler-{identity}.map"
                destination = args.directory / filename
                try:
                    values = set().union(*(job.result() for job in jobs))
                    if identity == "google" and len(values) < 500:
                        raise ValueError("Google feeds contain fewer than 500 unique networks")
                    if destination.exists():
                        old_count = sum(not line.startswith("#") and bool(line.strip())
                                        for line in destination.read_text(encoding="utf-8").splitlines())
                        if len(values) * 2 < old_count:
                            raise ValueError(f"Feed dropped from {old_count} to {len(values)} entries")
                    if not args.dry_run:
                        stage(destination, values, identity)
                    print(f"{identity}: {len(values)} prefixes")
                except (ValueError, OSError, TypeError, AttributeError) as error:
                    print(f"{identity}: {error}; last good file retained", file=sys.stderr)
                    failed = True
    if args.dns_only or args.yandex_ip:
        if len(args.yandex_ip) > 100:
            parser.error("Provide at most 100 observed addresses for the Yandex check")
        values = {ipaddress.ip_network(str(ip)) for ip in args.yandex_ip
                  if verified_dns(ip, policy["dnsSuffixes"]["yandex"])}
        if not args.dry_run:
            stage(args.directory / "crawler-yandex.map", values, "yandex")
        print(f"yandex: {len(values)} confirmed addresses")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())

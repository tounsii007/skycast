#!/usr/bin/env python3
"""Aggregate Weathervio edge logs and optional Spring provider logs as JSON."""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
import gzip
import json
from pathlib import Path
import re
from math import ceil
from zoneinfo import ZoneInfo

EDGE = re.compile(
    r'^(?P<time>\S+) \S+ "(?P<method>\S+) (?P<uri>[^"]*?) HTTP/[^"]+" status=(?P<status>\d+) '
    r'bytes=\d+ rt=(?P<rt>[\d.]+) ut=.*? us=(?P<upstream>.*?) uaddr=.*? host=(?P<host>\S+) '
    r'agent="[^"]*" rl=(?P<rate>\S+) cl=(?P<conn>\S+) pf=\S+ cache=(?P<cache>\S+) '
    r'bot=(?P<name>\w+) bot_category=(?P<category>\w+) bot_identity=(?P<identity>\w+) '
    r'ai_ref=(?P<referral>\S*) html=(?P<html>[01]) rid=(?P<rid>[0-9a-f]{32})$'
)
OUTBOUND = re.compile(
    r"^(?P<time>\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d+)\s+(?:WARN|DEBUG)\s+"
    r"\[(?P<rid>[^\]]+)\] \S*UpstreamLatencyInterceptor - upstream \S+ (?P<host>[A-Za-z0-9.-]+) "
    r"(?:-> \d+ in \d+ms|failed in \d+ms:)"
)
CACHE_STATES = {"HIT", "MISS", "STALE", "UPDATING", "EXPIRED", "REVALIDATED"}
CACHE_REUSED = {"HIT", "STALE", "UPDATING", "REVALIDATED"}


def lines(paths):
    for path in paths:
        opener = gzip.open if path.suffix == ".gz" else open
        with opener(path, "rt", encoding="utf-8", errors="replace") as log:
            yield from log


def p95(histogram, count):
    remaining = ceil(count * 0.95)
    for milliseconds, frequency in sorted(histogram.items()):
        remaining -= frequency
        if remaining <= 0:
            return milliseconds
    return None


def collect(edge_lines, provider_lines, start, end, provider_complete=False,
            host="weathervio.com", provider_zone=timezone.utc):
    bots = defaultdict(lambda: {"status": Counter(), "cache": Counter(), "latency": Counter(),
                               "seconds": 0.0, "edge_upstream_attempts": 0, "spring_requests": 0,
                               "rate_limit_events": 0, "edge_rate_limit_events": 0, "blocked_requests": 0,
                               "providers": Counter()})
    referrals, providers, unmatched = Counter(), Counter(), Counter()
    direct_spring = {}
    parsed = 0

    for line in edge_lines:
        match = EDGE.match(line)
        if not match:
            continue
        row = match.groupdict()
        when = datetime.fromisoformat(row["time"])
        if not start <= when < end or row["host"] != host:
            continue
        parsed += 1
        status = int(row["status"])
        if row["referral"] not in {"", "-"} and row["html"] == "1" and row["method"] == "GET" and 200 <= status < 300:
            if row["identity"] == "unclassified":
                referrals[row["referral"]] += 1
        if row["identity"] == "unclassified":
            continue
        key = (row["name"], row["category"], row["identity"])
        stats = bots[key]
        rt = float(row["rt"])
        upstream = re.findall(r"\b\d{3}\b", row["upstream"])
        stats["status"][status] += 1
        stats["cache"][row["cache"]] += 1
        stats["seconds"] += rt
        stats["latency"][round(rt * 1000)] += 1
        stats["edge_upstream_attempts"] += len(upstream)
        stats["blocked_requests"] += status in {401, 403, 444}
        stats["rate_limit_events"] += status == 429
        stats["edge_rate_limit_events"] += row["rate"] == "REJECTED" or row["conn"] == "REJECTED"
        if row["uri"].startswith("/api/v1/") and upstream:
            stats["spring_requests"] += len(upstream)
            if provider_lines is not None:
                direct_spring[row["rid"]] = key

    if provider_lines is not None:
        for line in provider_lines:
            match = OUTBOUND.match(line)
            if not match:
                continue
            row = match.groupdict()
            when = datetime.fromisoformat(row["time"]).replace(tzinfo=provider_zone)
            if not start <= when < end:
                continue
            providers[row["host"]] += 1
            if row["rid"] in direct_spring:
                bots[direct_spring[row["rid"]]]["providers"][row["host"]] += 1
            else:
                unmatched[row["host"]] += 1

    results = []
    for (name, category, identity), stats in sorted(bots.items()):
        requests = sum(stats["status"].values())
        eligible = sum(stats["cache"][state] for state in CACHE_STATES)
        hit_rate = sum(stats["cache"][state] for state in CACHE_REUSED) / eligible if eligible else None
        results.append({
            "crawler": name, "category": category, "identity": identity, "requests": requests,
            "statuses": stats["status"], "cache": stats["cache"], "cache_reuse_rate": hit_rate,
            "cache_hit_rate": stats["cache"]["HIT"] / eligible if eligible else None,
            "average_ms": round(1000 * stats["seconds"] / requests, 2),
            "p95_ms": p95(stats["latency"], requests),
            "edge_upstream_attempts": stats["edge_upstream_attempts"], "spring_requests": stats["spring_requests"],
            "direct_spring_provider_calls": stats["providers"] if provider_lines is not None else None,
            "blocked_requests": stats["blocked_requests"], "rate_limit_events": stats["rate_limit_events"],
            "edge_rate_limit_events": stats["edge_rate_limit_events"],
        })
    return {
        "start": start.isoformat(), "end": end.isoformat(), "matched_edge_entries": parsed,
        "bots": results, "ai_website_referral_requests": referrals,
        "spring_provider_log_coverage": ("debug" if provider_complete else "warn_only") if provider_lines is not None else None,
        "spring_provider_calls_in_logs": providers if provider_lines is not None else None,
        "spring_provider_calls_without_direct_bot_attribution": unmatched if provider_lines is not None else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", required=True, type=datetime.fromisoformat)
    parser.add_argument("--end", required=True, type=datetime.fromisoformat)
    parser.add_argument("--edge", type=Path, nargs="+", required=True)
    parser.add_argument("--provider-logs", type=Path, nargs="+")
    parser.add_argument("--provider-debug", action="store_true", help="Mark provider logs collected at DEBUG")
    parser.add_argument("--provider-timezone", type=ZoneInfo, default=timezone.utc)
    parser.add_argument("--host", default="weathervio.com")
    args = parser.parse_args()
    if args.start.tzinfo is None or args.end.tzinfo is None or not args.start < args.end:
        parser.error("Use an explicit time zone for both bounds, with start < end")
    provider = lines(args.provider_logs) if args.provider_logs else None
    print(json.dumps(collect(lines(args.edge), provider, args.start, args.end, args.provider_debug,
                             args.host, args.provider_timezone), indent=2))


if __name__ == "__main__":
    main()

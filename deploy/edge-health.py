"""Summarize edge failures from app_main logs without emitting visitor identifiers."""
import argparse
from collections import Counter
import json
import re
import sys


METRIC_FIELDS = re.compile(r'"[^"]*"|(?<!\S)(status|rl|cl|pf)=([^\s"]+)')


def summarize(lines):
    counts = Counter()
    limited = Counter()
    for line in lines:
        fields = {hit[1]: hit[2] for hit in METRIC_FIELDS.finditer(line) if hit[1]}
        status = fields.get('status', '')
        if not re.fullmatch(r'[1-5][0-9]{2}', status):
            continue
        counts['requests'] += 1
        code = int(status)
        if code == 429:
            counts['limited'] += 1
            kind = {'1': 'prefetch', '0': 'non_prefetch'}.get(fields.get('pf'), 'unknown')
            limited[kind] += 1
            if fields.get('cl') == 'REJECTED':
                counts['connection_rejections'] += 1
            if fields.get('rl') == 'REJECTED':
                counts['rate_rejections'] += 1
        if code >= 500:
            counts['server_errors'] += 1
    return {'counts': dict(counts), 'limited_by_request_kind': dict(limited),
            'limited_percent': round(100 * counts['limited'] / counts['requests'], 2) if counts['requests'] else 0}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('log', nargs='?', default='-', help='app_main log, or - for stdin')
    args = parser.parse_args()
    if args.log == '-':
        report = summarize(sys.stdin)
    else:
        with open(args.log, encoding='utf-8', errors='replace') as source:
            report = summarize(source)
    print(json.dumps(report, indent=2))

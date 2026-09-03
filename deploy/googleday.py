#!/usr/bin/env python3
"""Was hat Google in einem Zeitfenster geholt? ASN-verifiziert (AS15169), nach Agent getrennt.

    python3 deploy/googleday.py <startUTC> <endUTC> <access-log…>

Beispiel — der Berliner Kalendertag 27.08. (die Serveruhr laeuft UTC, also 22:00 des Vortages):

    python3 /opt/weathervio/deploy/googleday.py 2026-08-26T22:00:00 2026-08-27T22:00:00 \\
        /opt/weathervio/logs/nginx/access-2026-08-26.log \\
        /opt/weathervio/logs/nginx/access-2026-08-27.log

Gibt aus: Gesamtzahlen, eine Zeile je Google-Agent (Requests / Seitenaufrufe / RSC-Prefetch /
Assets / Sitemap / API / uniq URLs / MB / mittlere rt / Abrufe ueber 2 s), den Status-Mix, den
Stundenverlauf und die Top-Ansichten ohne Sprachpraefix.

Jede Zeile mit Google-UA aus einer FREMDEN ASN wird verworfen und nur als Summe gemeldet — das ist
der Unterschied zu `botstats.py`. Zwei Quellen erzeugen solche Zeilen im Normalbetrieb, beide
harmlos, beide Ueberschaetzung: der eigene Warmer ueber die oeffentliche VPS-IPv6 (IONOS) und
Audit-Laeufe vom Heimanschluss (Vodafone). Getarnte Fremdbots kommen dazu.

Beim Lesen der Zahlen: `Googlebot-Smartphone` ist der Suchindex-Crawler und die Zahl, die fuer die
Indexierung zaehlt. `GoogleOther` besteht groesstenteils aus RSC-Prefetches unter 2 KB — die Spalte
`Seiten` trennt das bereits, aber die `Req`-Summe tut es nicht.
"""
import re, sys, collections, maxminddb
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)

ASN = maxminddb.open_database('/opt/weathervio/geoip/dbip-asn.mmdb')
_c = {}


def is_google(ip):
    if ip not in _c:
        try:
            r = ASN.get(ip) or {}
        except Exception:
            r = {}
        _c[ip] = r.get('autonomous_system_number') == 15169
    return _c[ip]


start, end = sys.argv[1], sys.argv[2]
files = sys.argv[3:]

LINE = re.compile(r'^(\S+) (\S+) "(\S+) (\S+) [^"]*" status=(\d+) bytes=(\d+) rt=(\S+).*agent="(.*)"\s*$')
AGENTS = [
    ('Googlebot-Smartphone', re.compile(r'Googlebot/2\.1.*Android|Android.*Googlebot')),
    ('Googlebot-Image', re.compile(r'Googlebot-Image')),
    ('Googlebot-Desktop', re.compile(r'Googlebot/2\.1')),
    ('Google-InspectionTool', re.compile(r'Google-InspectionTool')),
    ('GoogleOther', re.compile(r'GoogleOther')),
    ('Google-Extended', re.compile(r'Google-Extended')),
    ('AdsBot-Google', re.compile(r'AdsBot-Google')),
    ('Mediapartners-Google', re.compile(r'Mediapartners-Google')),
    ('Google-Sonstige', re.compile(r'Google|Feedfetcher|APIs-Google')),
]
ASSET = re.compile(r'^/(_next/|static/|og(/|\?|$)|favicon|flags/|icons?/|images?/|apple-touch|manifest|sw\.js|robots\.txt|.*\.(css|js|mjs|png|jpg|jpeg|webp|svg|ico|woff2?|txt|map)($|\?))')
SITEMAP = re.compile(r'^/sitemap')
API = re.compile(r'^/api/')


def newrec():
    return {'req': 0, 'html': 0, 'rsc': 0, 'asset': 0, 'sitemap': 0, 'api': 0,
            'urls': set(), 'bytes': 0, 'rt': 0.0, 'slow': 0, 'st': collections.Counter()}


S = collections.defaultdict(newrec)
hour = collections.Counter()
vert = collections.Counter()
allurls = set()
fake = 0

for fn in files:
    try:
        fh = open_log(fn, errors='replace')
    except OSError:
        continue
    with fh:
        for line in fh:
            ts = line[:19]
            if ts < start or ts >= end:
                continue
            if 'Google' not in line and 'AdsBot' not in line and 'Mediapartners' not in line:
                continue
            m = LINE.match(line.rstrip('\n'))
            if not m:
                continue
            _t, ip, meth, path, status, nb, rt, ua = m.groups()
            name = next((n for n, rx in AGENTS if rx.search(ua)), None)
            if name is None:
                continue
            if not is_google(ip):
                fake += 1
                continue
            path = path.split('?')[0]
            d = S[name]
            d['req'] += 1
            d['st'][status] += 1
            d['bytes'] += int(nb)
            try:
                v = float(rt)
                d['rt'] += v
                if v > 2:
                    d['slow'] += 1
            except ValueError:
                pass
            hour[ts[11:13]] += 1
            if API.match(path):
                d['api'] += 1
            elif SITEMAP.match(path):
                d['sitemap'] += 1
            elif ASSET.match(path):
                d['asset'] += 1
            elif int(nb) < 2000 and status == '200':
                d['rsc'] += 1
            else:
                d['html'] += 1
                d['urls'].add(path)
                allurls.add(path)
                seg = path.split('/')
                v = seg[1] if len(seg) > 1 else '/'
                if len(v) in (2, 5) and len(seg) > 2:
                    v = seg[2]
                vert['/' + v] += 1

rows = sorted(S.items(), key=lambda kv: -kv[1]['req'])
tr = sum(v['req'] for _, v in rows)
th = sum(v['html'] for _, v in rows)
tb = sum(v['bytes'] for _, v in rows)

print('Fenster %s .. %s UTC   (ASN-verifiziert, AS15169)' % (start, end))
print('Google gesamt:  %s Requests  |  %s Seitenaufrufe (HTML)  |  %s verschiedene URLs  |  %.0f MB'
      % (format(tr, ','), format(th, ','), format(len(allurls), ','), tb / 1048576.0))
print('per UA "Google", aber FREMDE ASN (nicht gezaehlt): %s' % format(fake, ','))
print()
hdr = '%-24s%9s%9s%8s%8s%9s%7s%9s%8s%7s%8s' % ('Agent', 'Req', 'Seiten', 'RSC', 'Asset', 'Sitemap', 'API', 'uniqURL', 'MB', 'rt', '>2s')
print(hdr)
print('-' * len(hdr))
for n, v in rows:
    print('%-24s%9s%9s%8s%8s%9s%7s%9s%8.1f%7.3f%8s' % (
        n, format(v['req'], ','), format(v['html'], ','), format(v['rsc'], ','), format(v['asset'], ','),
        format(v['sitemap'], ','), format(v['api'], ','), format(len(v['urls']), ','),
        v['bytes'] / 1048576.0, v['rt'] / max(v['req'], 1), format(v['slow'], ',')))

st = collections.Counter()
for _, v in rows:
    st.update(v['st'])
print('\nStatus: %s' % ', '.join('%s x%s' % (s, format(c, ',')) for s, c in st.most_common()))
print('\nRequests pro Stunde (UTC):')
print('  ' + '  '.join('%sh=%d' % (h, hour[h]) for h in sorted(hour)))
print('\nTop-Ansichten (HTML, Sprachpraefix entfernt):')
for v, c in vert.most_common(15):
    print('   %-26s %s' % (v, format(c, ',')))

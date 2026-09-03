#!/usr/bin/env python3
"""Welche Sitemap-Chunks hat ein Crawler wirklich geholt? ASN-verifiziert.

    python3 deploy/sitemapreal.py <chunk-liste> <ASN> <ua-regex> <access-log…>

Die Chunk-Liste ist der aktuelle Sitemap-Index, ein Pfad pro Zeile:

    curl -s https://weathervio.com/sitemap.xml | grep -oE '<loc>[^<]+</loc>' \\
      | sed 's#</\\?loc>##g; s#https://weathervio.com##' > /tmp/sm_all.txt

    python3 /opt/weathervio/deploy/sitemapreal.py /tmp/sm_all.txt 15169 'Googlebot|GoogleOther' \\
        /opt/weathervio/logs/nginx/access-2026-08-2[01234567].log

ASN: Google = 15169, Apple = 714 (auch 6185), Microsoft/Bing = 8075.

Gibt aus: Requests und Status-Mix, wie viele Chunks je GEHOLT wurden, welche NIE, den Erst- und
den Letzt-Abruf je Tag, Chunks deren letzter Versuch kein 200 war, und Chunks die mit 200 aber
unter 400 Bytes ausgeliefert wurden (leeres <urlset> — siehe unten).

WARUM DER ASN-FILTER DER PUNKT IST. Am 27.08.2026 sah dieselbe Auswertung nach User-Agent so aus:
3.794 Requests, 314/314 Chunks geholt, 305 gedrosselte Googlebot-Requests. Nach ASN gefiltert
blieben 1.212 Requests, 202/314 Chunks und NULL Drosselungen — 2.582 Zeilen stammten vom eigenen
Warmer (IONOS) und von Audit-Laeufen ueber den Heimanschluss (Vodafone, Telefonica), die beide
Googlebot-UAs senden. Ein Faktor 3, und zwei falsche Schluesse: dass Google alles kennt und dass
wir ihn ausbremsen. Beides war unwahr.

Wer damit einen Nachtest fahrt: NICHT mit dem Bot-UA curlen, den man gerade misst — das schreibt
sich ins selbe Log. `weathervio-seo-audit/1.0` nehmen.

Die Spalte "mit 200 aber <400 Bytes" ist der teuerste Fehlerfall dieser Route: ein leeres
<urlset> ist syntaktisch perfekt, antwortet 200, und Google liest daraus nicht "Fehler" sondern
"diese Datei ist leer" und vergisst, was sie vorher enthielt. Der Route-Handler antwortet
darauf seit v1.23.39 mit 503; diese Spalte ist die Kontrolle, dass er es auch tut.
"""
import re, sys, collections, maxminddb
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)

ASN = maxminddb.open_database('/opt/weathervio/geoip/dbip-asn.mmdb')
_cache = {}


def asn(ip):
    if ip not in _cache:
        try:
            r = ASN.get(ip) or {}
        except Exception:
            r = {}
        _cache[ip] = (r.get('autonomous_system_number'), r.get('autonomous_system_organization') or '?')
    return _cache[ip]


idx_file = sys.argv[1]
want_asn = int(sys.argv[2])          # 15169 = Google, 714/6185 = Apple
ua_pat = re.compile(sys.argv[3])
files = sys.argv[4:]

ALL = [l.strip() for l in open(idx_file) if l.strip()]
ALLSET = set(ALL)

LINE = re.compile(r'^(\S+) (\S+) "(\S+) (\S+) [^"]*" status=(\d+) bytes=(\d+) .*agent="(.*)"\s*$')

first, lastok, lastatt = {}, {}, {}
day = collections.Counter()
statuses = collections.Counter()
fake = collections.Counter()
nonidx = collections.Counter()
empty = collections.Counter()

for fn in sorted(files):
    try:
        fh = open_log(fn, errors='replace')
    except OSError:
        continue
    with fh:
        for line in fh:
            if '/sitemap' not in line:
                continue
            m = LINE.match(line.rstrip('\n'))
            if not m:
                continue
            ts, ip, meth, path, status, nb, ua = m.groups()
            if not ua_pat.search(ua):
                continue
            path = path.split('?')[0]
            if not path.startswith('/sitemap'):
                continue
            num, org = asn(ip)
            if num != want_asn:
                fake[org] += 1
                continue
            d = ts[:10]
            day[d] += 1
            statuses[status] += 1
            lastatt[path] = (d, status)
            if status != '200':
                continue
            lastok[path] = d
            first.setdefault(path, d)
            if path not in ALLSET and path != '/sitemap.xml':
                nonidx[path] += 1
            if int(nb) < 400 and path != '/sitemap.xml':
                empty[path] += 1

print('ECHT (ASN %d) — Sitemap-Requests: %d' % (want_asn, sum(day.values())))
print('per UA passend, aber FREMDE ASN (nicht mitgezaehlt): %d  -> %s'
      % (sum(fake.values()), ', '.join('%s x%d' % (o, c) for o, c in fake.most_common(5))))
print('Status-Mix: %s' % ', '.join('%s x%d' % s_c for s_c in statuses.most_common()))
print('Requests pro Tag: %s' % ', '.join('%s=%d' % (d, day[d]) for d in sorted(day)))
print()

seen = set(u for u in first if u in ALLSET)
print('Chunks jemals mit 200: %d / %d (%.1f%%)' % (len(seen), len(ALL), 100.0 * len(seen) / len(ALL)))
missing = [u for u in ALL if u not in seen]
if missing:
    fam = collections.Counter(re.sub(r'-\d+\.xml$', '', u.split('/')[-1]) for u in missing)
    print('NIE geholt: %d -> %s' % (len(missing), ', '.join('%s x%d' % k for k in fam.most_common(20))))
print()

bd = collections.Counter(d for u, d in first.items() if u in ALLSET)
print('ERST-Abruf je Tag:')
for d in sorted(bd):
    print('   %s  %4d neu' % (d, bd[d]))
print()

bl = collections.Counter(lastok.get(u, 'nie') for u in ALL)
print('LETZTER erfolgreicher Abruf je Chunk:')
for d in sorted(bl):
    print('   %s  %4d' % (d, bl[d]))

bad = [(u,) + lastatt[u] for u in ALL if u in lastatt and lastatt[u][1] != '200']
if bad:
    print('\nLetzter Versuch != 200: %d' % len(bad))
    for u, d, s in sorted(bad, key=lambda x: x[1])[:25]:
        print('   %-44s %s status=%s' % (u, d, s))
if empty:
    print('\nMit 200 aber <400 Bytes ausgeliefert (leeres urlset): %d URLs' % len(empty))
    for u, c in empty.most_common(15):
        print('   %-44s %dx' % (u, c))
if nonidx:
    print('\nGeholt, aber nicht (mehr) im Index: %d' % len(nonidx))

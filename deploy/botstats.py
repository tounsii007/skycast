#!/usr/bin/env python3
"""Wer hat in einem Zeitfenster gecrawlt? Requests vs. echte Seitenaufrufe, pro Crawler.

    python3 deploy/botstats.py <startUTC> <endUTC> <access-log…>

Beispiel — der Berliner Kalendertag 27.08. (die Serveruhr laeuft UTC, also 22:00 des Vortages):

    python3 /opt/weathervio/deploy/botstats.py 2026-08-26T22:00:00 2026-08-27T22:00:00 \\
        /opt/weathervio/logs/nginx/access-2026-08-26.log \\
        /opt/weathervio/logs/nginx/access-2026-08-27.log

Trennt pro Crawler: Requests / echte Seitenaufrufe (HTML) / RSC-Prefetch / Assets / API, dazu
uniq URLs, IPs, 403+429, ausgelieferte MB, mittlere rt und die nach REQUESTS gewichtete Top-ASN.

Zwei Zaehlweisen, die man nicht verwechseln darf:
  • RSC-Prefetch (<2000 Bytes bei status=200) ist KEIN Seitenaufruf. GoogleOther besteht
    groesstenteils daraus — dieselbe URL als HTML sind 90–120 KB.
  • Interne Zeilen (172.20.*, agent="node") sind der Warmer und stehen getrennt im Kopf, sonst
    wirkt die Seite fremd-ueberrannt.

WARNUNG — die ASN-Spalte ist hier eine ANZEIGE, kein Filter: klassifiziert wird nach User-Agent.
Unser eigener Warmer (IONOS) und die Audit-Laeufe vom Heimanschluss senden Googlebot- und
Applebot-UAs. Fuer Zahlen, auf die man sich beruft, `googleday.py` bzw. `sitemapreal.py` nehmen —
die filtern nach ASN. Am 27.08.2026 war der Unterschied ein Faktor 3.
"""
import re, sys, collections
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)
try:
    import maxminddb
    ASN = maxminddb.open_database('/opt/weathervio/geoip/dbip-asn.mmdb')
except Exception:
    ASN = None

start, end = sys.argv[1], sys.argv[2]
files = sys.argv[3:]

LINE = re.compile(r'^(\S+) (\S+) "(\S+) (\S+) [^"]*" status=(\d+) bytes=(\d+) rt=(\S+).*agent="(.*)"\s*$')

BOTS = [
    ('Googlebot-Smartphone', r'Googlebot/2\.1.*Android|Android.*Googlebot'),
    ('Googlebot-Image', r'Googlebot-Image'),
    ('Googlebot-Desktop', r'Googlebot/2\.1'),
    ('Google-InspectionTool', r'Google-InspectionTool|GoogleSites'),
    ('GoogleOther', r'GoogleOther'),
    ('Google-Extended', r'Google-Extended'),
    ('AdsBot-Google', r'AdsBot-Google'),
    ('Mediapartners-Google', r'Mediapartners-Google'),
    ('Google-Sonstige', r'Google-|Googlebot'),
    ('Bingbot', r'bingbot|BingPreview|adidxbot'),
    ('Applebot-Extended', r'Applebot-Extended'),
    ('Applebot', r'Applebot'),
    ('DuckDuckBot', r'DuckDuckBot|DuckAssistBot'),
    ('YandexBot', r'Yandex'),
    ('Baiduspider', r'Baiduspider'),
    ('Sogou', r'Sogou'),
    ('PetalBot (Huawei)', r'PetalBot|AspiegelBot'),
    ('SeznamBot', r'SeznamBot'),
    ('Naver Yeti', r'Yeti/'),
    ('Amazonbot', r'Amazonbot'),
    ('facebookexternalhit', r'facebookexternalhit|FacebookBot'),
    ('Meta-ExternalAgent', r'meta-externalagent|meta-externalfetcher'),
    ('GPTBot (OpenAI)', r'GPTBot'),
    ('OAI-SearchBot (OpenAI)', r'OAI-SearchBot'),
    ('ChatGPT-User (OpenAI)', r'ChatGPT-User'),
    ('ClaudeBot (Anthropic)', r'ClaudeBot|Claude-Web|anthropic-ai|Claude-User|Claude-SearchBot'),
    ('PerplexityBot', r'PerplexityBot|Perplexity-User'),
    ('Bytespider (ByteDance)', r'Bytespider|ByteDance|TikTok'),
    ('CCBot (Common Crawl)', r'CCBot'),
    # Beide Ahrefs-Agenten seit 30.08.2026 wieder zugelassen (Site Audit laeuft auf diesem Konto):
    # getrennt gezaehlt, weil die Freigabe genau an dieser Trennung haengt - der Audit ist begrenzt,
    # der Backlink-Crawler laeuft die ganze Seite ab. Der JS-Renderer des Audits meldet sich als
    # blankes HeadlessChrome und faellt weiter in 'Sonstiger Bot (generisch)'.
    ('AhrefsSiteAudit', r'AhrefsSiteAudit'),
    ('AhrefsBot', r'AhrefsBot'),
    ('SemrushBot', r'SemrushBot|SiteAuditBot'),
    ('DataForSeoBot', r'DataForSeo'),
    ('MJ12bot', r'MJ12bot'),
    ('DotBot', r'DotBot'),
    ('BLEXBot', r'BLEXBot'),
    ('Barkrowler', r'Barkrowler|babbar'),
    ('ImagesiftBot', r'ImagesiftBot'),
    ('Timpibot', r'Timpibot'),
    ('Diffbot', r'Diffbot'),
    ('YouBot', r'YouBot'),
    ('Cohere', r'cohere-ai'),
    ('MistralAI', r'MistralAI'),
    ('Scrapy/py-requests', r'Scrapy|python-requests|python-httpx|aiohttp|Go-http-client|libwww|Java/'),
    ('curl/wget', r'curl/|Wget'),
    ('UptimeRobot/Monitor', r'UptimeRobot|Pingdom|StatusCake|Site24x7|monitoring'),
    ('IndexNow', r'IndexNow'),
    ('Sonstiger Bot (generisch)', r'[Bb]ot\b|[Bb]ot/|[Cc]rawler|[Ss]pider|[Ss]lurp|[Ss]craper|HeadlessChrome'),
]
BOTS_C = [(n, re.compile(p)) for n, p in BOTS]

ASSET = re.compile(r'^/(_next/|static/|og(/|\?|$)|favicon|flags/|icons?/|images?/|apple-touch|manifest|sw\.js|robots\.txt|sitemap|.*\.(css|js|mjs|png|jpg|jpeg|webp|svg|ico|woff2?|xml|txt|json|map)($|\?))')
API = re.compile(r'^/api/')

def classify(ua):
    for name, rx in BOTS_C:
        if rx.search(ua):
            return name
    return None

def newrec():
    return {
        'req': 0, 'html': 0, 'rsc': 0, 'asset': 0, 'api': 0,
        'urls': set(), 'ips': set(), 'ipc': collections.Counter(), 'status': collections.Counter(),
        'bytes': 0, 'rt': 0.0, 'blocked': 0,
    }

S = collections.defaultdict(newrec)
internal = 0
human_req = 0
human_html = 0
human_ips = set()
total = 0

for fn in files:
    try:
        fh = open_log(fn, 'r', errors='replace')
    except OSError:
        continue
    with fh:
        for line in fh:
            ts = line[:19]
            if ts < start or ts >= end:
                continue
            m = LINE.match(line.rstrip('\n'))
            if not m:
                continue
            _ts, ip, meth, path, status, nbytes, rt, ua = m.groups()
            total += 1
            if ip.startswith('172.20.') or ip.startswith('10.') or ip == '127.0.0.1' or ua == 'node':
                internal += 1
                continue
            name = classify(ua)
            if name is None:
                human_req += 1
                if not ASSET.match(path) and not API.match(path) and status in ('200', '304'):
                    human_html += 1
                    human_ips.add(ip)
                continue
            d = S[name]
            d['req'] += 1
            d['ips'].add(ip)
            d['ipc'][ip] += 1
            d['status'][status] += 1
            d['bytes'] += int(nbytes)
            try:
                d['rt'] += float(rt)
            except ValueError:
                pass
            if status in ('403', '429', '444'):
                d['blocked'] += 1
            if API.match(path):
                d['api'] += 1
            elif ASSET.match(path):
                d['asset'] += 1
            elif status not in ('200', '304'):
                # Abgewiesen oder fehlgeschlagen — KEIN Seitenaufruf. Ohne diesen Zweig fiel eine
                # 429 (162 Bytes) durch beide Byte-Schwellen hindurch in die Spalte `Seiten`: am
                # 28.08.2026 zaehlten so 4.756 gedrosselte Applebot-Requests als ausgelieferte
                # Seiten, 20.767 statt 16.412. Der Request steht weiter in `Req` und in `403/429`.
                pass
            elif int(nbytes) < 2000 and status == '200':
                d['rsc'] += 1
                d['urls'].add(path)
            else:
                d['html'] += 1
                d['urls'].add(path)

def asnorg(ip):
    if not ASN:
        return '?'
    try:
        r = ASN.get(ip)
        return ((r or {}).get('autonomous_system_organization') or '?')[:26]
    except Exception:
        return '?'

rows = sorted(S.items(), key=lambda kv: -kv[1]['req'])
bot_req = sum(v['req'] for _, v in rows)
bot_html = sum(v['html'] for _, v in rows)

print("Fenster %s .. %s UTC   |   Zeilen gesamt: %s" % (start, end, format(total, ',')))
print("intern (Warmer/Healthcheck):   %s" % format(internal, ','))
print("Bots gesamt:  %s Requests / %s Seitenaufrufe (HTML)" % (format(bot_req, ','), format(bot_html, ',')))
print("Nicht-Bot (Browser-UA):        %s Requests / %s Seitenaufrufe / %s IPs"
      % (format(human_req, ','), format(human_html, ','), format(len(human_ips), ',')))
print()
hdr = "%-26s%9s%9s%8s%8s%7s%9s%6s%9s%8s%7s  Netz (Top-ASN)" % (
    'Crawler', 'Req', 'Seiten', 'RSC', 'Asset', 'API', 'uniqURL', 'IPs', '403/429', 'MB', 'rt')
print(hdr)
print('-' * len(hdr))
for name, v in rows:
    if v['req'] < 3:
        continue
    top_ip = collections.Counter()
    for ip, c in v['ipc'].most_common(120):
        top_ip[asnorg(ip)] += c
    org = top_ip.most_common(1)[0][0] if top_ip else '?'
    print("%-26s%9s%9s%8s%8s%7s%9s%6s%9s%8.1f%7.3f  %s" % (
        name, format(v['req'], ','), format(v['html'], ','), format(v['rsc'], ','),
        format(v['asset'], ','), format(v['api'], ','), format(len(v['urls']), ','),
        format(len(v['ips']), ','), format(v['blocked'], ','),
        v['bytes'] / 1048576.0, v['rt'] / max(v['req'], 1), org))
tail = [(n, v) for n, v in rows if v['req'] < 3]
if tail:
    print("\n+ %d weitere Crawler mit je <3 Requests: %s" % (len(tail), ', '.join(n for n, _ in tail[:25])))

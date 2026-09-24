#!/usr/bin/env python3
# Echte-Besucher-nach-Land-Statistik aus dem nginx-Log, via DB-IP GeoIP+ASN (kein rDNS-Raten).
# Aufruf:  python3 geostats.py [YYYY-MM-DD] [--days N] [--top N]
#   ohne Datum = heute; --days N = die letzten N Tage aggregiert (ab Datum/heute rueckwaerts).
import sys, re, os, datetime, maxminddb
from collections import defaultdict
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log, resolve_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)

GEO = "/opt/weathervio/geoip"; LOGDIR = "/opt/weathervio/logs/nginx"
date=None; days=1; top=15
args=sys.argv[1:]; i=0
while i < len(args):
    a=args[i]
    if a=="--days" and i+1<len(args): days=int(args[i+1]); i+=2; continue
    if a=="--top" and i+1<len(args): top=int(args[i+1]); i+=2; continue
    if re.match(r"^\d{4}-\d{2}-\d{2}$",a): date=a
    i+=1
end = datetime.date.fromisoformat(date) if date else datetime.date.today()
wanted = [(end - datetime.timedelta(days=k)).isoformat() for k in range(days)]
logs = [(d, resolve_log(f"{LOGDIR}/access-{d}.log")) for d in wanted if os.path.exists(resolve_log(f"{LOGDIR}/access-{d}.log"))]
if not logs: print("Keine Logs im Zeitraum gefunden."); sys.exit(1)

cdb = maxminddb.open_database(f"{GEO}/dbip-country.mmdb")
adb = maxminddb.open_database(f"{GEO}/dbip-asn.mmdb")
ua_re=re.compile(r'agent="([^"]*)"'); uri_re=re.compile(r'"[A-Z]+\s+(\S+)\s+HTTP'); status_re=re.compile(r'\bstatus=(\d+)')
browser_re=re.compile(r'Mozilla.*(Chrome|Safari|Firefox|Edg|CriOS|FxiOS|OPR|Version/)', re.I)
bot_re=re.compile(r'bot|crawl|spider|slurp|bytespider|headless|python|go-http|node/|facebookexternal|meta-external|dalvik|okhttp|petal|applebot|googlebot|bing|duckduck|semrush|ahrefs|dataforseo|amazonbot|claudebot|gptbot|anthropic|perplexity|yandex|prefetch|preview|curl|wget|libwww|scan|http-client|axios|feed|monitor', re.I)
cloud_re=re.compile(r'amazon|aws|google|microsoft|azure|digitalocean|\bovh\b|hetzner|linode|akamai|cloudflare|fastly|tencent|alibaba|aliyun|contabo|vultr|choopa|leaseweb|scaleway|oracle|m247|datacamp|hosting|host\b|cloud|server|data ?cent|colo\b|\bvps\b|zenlayer|constant company|krypt|reliablesite|worldstream|frantech|nforce|gigenet|psychz|limestone|internet border|clouvider|logicweb|level ?3|cogent|\bgtt\b|zayo|lumen|hurricane|telia carrier|webnx|quadranet|sharktech|hivelocity|performive|web inc|nexeon|hostwinds|ip ?volume|packethub|datawagon|latitude|melbicom|it7|servinga|proton|nordvpn|mullvad|\bvpn\b|noc4hosts|as-color', re.I)
STATIC=re.compile(r'\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|json|xml|txt|webmanifest)$', re.I)
def is_page(u):
    if not u or u[0]!="/": return False
    if u.startswith(("/api/","/_next/","/og/","/apple-icon","/icon","/manifest")): return False
    base=u.split("?")[0]
    if base in ("/favicon.ico","/robots.txt","/sitemap.xml"): return False
    if STATIC.search(base): return False
    return True

G=dict(tot=0,blocked=0,throttled=0,served=0,internal=0,human=0,cloud=0)
vis=defaultdict(lambda:{"ips":set(),"hits":0}); ip_hits=defaultdict(int); ipinfo={}
perday=[]
for d,path in sorted(logs):
    day=dict(date=d,tot=0,blocked=0,ips=set(),hits=0)
    with open_log(path,"rb") as f:
        for raw in f:
            line=raw.decode("utf-8","replace"); G["tot"]+=1; day["tot"]+=1
            st=status_re.search(line); st=st.group(1) if st else ""
            if st=="403": G["blocked"]+=1; day["blocked"]+=1
            elif st=="429": G["throttled"]+=1
            elif st[:1]=="2": G["served"]+=1
            parts=line.split(" ",2)
            if len(parts)<2: continue
            ip=parts[1]
            if ip.startswith(("172.20.","10.","192.168.","127.")): G["internal"]+=1; continue
            if st not in ("200","304"): continue
            m=ua_re.search(line); ua=m.group(1) if m else ""
            if not browser_re.search(ua) or bot_re.search(ua): continue
            m=uri_re.search(line); uri=m.group(1) if m else ""
            if not is_page(uri): continue
            if ip not in ipinfo:
                a=adb.get(ip) or {}; org=a.get("autonomous_system_organization","") or ""
                c=cdb.get(ip) or {}; co=c.get("country") or {}
                ipinfo[ip]=(co.get("iso_code","??"), co.get("names",{}).get("de",co.get("iso_code","??")), org)
            cc,nm,org=ipinfo[ip]
            if org and cloud_re.search(org): G["cloud"]+=1; continue
            G["human"]+=1; ip_hits[ip]+=1; day["ips"].add(ip); day["hits"]+=1
            vis[(cc,nm)]["ips"].add(ip); vis[(cc,nm)]["hits"]+=1
    perday.append(day)

span=f"{sorted(logs)[0][0]} .. {sorted(logs)[-1][0]}" if len(logs)>1 else logs[0][0]
print(f"===== Besucher-Statistik  {span}  ({len(logs)} Tage) =====")
print(f"Anfragen gesamt:         {G['tot']:>9}")
print(f"  Bots geblockt (403):   {G['blocked']:>9}")
print(f"  Bots gedrosselt (429): {G['throttled']:>9}")
print(f"  2xx ausgeliefert:      {G['served']:>9}")
print(f"  intern (SSR-loopback): {G['internal']:>9}")
print(f"  Cloud/Proxy gefiltert: {G['cloud']:>9}")
if len(perday)>1:
    print(f"\n--- pro Tag ---")
    print(f"{'Datum':<12}{'Anfragen':>10}{'403-Bots':>10}{'echte IPs':>11}{'Aufrufe':>9}")
    for dd in perday:
        print(f"{dd['date']:<12}{dd['tot']:>10}{dd['blocked']:>10}{len(dd['ips']):>11}{dd['hits']:>9}")
print(f"\n>>> ECHTE BESUCHER (im Zeitraum eindeutig): {len(ip_hits)} IPs, {G['human']} Seitenaufrufe\n")
print(f"{'':<4}{'Land':<30}{'Besucher':>9}{'Aufrufe':>9}")
print("-"*52)
for (cc,nm),dv in sorted(vis.items(), key=lambda x:(-len(x[1]['ips']),-x[1]['hits'])):
    print(f"{cc:<4}{nm[:28]:<30}{len(dv['ips']):>9}{dv['hits']:>9}")
if top:
    print(f"\n--- Top {top} echte Besucher-IPs (Aufrufe / IP / Land / Netzbetreiber) ---")
    for ip,h in sorted(ip_hits.items(), key=lambda x:-x[1])[:top]:
        cc,nm,org=ipinfo[ip]
        print(f"{h:>5}  {ip:<16} {cc:<3} {org[:42]}")

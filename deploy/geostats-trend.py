#!/usr/bin/env python3
# Per-Tag x Per-Land Besucher-Trend aus den nginx-Logs (DB-IP GeoIP+ASN).
# Filterlogik identisch zu geostats.py, zusaetzlich:
#   --cutoff HH:MM:SS  -> nur Anfragen VOR dieser Uhrzeit (fairer Vergleich mit Teil-Tag heute)
#   --json PATH        -> volle Matrix als JSON (inkl. IP-Listen pro Land/Tag)
import sys, re, os, datetime, json, maxminddb
from collections import defaultdict
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log, resolve_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)

GEO = "/opt/weathervio/geoip"; LOGDIR = "/opt/weathervio/logs/nginx"
end_date=None; days=14; cutoff=None; jsonout=None
args=sys.argv[1:]; i=0
while i < len(args):
    a=args[i]
    if a=="--days" and i+1<len(args): days=int(args[i+1]); i+=2; continue
    if a=="--cutoff" and i+1<len(args): cutoff=args[i+1]; i+=2; continue
    if a=="--json" and i+1<len(args): jsonout=args[i+1]; i+=2; continue
    if re.match(r"^\d{4}-\d{2}-\d{2}$",a): end_date=a
    i+=1
end = datetime.date.fromisoformat(end_date) if end_date else datetime.date.today()
wanted = sorted((end - datetime.timedelta(days=k)).isoformat() for k in range(days))
logs = [(d, resolve_log(f"{LOGDIR}/access-{d}.log")) for d in wanted if os.path.exists(resolve_log(f"{LOGDIR}/access-{d}.log"))]
if not logs: print("Keine Logs im Zeitraum gefunden."); sys.exit(1)

cdb = maxminddb.open_database(f"{GEO}/dbip-country.mmdb")
adb = maxminddb.open_database(f"{GEO}/dbip-asn.mmdb")
ua_re=re.compile(r'agent="([^"]*)"'); uri_re=re.compile(r'"[A-Z]+\s+(\S+)\s+HTTP'); status_re=re.compile(r'\bstatus=(\d+)')
browser_re=re.compile(r'Mozilla.*(Chrome|Safari|Firefox|Edg|CriOS|FxiOS|OPR|Version/)', re.I)
bot_re=re.compile(r'bot|crawl|spider|slurp|bytespider|headless|python|go-http|node/|facebookexternal|meta-external|dalvik|okhttp|petal|applebot|googlebot|bing|duckduck|semrush|ahrefs|dataforseo|amazonbot|claudebot|gptbot|anthropic|perplexity|yandex|prefetch|preview|curl|wget|libwww|scan|http-client|axios|feed|monitor', re.I)
cloud_re=re.compile(r'amazon|aws|google|microsoft|azure|digitalocean|\bovh\b|hetzner|linode|akamai|cloudflare|fastly|tencent|alibaba|aliyun|contabo|vultr|choopa|leaseweb|scaleway|oracle|m247|datacamp|hosting|host\b|cloud|server|data ?cent|colo\b|\bvps\b|zenlayer|constant company|krypt|reliablesite|worldstream|frantech|nforce|gigenet|psychz|limestone|internet border|clouvider|logicweb|level ?3|cogent|\bgtt\b|zayo|lumen|hurricane|telia carrier|webnx|quadranet|sharktech|hivelocity|performive|web inc|nexeon|hostwinds|ip ?volume|packethub|datawagon|latitude|melbicom|it7|servinga|proton|nordvpn|mullvad|\bvpn\b|noc4hosts|as-color', re.I)
mobile_re=re.compile(r'Mobile|Android|iPhone|iPad|iPod', re.I)
STATIC=re.compile(r'\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|json|xml|txt|webmanifest)$', re.I)
def is_page(u):
    if not u or u[0]!="/": return False
    if u.startswith(("/api/","/_next/","/og/","/apple-icon","/icon","/manifest")): return False
    base=u.split("?")[0]
    if base in ("/favicon.ico","/robots.txt","/sitemap.xml"): return False
    if STATIC.search(base): return False
    return True

ipinfo={}
out=[]
for d,path in logs:
    day=dict(date=d, total=0, blocked403=0, throttled429=0, internal=0,
             cloudFiltered=0, humanHits=0, mobileHits=0,
             countries=defaultdict(lambda: {"name":"","ips":defaultdict(int),"hits":0}),
             pages=defaultdict(int), hours=defaultdict(int), assets=defaultdict(int))
    with open_log(path,"rb") as f:
        for raw in f:
            line=raw.decode("utf-8","replace")
            if cutoff and line[11:19] >= cutoff: continue
            day["total"]+=1
            st=status_re.search(line); st=st.group(1) if st else ""
            if st=="403": day["blocked403"]+=1
            elif st=="429": day["throttled429"]+=1
            parts=line.split(" ",2)
            if len(parts)<2: continue
            ip=parts[1]
            if ip.startswith(("172.20.","10.","192.168.","127.")): day["internal"]+=1; continue
            if st not in ("200","304"): continue
            m=ua_re.search(line); ua=m.group(1) if m else ""
            if not browser_re.search(ua) or bot_re.search(ua): continue
            m=uri_re.search(line); uri=m.group(1) if m else ""
            if uri.startswith("/_next/static/") or (uri[:1]=="/" and STATIC.search(uri.split("?")[0])):
                day["assets"][ip]+=1; continue
            if not is_page(uri): continue
            if ip not in ipinfo:
                a=adb.get(ip) or {}; org=a.get("autonomous_system_organization","") or ""
                c=cdb.get(ip) or {}; co=c.get("country") or {}
                ipinfo[ip]=(co.get("iso_code","??"), co.get("names",{}).get("de",co.get("iso_code","??")), org)
            cc,nm,org=ipinfo[ip]
            if org and cloud_re.search(org): day["cloudFiltered"]+=1; continue
            day["humanHits"]+=1
            if mobile_re.search(ua): day["mobileHits"]+=1
            e=day["countries"][cc]; e["name"]=nm; e["ips"][ip]+=1; e["hits"]+=1
            day["pages"][uri.split("?")[0]]+=1
            day["hours"][line[11:13]]+=1
    day["countries"]={k:{"name":v["name"],"ips":dict(v["ips"]),"hits":v["hits"]} for k,v in day["countries"].items()}
    day["humanIPs"]=len({ip for c in day["countries"].values() for ip in c["ips"]})
    day["pages"]=dict(sorted(day["pages"].items(), key=lambda x:-x[1])[:40])
    day["hours"]=dict(day["hours"])
    _human={ip for c in day["countries"].values() for ip in c["ips"]}
    day["assets"]={k:v for k,v in day["assets"].items() if k in _human}
    out.append(day)
    print(f"{d}: req={day['total']:>9}  403={day['blocked403']:>8}  human={day['humanIPs']:>4} IPs / {day['humanHits']:>5} Aufrufe  ({len(day['countries'])} Laender)", flush=True)

if jsonout:
    with open(jsonout,"w",encoding="utf-8") as f: json.dump({"cutoff":cutoff,"days":out,"orgs":{k:v[2] for k,v in ipinfo.items()}}, f, ensure_ascii=False)
    print("JSON -> "+jsonout)

#!/usr/bin/env python3
# Compare run1 (old image) vs run2 (new image, hardened) + emit report.json for the new report.
import csv, json, os, statistics as st
BASE = os.path.dirname(os.path.abspath(__file__))
R1 = BASE                 # old run TSVs live in perf/
R2 = os.path.join(BASE, "run2")

def load(d, fn):
    p = os.path.join(d, fn)
    if not os.path.exists(p): return []
    with open(p, encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="\t"))
def num(v):
    try: return float(v)
    except: return None
def med(xs):
    xs=[x for x in xs if x is not None]; return round(st.median(xs),1) if xs else None
def p95(xs):
    xs=sorted(x for x in xs if x is not None)
    return round(xs[min(len(xs)-1,int(round(0.95*(len(xs)-1))))],1) if xs else None
def mx(xs):
    xs=[x for x in xs if x is not None]; return round(max(xs),1) if xs else None

# ---- rating ----
def rate_warm(v):
    if v is None: return "n/a"
    if v<=50: return "sehr gut"
    if v<=200: return "gut"
    return "mittel"
def rate_cold_ttfb(v):
    if v is None: return "n/a"
    if v<=1000: return "sehr gut"
    if v<=3000: return "gut"
    return "mittel"

PAGES=["/weather","/air-quality","/pollen","/best-time-to-visit","/en/climate","/en/history","/en/outdoor"]
LBL={"/weather":"Wetter","/air-quality":"Luftqualität","/pollen":"Pollen","/best-time-to-visit":"Beste Reisezeit",
     "/en/climate":"Klima","/en/history":"Historie","/en/outdoor":"Outdoor"}

pc1=load(R1,"out_pages_city.tsv"); pc2=load(R2,"out_pages_city.tsv")
# common cities (by name) for a fair old-vs-new comparison
c1=set(r["city"] for r in pc1); c2=set(r["city"] for r in pc2)
common=c1&c2
out={"common_cities":sorted(common),"new_cities":sorted(c2-c1),"n_run2_cities":len(c2)}

def tmpl_stats(rows, pg, cities=None):
    r=[x for x in rows if x["page"]==pg and (cities is None or x["city"] in cities)]
    return {
        "cold_ttfb":med([num(x["cold_ttfb"]) for x in r]),
        "cold_total":med([num(x["cold_total"]) for x in r]),
        "warm_total":med([num(x["warm_total"]) for x in r]),
        "p95_cold":p95([num(x["cold_total"]) for x in r]),
        "max_cold":mx([num(x["cold_total"]) for x in r]),
    }

# per-template old vs new (on COMMON cities for fairness) + rating (on new, ALL run2 cities)
out["templates"]=[]
for pg in PAGES:
    old=tmpl_stats(pc1,pg,common)
    new_common=tmpl_stats(pc2,pg,common)
    new_all=tmpl_stats(pc2,pg,None)
    def delta(o,n):
        if o and n and o>0: return round((o-n)/o*100)
        return None
    out["templates"].append({
        "page":pg,"label":LBL.get(pg,pg),
        "old":old,"new":new_common,"new_all":new_all,
        "d_cold_total":delta(old["cold_total"],new_common["cold_total"]),
        "d_cold_ttfb":delta(old["cold_ttfb"],new_common["cold_ttfb"]),
        "d_warm":delta(old["warm_total"],new_common["warm_total"]),
        "rate_warm":rate_warm(new_all["warm_total"]),
        "rate_cold_ttfb":rate_cold_ttfb(new_all["cold_ttfb"]),
    })

# headline maxima (the 30s outlier story)
def worst_bt(rows):
    r=sorted([x for x in rows if x["page"]=="/best-time-to-visit"],key=lambda x:-(num(x["cold_total"]) or 0))[:6]
    return [{"city":x["city"],"cold":num(x["cold_total"]),"ttfb":num(x["cold_ttfb"])} for x in r]
out["bt_worst_old"]=worst_bt(pc1)
out["bt_worst_new"]=worst_bt(pc2)

# per-city new (all run2)
CN={"EU":"Europa","AS":"Asien","NA":"Nordamerika","SA":"Südamerika","AF":"Afrika","OC":"Ozeanien"}
jv2=load(R2,"out_java.tsv"); db2=load(R2,"out_db.tsv")
seen=set(); order=[]
for x in pc2:
    if x["city"] not in seen: seen.add(x["city"]); order.append((x["continent"],x["size"],x["city"]))
out["per_city"]=[]
for cont,sz,city in order:
    def pcell(pg,col):
        r=[x for x in pc2 if x["city"]==city and x["page"]==pg]; return num(r[0][col]) if r else None
    def jcell(ep,col):
        r=[x for x in jv2 if x["city"]==city and x["endpoint"]==ep]; return num(r[0][col]) if r else None
    def dcell(q):
        r=[x for x in db2 if x["city"]==city and x["query"]==q]
        return num(str(r[0]["cold_ms"]).split()[0]) if r else None
    out["per_city"].append({"continent":CN.get(cont,cont),"size":sz,"city":city,"new":city in (c2-c1),
        "weather_cold":pcell("/weather","cold_total"),"weather_warm":pcell("/weather","warm_total"),
        "bt_ttfb":pcell("/best-time-to-visit","cold_ttfb"),"bt_cold":pcell("/best-time-to-visit","cold_total"),"bt_warm":pcell("/best-time-to-visit","warm_total"),
        "forecast_cold":jcell("forecast","cold_total"),"db_resolve":dcell("resolve_slug")})

# java + db summary (new)
out["java"]=[]
for ep in ["resolve-place","geocode","forecast","air-quality","alerts","nearby"]:
    r=[x for x in jv2 if x["endpoint"]==ep]
    out["java"].append({"endpoint":ep,"cold_total":med([num(x["cold_total"]) for x in r]),
        "warm_total":med([num(x["warm_total"]) for x in r]),"p95_cold":p95([num(x["cold_total"]) for x in r]),"max_cold":mx([num(x["cold_total"]) for x in r])})
out["db"]=[]
for q in ["resolve_slug","search_prefix","nearest_10"]:
    r=[x for x in db2 if x["query"]==q]
    cs=[num(str(x["cold_ms"]).split()[0]) for x in r]
    ws=[num(str(x["cold_ms"]).split()[1]) if len(str(x["cold_ms"]).split())>1 else None for x in r]
    out["db"].append({"query":q,"cold_ms":med(cs),"warm_ms":med(ws)})

# type + static (new)
out["type"]=[{"page":x["page"],"cold":num(x["cold_total"]),"warm":num(x["warm_total"]),"http":x["http"]} for x in load(R2,"out_pages_type.tsv")]
out["static"]=[{"page":x["page"],"cold":num(x["cold_total"]),"warm":num(x["warm_total"]),"http":x["http"]} for x in load(R2,"out_pages_static.tsv")]

with open(os.path.join(R2,"compare.json"),"w",encoding="utf-8") as f:
    json.dump(out,f,ensure_ascii=False,indent=1)
# console summary
print("common cities:",len(common),"| new cities:",len(c2-c1),"| total run2:",len(c2))
print(f"\n{'page':<20}{'old_cold':>9}{'new_cold':>9}{'Δ%':>5}{'old_warm':>9}{'new_warm':>9}{'warm_rate':>11}{'ttfb_rate':>11}")
for t in out["templates"]:
    print(f"{t['page']:<20}{str(t['old']['cold_total']):>9}{str(t['new']['cold_total']):>9}{str(t['d_cold_total'] or ''):>5}{str(t['old']['warm_total']):>9}{str(t['new_all']['warm_total']):>9}{t['rate_warm']:>11}{t['rate_cold_ttfb']:>11}")
print("\nbest-time worst cold — OLD:", ["{}:{:.0f}".format(b['city'],b['cold']) for b in out['bt_worst_old'][:4]])
print("best-time worst cold — NEW:", ["{}:{:.0f}(ttfb {:.0f})".format(b['city'],b['cold'],b['ttfb']) for b in out['bt_worst_new'][:4]])

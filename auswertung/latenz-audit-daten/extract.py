#!/usr/bin/env python3
import csv, json, statistics as st, os
SP=os.path.dirname(os.path.abspath(__file__))
def load(fn):
    with open(os.path.join(SP,fn),encoding='utf-8') as f: return list(csv.DictReader(f,delimiter='\t'))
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

out={}
# per-city pages
pc=load('out_pages_city.tsv')
pages=['/weather','/air-quality','/pollen','/best-time-to-visit','/en/climate','/en/history','/en/outdoor']
out['pages_by_template']=[]
for pg in pages:
    r=[x for x in pc if x['page']==pg]
    out['pages_by_template'].append({'page':pg,
        'cold_ttfb':med([num(x['cold_ttfb']) for x in r]),'cold_total':med([num(x['cold_total']) for x in r]),
        'warm_total':med([num(x['warm_total']) for x in r]),'p95_cold':p95([num(x['cold_total']) for x in r]),
        'max_cold':mx([num(x['cold_total']) for x in r]),'bytes':int(med([num(x['bytes']) for x in r]) or 0)})
# by size
out['pages_by_size']=[]
for sz,lbl in [('L','Groß (>2 Mio)'),('M','Mittel (0,1–2 Mio)'),('S','Klein (<0,1 Mio)')]:
    r=[x for x in pc if x['size']==sz]
    out['pages_by_size'].append({'size':lbl,'cold_total':med([num(x['cold_total']) for x in r]),
        'warm_total':med([num(x['warm_total']) for x in r]),'p95_cold':p95([num(x['cold_total']) for x in r])})
# by continent
CN={'EU':'Europa','AS':'Asien','NA':'Nordamerika','SA':'Südamerika','AF':'Afrika','OC':'Ozeanien'}
out['pages_by_continent']=[]
for c in ['EU','AS','NA','SA','AF','OC']:
    r=[x for x in pc if x['continent']==c]
    out['pages_by_continent'].append({'continent':CN[c],'cold_total':med([num(x['cold_total']) for x in r]),
        'warm_total':med([num(x['warm_total']) for x in r])})
# per-city weather + best-time (key columns)
jv=load('out_java.tsv'); db=load('out_db.tsv')
cities_order=[]
seen=set()
for x in pc:
    if x['city'] not in seen: seen.add(x['city']); cities_order.append((x['continent'],x['size'],x['city']))
def cell(rows,city,page,col):
    v=[num(r[col]) for r in rows if r['city']==city and r.get('page',r.get('endpoint',r.get('query')))==page]
    return v[0] if v else None
out['per_city']=[]
for cont,sz,city in cities_order:
    def pcell(pg,col):
        r=[x for x in pc if x['city']==city and x['page']==pg]
        return num(r[0][col]) if r else None
    def jcell(ep,col):
        r=[x for x in jv if x['city']==city and x['endpoint']==ep]
        return num(r[0][col]) if r else None
    def dcell(q):
        r=[x for x in db if x['city']==city and x['query']==q]
        if not r: return None
        parts=str(r[0]['cold_ms']).split(); return num(parts[0]) if parts else None
    out['per_city'].append({'continent':CN[cont],'size':sz,'city':city,
        'weather_cold':pcell('/weather','cold_total'),'weather_warm':pcell('/weather','warm_total'),
        'bt_cold':pcell('/best-time-to-visit','cold_total'),
        'forecast_cold':jcell('forecast','cold_total'),'forecast_warm':jcell('forecast','warm_total'),
        'resolve_java':jcell('resolve-place','cold_total'),'db_resolve':dcell('resolve_slug')})
# java summary
out['java']=[]
for ep in ['resolve-place','geocode','forecast','air-quality','alerts','nearby']:
    r=[x for x in jv if x['endpoint']==ep]
    out['java'].append({'endpoint':ep,'cold_ttfb':med([num(x['cold_ttfb']) for x in r]),
        'cold_total':med([num(x['cold_total']) for x in r]),'warm_total':med([num(x['warm_total']) for x in r]),
        'p95_cold':p95([num(x['cold_total']) for x in r]),'max_cold':mx([num(x['cold_total']) for x in r])})
# db summary
out['db']=[]
labels={'resolve_slug':'resolve (slug, indexiert) — echter App-Pfad',
        'search_prefix':'präfix LIKE (naiver Full-Scan, NICHT App-Pfad)',
        'nearest_10':'nächste 10 (naiver Distanz-Scan, NICHT App-Pfad)'}
for q in ['resolve_slug','search_prefix','nearest_10']:
    r=[x for x in db if x['query']==q]
    cs=[num(str(x['cold_ms']).split()[0]) for x in r]
    ws=[num(str(x['cold_ms']).split()[1]) if len(str(x['cold_ms']).split())>1 else None for x in r]
    out['db'].append({'query':labels[q],'cold_ms':med(cs),'warm_ms':med(ws),'p95_cold':p95(cs),'max_cold':mx(cs)})
# type & static
out['type']=[{'page':x['page'],'cold':num(x['cold_total']),'warm':num(x['warm_total']),'http':x['http']} for x in load('out_pages_type.tsv')]
out['static']=[{'page':x['page'],'cold':num(x['cold_total']),'warm':num(x['warm_total']),'http':x['http']} for x in load('out_pages_static.tsv')]
# slowest cold renders
allp=sorted(pc,key=lambda r:-(num(r['cold_total']) or 0))[:10]
out['slowest']=[{'city':r['city'],'size':r['size'],'page':r['page'],'cold':num(r['cold_total'])} for r in allp]
with open(os.path.join(SP,'report.json'),'w',encoding='utf-8') as f:
    json.dump(out,f,ensure_ascii=False,indent=1)
print("wrote report.json")

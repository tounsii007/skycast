#!/usr/bin/env python3
import csv, statistics as st, os
SP = os.path.dirname(os.path.abspath(__file__))

def load(fn):
    p = os.path.join(SP, fn)
    with open(p, encoding='utf-8') as f:
        return list(csv.DictReader(f, delimiter='\t'))

def med(xs):
    xs=[x for x in xs if x is not None]
    return st.median(xs) if xs else 0
def p95(xs):
    xs=sorted(x for x in xs if x is not None)
    if not xs: return 0
    return xs[min(len(xs)-1, int(round(0.95*(len(xs)-1))))]
def num(v):
    try: return float(v)
    except: return None

def fmt(x): return f"{x:.0f}" if x>=10 else f"{x:.1f}"

# ---------- PAGES (city) ----------
pc = load('out_pages_city.tsv')
print("="*70)
print("PER-CITY PAGES — cold vs warm (ms), medians across cities")
print("="*70)
# by page template
print(f"\n{'page':<22}{'cold_ttfb':>10}{'cold_tot':>10}{'warm_ttfb':>10}{'warm_tot':>10}{'p95_cold':>10}")
pages = sorted(set(r['page'] for r in pc))
for pg in pages:
    rows=[r for r in pc if r['page']==pg]
    ct=[num(r['cold_ttfb']) for r in rows]; cto=[num(r['cold_total']) for r in rows]
    wt=[num(r['warm_ttfb']) for r in rows]; wto=[num(r['warm_total']) for r in rows]
    print(f"{pg:<22}{med(ct):>10.0f}{med(cto):>10.0f}{med(wt):>10.0f}{med(wto):>10.0f}{p95(cto):>10.0f}")

# by size
print(f"\n{'size':<8}{'cold_total_med':>16}{'warm_total_med':>16}{'cold_p95':>12}")
for sz in ['L','M','S']:
    rows=[r for r in pc if r['size']==sz]
    cto=[num(r['cold_total']) for r in rows]; wto=[num(r['warm_total']) for r in rows]
    print(f"{sz:<8}{med(cto):>16.0f}{med(wto):>16.0f}{p95(cto):>12.0f}")

# by continent
print(f"\n{'continent':<10}{'cold_total_med':>16}{'warm_total_med':>16}")
for c in sorted(set(r['continent'] for r in pc)):
    rows=[r for r in pc if r['continent']==c]
    cto=[num(r['cold_total']) for r in rows]; wto=[num(r['warm_total']) for r in rows]
    print(f"{c:<10}{med(cto):>16.0f}{med(wto):>16.0f}")

# ---------- JAVA ----------
jv = load('out_java.tsv')
print("\n"+"="*70)
print("JAVA BACKEND — cold vs warm (ms), medians across cities")
print("="*70)
print(f"\n{'endpoint':<16}{'cold_ttfb':>10}{'cold_tot':>10}{'warm_tot':>10}{'p95_cold':>10}{'max_cold':>10}")
for ep in ['resolve-place','geocode','forecast','air-quality','alerts','nearby']:
    rows=[r for r in jv if r['endpoint']==ep]
    ct=[num(r['cold_ttfb']) for r in rows]; cto=[num(r['cold_total']) for r in rows]; wto=[num(r['warm_total']) for r in rows]
    mx=max((x for x in cto if x is not None), default=0)
    print(f"{ep:<16}{med(ct):>10.0f}{med(cto):>10.0f}{med(wto):>10.0f}{p95(cto):>10.0f}{mx:>10.0f}")

# ---------- DB ----------
db = load('out_db.tsv')
print("\n"+"="*70)
print("POSTGRES DB — server-reported ms, medians across cities")
print("="*70)
def dbpair(r):
    # cold_ms field holds "cold warm" space-separated
    parts=str(r['cold_ms']).split()
    c=num(parts[0]) if parts else None
    w=num(parts[1]) if len(parts)>1 else num(r.get('warm_ms'))
    return c,w
print(f"\n{'query':<16}{'cold_ms':>10}{'warm_ms':>10}{'p95_cold':>10}{'max_cold':>10}")
for q in ['resolve_slug','search_prefix','nearest_10']:
    rows=[r for r in db if r['query']==q]
    pairs=[dbpair(r) for r in rows]
    c=[p[0] for p in pairs]; w=[p[1] for p in pairs]
    mx=max((x for x in c if x is not None), default=0)
    print(f"{q:<16}{med(c):>10.1f}{med(w):>10.1f}{p95(c):>10.1f}{mx:>10.1f}")

# ---------- worst offenders ----------
print("\n"+"="*70)
print("SLOWEST COLD PAGE RENDERS (city pages, top 12 by cold_total)")
print("="*70)
allp = sorted(pc, key=lambda r: -(num(r['cold_total']) or 0))[:12]
for r in allp:
    print(f"  {r['cold_total']:>6}ms  {r['page']:<20} {r['city']} ({r['size']})")

# ---------- type & static extremes ----------
for fn,label in [('out_pages_type.tsv','TYPE-SPECIFIC PAGES'),('out_pages_static.tsv','APP-VIEWS / HUBS / STATIC')]:
    rows=load(fn)
    print("\n"+"="*70); print(label+" — cold vs warm total (ms)"); print("="*70)
    for r in sorted(rows, key=lambda r:-(num(r['cold_total']) or 0)):
        print(f"  cold={r['cold_total']:>6}  warm={r['warm_total']:>5}  http={r['http']}  {r['page']}")

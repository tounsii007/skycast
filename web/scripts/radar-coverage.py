"""Derive radar coverage grids from the providers' own coverage masks (17.09.2026).

dwd: grey mask (126,126,126,77) drawn OUTSIDE coverage; coverage = non-grey between grey on the row.
fmi: grey mask (204,204,204,38) outside coverage; same rule.
msc: RADAR_COVERAGE_RRAI.INV draws grey where NOT covered; covered = alpha < 16. Clamped to Canada-ish
     window lat >= 41.6, lon >= -141 (Alaska / Mexico excluded; US is NOAA's).
Output: runs per row, one cell eroded on every side.
"""
import io, json, time, urllib.request
from PIL import Image

UA = {"User-Agent": "weathervio.com radar (+https://weathervio.com)"}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=120).read())).convert("RGBA")

def grid_from(im, covered):
    w, h = im.size
    px = im.load()
    rows = []
    for y in range(h):
        rows.append([covered(px, x, y, w) for x in range(w)])
    return rows

def erode(g):
    h, w = len(g), len(g[0])
    out = [[False] * w for _ in range(h)]
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            out[y][x] = g[y][x] and g[y - 1][x] and g[y + 1][x] and g[y][x - 1] and g[y][x + 1]
    return out

def runs(g):
    # rows north->south in the image; emit south->north so row 0 = lat0
    res = []
    for row in reversed(g):
        rs, x = [], 0
        while x < len(row):
            if row[x]:
                s = x
                while x < len(row) and row[x]:
                    x += 1
                rs.append(f"{s}-{x - 1}")
            else:
                x += 1
        res.append(",".join(rs))
    return res

def masked(grey):
    def covered_factory(im):
        w, h = im.size
        px = im.load()
        g = []
        for y in range(h):
            greys = [x for x in range(w) if px[x, y] == grey]
            row = [False] * w
            if greys:
                lo, hi = greys[0], greys[-1]
                for x in range(lo + 1, hi):
                    row[x] = px[x, y] != grey
            g.append(row)
        # ... and between grey pixels in the COLUMN too (the fan's transparent outside would
        # otherwise leak in along rows that clip the fan's lower corners).
        for x in range(w):
            greys = [y for y in range(h) if px[x, y] == grey]
            lo, hi = (greys[0], greys[-1]) if greys else (h, -1)
            for y in range(h):
                if not (lo < y < hi):
                    g[y][x] = False
        return g
    return covered_factory

out = {}
specs = [
    ("dwd", (1.0, 45.5, 19.0, 56.5), 0.05,
     "https://maps.dwd.de/geoserver/dwd/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=dwd:Niederschlagsradar&STYLES=&CRS=CRS:84&FORMAT=image/png&TRANSPARENT=true",
     masked((126, 126, 126, 77))),
    ("fmi", (10.0, 56.5, 38.0, 71.5), 0.05,
     "https://openwms.fmi.fi/geoserver/Radar/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=Radar:suomi_rr_eureffin&STYLES=&CRS=CRS:84&FORMAT=image/png&TRANSPARENT=true&TIME=" + time.strftime("%Y-%m-%dT%H:00:00Z", time.gmtime(time.time() - 3600)),
     masked((204, 204, 204, 38))),
    ("msc", (-141.0, 41.6, -52.0, 70.0), 0.1,
     "https://geo.weather.gc.ca/geomet?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=RADAR_COVERAGE_RRAI.INV&STYLES=&CRS=CRS:84&FORMAT=image/png&TRANSPARENT=true",
     None),
]
for pid, (w_, s_, e_, n_), step, base, fac in specs:
    W, H = round((e_ - w_) / step), round((n_ - s_) / step)
    url = f"{base}&BBOX={w_},{s_},{e_},{n_}&WIDTH={W}&HEIGHT={H}"
    im = get(url)
    im.save(f"cov_{pid}.png")
    if fac:
        g = fac(im)
    else:
        px = im.load()
        g = [[px[x, y][3] < 16 for x in range(W)] for y in range(H)]
    g = erode(g)
    cells = sum(sum(r) for r in g)
    print(pid, W, H, "covered cells", cells)
    out[pid] = {"west": w_, "south": s_, "step": step, "cols": W, "rows": runs(g)}
    time.sleep(1)
json.dump(out, open("coverage.json", "w"))

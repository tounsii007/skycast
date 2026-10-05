#!/usr/bin/env python3
"""Sitemap-Waechter: stimmt, was die Sitemap anbietet, mit dem, was die Seiten sagen?

Zieht eine Stichprobe aus der LIVE-Sitemap (ein Chunk je Familie, `cities` immer dabei) und prueft
jede URL so, wie eine Suchmaschine sie sieht:

  * direkt 200 — keine Umleitung, kein 404/5xx
  * kein noindex — weder im X-Robots-Tag noch in einem robots/googlebot/bingbot-Meta
  * Canonical zeigt auf die URL selbst

Warum es das gibt: vom 07. bis 15.09.2026 bewarb die Sitemap ~61.000 Staedteseiten, die selbst
noindex trugen (Java-api nie gebaut, Sitemap-Boden 2.000 statt 20.000). Kein Test sah es, weil jeder
Tier fuer sich korrekt war — falsch war nur die Kombination im Betrieb. Dieser Waechter prueft genau
die Kombination, egal aus welcher Ursache sie kippt.

Aufruf:
  python3 deploy/sitemap-watch.py [--base https://weathervio.com] [--sample 200] [--chunks 16]
                                  [--workers 2] [--max-bad-pct 2] [--seed N] [--json out.json]

Exit: 0 = unauffaellig · 1 = Alarm · 2 = Sitemap nicht lesbar.

Zwei Alarmregeln, weil eine allein blind ist:
  * gesamt: Befundanteil > --max-bad-pct (2 %)
  * je Familie: ab --family-min Stichproben (8) mehr als --max-family-pct (25 %) Befunde.
    Erste Messung am 15.09.2026: cities war zu 9 von 13 noindex, gesamt aber nur 4,5 % — eine
    einzelne kaputte Vertikale verschwindet sonst im Mittel der gesunden.
`cities` bekommt ein Viertel der Stichprobe (--must-share): dort sitzt die groesste Familie und das
bisher einzige gemessene Versagen.

Die Gesamtschwelle ist nicht 0: ein kleiner, bekannter Rest (Slug-Schatten im cities-Trio, ~0,5 %)
ist bewusst hingenommen (sitemap-selfcanonical-remediation). Standard 2 Worker: ein Pruefer gegen
ein Live-Gate misst sonst die eigene Last. Nur Standardbibliothek — laeuft auf dem VPS ohne pip.
"""
import argparse
import gzip
import html
import json
import random
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor

UA = "weathervio-sitemap-watch/1.0"
LOC = re.compile(r"<loc>\s*([^<\s]+)\s*</loc>")
SCRIPT = re.compile(r"<script\b.*?</script\s*>", re.I | re.S)
TAG = re.compile(r"<(meta|link)\b([^>]*)>", re.I)
ATTR = re.compile(r'([a-zA-Z_:][-\w:.]*)\s*=\s*"([^"]*)"')
FAMILY = re.compile(r"^(.*?)-\d+\.xml$")
ROBOTS_NAMES = ("robots", "googlebot", "bingbot")
MUST_FAMILIES = ("cities",)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """A redirect is a FINDING here, not something to follow."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)


def fetch(url, timeout):
    # `wv_ok=1` MUSS mit, sonst misst dieser Waechter die Haustuer statt die Sitemap.
    #
    # Seit v1.37.44 setzt die Kante das Cookie auf der 429-Antwort selbst (nginx.conf,
    # @wv_admit): ein Browser traegt es ab dem zweiten Aufruf und geht an `limit_conn
    # globalconn` vorbei, ein Pruefer ohne Cookie bekommt die Abweisung JEDES MAL. Gemessen
    # am 05.10.2026: die Abnahme nach dem Deploy war mit urllib ohne Cookie nicht durch-
    # fuehrbar — jede Seite 429 —, waehrend derselbe Abruf mit Cookie 200 lieferte.
    #
    # Es verfaelscht die Messung nicht: das Cookie oeffnet ausschliesslich den Verbindungs-
    # deckel. Was dieser Waechter prueft — Status, noindex, Canonical — ruehrt es nicht an,
    # und es traegt keinen Wert ausser der Eins (kein Ausweis, siehe die Map in nginx.conf).
    req = urllib.request.Request(
        url, headers={"User-Agent": UA, "Accept-Encoding": "gzip", "Cookie": "wv_ok=1"}
    )
    try:
        with _OPENER.open(req, timeout=timeout) as r:
            status, headers, body = r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        status, headers = e.code, e.headers
        try:
            body = e.read()
        except Exception:
            body = b""
        finally:
            e.close()
    if body and (headers.get("Content-Encoding") or "").lower() == "gzip":
        body = gzip.decompress(body)
    return status, headers, body.decode("utf-8", "replace")


def _norm(u):
    u = urllib.parse.unquote(html.unescape(u.strip()))
    return u[:-1] if u.endswith("/") and u.count("/") > 3 else u


def check(url, timeout=30):
    """One URL -> {"url", "issue", "detail"}; issue None means it is fine."""
    try:
        status, headers, doc = fetch(url, timeout)
    except Exception as e:  # timeouts, resets, DNS — all count against the sitemap
        return {"url": url, "issue": "error", "detail": f"{type(e).__name__}: {str(e)[:120]}"}
    if status != 200:
        loc = (headers.get("Location") or "") if headers else ""
        kind = "redirect" if 300 <= status < 400 else "status"
        return {"url": url, "issue": kind, "detail": f"{status}" + (f" -> {loc}" if loc else "")}
    xr = headers.get("X-Robots-Tag") or ""
    if "noindex" in xr.lower():
        return {"url": url, "issue": "noindex", "detail": f"X-Robots-Tag: {xr}"}
    # Next streams metadata and ships RSC payloads inside <script>: those carry tag-shaped strings
    # (the not-found template, other routes' metadata) that are not this page's head.
    robots, canon = [], []
    for kind, attrs in TAG.findall(SCRIPT.sub("", doc)):
        a = {k.lower(): v for k, v in ATTR.findall(attrs)}
        if kind.lower() == "meta" and a.get("name", "").lower() in ROBOTS_NAMES:
            robots.append(a.get("content", ""))
        elif kind.lower() == "link" and "canonical" in a.get("rel", "").lower().split():
            canon.append(a.get("href", ""))
    bad = [r for r in robots if "noindex" in r.lower()]
    if bad:
        return {"url": url, "issue": "noindex", "detail": f"meta robots: {bad[0]}"}
    if not canon:
        return {"url": url, "issue": "no-canonical", "detail": ""}
    if _norm(canon[0]) != _norm(url):
        return {"url": url, "issue": "canonical", "detail": f"-> {html.unescape(canon[0])}"}
    return {"url": url, "issue": None, "detail": ""}


def family_of(chunk_url):
    name = chunk_url.rsplit("/", 1)[-1]
    m = FAMILY.match(name)
    return m.group(1) if m else name


def pick_chunks(chunk_urls, n, rng, must=MUST_FAMILIES):
    """One random chunk per family, at most n families; the `must` families are always in."""
    fams = defaultdict(list)
    for u in chunk_urls:
        fams[family_of(u)].append(u)
    chosen = [f for f in must if f in fams]
    rest = sorted(f for f in fams if f not in chosen)
    rng.shuffle(rest)
    chosen += rest[: max(0, n - len(chosen))]
    return [(f, rng.choice(fams[f])) for f in chosen]


def allocate(families, sample, must=MUST_FAMILIES, must_share=0.25):
    """URLs per family: the `must` families split must_share of the sample, the rest share evenly."""
    want = [f for f in families if f in must]
    other = [f for f in families if f not in must]
    if not other:
        want, other = [], families
    must_total = round(sample * must_share) if want else 0
    alloc = {}
    for group, total in ((want, must_total), (other, sample - must_total)):
        if not group:
            continue
        per, rem = divmod(total, len(group))
        for i, f in enumerate(group):
            alloc[f] = per + (1 if i < rem else 0)
    return alloc


def run(base, sample=200, chunks=16, workers=2, max_bad_pct=2.0, seed=None, timeout=30,
        out_json=None, log=print, max_family_pct=25.0, family_min=8, must_share=0.25):
    rng = random.Random(seed)
    index_url = base.rstrip("/") + "/sitemap.xml"
    try:
        st, _, idx = fetch(index_url, 120)
    except Exception as e:
        log(f"ABORT: sitemap index not readable: {type(e).__name__}: {e}")
        return 2, None
    chunk_urls = LOC.findall(idx) if st == 200 else []
    if not chunk_urls:
        log(f"ABORT: sitemap index {index_url} -> {st}, {len(chunk_urls)} chunks")
        return 2, None

    picked = pick_chunks(chunk_urls, chunks, rng)
    alloc = allocate([f for f, _ in picked], sample, must_share=must_share)
    targets, chunk_errors = [], []
    for fam, cu in picked:
        try:
            cst, _, body = fetch(cu, 180)
        except Exception as e:
            cst, body = f"{type(e).__name__}", ""
        locs = LOC.findall(body) if cst == 200 else []
        if not locs:
            chunk_errors.append({"url": cu, "issue": "chunk", "detail": f"{cst}, {len(locs)} URLs"})
            continue
        targets += [(fam, u) for u in rng.sample(locs, min(alloc.get(fam, 0), len(locs)))]

    with ThreadPoolExecutor(max_workers=max(1, workers)) as ex:
        results = list(ex.map(lambda t: (t[0], check(t[1], timeout)), targets))

    by_fam = defaultdict(Counter)
    for fam, r in results:
        by_fam[fam]["sampled"] += 1
        if r["issue"]:
            by_fam[fam][r["issue"]] += 1
    findings = [r for _, r in results if r["issue"]] + chunk_errors
    checked = len(results) + len(chunk_errors)
    pct = 100.0 * len(findings) / checked if checked else 100.0

    log(f"sitemap-watch {index_url}: {len(chunk_urls)} chunks in the index, "
        f"{len(picked)} families sampled, {len(results)} URLs checked")
    issues = ("noindex", "canonical", "no-canonical", "redirect", "status", "error")
    log(f"{'family':24s} {'sampled':>7s} " + " ".join(f"{i:>12s}" for i in issues))
    for fam in sorted(by_fam, key=lambda f: -sum(by_fam[f][i] for i in issues)):
        c = by_fam[fam]
        log(f"{fam:24s} {c['sampled']:7d} " + " ".join(f"{c[i]:12d}" for i in issues))
    for r in chunk_errors:
        log(f"chunk unreadable: {r['url']} ({r['detail']})")
    for r in findings[:15]:
        log(f"  {r['issue']:12s} {r['url']}  {r['detail']}")
    broken_families = {}
    for fam, c in by_fam.items():
        bad = sum(c[i] for i in issues)
        if c["sampled"] >= family_min and 100.0 * bad / c["sampled"] > max_family_pct:
            broken_families[fam] = round(100.0 * bad / c["sampled"], 1)
    for fam, fpct in sorted(broken_families.items(), key=lambda kv: -kv[1]):
        log(f"family ALARM: {fam} - {fpct} % of its sample break the contract "
            f"(family threshold {max_family_pct} %)")
    verdict = "OK" if pct <= max_bad_pct and not broken_families else "ALARM"
    log(f"{verdict}: {len(findings)} of {checked} ({pct:.1f} %) break the sitemap contract "
        f"(threshold {max_bad_pct} %, {len(broken_families)} famil{'y' if len(broken_families) == 1 else 'ies'} "
        f"above {max_family_pct} %)")

    report = {"index": index_url, "chunks_in_index": len(chunk_urls), "checked": checked,
              "findings": findings, "bad_pct": round(pct, 2), "threshold_pct": max_bad_pct,
              "broken_families": broken_families, "family_threshold_pct": max_family_pct,
              "verdict": verdict, "by_family": {f: dict(c) for f, c in by_fam.items()}}
    if out_json:
        with open(out_json, "w", encoding="utf-8") as fh:
            json.dump(report, fh, ensure_ascii=False, indent=1)
    return (0 if verdict == "OK" else 1), report


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--base", default="https://weathervio.com")
    p.add_argument("--sample", type=int, default=200)
    p.add_argument("--chunks", type=int, default=16, help="families to sample (one chunk each)")
    p.add_argument("--workers", type=int, default=2)
    p.add_argument("--max-bad-pct", type=float, default=2.0, help="overall alarm threshold")
    p.add_argument("--max-family-pct", type=float, default=25.0, help="per-family alarm threshold")
    p.add_argument("--family-min", type=int, default=8, help="samples a family needs to be judged")
    p.add_argument("--must-share", type=float, default=0.25, help="share of the sample for cities")
    p.add_argument("--seed", type=int, default=None)
    p.add_argument("--timeout", type=float, default=30)
    p.add_argument("--json", dest="out_json", default=None)
    a = p.parse_args(argv)
    code, _ = run(a.base, a.sample, a.chunks, a.workers, a.max_bad_pct, a.seed, a.timeout, a.out_json,
                  max_family_pct=a.max_family_pct, family_min=a.family_min, must_share=a.must_share)
    return code


if __name__ == "__main__":
    sys.exit(main())

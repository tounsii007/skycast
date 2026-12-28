"""Validate a local, same-origin XML sitemap mirror without fetching pages."""

import argparse
import codecs
import gzip
import json
import sqlite3
import tempfile
import xml.etree.ElementTree as ET
from contextlib import closing
from datetime import date, datetime
from pathlib import Path
from urllib.parse import unquote, urlsplit


NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
XHTML = "{http://www.w3.org/1999/xhtml}"
MAX_BYTES = 50 * 1024 * 1024
MAX_ENTRIES = 50_000
MAX_ISSUE_SAMPLES = 100


def public_url(value, origin):
    if not value or len(value) >= 2048 or any(char.isspace() for char in value):
        raise ValueError("invalid URL length or whitespace")
    parsed = urlsplit(value)
    if (parsed.scheme, parsed.netloc) != origin or parsed.fragment:
        raise ValueError("URL must use the configured origin without a fragment")
    return parsed


def local_child(directory, url):
    if url.query or not url.path.lower().endswith((".xml", ".xml.gz")):
        raise ValueError("child sitemap must have an XML path without query parameters")
    path = (directory / unquote(url.path).lstrip("/")).resolve()
    if not path.is_relative_to(directory.resolve()):
        raise ValueError("child sitemap path leaves the mirror")
    return path


def valid_date(value):
    try:
        if len(value) == 10:
            date.fromisoformat(value)
        else:
            timestamp = datetime.fromisoformat(value)
            if "T" not in value or timestamp.utcoffset() is None:
                return False
    except ValueError:
        return False
    return True


def scan(path, root_name, entry_name, accept):
    stream = gzip.open if path.suffix == ".gz" else open
    parser = ET.XMLPullParser(events=("start", "end"))
    decoder = codecs.getincrementaldecoder("utf-8")()
    previous = ""
    size = count = depth = 0
    root = None
    with stream(path, "rb") as source:
        while chunk := source.read(64 * 1024):
            size += len(chunk)
            if size > MAX_BYTES:
                raise ValueError("file exceeds the uncompressed 50 MiB limit")
            text = decoder.decode(chunk)
            if "<!DOCTYPE" in previous + text:
                raise ValueError("XML document types are unsupported")
            previous = text[-8:]
            parser.feed(text)
            for event, element in parser.read_events():
                if event == "start":
                    depth += 1
                    if depth == 1:
                        if element.tag != NS + root_name:
                            raise ValueError(f"expected {root_name} in the sitemap namespace")
                        root = element
                    continue
                if depth == 2:
                    if element.tag != NS + entry_name:
                        raise ValueError(f"unexpected direct child of {root_name}: {element.tag}")
                    count += 1
                    if count > MAX_ENTRIES:
                        raise ValueError("file exceeds the 50,000-entry limit")
                    accept(element)
                    root.remove(element)
                depth -= 1
    decoder.decode(b"", final=True)
    parser.close()
    if count == 0:
        raise ValueError("sitemap contains zero entries")
    return {"entries": count, "bytes": size}


def validate(index, origin, limit=None):
    report = {"index": index.name, "references": 0, "filesChecked": 0, "filesParsed": 0, "validFiles": 0,
              "pageEntriesInParsedFiles": 0, "largestFileBytes": 0, "issues": [], "issueCount": 0}
    references = {}

    def issue(file, message):
        report["issueCount"] += 1
        if len(report["issues"]) < MAX_ISSUE_SAMPLES:
            report["issues"].append({"file": file, "message": str(message)})

    def fields(entry):
        locations = entry.findall(NS + "loc")
        if len(locations) != 1 or len(locations[0]):
            raise ValueError("entry must have one plain-text loc")
        loc = locations[0].text
        parsed = public_url(loc, origin)
        dates = entry.findall(NS + "lastmod")
        if len(dates) > 1 or (dates and (len(dates[0]) or not valid_date(dates[0].text or ""))):
            raise ValueError(f"invalid lastmod for {loc}")
        return loc, parsed

    def collect(entry):
        report["references"] += 1
        try:
            loc, parsed = fields(entry)
            path = local_child(index.parent, parsed)
            if path in references:
                raise ValueError(f"duplicate sitemap reference {loc}")
            references[path] = parsed.path
        except ValueError as error:
            issue(index.name, error)

    try:
        report["indexSummary"] = scan(index, "sitemapindex", "sitemap", collect)
    except (OSError, EOFError, ValueError, ET.ParseError) as error:
        issue(index.name, error)
        report["complete"] = False
        return report

    selected = list(references.items())[:limit]
    with tempfile.TemporaryDirectory(prefix="sitemap-audit-") as temp:
        with closing(sqlite3.connect(Path(temp) / "urls.sqlite3")) as database:
            database.execute("CREATE TABLE urls (loc TEXT PRIMARY KEY, source TEXT) WITHOUT ROWID")
            for path, name in selected:
                report["filesChecked"] += 1
                starting_issue_count = report["issueCount"]

                def verify(entry):
                    try:
                        loc, _ = fields(entry)
                        languages = set()
                        for link in entry.findall(XHTML + "link"):
                            lang = link.get("hreflang", "").lower()
                            if link.get("rel") != "alternate" or not lang or lang in languages:
                                raise ValueError(f"invalid or duplicate hreflang on {loc}")
                            public_url(link.get("href"), origin)
                            languages.add(lang)
                        inserted = database.execute("INSERT OR IGNORE INTO urls VALUES (?, ?)", (loc, name))
                        if inserted.rowcount == 0:
                            first = database.execute("SELECT source FROM urls WHERE loc = ?", (loc,)).fetchone()[0]
                            raise ValueError(f"duplicate loc {loc} (first in {first})")
                    except ValueError as error:
                        issue(name, error)

                try:
                    with database:
                        result = scan(path, "urlset", "url", verify)
                    report["filesParsed"] += 1
                    report["pageEntriesInParsedFiles"] += result["entries"]
                    report["largestFileBytes"] = max(report["largestFileBytes"], result["bytes"])
                    if report["issueCount"] == starting_issue_count:
                        report["validFiles"] += 1
                except (OSError, EOFError, ValueError, ET.ParseError) as error:
                    issue(name, error)
    report["complete"] = report["filesParsed"] == report["references"]
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("index", type=Path, help="Local sitemap.xml at the root of the mirror")
    parser.add_argument("--origin", default="https://weathervio.com")
    parser.add_argument("--max-files", type=int, help="Inspect only the first N referenced files")
    args = parser.parse_args()
    origin = urlsplit(args.origin)
    if (origin.scheme not in ("http", "https") or not origin.netloc or origin.path not in ("", "/")
            or origin.username or origin.password or origin.query or origin.fragment):
        parser.error("--origin must be an HTTP(S) origin")
    if args.max_files is not None and args.max_files < 0:
        parser.error("--max-files must be nonnegative")
    result = validate(args.index, (origin.scheme, origin.netloc), args.max_files)
    print(json.dumps(result, indent=2, ensure_ascii=True))
    return int(result["issueCount"] != 0)


if __name__ == "__main__":
    raise SystemExit(main())

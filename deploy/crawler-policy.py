#!/usr/bin/env python3
"""Render the bot maps, content limits and robots.txt into the single-file nginx mount."""
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
POLICY = ROOT / "web/src/lib/seo/crawler-policy.json"
CONF = ROOT / "deploy/nginx.conf"
BLOCKED = {"training", "collect", "blocked_audit"}
SITE = "https://weathervio.com"
POLICY_MARKER = "crawler-policy"
ROBOTS_MARKER = "crawler-robots"
LIMIT_MARKER = "crawler-limits"


def agents(bot):
    return [bot["name"], *bot.get("aliases", [])]


def rows(policy):
    names = set()
    for bot in policy["bots"]:
        category = bot["category"]
        for name in agents(bot):
            slug = re.sub(r"[^a-z0-9]+", "_", name.lower())
            if slug in names or not re.fullmatch(r"[A-Za-z0-9 _-]+", name):
                raise ValueError(f"Invalid or duplicate agent {name}")
            names.add(slug)
            yield name, slug, category, bot


def render_maps(policy):
    lines = []

    def nginx_map(source, target, values, default='""'):
        lines.extend([f"  map {source} ${target} {{", f"    default {default};"])
        lines.extend(f"    {key} {value};" for key, value in values)
        lines.append("  }")

    identities = [*policy["feedUrls"], *policy["dnsSuffixes"]]
    for identity in identities:
        filename = "google-nets" if identity == "google" else f"crawler-{identity}"
        lines.extend([
            f"  geo $wv_net_{identity} {{",
            "    default 0;",
            f"    include /etc/nginx/runtime/{filename}*.map;",
            "  }",
        ])

    http = [(name, slug, cat, bot) for name, slug, cat, bot in rows(policy) if not bot.get("repOnly")]
    # A product occurrence must start at a syntactic boundary and end before the next product
    # or comment delimiter. The contact URL/email in a UA cannot provide either boundary.
    product = lambda name: rf"(?:^|[\s;(]){name}(?:/[0-9][A-Za-z0-9._-]*)?(?=$|[\s;)])"
    # Enforced denials precede all allowed identities if two product tokens are present.
    http.sort(key=lambda row: row[2] not in BLOCKED)
    nginx_map("$http_user_agent", "wv_bot_product", [
        (f'"~*{product(name)}"', slug) for name, slug, _, _ in http
    ] + [
        (f'"~*{product("HeadlessChrome")}"', "headless"),
        (r'"~*(?:^|[\s;(])[A-Za-z0-9_-]*(?:bot|crawler|spider|scraper)(?:/[A-Za-z0-9._-]+)?(?=$|[\s;)])"', "unknown"),
    ], "unclassified")

    # Rendering services can send a browser-style UA. This exception requires a published
    # address and applies to the dedicated headless product only.
    nginx_map('"$wv_bot_product:$wv_net_google:$wv_net_bing:$wv_net_ahrefs"', "wv_headless_bot", [
        ('"headless:1:0:0"', "google_renderer"),
        ('"headless:0:1:0"', "bing_renderer"),
        ('"headless:0:0:1"', "ahrefs_renderer"),
    ], "headless")
    nginx_map("$wv_bot_product", "wv_bot_name", [("headless", "$wv_headless_bot")], "$wv_bot_product")
    http += [
        ("", "google_renderer", "search", {"family": "google", "identity": "google"}),
        ("", "bing_renderer", "search", {"family": "bing", "identity": "bing"}),
        ("", "ahrefs_renderer", "audit", {"family": "ahrefs", "identity": "ahrefs"}),
        ("", "headless", "unknown", {"family": "unknown"}),
        ("", "unknown", "unknown", {"family": "unknown"}),
    ]
    nginx_map("$wv_bot_name", "wv_bot_category", [(slug, cat) for _, slug, cat, _ in http], "unclassified")
    nginx_map("$wv_bot_name", "wv_bot_family", [
        (slug, bot["family"]) for _, slug, cat, bot in http if cat not in BLOCKED
    ], "unclassified")
    nginx_map("$wv_bot_name", "wv_bot_ip_match", [
        (slug, f'$wv_net_{bot["identity"]}') for _, slug, _, bot in http if "identity" in bot
    ], "0")
    nginx_map('"$wv_bot_name:$wv_bot_ip_match"', "wv_bot_verified", [
        ('"~:1$"', "verified"), ('"unclassified:0"', "unclassified")
    ], "claimed")
    nginx_map('"$wv_bot_family:$wv_bot_verified"', "google_verified", [
        ('"google:verified"', "1")
    ], "0")
    nginx_map("$wv_bot_category", "block_ua", [(category, "1") for category in sorted(BLOCKED)], "0")
    nginx_map('"$wv_bot_name:$wv_bot_verified"', "wv_block_headless", [('"headless:claimed"', "1")], "0")
    nginx_map('"$block_ua:$block_net:$wv_block_headless:$wv_bot_verified"', "block_bot", [
        ('"~^(?:1:|.:.:1:)"', "1"),
        ('"~^0:1:0:(?:claimed|unclassified)$"', "1")
    ], "0")

    nginx_map("$wv_bot_name", "wv_bot_limit", [
        (slug, bot.get("limit", "ai_search" if cat == "ai_user" else cat))
        for _, slug, cat, bot in http if cat not in BLOCKED
    ])
    nginx_map("$wv_bot_verified", "wv_claim_ip", [("claimed", "$binary_remote_addr")])
    lines.append("  limit_req_zone $wv_claim_ip zone=wv_bot_claim:10m rate=60r/m;")
    nginx_map("$wv_bot_verified", "wv_api_bot_ip", [("unclassified", '\"\"')], "$binary_remote_addr")
    nginx_map("$wv_bot_verified", "wv_api_bot_fleet", [("unclassified", '\"\"')], '\"$wv_bot_family:$wv_bot_verified\"')
    # Keep a socket-IP concurrency ceiling even when a client supplies wv_ok.
    nginx_map("$google_verified", "wv_html_ip", [("1", '""')], "$binary_remote_addr")
    lines.append("  limit_conn_zone $wv_html_ip zone=wv_html_ip:10m;")
    for limit, detail in policy["limits"].items():
        nginx_map('"$google_verified:$wv_bot_limit"', f"wv_{limit}_key", [
            (f'"0:{limit}"', '"$wv_bot_family:$wv_bot_verified"'),
        ])
        lines.append(f'  limit_req_zone $wv_{limit}_key zone=wv_bot_{limit}:2m rate={detail["rate"]};')
    return "\n".join(lines)


def render_robots(policy):
    public = "".join(f"Allow: {path}\n" for path in policy["publicAllow"])
    public += "".join(f"Disallow: {path}\n" for path in policy["publicDisallow"])
    body = "User-agent: *\n" + public + "\n"
    for bot in policy["bots"]:
        blocked = bot["category"] in BLOCKED
        if blocked or bot.get("robots") == "allow":
            body += "".join(f"User-agent: {name}\n" for name in agents(bot))
            body += ("Disallow: /\n" if blocked else public) + "\n"
    body += f"Sitemap: {SITE}/sitemap.xml\n"
    return (
        "    location = /robots.txt {\n"
        "      default_type text/plain;\n"
        '      add_header Cache-Control "public, max-age=3600" always;\n'
        f"      return 200 '{body}';\n"
        "    }"
    )


def render_limits(policy):
    return "\n".join([
        "      limit_req zone=wv_bot_claim burst=15 nodelay;",
        *[f'      limit_req zone=wv_bot_{limit} burst={detail["burst"]} nodelay;'
          for limit, detail in policy["limits"].items()],
        "      limit_conn wv_html_ip 12;",
    ])


def replace(text, marker, value, count):
    pattern = rf"(^ *# BEGIN {marker}\n).*?(^ *# END {marker})"
    updated, found = re.subn(pattern, lambda m: m[1] + value + "\n" + m[2], text, flags=re.DOTALL | re.MULTILINE)
    if found != count:
        raise ValueError(f"Expected {count} {marker} blocks, got {found}")
    return updated


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    policy = json.loads(POLICY.read_text(encoding="utf-8-sig"))
    old = CONF.read_text(encoding="utf-8")
    new = replace(old, POLICY_MARKER, render_maps(policy), 1)
    new = replace(new, ROBOTS_MARKER, render_robots(policy), 1)
    new = replace(new, LIMIT_MARKER, render_limits(policy), 2)
    if args.check:
        if new != old:
            parser.exit(1, "Crawler configuration differs. Run python deploy/crawler-policy.py.\n")
    elif new != old:
        CONF.write_text(new, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()

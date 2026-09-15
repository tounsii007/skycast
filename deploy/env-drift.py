#!/usr/bin/env python3
"""Env-Abweichung: welche Werte der Server-.env ueberschreiben still einen Default aus docker-compose?

Ein Wert in der .env schlaegt `${NAME:-default}` in docker-compose.yml, ohne dass es irgendwo zu
sehen ist. So stand SITEMAP_MIN_POP=2000 auf dem VPS (Zeile 71) unter dem Repo-Default 20000, bis es
am 15.09.2026 bei der Suche nach ~61.000 beworbenen noindex-Seiten auffiel.

Gemeldet wird jeder Schluessel, den die .env auf einen anderen Wert setzt als einen NICHT-LEEREN
Compose-Default und der nicht in der Allow-Liste steht. Leere Defaults (`${OPEN_METEO_API_KEY:-}`)
zaehlen nicht: dort ist Setzen der gewollte Gebrauch, und eine Warnung, die immer kommt, gewoehnt man
sich ab. Zusaetzlich: derselbe Name mit verschiedenen Defaults in verschiedenen Compose-Stellen.

Gibt NIE Werte aus der .env aus — sie traegt die Secrets. Nur Schluesselnamen und den Repo-Default.

Aufruf:
  python3 deploy/env-drift.py [--env /opt/weathervio/.env] [--allow deploy/env-overrides.allow]
                              [--strict] [compose.yml ...]
Ohne Compose-Dateien: COMPOSE_FILE aus der .env (so liest docker compose sie), sonst
docker-compose.yml (+ docker-compose.override.yml, falls vorhanden), relativ zur .env.

Exit: 0 = keine Befunde oder nur Warnung · 1 = Befunde mit --strict · 2 = .env/Compose nicht lesbar.
"""
import argparse
import os
import re
import sys

REF = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*):?-([^}]*)\}")
ENV_LINE = re.compile(r"^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$")


def parse_env(text):
    """KEY=VALUE lines the way docker compose reads a .env: comments, `export`, quotes, inline #."""
    out = {}
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        m = ENV_LINE.match(line)
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in "'\"":
            val = val[1:-1]
        else:
            val = re.sub(r"\s+#.*$", "", val)
        out[key] = val
    return out


def compose_defaults(paths):
    """name -> {default: [file:line, ...]} for every `${NAME:-default}` / `${NAME-default}`."""
    found = {}
    for p in paths:
        with open(p, encoding="utf-8") as fh:
            for no, line in enumerate(fh, 1):
                if line.lstrip().startswith("#"):
                    continue
                for name, default in REF.findall(line):
                    found.setdefault(name, {}).setdefault(default, []).append(f"{os.path.basename(p)}:{no}")
    return found


def parse_allow(path):
    keys = set()
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                key = line.split("#", 1)[0].strip()
                if key:
                    keys.add(key)
    return keys


def resolve_compose_files(env_path, env):
    base = os.path.dirname(os.path.abspath(env_path))
    if env.get("COMPOSE_FILE"):
        sep = env.get("COMPOSE_PATH_SEPARATOR", ":")
        files = [f for f in env["COMPOSE_FILE"].split(sep) if f]
    else:
        files = ["docker-compose.yml"]
        if os.path.exists(os.path.join(base, "docker-compose.override.yml")):
            files.append("docker-compose.override.yml")
    return [f if os.path.isabs(f) else os.path.join(base, f) for f in files]


def check(env, defaults, allow):
    """-> (overrides, allowed, inconsistent): findings as plain data, values of the .env never in it."""
    overrides, allowed, inconsistent = [], [], []
    for name in sorted(defaults):
        non_empty = {d: locs for d, locs in defaults[name].items() if d != ""}
        if len(non_empty) > 1:
            inconsistent.append((name, non_empty))
        if name not in env or not non_empty or env[name] in defaults[name]:
            continue
        if name in allow:
            allowed.append(name)
        else:
            overrides.append((name, non_empty))
    return overrides, allowed, inconsistent


def run(env_path, compose_files=None, allow_path=None, strict=False, log=print):
    try:
        with open(env_path, encoding="utf-8") as fh:
            env = parse_env(fh.read())
    except OSError as e:
        log(f"env-drift: cannot read {env_path}: {e}")
        return 2
    files = compose_files or resolve_compose_files(env_path, env)
    missing = [f for f in files if not os.path.exists(f)]
    if missing:
        log(f"env-drift: compose file(s) not found: {', '.join(missing)}")
        return 2
    overrides, allowed, inconsistent = check(env, compose_defaults(files), parse_allow(allow_path))

    log(f"env-drift: {env_path} against {len(files)} compose file(s)")
    for name, non_empty in overrides:
        where = "; ".join(f"{d!r} at {', '.join(locs)}" for d, locs in non_empty.items())
        log(f"  WARN {name}: the .env overrides the compose default {where}")
    for name, non_empty in inconsistent:
        where = "; ".join(f"{d!r} at {', '.join(locs)}" for d, locs in non_empty.items())
        log(f"  WARN {name}: the compose files disagree on its default — {where}")
    if allowed:
        log(f"  allowed overrides ({len(allowed)}): {', '.join(allowed)}")
    if not overrides and not inconsistent:
        log("  no unlisted override of a compose default")
        return 0
    allow_name = os.path.basename(allow_path) if allow_path else "an allow list"
    log(f"  {len(overrides)} override(s) without an entry in {allow_name}, {len(inconsistent)} inconsistent default(s)")
    return 1 if strict else 0


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--env", default=".env")
    p.add_argument("--allow", default=None)
    p.add_argument("--strict", action="store_true")
    p.add_argument("compose", nargs="*")
    a = p.parse_args(argv)
    return run(a.env, a.compose or None, a.allow, a.strict)


if __name__ == "__main__":
    sys.exit(main())

"""Ein Tageslog oeffnen — gepackt oder nicht, und ohne dass der Aufrufer es wissen muss.

    from logopen import open_log
    fh = open_log(pfad, errors="replace")     # Text
    fh = open_log(pfad, "rb")                 # Bytes

Seit dem 03.09.2026 werden Tageslogs nicht mehr geloescht, sondern nach zwei Tagen mit gzip
gepackt (deploy/logs-retain.sh). Jedes Werkzeug, das Logs liest, muss deshalb beide Formen
kennen — sonst waere das Aufheben wertlos: die Dateien lagen da und keine Auswertung kam dran.

ZWEI BEQUEMLICHKEITEN, die den Unterschied machen, ob das im Alltag benutzt wird:

  • `.gz` wird transparent entpackt. Der Aufrufer sieht Zeilen, keine Bytes.
  • Ein Pfad OHNE `.gz`, den es nicht mehr gibt, wird automatisch als `.gz` gesucht. Damit
    funktionieren alle bestehenden Befehlszeilen weiter — `gcrawl.py … access-2026-08-19.log`
    findet die Datei auch, nachdem sie zu `access-2026-08-19.log.gz` geworden ist. Ohne das
    haette jede gespeicherte Kommandozeile und jede Notiz ein Verfallsdatum.

Bewusst KEIN Fallback in die andere Richtung (`.gz` angefragt, nur `.log` vorhanden): das
passiert nur waehrend des Packens, und dann ist ein klarer Fehler besser als eine Datei, die
sich unter der Hand aendert.
"""
from __future__ import annotations

import gzip
import os
from typing import IO, Any


def resolve_log(path: str) -> str:
    """Der Pfad, den es wirklich gibt — `x.log` oder `x.log.gz`. Sonst der Pfad wie uebergeben,
    damit der Aufrufer den gewohnten FileNotFoundError bekommt und nicht einen von hier."""
    if os.path.exists(path):
        return path
    if not path.endswith(".gz") and os.path.exists(path + ".gz"):
        return path + ".gz"
    return path


def open_log(path: str, mode: str = "r", **kwargs: Any) -> IO[Any]:
    """Ein Log oeffnen. `mode` wie bei open(); "r" ist Text, "rb" Bytes."""
    real = resolve_log(path)
    if real.endswith(".gz"):
        # gzip.open versteht "r" als BINAER — der Unterschied zu open() ist die Falle dieser
        # Funktion und der Grund, warum sie existiert.
        return gzip.open(real, "rb" if "b" in mode else "rt", **kwargs)
    return open(real, mode, **kwargs)


def log_files(directory: str, prefix: str) -> list[str]:
    """Alle Tageslogs mit diesem Praefix, chronologisch — gepackte und offene gemischt.

    Fuer Auswertungen ueber mehrere Tage. Sortiert wird nach dem Namen OHNE `.gz`, sonst
    stuenden die gepackten Tage geschlossen hinter den offenen statt an ihrem Datum.
    """
    out = []
    for name in os.listdir(directory):
        if name.startswith(prefix) and (name.endswith(".log") or name.endswith(".log.gz")):
            out.append(os.path.join(directory, name))
    return sorted(out, key=lambda p: os.path.basename(p).removesuffix(".gz"))

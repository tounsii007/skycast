#!/usr/bin/env python3
"""Verified PostgreSQL backups, SSH offsite copy, and an isolated restore drill.

Run on the Docker host. BACKUP_REMOTE=user@backup-host:/path is required unless
BACKUP_LOCAL_ONLY=1 is explicitly set (e.g. for the disposable CI database).
"""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
import uuid


def run(args, **kwargs):
    return subprocess.run(args, check=True, timeout=7200, **kwargs)


def pg(tool, *args, interactive=False):
    return [os.getenv("DOCKER", "docker"), "exec", *(["-i"] if interactive else []),
            os.getenv("BACKUP_CONTAINER", "skycast-postgres"), tool, "-U",
            os.getenv("POSTGRES_USER", "skycast"), *args]


def digest(path):
    checksum = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return checksum.hexdigest()


def write_atomic(path, text):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as output:
            temporary = Path(output.name)
            output.write(text)
            output.flush()
            os.fsync(output.fileno())
        temporary.replace(path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


@contextmanager
def backup_lock(directory):
    with (directory / ".backup.lock").open("a+b") as lock:
        if os.name == "nt":
            import msvcrt
            if lock.tell() == 0:
                lock.write(b"0")
                lock.flush()
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        try:
            yield
        finally:
            # Closing the handle releases the OS lock, including after a crash.
            if os.name == "nt":
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)


def verify(path):
    parts = Path(str(path) + ".sha256").read_text(encoding="utf-8").split()
    expected = parts[0] if parts else ""
    if not re.fullmatch(r"[a-f0-9]{64}", expected) or not hmac.compare_digest(expected, digest(path)):
        raise ValueError("Backup checksum mismatch")
    with path.open("rb") as archive:
        run(pg("pg_restore", "--list", interactive=True), stdin=archive, stdout=subprocess.DEVNULL)


def prune(directory, days):
    cutoff = time.time() - days * 86400
    for path in directory.glob("skycast-*.dump"):
        if path.is_symlink() or not re.fullmatch(r"skycast-\d{8}T\d{6}Z-[a-f0-9]{8}\.dump", path.name):
            continue
        if path.stat().st_mtime < cutoff:
            for candidate in (path, Path(str(path) + ".sha256"), Path(str(path) + ".json"), Path(str(path) + ".restore-test.json")):
                candidate.unlink(missing_ok=True)


def backup(directory):
    remote = os.getenv("BACKUP_REMOTE", "").strip()
    local_only = os.getenv("BACKUP_LOCAL_ONLY") == "1"
    if not remote and not local_only:
        raise ValueError("Set BACKUP_REMOTE for offsite storage; local-only requires BACKUP_LOCAL_ONLY=1")
    if remote and (":" not in remote or remote.startswith("-")):
        raise ValueError("BACKUP_REMOTE must be an SSH destination user@host:/directory")
    days = int(os.getenv("BACKUP_RETENTION_DAYS", "14"))
    if not 1 <= days <= 365:
        raise ValueError("BACKUP_RETENTION_DAYS must be between 1 and 365")
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    with backup_lock(directory):
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        path = directory / f"skycast-{stamp}-{uuid.uuid4().hex[:8]}.dump"
        partial = Path(str(path) + ".partial")
        partial_checksum = Path(str(partial) + ".sha256")
        started = time.monotonic()
        try:
            with partial.open("xb") as archive:
                run(pg("pg_dump", "-Fc", "--exclude-table-data=public.controlled_weather_cache",
                       "--dbname", os.getenv("POSTGRES_DB", "skycast")), stdout=archive)
                archive.flush()
                os.fsync(archive.fileno())
            if partial.stat().st_size == 0:
                raise ValueError("Empty backup")
            partial_checksum.write_text(f"{digest(partial)}  {path.name}\n", encoding="utf-8")
            verify(partial)
            partial.replace(path)
            checksum = Path(str(path) + ".sha256")
            partial_checksum.replace(checksum)
            manifest = Path(str(path) + ".json")
            write_atomic(manifest, json.dumps({"createdAt": stamp, "bytes": path.stat().st_size,
                                               "durationSeconds": round(time.monotonic() - started, 2),
                                               "format": "postgres-custom", "verified": True}) + "\n")
            if remote:
                run([os.getenv("RSYNC", "rsync"), "--checksum", "--protect-args",
                     "--rsh=ssh -oBatchMode=yes -oConnectTimeout=15", "--",
                     str(path), str(checksum), str(manifest), remote.rstrip("/") + "/"])
            # Keep every old backup if verification or the offsite transfer failed.
            prune(directory, days)
            return path
        finally:
            partial.unlink(missing_ok=True)
            partial_checksum.unlink(missing_ok=True)


def restore_test(path):
    """Never restore over an existing database. Only a generated database is dropped."""
    verify(path)
    name = "skycast_restore_test_" + uuid.uuid4().hex
    created = False
    try:
        run(pg("createdb", "--", name))
        created = True
        with path.open("rb") as archive:
            run(pg("pg_restore", "--exit-on-error", "--no-owner", "--dbname", name, interactive=True), stdin=archive)
        result = run(pg("psql", "-X", "-v", "ON_ERROR_STOP=1", "-At", "--dbname", name,
                        "-c", "SELECT count(*) FROM places"), capture_output=True, text=True)
        places = int(result.stdout.strip())
        if places < 1:
            raise ValueError("Restored places dataset is empty")
    finally:
        if created and re.fullmatch(r"skycast_restore_test_[a-f0-9]{32}", name):
            run(pg("dropdb", "--force", "--if-exists", "--", name))
    receipt = Path(str(path) + ".restore-test.json")
    write_atomic(receipt, json.dumps({"verifiedAt": datetime.now(timezone.utc).isoformat(),
                                      "places": places, "success": True}) + "\n")
    return receipt


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["backup", "verify", "restore-test", "restore-latest"])
    parser.add_argument("path", nargs="?", type=Path)
    args = parser.parse_args()
    if args.command == "backup":
        print(backup(args.path or Path(os.getenv("BACKUP_DIR", "/opt/skycast/backups"))))
    elif args.command == "restore-latest":
        directory = args.path or Path(os.getenv("BACKUP_DIR", "/opt/skycast/backups"))
        archives = sorted(path for path in directory.glob("skycast-*.dump") if Path(str(path) + ".json").is_file())
        if not archives:
            parser.error("No verified backup available for a restore drill")
        print(restore_test(archives[-1]))
    elif args.path is None:
        parser.error("verify and restore-test require an archive path")
    elif args.command == "verify":
        verify(args.path)
        print("Backup checksum and archive verified")
    else:
        print(restore_test(args.path))


if __name__ == "__main__":
    main()

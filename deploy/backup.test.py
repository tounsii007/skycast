"""Failure-path tests; the real PostgreSQL dump/restore also runs in CI."""
import importlib.util
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("backup", Path(__file__).with_name("backup.py"))
backup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)


class BackupTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.directory = Path(self.temp.name)
        self.calls = []

    def run_stub(self, args, **kwargs):
        self.calls.append(args)
        if "pg_dump" in args:
            kwargs["stdout"].write(b"PGDMP fixture archive")
        return subprocess.CompletedProcess(args, 0, stdout="4\n")

    @patch.dict(os.environ, {"BACKUP_LOCAL_ONLY": "1", "BACKUP_REMOTE": ""})
    def make_backup(self):
        with patch.object(backup, "run", side_effect=self.run_stub):
            return backup.backup(self.directory)

    def test_checksum_and_restore_use_a_new_database(self):
        path = self.make_backup()
        with patch.object(backup, "run", side_effect=self.run_stub):
            receipt = backup.restore_test(path)
        self.assertTrue(receipt.exists())
        created = next(args[-1] for args in self.calls if "createdb" in args)
        dropped = next(args[-1] for args in self.calls if "dropdb" in args)
        self.assertRegex(created, r"^skycast_restore_test_[a-f0-9]{32}$")
        self.assertEqual(created, dropped)
        self.assertTrue(any("dropdb" in args and "--force" in args for args in self.calls))

    def test_corrupted_backup_is_rejected_before_restore(self):
        path = self.make_backup()
        path.write_bytes(b"broken")
        with patch.object(backup, "run") as run:
            with self.assertRaisesRegex(ValueError, "checksum"):
                backup.restore_test(path)
            run.assert_not_called()

    def test_empty_checksum_reports_an_invalid_backup(self):
        path = self.make_backup()
        Path(str(path) + ".sha256").write_text("", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "checksum"):
            backup.verify(path)

    @patch.dict(os.environ, {"BACKUP_LOCAL_ONLY": "1", "BACKUP_REMOTE": ""})
    def test_unverified_dump_is_removed_without_touching_a_valid_backup(self):
        existing = self.make_backup()
        original_files = sorted(p.name for p in self.directory.iterdir())

        def failing(args, **kwargs):
            if "pg_restore" in args and "--list" in args:
                raise subprocess.CalledProcessError(1, args)
            return self.run_stub(args, **kwargs)

        with patch.object(backup, "run", side_effect=failing):
            with self.assertRaises(subprocess.CalledProcessError):
                backup.backup(self.directory)
        self.assertEqual(sorted(p.name for p in self.directory.iterdir()), original_files)
        self.assertTrue(existing.is_file())

    def test_failed_restore_still_removes_only_the_generated_database(self):
        path = self.make_backup()
        def failing(args, **kwargs):
            if "pg_restore" in args and "--dbname" in args:
                raise subprocess.CalledProcessError(1, args)
            return self.run_stub(args, **kwargs)
        with patch.object(backup, "run", side_effect=failing):
            with self.assertRaises(subprocess.CalledProcessError):
                backup.restore_test(path)
        self.assertTrue(any("dropdb" in args for args in self.calls))

    def test_failed_cleanup_does_not_publish_a_success_receipt(self):
        path = self.make_backup()

        def failing(args, **kwargs):
            if "dropdb" in args:
                raise subprocess.CalledProcessError(1, args)
            return self.run_stub(args, **kwargs)

        with patch.object(backup, "run", side_effect=failing):
            with self.assertRaises(subprocess.CalledProcessError):
                backup.restore_test(path)
        self.assertFalse(Path(str(path) + ".restore-test.json").exists())

    @patch.dict(os.environ, {"BACKUP_LOCAL_ONLY": "0", "BACKUP_REMOTE": "user@backup:/archive"})
    def test_failed_offsite_copy_never_prunes_old_backups(self):
        def failing(args, **kwargs):
            if "--protect-args" in args:
                raise subprocess.CalledProcessError(1, args)
            return self.run_stub(args, **kwargs)
        with patch.object(backup, "run", side_effect=failing), patch.object(backup, "prune") as prune:
            with self.assertRaises(subprocess.CalledProcessError):
                backup.backup(self.directory)
            prune.assert_not_called()

    @patch.dict(os.environ, {"BACKUP_LOCAL_ONLY": "0", "BACKUP_REMOTE": ""})
    def test_offsite_configuration_is_required(self):
        with self.assertRaisesRegex(ValueError, "BACKUP_REMOTE"):
            backup.backup(self.directory)


if __name__ == "__main__":
    unittest.main()

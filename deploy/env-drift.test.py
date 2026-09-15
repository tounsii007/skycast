#!/usr/bin/env python3
"""Tests fuer deploy/env-drift.py — mit Wegwerf-Dateien, ohne Netz.

    python3 deploy/env-drift.test.py
"""
import importlib.util
import os
import tempfile
import unittest

_spec = importlib.util.spec_from_file_location(
    "env_drift", os.path.join(os.path.dirname(os.path.abspath(__file__)), "env-drift.py"))
ed = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ed)

COMPOSE = """services:
  api:
    environment:
      SKYCAST_SITEMAP_MIN_POP: ${SITEMAP_MIN_POP:-20000}
      OPEN_METEO_API_KEY: ${OPEN_METEO_API_KEY:-}
      POSTGRES_POOL_MAX: ${POSTGRES_POOL_MAX:-10}
      TOKEN: ${SKYCAST_INTERNAL_API_TOKEN:?required}
  backend:
    environment:
      SITEMAP_MIN_POP: ${SITEMAP_MIN_POP:-20000}
      # ${COMMENTED_OUT:-1} must not count
      PORT_A: ${FRONTEND_PORT:-3000}
"""


class EnvDriftTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.lines = []

    def write(self, name, text):
        p = os.path.join(self.dir, name)
        with open(p, "w", encoding="utf-8") as fh:
            fh.write(text)
        return p

    def run_drift(self, env_text, compose=COMPOSE, allow_text=None, strict=False, files=None):
        env = self.write(".env", env_text)
        self.write("docker-compose.yml", compose)
        allow = self.write("env-overrides.allow", allow_text) if allow_text is not None else None
        self.lines = []
        code = ed.run(env, files, allow, strict, log=self.lines.append)
        return code, "\n".join(self.lines)

    def test_the_15_09_case_is_reported_with_the_default_and_its_places(self):
        code, out = self.run_drift("SITEMAP_MIN_POP=2000\n")
        self.assertEqual(code, 0)  # a warning by default, not a stop
        self.assertIn("WARN SITEMAP_MIN_POP: the .env overrides the compose default '20000'", out)
        self.assertIn("docker-compose.yml:4", out)
        self.assertIn("docker-compose.yml:10", out)

    def test_strict_turns_it_into_a_failure(self):
        code, _ = self.run_drift("SITEMAP_MIN_POP=2000\n", strict=True)
        self.assertEqual(code, 1)

    def test_never_prints_a_value_from_the_env(self):
        _, out = self.run_drift("SITEMAP_MIN_POP=hunter2\nPOSTGRES_POOL_MAX=s3cr3t\nOPEN_METEO_API_KEY=k3y\n")
        for secret in ("hunter2", "s3cr3t", "k3y"):
            self.assertNotIn(secret, out)

    def test_same_value_as_the_default_is_not_a_finding(self):
        code, out = self.run_drift("SITEMAP_MIN_POP=20000\nPOSTGRES_POOL_MAX=10\n", strict=True)
        self.assertEqual(code, 0)
        self.assertIn("no unlisted override", out)

    def test_an_empty_default_is_meant_to_be_set(self):
        code, out = self.run_drift("OPEN_METEO_API_KEY=abc\n", strict=True)
        self.assertEqual(code, 0)
        self.assertNotIn("OPEN_METEO_API_KEY", out)

    def test_required_and_commented_references_do_not_count(self):
        code, out = self.run_drift("SKYCAST_INTERNAL_API_TOKEN=x\nCOMMENTED_OUT=2\n", strict=True)
        self.assertEqual(code, 0)

    def test_the_allow_list_accepts_a_deliberate_override_and_says_so(self):
        code, out = self.run_drift("FRONTEND_PORT=443\n", allow_text="# prod publishes 443\nFRONTEND_PORT  # TLS on the host\n",
                                   strict=True)
        self.assertEqual(code, 0)
        self.assertIn("allowed overrides (1): FRONTEND_PORT", out)

    def test_env_syntax_quotes_export_and_inline_comments(self):
        env = ed.parse_env('export A=1\nB="2 # not a comment"\nC=\'3\'\nD=4 # comment\n# E=5\n\nF=\n')
        self.assertEqual(env, {"A": "1", "B": "2 # not a comment", "C": "3", "D": "4", "F": ""})
        code, _ = self.run_drift('SITEMAP_MIN_POP="20000"  \n', strict=True)
        self.assertEqual(code, 0)

    def test_compose_files_disagreeing_on_a_default(self):
        code, out = self.run_drift("", compose=COMPOSE + "      OTHER: ${SITEMAP_MIN_POP:-2000}\n", strict=True)
        self.assertEqual(code, 1)
        self.assertIn("WARN SITEMAP_MIN_POP: the compose files disagree", out)

    def test_compose_file_list_comes_from_the_env_like_docker_compose(self):
        self.write("docker-compose.prod.yml", "x: ${PROD_ONLY:-a}\n")
        code, out = self.run_drift("COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml\nPROD_ONLY=b\n", strict=True)
        self.assertEqual(code, 1)
        self.assertIn("against 2 compose file(s)", out)
        self.assertIn("WARN PROD_ONLY", out)

    def test_unreadable_inputs_exit_2(self):
        self.assertEqual(ed.run(os.path.join(self.dir, "nope.env"), log=lambda *a: None), 2)
        env = self.write(".env", "COMPOSE_FILE=missing.yml\n")
        self.assertEqual(ed.run(env, log=lambda *a: None), 2)


if __name__ == "__main__":
    unittest.main(verbosity=1)

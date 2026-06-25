#!/usr/bin/env bash
# Generate a self-signed TLS cert for LOCAL development into deploy/certs/.
# In production, replace these with real certs (Let's Encrypt / your CA) — same
# filenames (fullchain.pem + privkey.pem), mounted into the proxy by docker-compose.
# (deploy/certs/ is gitignored — private keys are never committed.)
#
#   bash deploy/gen-cert.sh
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)/certs"
mkdir -p "$dir"
MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 825 \
  -keyout "$dir/privkey.pem" -out "$dir/fullchain.pem" \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,DNS:skycast.local,IP:127.0.0.1"
echo "wrote $dir/{fullchain,privkey}.pem"

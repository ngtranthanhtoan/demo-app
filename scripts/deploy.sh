#!/usr/bin/env bash
# One-pass production deploy for demo-app (TanStack Start + Cloudflare Workers + D1).
#
# Requires: CLOUDFLARE_API_TOKEN (with Workers + D1 Edit), CLOUDFLARE_ACCOUNT_ID.
# Usage:    bash scripts/deploy.sh [--seed]
#
# Steps: ensure D1 exists -> write its id into wrangler.jsonc -> apply migrations
#        remotely -> deploy -> (optional) seed -> verify the live URL over HTTP.
set -euo pipefail

DB_NAME="demo-app-db"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
: "${CLOUDFLARE_ACCOUNT_ID:?set CLOUDFLARE_ACCOUNT_ID}"

echo "==> Ensuring D1 database '$DB_NAME' exists"
if create_out=$(npx wrangler d1 create "$DB_NAME" --json 2>&1); then
  DB_ID=$(echo "$create_out" | grep -oE '"(uuid|database_id)": *"[0-9a-f-]+"' | grep -oE '[0-9a-f-]{36}' | head -1)
  echo "    created: $DB_ID"
else
  echo "    create failed (likely already exists); looking it up via d1 list"
  DB_ID=$(npx wrangler d1 list --json 2>/dev/null \
    | tr ',{}' '\n\n\n' | grep -A1 "\"name\": *\"$DB_NAME\"" -r 2>/dev/null \
    | grep -oE '[0-9a-f-]{36}' | head -1 || true)
  # Fallback: parse the whole list for the id paired with the name
  if [ -z "${DB_ID:-}" ]; then
    DB_ID=$(npx wrangler d1 info "$DB_NAME" --json 2>/dev/null | grep -oE '[0-9a-f-]{36}' | head -1 || true)
  fi
  echo "    existing: ${DB_ID:-<not found>}"
fi

if [ -z "${DB_ID:-}" ]; then
  echo "ERROR: could not determine D1 database_id" >&2
  exit 1
fi

echo "==> Writing database_id into wrangler.jsonc"
# Replace the database_id value on the D1 binding line.
node -e '
  const fs = require("fs");
  const f = "wrangler.jsonc";
  let s = fs.readFileSync(f, "utf8");
  s = s.replace(/("database_id"\s*:\s*)"[^"]*"/, `$1"${process.argv[1]}"`);
  fs.writeFileSync(f, s);
' "$DB_ID"

echo "==> Applying migrations to remote D1"
npx wrangler d1 migrations apply "$DB_NAME" --remote

echo "==> Deploying Worker"
npm run deploy

if [ "${1:-}" = "--seed" ]; then
  echo "==> Seeding remote D1 with sample data"
  npx wrangler d1 execute "$DB_NAME" --remote --file scripts/seed.sql || \
    echo "    (seed skipped/failed — data may already exist)"
fi

echo "==> Verifying live URL"
URL="https://demo-app.jeditech-cloudflare.workers.dev"
for p in / /dashboard /contacts /deals; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$URL$p" || echo "ERR")
  echo "    $p -> $code"
done

echo "==> Done. Live at $URL"

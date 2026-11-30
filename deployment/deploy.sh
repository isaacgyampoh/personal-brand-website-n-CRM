#!/usr/bin/env bash
# Repeatable deploy on the Contabo host (run from the repo checkout on the server).
#   RELEASE=$(git rev-parse --short HEAD) deployment/deploy.sh
# Steps: preflight → build images → start private PostgreSQL → pre-deploy backup →
# worker (applies migrations) → web → health check. Previous images stay tagged for rollback.
# Touches only this stack's containers, volumes and network; the shared proxy network is joined, not changed.
set -euo pipefail
cd "$(dirname "$0")"
. ./dc.sh
RELEASE="${RELEASE:-$(git rev-parse --short HEAD)}"
ENV_FILE="${ENV_FILE:-.env.production}"
export RELEASE ENV_FILE

echo "== preflight"
# The postgres container reads its password files as its own user (uid 70 in postgres:alpine).
for f in secrets/postgres_admin_password secrets/app_db_password; do
  [ "$(stat -L -c %u "$f" 2>/dev/null || echo 70)" = "70" ] || echo "WARNING: $f should be owned by uid 70 (sudo chown 70:70 $f) or PostgreSQL cannot read it"
done
for f in "$ENV_FILE" .env.backup secrets/postgres_admin_password secrets/app_db_password; do
  [ -f "$f" ] || { echo "Missing deployment/$f — see docs/DEPLOYMENT.md (templates: .env.production.example, .env.backup.example)"; exit 1; }
done
for f in "$ENV_FILE" .env.backup secrets/postgres_admin_password secrets/app_db_password; do
  [ "$(stat -L -c %a "$f" 2>/dev/null || stat -L -f %Lp "$f")" -le 600 ] || { echo "deployment/$f must be chmod 600"; exit 1; }
done
grep -q '^CREDENTIALS_MASTER_KEYS=[0-9]\+:.\+' "$ENV_FILE" || { echo "CREDENTIALS_MASTER_KEYS is not set in $ENV_FILE"; exit 1; }
use_estherctl || docker network inspect "${PROXY_NETWORK:-proxy}" >/dev/null || { echo "Shared proxy network '${PROXY_NETWORK:-proxy}' not found — set PROXY_NETWORK to the existing one"; exit 1; }

echo "== build $RELEASE"
dc build

echo "== database"
dc up -d postgres
for i in $(seq 1 30); do dc exec -T postgres sh -c 'pg_isready -q -U "$POSTGRES_USER" -d "$POSTGRES_DB"' && break; sleep 2; done

# NB: no $$-quoting inside sh -c (the shell would expand $$ to its PID and the check would silently fail).
HAS_DATA="$(dc run --rm -T tools sh -c 'psql "$DATABASE_URL" -At -c "\dt public.users"' 2>/dev/null | grep -c users || true)"
if [ "${HAS_DATA:-0}" -gt 0 ]; then
  echo "== pre-deploy backup"
  dc run --rm -T tools scripts/backup.sh /backups
else
  echo "== first deploy: empty database, no backup needed"
  # Refuse to continue silently if the check itself could not run against an existing volume.
  dc_volume_exists pgdata && [ "${FIRST_DEPLOY:-}" != "yes" ] && { echo "Database volume exists but no data was detected — run with FIRST_DEPLOY=yes only if this is truly a new install"; exit 1; }
fi

echo "== worker (applies pending migrations first)"
dc up -d worker
sleep 8
dc logs --tail 30 worker

echo "== web"
dc up -d web
for i in $(seq 1 40); do
  if dc exec -T web wget -qO- http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
    echo "healthy: $RELEASE"; echo "$RELEASE" > .last-good-release; exit 0
  fi
  sleep 3
done
echo "Health check failed for $RELEASE — roll back with: sudo estherctl --release \$(cat deployment/.last-good-release) up -d web worker"
exit 1

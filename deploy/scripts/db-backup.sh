#!/bin/bash
# Sauvegarde manuelle d'une base PostgreSQL de l'instance mutualisee.
# Usage : db-backup.sh [base]   (defaut : calenda_dev)
# Sortie : /srv/backups/postgres/<base>/<base>-<horodatage>.dump
set -euo pipefail

DB="${1:-calenda_dev}"
TS="$(date +%Y%m%d-%H%M%S)"
DEST="/srv/backups/postgres/$DB"
mkdir -p "$DEST"

docker exec infra-postgres pg_dump -U postgres -d "$DB" -Fc -f "/tmp/${DB}-${TS}.dump"
docker cp "infra-postgres:/tmp/${DB}-${TS}.dump" "$DEST/"
docker exec infra-postgres rm -f "/tmp/${DB}-${TS}.dump"

echo "Sauvegarde creee : $DEST/${DB}-${TS}.dump"

#!/bin/bash
# Restauration d'une base depuis un dump pg_dump -Fc.
# Usage : db-restore.sh <fichier.dump> [base_cible]   (defaut : calenda_dev)
#
# ATTENTION : ecrase le contenu de la base cible (pg_restore --clean).
set -euo pipefail

DUMP="${1:-}"
DB="${2:-calenda_dev}"
[ -n "$DUMP" ] && [ -f "$DUMP" ] || { echo "Usage: $0 <fichier.dump> [base]" >&2; exit 1; }

read -r -p "Restaurer $(basename "$DUMP") dans '$DB' ? Les donnees actuelles seront remplacees. [o/N] " confirm
[ "$confirm" = "o" ] || { echo "Annule."; exit 1; }

docker cp "$DUMP" infra-postgres:/tmp/restore.dump
docker exec infra-postgres pg_restore -U postgres -d "$DB" --clean --if-exists --no-owner /tmp/restore.dump
docker exec infra-postgres rm -f /tmp/restore.dump

echo "Restauration terminee dans '$DB'."

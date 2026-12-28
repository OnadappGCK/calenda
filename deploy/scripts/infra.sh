#!/bin/bash
# Gestion de la stack infra mutualisee (nginx + postgres + backups).
# Usage : infra.sh <up|down|restart|logs|ps|init>
set -euo pipefail

INFRA_DIR="$(cd "$(dirname "$0")/../infra" && pwd)"
COMPOSE="docker compose -f $INFRA_DIR/docker-compose.yml"

cmd="${1:-}"
case "$cmd" in
  init)
    # Reseaux externes partages (idempotent) + dossier de sauvegardes
    docker network inspect proxy >/dev/null 2>&1 || docker network create proxy
    docker network inspect db >/dev/null 2>&1 || docker network create --internal db
    mkdir -p /srv/backups/postgres
    echo "Reseaux proxy/db et /srv/backups/postgres prets."
    ;;
  up|down|restart|ps|logs)
    shift || true
    $COMPOSE "$cmd" "$@"
    ;;
  *)
    echo "Usage: $0 <init|up|down|restart|logs|ps>" >&2
    exit 1
    ;;
esac

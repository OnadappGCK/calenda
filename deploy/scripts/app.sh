#!/bin/bash
# Gestion de l'application Calenda.
# Usage : app.sh <start|stop|restart|build|rebuild|up|logs|ps|migrate|update|shell>
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
COMPOSE="docker compose -f $ROOT/docker-compose.yml"

cmd="${1:-}"
case "$cmd" in
  start)   $COMPOSE up -d ;;
  stop)    $COMPOSE down ;;
  restart) $COMPOSE restart "${2:-}" ;;
  build)   $COMPOSE build "${2:-}" ;;
  rebuild) $COMPOSE up -d --build "${2:-}" ;;
  up)      $COMPOSE up -d --build ;;
  logs)    shift || true; $COMPOSE logs -f --tail=200 "$@" ;;
  ps)      $COMPOSE ps ;;
  migrate) $COMPOSE exec back npm run db:migrate ;;
  shell)   $COMPOSE exec "${2:-back}" sh ;;
  update)
    # Met a jour le code depuis GitHub, rebuild et applique les migrations.
    git -C "$ROOT" pull --ff-only
    $COMPOSE up -d --build
    $COMPOSE exec back npm run db:migrate
    ;;
  *)
    echo "Usage: $0 <start|stop|restart|build|rebuild|up|logs|ps|migrate|shell|update>" >&2
    exit 1
    ;;
esac

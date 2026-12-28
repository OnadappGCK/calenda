#!/bin/bash
# Deploie une ref Git en production Calenda.
#
#   deploy.sh [ref]      defaut : origin/main
#   deploy.sh rollback   redeploie la version precedente
#
# Le code est extrait dans /srv/calenda/src (checkout detache) : les
# modifications locales du workspace de dev n'impactent jamais la prod.
# Note : le rollback n'inverse PAS les migrations deja appliquees.
set -euo pipefail

ROOT=/srv/calenda
SRC=$ROOT/src
COMPOSE="docker compose -p calendaprod -f $ROOT/docker-compose.yml"

cd "$SRC"
export GIT_SSH_COMMAND="ssh -i /root/.ssh/github_calenda -o StrictHostKeyChecking=accept-new"
git fetch origin --prune --tags

if [ "${1:-}" = "rollback" ]; then
  REF="$(cat "$ROOT/.previous-ref" 2>/dev/null || true)"
  [ -n "$REF" ] || { echo "Aucune version precedente connue." >&2; exit 1; }
else
  REF="${1:-origin/main}"
fi

SHA="$(git rev-parse "$REF^{commit}")"
CUR="$(cat "$ROOT/.deployed-ref" 2>/dev/null || true)"
if [ "$SHA" = "$CUR" ]; then
  echo "Deja deploye : $SHA"
  exit 0
fi

echo ">> Deploiement de $REF ($SHA)  [precedent: ${CUR:-aucun}]"
git checkout -f --detach "$SHA"
git clean -fdq

$COMPOSE build
$COMPOSE up -d --remove-orphans

echo "$CUR"  > "$ROOT/.previous-ref"
echo "$SHA"  > "$ROOT/.deployed-ref"
echo "Deploye : $SHA   (rollback : $0 rollback)"

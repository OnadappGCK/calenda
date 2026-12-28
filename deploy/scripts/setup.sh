#!/bin/bash
# Bootstrap complet du VPS pour Calenda (env dev).
# Idempotent. A executer depuis n'importe ou : deploy/scripts/setup.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SCRIPTS="$ROOT/deploy/scripts"

echo "==> 1/5 Reseaux externes + dossier de sauvegardes"
"$SCRIPTS/infra.sh" init

echo "==> 2/5 Stack infra : postgres + backups (nginx demarre avec les certificats)"
docker compose -f "$ROOT/deploy/infra/docker-compose.yml" up -d postgres pgbackup

echo "==> 3/5 Build + demarrage de l'application (front + back)"
"$SCRIPTS/app.sh" up

echo "==> 4/5 Cron de renouvellement des certificats"
cat > /etc/cron.d/calenda-certbot <<CRON
# Renouvellement Let's Encrypt + reload nginx — quotidien 03h17
17 3 * * * root $SCRIPTS/certbot-renew.sh >> /var/log/certbot-renew.log 2>&1
CRON
chmod 644 /etc/cron.d/calenda-certbot

echo "==> 5/5 Etat des services"
docker compose -f "$ROOT/deploy/infra/docker-compose.yml" ps
"$SCRIPTS/app.sh" ps

cat <<EOF

Bootstrap termine.

Etapes manuelles restantes :
  1. DNS : creer l'enregistrement A de dev.calendago.fr -> $(curl -s --max-time 5 ifconfig.me || echo '<IP_DU_VPS>')
  2. HTTPS : $SCRIPTS/init-letsencrypt.sh dev.calendago.fr
  3. Restriction IP : $SCRIPTS/set-allowlist.sh <ip1> [ip2...]
  4. Sauvegarde manuelle : $SCRIPTS/db-backup.sh
EOF

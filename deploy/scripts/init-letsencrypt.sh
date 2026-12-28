#!/bin/bash
# Emission initiale du certificat Let's Encrypt pour un domaine.
# Pattern "dummy cert" : nginx demarre avec un certificat auto-signe,
# puis certbot (webroot) le remplace par le vrai certificat.
#
# Usage : init-letsencrypt.sh <domaine> [email]
# Prerequis : DNS du domaine -> ce serveur, infra demarree.
set -euo pipefail

INFRA_DIR="$(cd "$(dirname "$0")/../infra" && pwd)"
DOMAIN="${1:-}"
EMAIL="${2:-onadapp0@gmail.com}"
[ -n "$DOMAIN" ] || { echo "Usage: $0 <domaine> [email]" >&2; exit 1; }

LIVE="/etc/letsencrypt/live/$DOMAIN"
COMPOSE="docker compose -f $INFRA_DIR/docker-compose.yml"

# 1. Certificat auto-signe temporaire pour que nginx puisse ecouter en 443
if ! docker run --rm -v infra_certbot_etc:/etc/letsencrypt alpine:3 \
     test -f "$LIVE/privkey.pem" 2>/dev/null; then
  echo ">> Creation d'un certificat temporaire pour $DOMAIN"
  docker run --rm -v infra_certbot_etc:/etc/letsencrypt alpine:3 sh -c "
    apk add --no-cache openssl >/dev/null &&
    mkdir -p '$LIVE' &&
    openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
      -keyout '$LIVE/privkey.pem' -out '$LIVE/fullchain.pem' \
      -subj '/CN=$DOMAIN' >/dev/null 2>&1"
fi

# 2. (Re)demarrage nginx avec la conf complete
$COMPOSE up -d nginx
sleep 2

# 3. Emission du vrai certificat via webroot
echo ">> Demande du certificat Let's Encrypt pour $DOMAIN"
docker run --rm \
  -v infra_certbot_etc:/etc/letsencrypt \
  -v infra_certbot_www:/var/www/certbot \
  certbot/certbot:v3.0.1 certonly --webroot -w /var/www/certbot \
  -d "$DOMAIN" -m "$EMAIL" --agree-tos --no-eff-email \
  --force-renewal --non-interactive

# 4. Rechargement nginx avec le vrai certificat
docker exec infra-nginx nginx -s reload
echo ">> Certificat installe pour $DOMAIN — https://$DOMAIN actif."

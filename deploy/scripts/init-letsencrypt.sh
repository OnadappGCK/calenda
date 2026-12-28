#!/bin/bash
# Emission initiale du certificat Let's Encrypt pour un ou plusieurs domaines
# (un seul certificat SAN, nomme d'apres le premier domaine).
# Pattern "dummy cert" : nginx demarre avec un certificat auto-signe,
# puis certbot (webroot) le remplace par le vrai certificat.
#
# Usage : init-letsencrypt.sh <domaine_principal> [domaine2 ...]
#   ex  : init-letsencrypt.sh calendago.fr www.calendago.fr
# Prerequis : DNS de chaque domaine -> ce serveur, email dans infra/.env
set -euo pipefail

INFRA_DIR="$(cd "$(dirname "$0")/../infra" && pwd)"
[ $# -ge 1 ] || { echo "Usage: $0 <domaine> [domaine2...]" >&2; exit 1; }
DOMAIN="$1"
set -a; . "$INFRA_DIR/.env"; set +a
EMAIL="${LETSENCRYPT_EMAIL:?LETSENCRYPT_EMAIL absent de infra/.env}"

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

# 3. Suppression du certificat temporaire (certbot exige un live/ propre
#    sauf si une vraie lineage existe -> renewal/<domaine>.conf non vide)
if ! docker run --rm -v infra_certbot_etc:/etc/letsencrypt alpine:3 \
     test -s "/etc/letsencrypt/renewal/$DOMAIN.conf" 2>/dev/null; then
  docker run --rm -v infra_certbot_etc:/etc/letsencrypt alpine:3 sh -c "
    rm -rf '$LIVE' /etc/letsencrypt/archive/$DOMAIN \
           /etc/letsencrypt/renewal/$DOMAIN.conf"
fi

# 4. Emission du vrai certificat via webroot
ARGS=(); for d in "$@"; do ARGS+=(-d "$d"); done
echo ">> Demande du certificat Let's Encrypt pour : $*"
docker run --rm \
  -v infra_certbot_etc:/etc/letsencrypt \
  -v infra_certbot_www:/var/www/certbot \
  certbot/certbot:v3.0.1 certonly --webroot -w /var/www/certbot \
  "${ARGS[@]}" -m "$EMAIL" --agree-tos --no-eff-email \
  --force-renewal --non-interactive

# 5. Rechargement nginx avec le vrai certificat
docker exec infra-nginx nginx -s reload
echo ">> Certificat installe ($*) -> https://$DOMAIN actif."

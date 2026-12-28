#!/bin/bash
# Renouvellement des certificats Let's Encrypt (appele par cron).
# Installe la ligne cron via : deploy/scripts/setup.sh
set -euo pipefail

docker run --rm \
  -v infra_certbot_etc:/etc/letsencrypt \
  -v infra_certbot_www:/var/www/certbot \
  certbot/certbot:v3.0.1 renew --webroot -w /var/www/certbot --quiet

docker exec infra-nginx nginx -s reload

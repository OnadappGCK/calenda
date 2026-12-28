#!/bin/bash
# Genere l'allowlist IP de dev.calendago.fr et recharge nginx.
# Usage : set-allowlist.sh 1.2.3.4 5.6.7.8 ...
#         set-allowlist.sh --off   (desactive la restriction)
set -euo pipefail

CONF="$(cd "$(dirname "$0")/../infra" && pwd)/nginx/conf.d/calenda-dev-allowlist.conf"

if [ "${1:-}" = "--off" ]; then
  printf '# Allowlist desactivee (%s)\n' "$(date -Iseconds)" > "$CONF"
  echo "Allowlist desactivee."
else
  [ $# -ge 1 ] || { echo "Usage: $0 <ip> [ip...] | --off" >&2; exit 1; }
  {
    echo "# Allowlist IP — generee le $(date -Iseconds)"
    for ip in "$@"; do echo "allow $ip;"; done
    echo "deny all;"
  } > "$CONF"
  echo "Allowlist activee pour : $*"
fi

docker exec infra-nginx nginx -t && docker exec infra-nginx nginx -s reload

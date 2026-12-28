#!/bin/bash
# Cree une base + un utilisateur dedie sur l'instance PostgreSQL mutualisee.
# Usage : db-create.sh <base> <utilisateur> <mot_de_passe>
# Pour les futurs projets heberges sur ce VPS.
set -euo pipefail

[ $# -eq 3 ] || { echo "Usage: $0 <base> <utilisateur> <mot_de_passe>" >&2; exit 1; }
DB="$1"; USER_NAME="$2"; PASS="$3"

docker exec -i infra-postgres psql -U postgres -d postgres -v ON_ERROR_STOP=1 <<SQL
CREATE USER "$USER_NAME" WITH PASSWORD '$PASS';
CREATE DATABASE "$DB" OWNER "$USER_NAME";
REVOKE ALL ON DATABASE "$DB" FROM PUBLIC;
SQL

echo "Base '$DB' et utilisateur '$USER_NAME' crees."

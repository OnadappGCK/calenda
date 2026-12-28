#!/bin/bash
# Execute uniquement au premier demarrage du volume pgdata.
# Cree la base et l'utilisateur dedies a Calenda (dev).
# Variables fournies via deploy/infra/.env :
#   CALENDA_DB_NAME, CALENDA_DB_USER, CALENDA_DB_PASSWORD
set -euo pipefail

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres <<-SQL
    CREATE USER "${CALENDA_DB_USER}" WITH PASSWORD '${CALENDA_DB_PASSWORD}';
    CREATE DATABASE "${CALENDA_DB_NAME}" OWNER "${CALENDA_DB_USER}";
    REVOKE ALL ON DATABASE "${CALENDA_DB_NAME}" FROM PUBLIC;
SQL

echo "Base ${CALENDA_DB_NAME} et utilisateur ${CALENDA_DB_USER} crees."

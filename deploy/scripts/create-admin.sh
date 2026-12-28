#!/bin/bash
# Cree ou promeut un compte administrateur en production.
# (email deja verifie — aucun mail/SMTP requis)
# Usage : create-admin.sh <email> <pseudo> [mot_de_passe]
set -euo pipefail

EMAIL="${1:-}"; PSEUDO="${2:-}"; PASS="${3:-}"
[ -n "$EMAIL" ] && [ -n "$PSEUDO" ] || {
  echo "Usage: $0 <email> <pseudo> [mot_de_passe]" >&2; exit 1; }

SHOW=0
if [ -z "$PASS" ]; then
  PASS="$(openssl rand -base64 18 | tr -d '/+=')"
  SHOW=1
fi

docker exec -i -e AE="$EMAIL" -e AP="$PSEUDO" -e APW="$PASS" calenda-prod-back node <<'JS'
const bcrypt = require('bcrypt');
const { Client } = require('pg');
(async () => {
  const c = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });
  await c.connect();
  const hash = await bcrypt.hash(process.env.APW, 10);
  const r = await c.query(
    `INSERT INTO users (id, email, pseudo, ville, lieu, "passwordHash", "isAdmin", "emailVerified", "createdAt", "updatedAt")
     VALUES (gen_random_uuid(), $1, $2, '', '', $3, true, true, now(), now())
     ON CONFLICT (email) DO UPDATE
       SET "isAdmin" = true, "emailVerified" = true, "passwordHash" = $3,
           pseudo = $2, "updatedAt" = now()
     RETURNING id`,
    [process.env.AE, process.env.AP, hash]);
  console.log('admin id:', r.rows[0].id);
  await c.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
JS

[ "$SHOW" = "1" ] && echo "Mot de passe genere : $PASS"
echo "Compte admin pret : $EMAIL ($PSEUDO)"

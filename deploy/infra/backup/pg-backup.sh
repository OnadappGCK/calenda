#!/bin/sh
# Sauvegarde quotidienne de toutes les bases applicatives PostgreSQL.
# Tourne dans le conteneur infra-pgbackup (image postgres:17-alpine).
#
#   - dump au format custom (-Fc, compresse, restaurable partiellement)
#   - un fichier par base : /backups/<base>/<base>-<horodatage>.dump
#   - retention : RETENTION_DAYS jours (defaut 14)
#
# Restauration : voir deploy/scripts/db-restore.sh
set -eu

RETENTION_DAYS="${RETENTION_DAYS:-14}"
INTERVAL="${BACKUP_INTERVAL_SECONDS:-86400}"
export PGPASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD requis}"

backup_all() {
    ts="$(date +%Y%m%d-%H%M%S)"
    dbs=$(psql -h postgres -U "$POSTGRES_USER" -d postgres -tAc \
        "SELECT datname FROM pg_database WHERE NOT datistemplate AND datname <> 'postgres'")

    for db in $dbs; do
        dir="/backups/$db"
        mkdir -p "$dir"
        file="$dir/${db}-${ts}.dump"
        echo "[pg-backup] $(date -Iseconds) dump de $db -> $file"
        if pg_dump -h postgres -U "$POSTGRES_USER" -d "$db" -Fc -f "$file"; then
            find "$dir" -name '*.dump' -mtime "+$RETENTION_DAYS" -delete
        else
            echo "[pg-backup] ECHEC dump $db" >&2
            rm -f "$file"
        fi
    done

    # Volumes d'uploads montes en lecture seule sous /data/uploads/<nom>
    for vol in /data/uploads/*/; do
        [ -d "$vol" ] || continue
        name="$(basename "$vol")"
        dir="/backups/uploads"
        mkdir -p "$dir"
        file="$dir/${name}-${ts}.tgz"
        echo "[pg-backup] $(date -Iseconds) archive uploads $name -> $file"
        tar -czf "$file" -C "$vol" . 2>/dev/null || rm -f "$file"
        find "$dir" -name "${name}-*.tgz" -mtime "+$RETENTION_DAYS" -delete
    done
}

echo "[pg-backup] demarrage — intervalle ${INTERVAL}s, retention ${RETENTION_DAYS}j"
while :; do
    backup_all || true
    sleep "$INTERVAL" &
    wait $!
done

# Déploiement — Calenda (dev)

Architecture Docker du VPS Contabo (`62.171.162.54`), conçue pour accueillir
plusieurs projets indépendants sans conflit de ports ni de dépendances.

- **Application** : `https://dev.calendago.fr`
- **Stack** : Angular 21 SSR + NestJS 11 + PostgreSQL 17 + nginx (reverse proxy)
- **Branche de travail** : `dev`

## Architecture

```
Internet ──► infra-nginx (:80/:443, seuls ports exposés)
                │
                ├── /api, /uploads ──► calenda-back:3000 (NestJS)
                │                         │
                │                         └──► infra-postgres:5432 (réseau interne `db`, jamais exposé)
                │
                └── / ──► calenda-front:4000 (Angular SSR)
                              │
                              └── appels API SSR ──► calenda-back:3000 (réseau interne `calenda`)

infra-pgbackup : dump quotidien de toutes les bases → /srv/backups/postgres/
```

### Réseaux Docker (partagés entre projets)

| Réseau   | Rôle                                             |
|----------|--------------------------------------------------|
| `proxy`  | nginx ↔ containers exposés (fronts, backs)       |
| `db`     | postgres ↔ backends (interne, pas de sortie Internet) |
| `calenda`| interne au projet (front ↔ back)                  |

### Stacks

| Stack    | Fichier                              | Services                        |
|----------|--------------------------------------|---------------------------------|
| infra    | `deploy/infra/docker-compose.yml`    | nginx, postgres, pgbackup       |
| calenda  | `docker-compose.yml` (racine)        | back, front                     |

## Commandes

Scripts dans `deploy/scripts/` :

```bash
deploy/scripts/app.sh start      # démarrer l'application
deploy/scripts/app.sh stop       # arrêter
deploy/scripts/app.sh rebuild    # reconstruire + redémarrer
deploy/scripts/app.sh logs back  # logs (back|front|...)
deploy/scripts/app.sh ps         # état des services
deploy/scripts/app.sh migrate    # appliquer les migrations TypeORM
deploy/scripts/app.sh update     # git pull + rebuild + migrations
deploy/scripts/app.sh shell back # shell dans un conteneur

deploy/scripts/infra.sh up       # stack infra (nginx, postgres, backup)
deploy/scripts/infra.sh logs nginx

deploy/scripts/db-backup.sh [base]          # sauvegarde manuelle
deploy/scripts/db-restore.sh <fichier.dump> # restauration (destructive, confirmation demandée)
deploy/scripts/db-create.sh <base> <user> <pass>  # nouvelle base (futurs projets)

deploy/scripts/init-letsencrypt.sh <domaine>   # certificat SSL initial
deploy/scripts/set-allowlist.sh <ip...>        # restriction IP du vhost dev
```

## Secrets et environnement

Variables dans des fichiers `.env` **non versionnés** (gitignored) :

| Fichier                  | Rôle                                                        |
|--------------------------|-------------------------------------------------------------|
| `deploy/infra/.env`      | `POSTGRES_PASSWORD`, identifiants `calenda_dev`, email LE   |
| `calenda-back/.env`      | `DB_*`, `JWT_SECRET`, `CORS_ORIGIN`, `SMTP_*`, `CAPTCHA_*`, `SEED_*` |
| `calenda-front/.env`     | `PORT`, `API_BASE_URL` (URL interne pour le SSR)            |

Exemples documentés : `deploy/infra/.env.example`, `calenda-back/.env.example`,
`calenda-front/.env.example`.

Secrets générés par `openssl rand` — jamais commités. Le compte admin seed :
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` dans `calenda-back/.env`.

## Base de données

- Instance PostgreSQL 17 mutualisée (`infra-postgres`, alias réseau `postgres`),
  **aucun port publié** — joignable uniquement via le réseau interne `db`.
- Une base dédiée par projet (`calenda_dev` + utilisateur `calenda_dev` limité
  à sa base). Créée au premier démarrage par `deploy/infra/postgres/init/`.
- **Migrations TypeORM** : `calenda-back/src/migrations/`, appliquées au boot
  (`DB_RUN_MIGRATIONS=true`) ou via `app.sh migrate`.
  `DB_SYNCHRONIZE=false` en déploiement.
- Nouvelle migration après changement d'entité :
  ```bash
  docker compose run --rm --no-deps --user root \
    -v $PWD/calenda-back/src/migrations:/out calenda-back:dev \
    sh -c "npx typeorm migration:generate /out/<Nom> -d dist/data-source.js"
  # puis commit + rebuild
  ```

## HTTPS / certificats

- Let's Encrypt via `certbot/certbot` (webroot `/var/www/certbot`, challenges
  servis par le server `:80` par défaut — indépendant des allowlists IP).
- Émission : `deploy/scripts/init-letsencrypt.sh dev.calendago.fr`
  (crée un cert auto-signé temporaire pour démarrer nginx, puis le remplace).
- Renouvellement : cron `/etc/cron.d/calenda-certbot` →
  `certbot-renew.sh` quotidien + reload nginx.

## Sauvegardes

- `infra-pgbackup` dump **toutes** les bases applicatives chaque jour
  (`pg_dump -Fc`) vers `/srv/backups/postgres/<base>/`, rétention 14 j.
- Uploads : volume nommé `calenda_uploads` (`/app/uploads`).
- Externalisation future : synchroniser `/srv/backups/` vers un stockage
  distant (rclone/S3) — point d'extension prévu.

## Ajouter un projet sur ce VPS

1. `deploy/scripts/db-create.sh <base> <user> <pass>` — nouvelle base dédiée.
2. Repo du projet → `docker-compose.yml` propre, services sur les réseaux
   `proxy` (exposition) et `db` (base), sans port publié, noms de conteneurs
   préfixés (`<projet>-back`, ...).
3. Nouveau vhost `deploy/infra/nginx/conf.d/<projet>.conf` + reload nginx.
4. `init-letsencrypt.sh <domaine>` pour le certificat.

## Sécurité

- Seuls 80/443 (nginx) et 22 (SSH) exposés ; Postgres et apps non publiés.
- `dev.calendago.fr` : `X-Robots-Tag: noindex` + `robots.txt` disallow +
  allowlist IP (`set-allowlist.sh`).
- CORS restreint via `CORS_ORIGIN` ; JWT Bearer (pas de cookie sensible).
- UFW : `allow 22,80,443` + `deny incoming` (à activer par l'administrateur).

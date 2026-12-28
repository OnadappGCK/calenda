# Déploiement — Calendago

Architecture Docker du VPS Contabo (`62.171.162.54`), conçue pour accueillir
plusieurs projets indépendants sans conflit de ports ni de dépendances.

- **Production** : `https://calendago.fr` (www → apex, certificat Let's Encrypt)
- **Stack** : Angular 21 SSR + NestJS 11 + PostgreSQL 17 + nginx (reverse proxy)
- **Développement** : sur le VPS dans `/root/projet/calenda` (Windsurf),
  preview locale `http://127.0.0.1:4000` — jamais exposé publiquement.

## Vue d'ensemble

```
Internet ──► infra-nginx (:80/:443, seuls ports exposés)
                │
                ├── /api, /uploads ──► calenda-prod-back:3000 (NestJS)
                │                          │
                │                          └──► infra-postgres:5432 (réseau interne `db`, jamais exposé)
                │
                └── / ──► calenda-prod-front:4000 (Angular SSR)
                               │
                               └── appels API SSR ──► calenda-prod-back:3000 (réseau `proxy`)

Développement (localhost uniquement) :
  calenda-dev-back  → 127.0.0.1:3000   calenda-dev-front → 127.0.0.1:4000
  (base calenda_dev, code = checkout du workspace, jamais routé par nginx)

infra-pgbackup : dump quotidien de toutes les bases → /srv/backups/postgres/
                 + archives des volumes uploads → /srv/backups/uploads/
```

## Séparation dev / prod

|                  | Production                        | Développement                      |
|------------------|-----------------------------------|------------------------------------|
| Projet compose   | `calendaprod`                     | `calendadev`                       |
| Conteneurs       | `calenda-prod-back/-front`        | `calenda-dev-back/-front`          |
| Code             | `/srv/calenda/src` (checkout isolé de la ref déployée) | `/root/projet/calenda` (workspace Windsurf) |
| Base             | `calenda_prod`                    | `calenda_dev`                      |
| Volume uploads   | `calenda_prod_uploads`            | `calenda_dev_uploads`              |
| Env              | `/srv/calenda/.env.back`, `.env.front` | `calenda-back/.env`, `calenda-front/.env` |
| Exposition       | `https://calendago.fr` (public)   | `127.0.0.1:3000/4000` seulement    |

La prod tourne depuis **son propre checkout git** (`/srv/calenda/src`) : tes
modifications en cours dans `/root/projet/calenda` n'ont **aucun impact** sur la
production tant que tu ne déploies pas explicitement une ref.

## Déploiement de la production

```bash
/srv/calenda/deploy.sh <ref>     # ex: origin/main, origin/dev, v1.2.0, sha
/srv/calenda/deploy.sh rollback  # restaure les images précédentes (tag prev-*)
```

`deploy.sh` : `git fetch` → checkout du réf dans `/srv/calenda/src` → build
des images → `compose up` (le back applique les migrations TypeORM au boot).
Les images de la version précédente sont taguées `prev-*` avant le build ;
`rollback` les repointe et redémarre, puis ré-applique la migration la plus
récente compatible (les migrations restantes sont ignorées).

Compte admin prod créé via `deploy/scripts/create-admin.sh` (env
`ADMIN_EMAIL` / `ADMIN_PASSWORD` passées en une fois — voir session).
Pas de seed ni de données de démonstration en production.

## Commandes

Scripts dans `deploy/scripts/` :

```bash
# Développement (depuis /root/projet/calenda)
deploy/scripts/app.sh start      # stack dev (127.0.0.1:3000/4000)
deploy/scripts/app.sh stop
deploy/scripts/app.sh rebuild    # reconstruire + redémarrer
deploy/scripts/app.sh logs back  # logs (back|front|...)
deploy/scripts/app.sh ps
deploy/scripts/app.sh migrate    # migrations TypeORM (calenda_dev)
deploy/scripts/app.sh shell back

# Infra (mutualisée tous projets)
deploy/scripts/infra.sh up       # nginx, postgres, pgbackup, certbot
deploy/scripts/infra.sh logs nginx

# Base de données
deploy/scripts/db-backup.sh [base]          # sauvegarde manuelle
deploy/scripts/db-restore.sh <fichier.dump> # restauration (confirmation requise)
deploy/scripts/db-create.sh <base> <user> <pass>  # nouvelle base (futurs projets)
deploy/scripts/create-admin.sh              # créer un admin sur une stack

# TLS
deploy/scripts/init-letsencrypt.sh <domaine...>   # certificat initial
# renouvellement : cron /etc/cron.d/calenda-certbot (quotidien)
```

## Réseaux Docker (partagés entre projets)

| Réseau   | Rôle                                                       |
|----------|------------------------------------------------------------|
| `proxy`  | nginx ↔ containers exposés (non interne : requis pour publier des ports) |
| `db`     | postgres ↔ backends (interne)                              |
| `calenda*` | interne à chaque stack (front ↔ back)                    |

> ⚠️ Un conteneur uniquement sur des réseaux `internal: true` **ne peut pas
> publier de ports** (Docker ignore silencieusement le binding). Toute stack
> devant exposer `127.0.0.1:xxxx` doit garder au moins un réseau non-interne.

## Secrets et environnement

Variables dans des fichiers `.env` **non versionnés** (gitignored) :

| Fichier                        | Rôle                                                        |
|--------------------------------|-------------------------------------------------------------|
| `deploy/infra/.env`            | `POSTGRES_PASSWORD`, identifiants des bases, email LE       |
| `/srv/calenda/.env.back`       | prod : `DB_*`, `JWT_SECRET`, `CORS_ORIGIN`, `SMTP_*`, `CAPTCHA_MODE`, `TURNSTILE_SECRET_KEY` |
| `/srv/calenda/.env.front`      | prod : `API_BASE_URL` (URL interne pour le SSR)             |
| `calenda-back/.env`            | dev : mêmes clés + `SEED_ADMIN_*`                           |
| `calenda-front/.env`           | dev : `API_BASE_URL=http://calenda-dev-back:3000/api`       |

Exemples documentés : `deploy/prod/.env.back.example`,
`deploy/prod/.env.front.example`, `calenda-back/.env.example`,
`calenda-front/.env.example`. Secrets générés par `openssl rand` — jamais
commités.

## Base de données

- PostgreSQL 17 mutualisé (`infra-postgres`, alias réseau `postgres`),
  **aucun port publié** — joignable uniquement via le réseau interne `db`.
- Une base dédiée par environnement/projet + utilisateur limité à sa base.
- **Migrations TypeORM** : `calenda-back/src/migrations/`, appliquées au boot
  (`DB_RUN_MIGRATIONS=true`). `DB_SYNCHRONIZE=false` partout en déploiement.
- Nouvelle migration après changement d'entité (depuis le workspace) :
  ```bash
  docker compose run --rm --no-deps --user root \
    -v $PWD/calenda-back/src/migrations:/out calenda-back:dev \
    sh -c "npx typeorm migration:generate /out/<Nom> -d dist/data-source.js"
  # puis commit + rebuild
  ```

## HTTPS / certificats

- Let's Encrypt via `certbot/certbot` (webroot `/var/www/certbot`).
- Lineage `calendago.fr` couvrant `calendago.fr` + `www.calendago.fr`.
- www → apex : `301` ; HTTP → HTTPS : `301` ; HSTS actif.
- Renouvellement : cron `/etc/cron.d/calenda-certbot` → `certbot-renew.sh`.

## Sauvegardes

- `infra-pgbackup` dump **toutes** les bases applicatives chaque jour
  (`pg_dump -Fc`) vers `/srv/backups/postgres/<base>/`, rétention 14 j.
- Volumes uploads archivés quotidiennement vers `/srv/backups/uploads/`.
- Restauration : `deploy/scripts/db-restore.sh <fichier.dump>`.
- Externalisation future : synchroniser `/srv/backups/` vers un stockage
  distant (rclone/S3) — point d'extension prévu.

## Ajouter un projet sur ce VPS

1. `deploy/scripts/db-create.sh <base> <user> <pass>` — base dédiée.
2. Repo du projet → `docker-compose.yml` propre, services sur les réseaux
   `proxy` (exposition) et `db` (base), sans port publié, noms de conteneurs
   préfixés (`<projet>-back`, ...).
3. Nouveau vhost `deploy/infra/nginx/conf.d/<projet>.conf` + reload nginx.
4. `init-letsencrypt.sh <domaine>` pour le certificat.

## Sécurité

- UFW actif : seuls 22/80/443 ouverts ; Postgres et apps non publiés.
- Production publique et indexable ; le dev n'est joignable qu'en localhost.
- CORS restreint via `CORS_ORIGIN=https://calendago.fr` ; JWT Bearer.
- Captcha Turnstile : `CAPTCHA_MODE=turnstile` + `TURNSTILE_SECRET_KEY` en prod
  (site key publique dans `environment.prod.ts`).
- SSH : `PermitRootLogin yes` + mot de passe — durcissement recommandé
  (clé uniquement, désactivation du mot de passe).

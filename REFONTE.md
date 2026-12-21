# Calenda Event — interface mobile

Cette archive comprend le front Angular, le serveur NestJS et une démo isolée. Les migrations sont inchangées.

## Démarrage

Dans calenda-front, lancer `npm ci`, puis `npm start`. Conserver le serveur NestJS et la base de données habituels. Le front cible toujours `http://localhost:3000/api` dans src/app/app.config.ts. Pour une installation distante, configurer l’adresse de l’API accessible depuis le navigateur et le serveur SSR.

## Contrôles

- `npm run build` compile le navigateur et le serveur Angular. Les seuils d’avertissement de taille et l’avertissement CommonJS de Quill restent présents.
- `npm test -- --watch=false` vérifie les accès de la barre de navigation et l’ouverture et la fermeture du menu.
- Les contrôles visuels de l’aperçu utilisent des exemples locaux. Vérifier la connexion, la création et la validation avec la base de recette avant une mise en production.

## Changements

Les styles globaux se trouvent dans src/styles.scss. La navigation est dans src/app/layout, les vues principales dans src/app/pages/home et src/app/pages/calendar. Les nouveaux libellés de navigation et d’accueil existent dans les cinq traductions. Le thème jour utilise la photographie miroir.jpeg et le thème nuit une illustration générée de Martigues.

Sur petit écran, la semaine défile horizontalement. Chaque demi-heure conserve au moins 22 pixels de haut et la grille défile verticalement. Le placement, les priorités, les règles de fusion des événements et les formulaires métier restent ceux du projet initial.

## Démo privée sans serveur métier

Avec Node 24, exécuter depuis le dossier calenda-main décompressé :

```sh
cd calenda-front
npm ci
cd ..
node demo.cjs
```

Ouvrir http://localhost:4300/#/events/1 et cliquer sur « Test admin ». Sept groupes sont répartis sur six événements. Les modifications restent dans le stockage de session de l’onglet. Pour repartir de zéro, effacer la clé preview du sessionStorage puis recharger. Les fichiers apercu sont copiés uniquement dans une copie temporaire de l’application. Ne pas les déployer avec le service de production.

La page /#/admin/pending-events donne accès à Merge → Automatisation. Les réglages sont une maquette, sans enregistrement ni appel à un service IA. Le scan classique de la démo renvoie des compteurs nuls.

## Import Martigues

Dans le vrai serveur NestJS, chaque scan renouvelle les fiches. Appliquer peut réutiliser une fois chaque résultat pendant dix minutes sur la même instance (200 entrées maximum, 32 Kio par fiche). Une entrée manquante ou expirée est téléchargée à nouveau. Les contrôles de date et de doublons restent actifs. En cas de suppressions proposées par le scan, vérifier la liste avant de confirmer, surtout si le scan ne couvrait que quelques pages. Tester dans calenda-back avec npm test -- --runInBand preview-cache après installation.

## Préparation du VPS

Déployer calenda-front et calenda-back depuis un dépôt privé. Adapter l’URL d’API avant compilation et configurer les variables du serveur hors du dépôt. Prévoir un reverse proxy Nginx pour /api et /uploads vers NestJS, et le reste vers Angular SSR. Conserver les volumes de PostgreSQL et uploads, sauvegarder puis tester sur un environnement de recette. Vérifier les migrations et les parcours de connexion, d’ajout et d’import avant de basculer le domaine. Aucun accès au VPS ou secret de production n’est requis pour la démo.

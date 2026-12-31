# Sécurité d'ArchiTor

## Signaler une faille

Utilisez l'onglet **Security** du dépôt, puis « Report a vulnerability ». N'ouvrez pas de ticket public. Indiquez la page, le fichier ou le lien utilisé, et ce qui se passe.

## Ce que le site protège

ArchiTor n'a ni compte, ni serveur, ni base de données : les projets restent dans l'appareil. L'attaque réaliste est donc un **fichier, un lien ou un code QR piégé** envoyé à l'utilisateur.

| Attaque | Protection | Essai |
| --- | --- | --- |
| Code caché dans un projet, un schéma ou une baie | Tout passe par `js/safe.js`, l'affichage échappe les textes, la politique de contenu refuse tout script étranger | `tests/attaques.cjs` |
| Ligne ajoutée à une configuration ou à un script produit par le site | Un champ d'une ligne reste sur une ligne, un choix reste dans sa liste | `tests/attaques.cjs` |
| Formule dans un export pour tableur | `neutre()` dans `js/util.js` | `tests/securite.test.mjs` |
| Fichier compressé ou XML qui remplit la mémoire | Tailles limitées, `DOCTYPE` et `ENTITY` refusés | `tests/securite.test.mjs` |
| Code de liaison piégé entre deux appareils | Adresses du réseau local seulement, accord demandé avant tout envoi | `tests/securite-navigateur.cjs` |
| Site affiché dans la page de quelqu'un d'autre | Refus au démarrage, plus `frame-ancestors` sur un vrai hébergement | `tests/securite-navigateur.cjs` |
| Cache hors ligne empoisonné | Seule la page d'accueil peut remplacer l'accueil gardé | `tests/securite-navigateur.cjs` |
| Action GitHub modifiée par un tiers | Actions figées par empreinte, clé de signature réservée à la branche `main` | `tests/securite.test.mjs` |

## Mettre le site sur son propre hébergement

1. Copiez les fichiers du dépôt, sans `.git`, `android`, `tests`, `tools` ni `serveur`.
2. Activez HTTPS. Sans HTTPS, ni la caméra, ni le mode hors ligne, ni le coffre ne marchent.
3. Prenez le fichier de votre hébergeur : `.htaccess` (Apache), `serveur/nginx.conf` (nginx) ou `_headers` (Netlify, Cloudflare Pages).
4. Vérifiez : `node tests/securite-navigateur.cjs https://votre-site/`.

Les liens de partage suivent l'adresse du site. Pour l'application Android, changez aussi `SITE` dans `js/pages/partage.js` et l'adresse dans `MainActivity.java` et `AndroidManifest.xml`.

## Plans écrits par une IA et connecteur

- Un plan collé, importé ou reçu par un lien n'est jamais ouvert tout seul : il est contrôlé, montré, puis la personne choisit. Il passe ensuite par `js/safe.js`, comme tout fichier.
- Un lien de plan ne se déploie pas au-delà de 2 Mo. Le plan est après le « # » : il n'est pas envoyé au serveur du site.
- Le connecteur n'enregistre rien, ne lit aucun fichier et n'appelle aucun service. En ligne, il limite la taille et le nombre des demandes et refuse les pages web non autorisées. Il ne demande pas de compte : ne lui ajoutez aucune donnée privée.

## Découverte du réseau

- Un site web ne peut pas regarder un réseau local. La personne lance elle-même un programme affiché en entier, puis colle son résultat ; l'application Android le fait seule.
- Deux confirmations à chaque usage, la seconde en rouge avec une case à cocher. Rien n'est mémorisé.
- 1 024 adresses au plus, une liste fixe de ports, aucune connexion à un compte, aucun mot de passe essayé, rien n'est écrit sur le disque.
- Le résultat collé est traité comme une donnée hostile : taille limitée, adresses, noms et ports contrôlés un par un (`js/topo/decouverte.js`, puis `js/safe.js`).

## Limites connues

- Sur GitHub Pages, tous les sites d'un même compte partagent la même adresse, donc le même stockage : une faille dans un autre site du compte pourrait lire les projets d'ArchiTor. Un domaine à part règle ce point.
- GitHub Pages ne permet pas d'ajouter les en-têtes ci-dessus.
- Les projets sont enregistrés sans chiffrement dans le navigateur. Le fichier « coffre », lui, est chiffré (AES-256-GCM, 600 000 tours de PBKDF2).
- Aucun essai ne prouve l'absence de faille. Si des comptes ou un serveur sont ajoutés un jour, il faudra un nouvel audit.

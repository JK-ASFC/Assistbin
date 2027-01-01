# ArchiTor

Site statique pour concevoir des plans en 2D et en 3D, en quatre espaces indépendants : Bâtiment, Sécurité, Réseau et Audiovisuel. Un atelier d'électronique complète l'ensemble. Le dépôt, l'adresse et l'identifiant Android gardent l'ancien nom, Assistbin, pour ne rien casser chez les personnes déjà équipées.

En ligne : https://jk-asfc.github.io/Assistbin/

## Lancer en local

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Aucune compilation.

## Contrôles

```
node --test tests/*.test.mjs                 # calculs, simulation, boîtiers, fichiers chiffrés
node tests/navigateurs.cjs chromium          # ouvre chaque page et chaque outil (il faut Playwright)
```

GitHub les relance à chaque modification (`.github/workflows/controles.yml`), avec Chrome, Firefox, Safari, un iPhone, un Android et un vieux téléphone lent simulés. Un nouvel outil de calcul doit avoir sa formule et sa source dans `js/formules.js`.

## Application Android

`android/` contient l'application : le site entier est copié dedans à la construction, elle fonctionne donc sans Internet. `MainActivity.java` relie la page au téléphone (fichiers, caméra, micro, partage, liens et codes QR), `Telemetre.java` parle aux télémètres laser Bluetooth. Côté page, tout passe par `js/natif.js` et `window.AssistbinNatif`.

`.github/workflows/android.yml` construit `architor.apk`, l'essaie sur un téléphone virtuel et, sur `main`, le publie dans les Releases.

**Clé de signature.** Android refuse une mise à jour signée avec une autre clé. Créez la vôtre une seule fois, sur votre ordinateur, et gardez-la en lieu sûr :

```
keytool -genkeypair -keystore assistbin.jks -alias assistbin -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 assistbin.jks
```

Dans GitHub, Settings, Secrets and variables, Actions, ajoutez `ANDROID_CLE_BASE64` (le long texte obtenu) et `ANDROID_CLE_MOT_DE_PASSE`. Sans eux, une clé d'essai provisoire est utilisée : il faudra peut-être désinstaller l'application avant une mise à jour, donc exporter ses projets d'abord. Ne mettez jamais la clé dans le dépôt.

## Import et export

- Import : image, PDF, SVG, DXF, IFC, Sweet Home 3D (.sh3d), projet JSON
- Export : PDF à l'échelle, PNG, SVG, DXF, IFC4, SH3D, GLB, OBJ, STL, STEP (cartes et boîtiers), jeu d'import NetBox, phpIPAM, Ansible, GNS3, EVE-NG, draw.io, partage WhatsApp. La page `#/formats` tient la liste à jour
- Le DWG et le SKP sont des formats propriétaires : passer par DXF ou IFC

## Plans écrits par une IA

- `js/ia/format.js` : le format « plan ArchiTor » (mètres, noms de pièces, murs nord, est, sud, ouest), ses consignes, son contrôle. Sans dépendance.
- `js/ia/catalogue.js` : les clés acceptées, tirées des vrais catalogues. `js/ia/composer.js` : du plan au projet, et l'inverse. `js/pages/ia.js` : la page `#/ia`.
- `tools/ia/serveur.mjs` : le connecteur MCP (ordinateur ou HTTPS). **Après un changement de catalogue ou de format, lancez `node tools/connecteur.mjs`** : il refait le dossier `ia/` et `llms.txt`, qu'un essai compare au catalogue.
- Hébergement du connecteur : `HOTE=127.0.0.1 PORT=8787 node ia/architor-mcp.mjs --http`, derrière un serveur web en HTTPS. Réglages : `ARCHITOR_SITE` (adresse du site), `ARCHITOR_ADRESSE` (adresse publique du connecteur), `ARCHITOR_ORIGINES` (pages web autorisées, séparées par des virgules), `ARCHITOR_PROXY=1` si le serveur web transmet l'adresse du visiteur.

## Outils et annotations

Chaque onglet a une page « Outils » (`#/onglet/outils`). Un outil est une ligne `tool(onglet, id, titre, description, champs, calcul)` dans `js/tools/` : le calcul renvoie des blocs (tableau, liste, dessin, code) que `js/outils.js` affiche en échappant tout le texte. Les réponses vont dans `projet.tools[id]`. Un dernier argument facultatif `{g,w,e,v,f}` donne le groupe, le texte « À quoi ça sert », un exemple, les valeurs que le bouton « Charger cet exemple » remplit et les formules avec leur source.

L’onglet Vidéo s’appuie sur `js/cam.js` (ce que chaque caméra voit, note de protection, placement) et `js/studio.js` (images simulées en 3D).

Les annotations du plan (terrain, réseaux, notes, photos, état des murs, zones de détection) sont dans `niveau.ann` et décrites par `ANN` dans `js/ann.js`. Un nouveau champ de projet doit être ajouté à `js/safe.js`, sinon il est retiré au chargement.

## Organisation

- `js/volants.js` : objets 3D animés de l'accueil et des pages d'espace. Après un changement, `node tools/accueil3d.cjs` refait les images fixes de `img/accueil`, montrées en attendant la 3D ou à sa place
- `js/espaces.js`, `js/pages/accueil.js` : espaces et accueil ; `js/pages/legal.js` : mentions légales, CGU, RGPD, risques cyber, à revoir à chaque changement d'hébergeur
- `js/modeles.js` : modèles 3D, une ligne chacun ; `js/objets3d.js` : appareils en 3D ; `js/toits.js`, `js/finitions.js`, `js/textures.js` : toits, façades, sols, matières
- `js/salle.js` : forme, murs, ouvertures et meubles de la salle de cinéma ; `js/pages/salle.js` : son éditeur ; `js/conseil.js` : choix de l’écran et du son selon la pièce, l’usage, la lumière et le budget
- `js/essais/`, `js/pages/essais.js` : images calculées jusqu’à la 16K, sons du 2.1 au 7.1.4 ; les vidéos de `essais/` sont refaites par `node tools/videos.cjs 4K|8K 0 144 essais/video-4k.mp4`
- `js/maison.js`, `js/pages/maison.js` : pose d'un schéma réseau ou d'une salle de cinéma dans la maison ; `js/topo/ipam.js` : échanges avec les IPAM
- `js/plan.js` : éditeur de plan, champs de vision, câblage
- `js/logic.js` : propositions d'implantation, circuits et tableau NF C 15-100, nomenclatures
- `js/struct.js`, `js/solids.js` : murs courbes, escaliers, poutres, mobilier et volumes 3D
- `js/io.js` : tous les imports et exports
- `js/fluide.js` : formules d’eau, d’évacuation, de chaleur, d’air et de pluie, sans lien avec l’écran, contrôlées par `tests/`
- `js/reseaux.js`, `js/pages/murs.js` : réseaux cachés, conflits entre métiers, couches, chronologie, photo de mur et réalité augmentée
- `js/pages/partage.js`, `js/coffre.js`, `js/pair.js`, `js/comparer.js` : fichier chiffré, lecture seule et remarques, liaison directe entre deux appareils, comparaison de versions, codes QR, carnet de la maison
- `js/archi.js`, `js/tools/archi.js`, `js/pages/archi.js` : onglet Architecte (mission, permis, quantités, entreprise, résidence, chantier)
- `js/dangers.js` : dangers entre métiers et clarté du plan ; `js/simul.js`, `js/tools/archi2.js` : simulations ; `js/data/materiaux.js` : matériaux
- `js/tools/pro.js` : outils d'entreprise, de résidence et d'immeuble, onglet par onglet (contrôlés par `tests/pro.test.mjs`)
- `js/pages/isol.js`, `js/tools/isol.js` : onglet Isolation (coupe de la maison, épaisseurs, choix, dangers, bruit) ; `js/data/repertoire.js` : répertoire des normes, avec la source de chaque liste
- `js/poche.js` : outil de poche (ajout par menus déroulants, plein écran, réglages à portée de pouce, déplacement au centimètre), pour le plan, les implantations et les schémas
- `js/pages/topo.js`, `js/pages/topolog.js`, `js/pages/topo-bas.js` (tableau de bord sous le schéma), `js/tools/topo.js` : onglet Réseau (éditeur de schémas physiques et logiques, équipements, liaisons, 16 outils)
- `js/topo/catalogue.js` : équipements et liaisons, une ligne chacun ; `js/topo/modele.js` : modèles personnels et vues ; `js/topo/dessin.js` : dessin
- `js/topo/routage.js` : adresses IPv4 et IPv6, VLAN, VRF, tables de routage, chemin d'un paquet, budget optique. Les tables sont calculées par un modèle simplifié (OSPF, IS-IS et BGP réduits à des coûts), pas relevées sur du matériel
- `js/topo/conseils.js` : conseils et configurations Cisco IOS, Junos, FRRouting et FortiOS, à relire avant usage
- `js/topo/echange.js`, `js/topo/pkt.js` : lecture de GNS3, EVE-NG, Packet Tracer et configurations Cisco, écriture GNS3 et EVE-NG. Les mots de passe trouvés ne sont jamais gardés, les activités `.pka` sont refusées
- `js/topo/operateur.js` : générateur de réseau d'opérateur
- `js/topo/services.js` : services, nuages, systèmes et logiciels, une ligne chacun ; `js/topo/logos.js` : leurs logos, produits par `node tools/logos.mjs <simple-icons> <simple-icons 9>` (Simple Icons, CC0 ; les marques restent à leurs propriétaires)
- `js/topo/oui.js` : fabricants d'après l'adresse MAC, produit par `node tools/oui.mjs <oui-data/index.json>`
- `js/topo/decouverte.js` : lecture du résultat d'une découverte et schéma ; `js/topo/programmes.js` : programmes PowerShell et Python que la personne lance elle-même ; `Decouverte.java` : la même chose dans l'application Android. Toujours après deux confirmations (`js/pages/topo-plus.js`)
- `js/topo/hyperviseur.js` : schéma d'un hyperviseur et de ses services
- `js/pages/atelier.js`, `js/topo/atelier/` : l'Atelier, 139 outils qui lisent et modifient le schéma ouvert, un fichier par thème. Un outil = un appel `at(groupe, clé, titre, phrase, champs, calcul)`, sans accès à la page
- `js/pages/topo-edit.js`, `js/topo/edition.js` : gestes de l'éditeur (copier, aimant, croquis, blocs, présentation, code QR, fiche) ; `js/topo/vue3d.js` : le schéma en volume, par étages ou par sites
- `js/topo/exemples2.js` : exemples de téléphonie (du Minitel à la voix IP) et de lieux ; `js/topo/lexique.js` : mots français et anglais ; `js/topo/batir.js` : schéma d'après un questionnaire ; `js/topo/versions.js` : versions et différences
- `js/topo/visio.js`, `js/topo/texte.js`, `js/topo/tableur.js`, `js/topo/yaml.js`, `js/topo/lirecfg.js`, `js/topo/lectures.js`, `js/topo/conteneurs.js`, `js/topo/nuages.js`, `js/topo/supervision.js` : échanges avec Visio, draw.io, Mermaid, PlantUML, containerlab, tableurs, configurations, tables de switchs, Docker, Kubernetes, nuages et supervision. Contrôlés par `tests/atelier.test.mjs`, l'écran par `tests/atelier.cjs [dossier de captures]`
- `js/clic.js` : menu du clic droit et de l'appui long, sur tous les plans ; `js/flux.js` : points animés le long des câbles
- `js/topo/catalogue.js` : une ligne par équipement ou par liaison, à compléter librement ; `js/topo/glyphes.js` : pictogrammes ; `js/topo/modele.js` : vues, chemin, panne et contrôles, sans lien avec l’écran ; `js/topo/dessin.js` : dessin et exports ; `js/topo/exemples.js` : schémas d’exemple. Contrôlés par `tests/topo.test.mjs`
- `js/niveau.js` : mode Simple ou Expert
- `js/laser.js` : télémètres Bluetooth
- `js/fluplan.js` : les mêmes calculs appliqués au plan (tracés, débits, pertes par pièce)
- `js/data/normes.js`, `js/conform.js` : textes et contrôles automatiques
- `js/data/diy.js` : mode Système D et services auto-hébergés
- `js/pages/` : un fichier par onglet (`trade.js` regroupe vidéo, alarme, électricité et Home Assistant)
- `js/data/catalog.js` : produits et prix indicatifs, à compléter librement
- `js/data/rack-devices.json` et `img/rack/` : équipements réseau et photos avant/arrière

## Sources

Photos et caractéristiques des équipements réseau : [NetBox Device Type Library](https://github.com/netbox-community/devicetype-library), licence CC0. Bibliothèques incluses : three.js (MIT), PDF.js (Apache 2.0), jsPDF, svg2pdf.js, fflate et dxf-parser (MIT), web-ifc (MPL 2.0), police Archivo (OFL).

Les prix sont indicatifs. Les études électriques doivent être validées par un professionnel qualifié et le Consuel.

## Projets, hors ligne et publication

- Les projets et leurs 15 dernières versions sont dans IndexedDB (`js/projects.js`). Une copie du projet ouvert reste dans localStorage en secours.
- `js/routes.js` calcule les chemins de câbles, `js/net.js` le plan réseau et les configurations, `js/camview.js` l'image des caméras.
- Le mode hors ligne tient dans `sw.js`. **Avant chaque publication, lancez `python3 tools/hors-ligne.py`** : il met à jour la liste des fichiers gardés.
- Les prix du catalogue sont des ordres de grandeur. En les révisant, changez `PDATE` dans `js/data/catalog.js`.

## Sécurité

- Aucun compte, aucun serveur, aucun traceur : le projet reste dans le navigateur.
- `js/safe.js` vérifie tout projet ou toute baie avant utilisation (clés, nombres, textes, images, types). Un nouveau champ du projet doit y être ajouté, sinon il est retiré au chargement.
- Une politique de sécurité du contenu (dans `index.html`) interdit les scripts étrangers au site et tout envoi vers un autre domaine.
- Le site refuse de s'afficher dans une autre page. La taille des fichiers importés est limitée.
- Les bibliothèques sont hébergées dans `vendor/` : jsPDF 4.2.1, PDF.js 4.10.38, three.js r170, qrcode.js, jsQR (Apache 2.0), fflate, dxf-parser, web-ifc, svg2pdf. Contrôlez-les de temps en temps avec `npm audit` (dernier contrôle : 30/12/2026, aucune faille connue).

- `tests/attaques.cjs` remplit chaque champ d'un projet de code piégé puis parcourt tout le site ; `tests/securite.test.mjs` et `tests/securite-navigateur.cjs` couvrent le reste.
- Hébergement hors de GitHub Pages : `.htaccess`, `serveur/nginx.conf` et `_headers` contiennent les en-têtes à activer.

Le détail, les limites et la façon de signaler une faille sont dans [SECURITY.md](SECURITY.md).

## Électronique

`#/electro` va du schéma à la carte : `js/symtron.js` (composants, montages types), `js/spice.js` (simulation), `js/fp.js` (empreintes), `js/pcb.js` (placement, routage, contrôle, Gerber, KiCad), `js/pcbview.js` (dessin et 3D), `js/fiche.js` (fiche technique A4), `js/pages/electro.js` et `electro2.js` (pages), `js/montages.js` (bibliothèque de circuits), `js/scope.js` (oscilloscope), `js/firmware.js` (programmes Arduino et ESPHome), `js/boitier.js` et `js/step.js` (boîtier, STL et STEP).

Limites : modèles de simulation simplifiés, empreintes à vérifier avec la fiche du fabricant. En STEP et dans le boîtier, les composants sont des volumes simples. Les fichiers Gerber et KiCad n'ont été relus que par les outils du site.

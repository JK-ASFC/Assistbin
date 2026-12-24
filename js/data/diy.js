/* Mode Système D : ce que l'on a déjà, ce que l'on peut en faire */
export const STOCK={
'Ordinateurs':{portable:'Vieil ordinateur portable',fixe:'Vieil ordinateur fixe',rpi:'Raspberry Pi',box_tv:'Clé ou box TV Android',nasv:'Ancien NAS',ddur:'Disque dur ou SSD de récupération',usb:'Clé USB de 16 Go ou plus'},
'Téléphones et caméras':{tel:'Ancien smartphone',tablette:'Ancienne tablette',webcam:'Webcam USB',camip:'Vieille caméra IP',babyphone:'Babyphone vidéo'},
'Son et image':{tv:'Téléviseur',ecranpc:'Écran d’ordinateur',proj:'Vieux vidéoprojecteur',hifi:'Chaîne hi-fi ou ampli stéréo',enceintes:'Enceintes passives',barre:'Barre de son ou enceinte Bluetooth',ampliav:'Ancien ampli home cinéma',drap:'Drap blanc ou mur lisse',manette:'Télécommande ou manette'},
'Réseau':{routeur:'Ancien routeur ou box',switchr:'Petit switch',cable:'Câbles réseau',cpl:'Boîtiers CPL'},
'Atelier':{bois:'Tasseaux ou planches',laine:'Laine de roche ou vieilles couettes',meuble:'Meuble ou caisson inutilisé',palette:'Palettes',imprim:'Imprimante 3D',esp:'Cartes ESP32 ou ESP8266',outils:'Perceuse et tournevis'}};
/* need : liste de groupes, un objet par groupe suffit. extra : [nom, prix neuf]. save : prix neuf évité */
export const IDEAS=[
{id:'ha-portable',tr:'ha',t:'Serveur Home Assistant sur un vieux portable',need:[['portable','fixe'],['usb']],extra:[['Clé Zigbee Sonoff ZBDongle-E',20]],save:179,lv:2,tm:'1 h 30',how:['Sauvegardez les données : le disque sera effacé.','Vérifiez que la machine est en 64 bits et démarre en UEFI, avec 4 Go de mémoire si possible.','Démarrez sur une clé Ubuntu, puis écrivez l’image Home Assistant OS « Generic x86-64 » sur le disque interne en suivant le guide officiel.','Branchez le portable en Ethernet, attendez 10 minutes, ouvrez http://homeassistant.local:8123.','Dans le BIOS, désactivez le Secure Boot et activez le redémarrage après coupure si l’option existe.'],lim:'Sans UEFI, passez par Debian et Docker : l’onglet Hébergement prépare tout.',warn:'Une vieille batterie branchée en permanence peut gonfler. Limitez la charge à 60 ou 80 % dans le BIOS, ou retirez-la si elle est amovible. Batterie gonflée : on arrête tout et on la porte en déchetterie.',url:'https://www.home-assistant.io/installation/x86-64'},
{id:'kodi-portable',tr:'cinema',t:'Lecteur home cinéma avec un vieux portable',need:[['portable','fixe','rpi'],['tv','proj','ecranpc']],extra:[['Câble HDMI',10],['Télécommande air mouse',18]],save:180,lv:1,tm:'1 h',how:['Installez LibreELEC (démarre directement sur Kodi) ou Debian avec Kodi.','Reliez l’HDMI au téléviseur et activez le passage audio vers l’ampli si vous en avez un.','Ajoutez vos dossiers de films, ou connectez-vous à un serveur Jellyfin.','Posez le portable fermé derrière le téléviseur, à la verticale, grilles dégagées.'],lim:'Avant 2015, beaucoup de portables ne décodent pas le 4K HEVC : restez en 1080p. Netflix et autres services sont limités en qualité hors appareils certifiés.'},
{id:'son-recup',tr:'cinema',t:'Home cinéma avec une vieille chaîne hi-fi',need:[['hifi','ampliav'],['enceintes'],['tv','proj','ecranpc']],extra:[['Convertisseur optique vers RCA',15],['Câble d’enceinte 10 m',12]],save:450,lv:1,tm:'45 min',how:['Sortie optique du téléviseur vers le convertisseur, puis vers une entrée AUX de l’ampli (jamais PHONO).','Réglez le téléviseur en sortie PCM stéréo.','Placez les enceintes à 30° de chaque côté, tweeters à hauteur d’oreille.','Avec un ampli home cinéma et deux petites enceintes de plus, vous passez en 4.0.'],lim:'Stéréo seulement avec une chaîne hi-fi, ce qui bat déjà la plupart des téléviseurs.',warn:'N’ouvrez pas un ampli : ses condensateurs restent chargés après débranchement.'},
{id:'ecran-diy',tr:'cinema',t:'Écran de projection fait maison',need:[['bois'],['proj'],['drap','outils']],extra:[['Toile occultante blanche 3 m',35],['Agrafes et équerres',12]],save:350,lv:2,tm:'3 h',how:['Assemblez un cadre au format 16:9 avec une traverse au milieu.','Tendez la toile en agrafant du centre vers les coins.','Peignez un bord noir mat de 6 cm : le contraste paraît nettement meilleur.','Un mur bien lisse peint en blanc mat fonctionne aussi.'],lim:'Un drap laisse passer la lumière : doublez-le.'},
{id:'panneaux-diy',tr:'cinema',t:'Panneaux acoustiques en récup',need:[['bois','palette'],['laine']],extra:[['Tissu respirant 6 m²',30],['Fixations murales',10]],save:500,lv:2,tm:'4 h pour 6 panneaux',how:['Cadres de 60 × 120 cm, profondeur 10 cm.','Remplissez de laine minérale rigide, ou de couettes pliées si vous n’avez rien d’autre (moins efficace dans les basses).','Enfermez la laine dans un voile, puis tendez le tissu.','Commencez par les premières réflexions sur les côtés, puis les angles.'],lim:'Les couettes n’absorbent presque pas sous 250 Hz.',warn:'Masque, gants et manches longues avec la laine minérale. Gardez tout tissu loin des spots et des chauffages.'},
{id:'barre-ht',tr:'cinema',t:'Petit salon avec une barre de son existante',need:[['barre'],['tv','proj','ecranpc']],extra:[],save:200,lv:1,tm:'20 min',how:['Préférez l’HDMI ARC ou l’optique au Bluetooth, qui décale le son de l’image.','Collez la barre au bord du meuble, sans obstacle devant.','Activez le mode nuit pour des dialogues audibles à bas volume.']},
{id:'tel-cam',tr:'video',t:'Ancien smartphone en caméra intérieure',need:[['tel','tablette']],extra:[['Support et chargeur fixe',12]],save:75,lv:1,tm:'20 min',how:['Réinitialisez le téléphone, sans compte personnel ni carte SIM.','Installez une application de caméra IP (IP Webcam sur Android, par exemple) qui diffuse en RTSP ou MJPEG sur votre réseau.','Ajoutez l’adresse du flux dans Frigate, Home Assistant ou un enregistreur compatible.','Bloquez l’accès du téléphone à Internet dans votre box.'],lim:'Intérieur seulement, pas de vision de nuit sans lampe.',warn:'Même risque de batterie que pour un portable : ventilez, et passez l’alimentation par une prise programmée quelques heures par jour.'},
{id:'frigate-pc',tr:'video',t:'Enregistreur vidéo sur un vieux PC',need:[['fixe','portable'],['ddur']],extra:[],save:260,lv:3,tm:'2 h',how:['Installez Debian et Docker, puis Frigate depuis l’onglet Hébergement.','Comptez 4 à 6 caméras sur un processeur Intel de 6e génération ou plus récent, grâce à son décodage vidéo intégré.','Enregistrez sur un disque séparé du système.','Ajoutez un accélérateur Google Coral ou utilisez OpenVINO pour la détection des personnes.'],lim:'Un disque de récupération peut lâcher : contrôlez son état SMART avant.'},
{id:'webcam-sonn',tr:'video',t:'Judas numérique avec une webcam',need:[['webcam'],['rpi','portable','fixe']],extra:[],save:90,lv:2,tm:'1 h',how:['Branchez la webcam au serveur et lancez go2rtc, déjà inclus dans Frigate.','Placez-la derrière une vitre ou à l’intérieur, orientée vers votre entrée.','Recevez une image sur Home Assistant à chaque mouvement.'],lim:'Câble USB de 5 m au plus sans répéteur.'},
{id:'camip-old',tr:'video',t:'Réutiliser une vieille caméra IP',need:[['camip']],extra:[],save:60,lv:2,tm:'30 min',how:['Cherchez son adresse RTSP ou activez ONVIF dans ses réglages.','Changez le mot de passe d’usine et mettez à jour son logiciel.','Isolez-la sur un réseau sans accès à Internet.'],warn:'Un modèle sans mise à jour depuis des années ne doit jamais être joignable depuis Internet.'},
{id:'alarme-ha',tr:'alarme',t:'Alarme maison avec Alarmo et capteurs Zigbee',need:[['portable','fixe','rpi']],extra:[['6 contacts d’ouverture Zigbee',72],['2 détecteurs de mouvement',24],['Sirène Zigbee',30],['Clé Zigbee',20]],save:550,lv:2,tm:'2 h',how:['Installez Home Assistant, puis l’extension Alarmo.','Un contact par porte et fenêtre du rez-de-chaussée, deux détecteurs de mouvement.','Utilisez une vieille tablette comme clavier d’entrée.','Prévoyez un onduleur, même petit, pour le serveur et la box.'],lim:'Non certifiée : l’assurance peut la refuser. Sans carte SIM, elle dépend de votre box.',warn:'Le détecteur de fumée reste un vrai appareil NF EN 14604 neuf. On ne le bricole pas et on ne le récupère pas.'},
{id:'tablette-mur',tr:'ha',t:'Écran mural de commande avec une tablette',need:[['tablette','tel']],extra:[['Cadre mural ou support magnétique',18]],save:210,lv:1,tm:'1 h',how:['Installez l’application Home Assistant ou Fully Kiosk Browser.','Créez une page simple : lumières, volets, alarme, caméra d’entrée.','Allumage de l’écran par détection de présence.','Pilotez la charge par une prise connectée : marche à 30 %, arrêt à 70 %.'],warn:'N’encastrez pas une tablette sans ventilation à cause de la batterie.'},
{id:'esp-capteurs',tr:'ha',t:'Capteurs maison avec ESPHome',need:[['esp'],['portable','fixe','rpi']],extra:[['Capteurs température, présence et luminosité',25]],save:150,lv:3,tm:'2 h',how:['Installez ESPHome dans Home Assistant.','Branchez un BME280 pour température et humidité, ou un LD2410 pour la présence.','Alimentez en USB 5 V et imprimez un boîtier.'],warn:'Basse tension uniquement. Tout module en 230 V doit être un produit fini marqué CE.'},
{id:'ap-routeur',tr:'rack',t:'Ancien routeur en borne Wi-Fi ou en switch',need:[['routeur']],extra:[],save:95,lv:2,tm:'30 min',how:['Désactivez son serveur DHCP et donnez-lui une adresse libre de votre réseau.','Reliez la box à un port LAN du routeur, pas au port WAN.','Même nom et même mot de passe Wi-Fi que la box, canal différent.','Si le modèle est pris en charge, OpenWrt prolonge ses mises à jour.'],lim:'Un routeur sans mise à jour de sécurité ne doit pas servir de passerelle Internet.'},
{id:'baie-meuble',tr:'rack',t:'Baie réseau dans un meuble de récup',need:[['meuble','bois'],['outils']],extra:[['Rails de rack 12U (la paire)',28],['Bandeau de prises',22],['Ventilateur 120 mm 5 V',12]],save:150,lv:2,tm:'3 h',how:['Écart entre les rails : 45 cm d’ouverture libre, 46,5 cm entre les axes de fixation.','Rails verticaux à 5 cm du bord avant, profondeur utile de 40 cm au moins.','Découpez une entrée d’air en bas et une sortie en haut avec le ventilateur.','Fixez le meuble au mur : il devient lourd en hauteur.'],warn:'Laissez de l’air autour des appareils et n’enfermez pas un onduleur. Bandeau de prises posé à demeure, pas de multiprise en cascade.'},
{id:'nas-diy',tr:'rack',t:'NAS avec un vieux PC fixe',need:[['fixe','portable'],['ddur']],extra:[],save:370,lv:2,tm:'2 h',how:['Installez OpenMediaVault ou TrueNAS (8 Go de mémoire pour ce dernier).','Deux disques en miroir valent mieux qu’un seul.','Gardez une troisième copie ailleurs : un miroir n’est pas une sauvegarde.','Contrôlez l’état SMART chaque mois.'],lim:'Un PC fixe ancien consomme 40 à 80 W : comptez 70 à 140 € par an.'},
{id:'adguard',tr:'rack',t:'Bloqueur de publicités pour toute la maison',need:[['rpi','portable','fixe','nasv']],extra:[],save:0,lv:1,tm:'20 min',how:['Activez AdGuard Home dans l’onglet Hébergement.','Indiquez son adresse comme DNS dans votre box.','Notez l’ancien réglage pour revenir en arrière.'],lim:'Si le serveur s’arrête, Internet semble coupé : gardez un second DNS.'},
{id:'box-tv',tr:'cinema',t:'Rendre un vieil écran intelligent',need:[['ecranpc','tv','proj'],['box_tv','rpi','portable']],extra:[],save:60,lv:1,tm:'20 min',how:['Branchez la box en HDMI, avec un adaptateur DVI si l’écran est ancien.','Sortez le son vers une enceinte séparée : la plupart des écrans n’en ont pas.','Installez Jellyfin ou Kodi pour vos fichiers.'],lim:'Méfiez-vous des box Android sans marque, parfois livrées avec des logiciels espions.'},
{id:'cable-recup',tr:'rack',t:'Réseau filaire avec l’existant',need:[['cable','cpl','switchr']],extra:[['Pince et testeur RJ45',22]],save:80,lv:2,tm:'2 h',how:['Lisez l’inscription sur le câble : Cat 5e suffit pour 1 Gbit/s, Cat 6 pour plus.','Testez chaque câble avant de le passer.','Le CPL dépanne quand aucun passage n’est possible, sur la même installation électrique et sans multiprise.'],warn:'Aucun câble réseau dans la même gaine que le 230 V.'}];
/* services auto-hébergés : mémoire Mo, charge, ports */
export const SVC={
homeassistant:{n:'Home Assistant',d:'Domotique',ram:600,cpu:1,port:'8123',y:`  homeassistant:
    image: ghcr.io/home-assistant/home-assistant:stable
    network_mode: host
    volumes:
      - ./homeassistant:/config
      - /etc/localtime:/etc/localtime:ro
    restart: unless-stopped`},
mosquitto:{n:'Mosquitto',d:'Messagerie MQTT des capteurs',ram:20,cpu:0,port:'1883',y:`  mosquitto:
    image: eclipse-mosquitto:2
    ports: ["1883:1883"]
    volumes:
      - ./mosquitto/config:/mosquitto/config
      - ./mosquitto/data:/mosquitto/data
    restart: unless-stopped`},
zigbee2mqtt:{n:'Zigbee2MQTT',d:'Pont pour appareils Zigbee',ram:150,cpu:0,port:'8080',req:'mosquitto',y:`  zigbee2mqtt:
    image: ghcr.io/koenkk/zigbee2mqtt
    depends_on: [mosquitto]
    ports: ["8080:8080"]
    volumes:
      - ./zigbee2mqtt:/app/data
    devices:
      - /dev/ttyUSB0:/dev/ttyUSB0
    environment:
      - TZ=Europe/Paris
    restart: unless-stopped`},
frigate:{n:'Frigate',d:'Enregistreur vidéo avec détection locale',ram:1500,cpu:3,port:'8971',y:`  frigate:
    image: ghcr.io/blakeblackshear/frigate:stable
    shm_size: "256mb"
    ports: ["8971:8971", "8554:8554"]
    devices:
      - /dev/dri:/dev/dri
    volumes:
      - ./frigate/config:/config
      - ./frigate/media:/media/frigate
      - /etc/localtime:/etc/localtime:ro
    restart: unless-stopped`},
jellyfin:{n:'Jellyfin',d:'Films, séries et musique',ram:800,cpu:2,port:'8096',y:`  jellyfin:
    image: jellyfin/jellyfin:latest
    ports: ["8096:8096"]
    devices:
      - /dev/dri:/dev/dri
    volumes:
      - ./jellyfin/config:/config
      - ./jellyfin/cache:/cache
      - ./medias:/media:ro
    restart: unless-stopped`},
adguard:{n:'AdGuard Home',d:'Anti-publicité pour toute la maison',ram:120,cpu:0,port:'3000',y:`  adguard:
    image: adguard/adguardhome:latest
    ports: ["53:53/tcp", "53:53/udp", "3000:3000/tcp", "8053:80/tcp"]
    volumes:
      - ./adguard/work:/opt/adguardhome/work
      - ./adguard/conf:/opt/adguardhome/conf
    restart: unless-stopped`},
nextcloud:{n:'Nextcloud',d:'Fichiers, agenda et contacts',ram:700,cpu:2,port:'8081',y:`  nextcloud-db:
    image: mariadb:11
    environment:
      - MARIADB_DATABASE=nextcloud
      - MARIADB_USER=nextcloud
      - MARIADB_PASSWORD=\${NEXTCLOUD_DB_PASSWORD}
      - MARIADB_RANDOM_ROOT_PASSWORD=1
    volumes:
      - ./nextcloud/db:/var/lib/mysql
    restart: unless-stopped
  nextcloud:
    image: nextcloud:stable
    depends_on: [nextcloud-db]
    ports: ["8081:80"]
    environment:
      - MYSQL_HOST=nextcloud-db
      - MYSQL_DATABASE=nextcloud
      - MYSQL_USER=nextcloud
      - MYSQL_PASSWORD=\${NEXTCLOUD_DB_PASSWORD}
    volumes:
      - ./nextcloud/html:/var/www/html
    restart: unless-stopped`},
vaultwarden:{n:'Vaultwarden',d:'Gestionnaire de mots de passe',ram:60,cpu:0,port:'8082',y:`  vaultwarden:
    image: vaultwarden/server:latest
    ports: ["8082:80"]
    environment:
      - SIGNUPS_ALLOWED=true # passez à false après avoir créé votre compte
    volumes:
      - ./vaultwarden:/data
    restart: unless-stopped`},
uptime:{n:'Uptime Kuma',d:'Prévient quand un service tombe',ram:120,cpu:0,port:'3001',y:`  uptime-kuma:
    image: louislam/uptime-kuma:1
    ports: ["3001:3001"]
    volumes:
      - ./uptime-kuma:/app/data
    restart: unless-stopped`},
wireguard:{n:'WireGuard',d:'Accès distant sécurisé',ram:40,cpu:0,port:'51820/udp',y:`  wireguard:
    image: lscr.io/linuxserver/wireguard:latest
    cap_add: [NET_ADMIN]
    environment:
      - TZ=Europe/Paris
      - PEERS=telephone,portable
      - SERVERURL=auto
    ports: ["51820:51820/udp"]
    sysctls:
      - net.ipv4.conf.all.src_valid_mark=1
    volumes:
      - ./wireguard:/config
    restart: unless-stopped`}};

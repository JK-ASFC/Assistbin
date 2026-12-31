/* Catalogue des équipements des schémas réseau. Pour en ajouter un, une ligne suffit :
   clé|nom|pictogramme|pastille|explication simple|précision d'expert|drapeaux
   drapeaux : v virtuel ou logiciel, p passif (absent de la vue logique), e alimenté en PoE, P fournit du PoE, s stockage SAN, t terminal, r routeur, b commutateur */
import {SERVICES} from './services.js';
export const FAM=[
['lan','Commutation (LAN)','#2553c9',`
sw|Switch simple|switch||Une multiprise pour le réseau : il relie les appareils entre eux.|Commutateur non administrable, une seule zone de diffusion, sans VLAN ni STP.|b
swm|Switch administrable|switch|L2|Une multiprise réseau que l’on peut régler et surveiller.|Commutateur L2 : VLAN 802.1Q, STP, LACP, SNMP.|b
swp|Switch PoE|switch|PoE|Un switch qui alimente aussi les appareils par le câble réseau.|PSE 802.3af, at ou bt : vérifier le budget total en watts.|bP
swl3|Switch de niveau 3|l3|L3|Un switch qui sait aussi diriger le trafic entre plusieurs réseaux.|Routage inter-VLAN matériel, SVI, ACL, OSPF selon licence.|br
acc|Switch d’accès|switch|ACC|Le switch le plus proche des utilisateurs.|Couche d’accès : 802.1X, PoE, BPDU Guard, port-security.|bP
dist|Switch de distribution|l3|DIST|Il rassemble les switchs d’un bâtiment ou d’un étage.|Couche d’agrégation : routage, VRRP ou HSRP, politiques.|br
coeur|Switch de cœur|coeur|CORE|Le grand carrefour central du réseau.|Commutation haut débit et redondante, sans traitement superflu.|br
spine|Spine|coeur|SPINE|L’épine dorsale d’un centre de données : chaque leaf y est relié.|Fabric Clos : ECMP, souvent eBGP ou IS-IS en sous-couche.|r
leaf|Leaf|l3|LEAF|Le switch qui relie les serveurs à l’épine dorsale.|VTEP VXLAN EVPN, passerelle anycast, MLAG ou ESI vers les serveurs.|br
tor|Switch de haut de baie|switch|ToR|Le switch posé en haut d’une baie de serveurs.|Top of Rack, 10, 25 ou 100 Gb/s vers les serveurs.|b
pile|Pile de switchs|pile|STACK|Plusieurs switchs qui se comportent comme un seul.|Un seul plan de contrôle : le LACP peut s’étaler sur plusieurs membres.|bP
chassis|Châssis modulaire|chassis|CHAS|Un gros switch dans lequel on enfiche des cartes.|Supervision et alimentations redondantes, cartes de ligne échangeables à chaud.|br
swind|Switch industriel|switch|DIN|Un switch robuste pour l’usine ou l’extérieur.|Rail DIN, alimentation 24 V, anneau MRP ou ERPS, température étendue.|b
hub|Concentrateur|hub|HUB|L’ancêtre du switch : il répète tout à tout le monde.|Couche 1, domaine de collision unique, semi-duplex. À remplacer.|b
pontl|Pont réseau|pont|BR|Il relie deux morceaux de réseau.|Bridge 802.1D transparent.|b
repeteur|Répéteur Ethernet|repet|REP|Il redonne de la force au signal pour aller plus loin.|Régénère le signal au-delà de 100 m de cuivre.|p
convert|Convertisseur de média|convert|FO/Cu|Il transforme le signal d’un câble cuivre en fibre, et inversement.|Media converter : vérifier la vitesse, le mode et la longueur d’onde.|p
injpoe|Injecteur PoE|onduleur|PoE|Il ajoute du courant dans le câble réseau.|Midspan 802.3af, at ou bt.|pP
splitpoe|Séparateur PoE|onduleur|SPLIT|Il ressort le courant du câble réseau pour un appareil sans PoE.|Splitter PoE, sortie 5, 9 ou 12 V.|p
cpl|Adaptateur CPL|prise|CPL|Il fait passer le réseau dans les fils électriques.|HomePlug AV2 ou G.hn, débit partagé et variable.|b
tap|TAP réseau|tap|TAP|Il copie le trafic pour l’observer, sans le gêner.|Copie passive ou active vers une sonde, contrairement au port miroir.|p
npb|Courtier de paquets|filtre|NPB|Il trie les copies de trafic et les envoie aux bons outils.|Network packet broker : filtrage, déduplication, déchiffrement.|
nic|Carte réseau|carte|NIC|La pièce qui permet à un ordinateur de se brancher au réseau.|RSS, SR-IOV, déport TCP ou RDMA selon modèle.|p
smartnic|Carte réseau intelligente|carte|DPU|Une carte réseau avec son propre processeur.|SmartNIC ou DPU : réseau virtuel, stockage et chiffrement déportés.|
kvm|Commutateur KVM|pc|KVM|Un seul écran et un seul clavier pour plusieurs serveurs.|KVM IP pour la prise en main hors bande.|t
console|Serveur de consoles|rackmount|CON|Un accès de secours aux équipements quand le réseau est en panne.|Accès série hors bande (OOB), RS-232 ou USB.|
`],
['wan','Routage et accès Internet','#0b7a80',`
rt|Routeur|routeur||Il dirige le trafic d’un réseau vers un autre.|Passerelle L3 : routes statiques, OSPF, BGP, NAT, QoS.|r
box|Box Internet|box|BOX|La boîte de l’opérateur : Internet, Wi-Fi et téléphone.|CPE tout en un : ONT ou modem, routeur NAT, DHCP, point d’accès.|rb
rtsoho|Routeur Wi-Fi|routeur|Wi-Fi|Un routeur de maison ou de petit bureau, avec le Wi-Fi.|SOHO : NAT, DHCP, pare-feu à états, SSID invités.|rb
rt4g|Routeur 4G ou 5G|routeur|5G|Il donne Internet par le réseau mobile.|Accès cellulaire principal ou de secours, eSIM, CGNAT fréquent.|r
ce|Routeur client (CE)|routeur|CE|Le routeur de l’entreprise, relié à l’opérateur.|Customer Edge : eBGP ou statique vers le PE.|r
pe|Routeur opérateur (PE)|routeur|PE|Le routeur de l’opérateur, côté client.|Provider Edge : VRF, MP-BGP VPNv4, LDP ou Segment Routing.|r
prt|Routeur de cœur (P)|coeur|P|Un routeur au centre du réseau de l’opérateur.|Commute les labels MPLS, sans connaître les routes des clients.|r
rr|Réflecteur de routes|routeur|RR|Il distribue les routes aux autres routeurs.|Route reflector iBGP (RFC 4456), évite le maillage complet.|v
asbr|Routeur de bordure|routeur|ASBR|La porte entre deux grands réseaux.|eBGP inter-AS, filtrage de préfixes, RPKI.|r
rserv|Serveur de routes|serveur|RS|Il échange les routes entre les membres d’un point d’échange.|Route server BGP d’un IXP, transparent dans l’AS path.|
ixp|Point d’échange Internet|echange|IXP|Le lieu où les opérateurs se relient entre eux.|Réseau L2 de peering, sessions eBGP bilatérales ou par serveur de routes.|b
sdwan|Boîtier SD-WAN|routeur|SDW|Il choisit tout seul le meilleur lien Internet.|Tunnels superposés, mesure de gigue et de perte, politiques par application.|r
sdwanc|Contrôleur SD-WAN|ctrl|SDW|Le chef d’orchestre des boîtiers SD-WAN.|Plans de contrôle et de gestion centralisés.|v
bng|BNG ou BRAS|rackmount|BNG|Il ouvre l’accès Internet des abonnés.|Sessions PPPoE ou IPoE, RADIUS, qualité de service par abonné.|r
cgnat|CGNAT|nat|CGN|Il partage une adresse Internet entre plusieurs abonnés.|NAT44 opérateur, plage 100.64.0.0/10, journalisation des ports.|r
lb|Répartiteur de charge|equilibre|LB|Il partage les visiteurs entre plusieurs serveurs.|L4 ou L7, contrôles de santé, persistance, terminaison TLS.|r
adc|Contrôleur d’applications|equilibre|ADC|Un répartiteur avancé, qui accélère et protège.|L7, WAF intégré, réécriture, équilibrage global (GSLB).|r
wanopt|Accélérateur WAN|repet|WAN|Il réduit ce qui passe sur les liens lents.|Déduplication, compression, optimisation TCP.|
modem|Modem ADSL ou VDSL|modem|DSL|Il transforme la ligne téléphonique en accès Internet.|ADSL2+ (G.992.5) ou VDSL2 (G.993.2), débit selon la distance au DSLAM.|
modemc|Modem câble|modem|DOCSIS|Il donne Internet par le câble de la télévision.|DOCSIS 3.0, 3.1 ou 4.0 vers le CMTS.|
ont|Boîtier fibre (ONT)|convert|ONT|Il transforme la lumière de la fibre en réseau Ethernet.|ONT ou ONU GPON (G.984) ou XGS-PON (G.9807.1).|
ntu|Terminaison opérateur|convert|NTU|Le boîtier où finit le lien de l’opérateur.|NTE ou EAD : point de démarcation, OAM 802.1ag et Y.1731.|
modemrtc|Modem RTC|modem|56k|L’ancien modem qui sonnait dans le téléphone.|V.90 ou V.92 sur ligne analogique, 56 kb/s au mieux.|
`],
['secu','Sécurité','#c42d52',`
fw|Pare-feu|mur|FW|Le gardien : il laisse passer ou bloque le trafic.|Filtrage à états L3 et L4, zones, NAT.|r
ngfw|Pare-feu nouvelle génération|murflam|NGFW|Un gardien qui reconnaît aussi les applications et les attaques.|L7 : App-ID, IPS, filtrage d’URL, inspection TLS.|r
utm|Pare-feu tout en un|murflam|UTM|Un seul boîtier pour protéger une petite entreprise.|Pare-feu, VPN, antivirus, antispam et proxy réunis.|r
fwha|Grappe de pare-feux|murflam|HA|Deux pare-feux : si l’un tombe, l’autre continue.|Actif/passif ou actif/actif, synchronisation des sessions.|r
fwv|Pare-feu virtuel|mur|VM|Un pare-feu logiciel, dans un serveur ou le cloud.|VNF : trafic nord-sud ou est-ouest.|vr
waf|Pare-feu web|bouclier|WAF|Il protège les sites web des attaques.|Filtrage HTTP : injections, XSS, robots.|v
ids|Détecteur d’intrusion|oeil|IDS|Il observe et donne l’alerte.|Sonde passive derrière un TAP ou un port miroir.|
ips|Blocage d’intrusion|oeil|IPS|Il observe et bloque les attaques.|En coupure, signatures et comportement.|
ndr|Sonde d’analyse réseau|oeil|NDR|Elle repère les comportements anormaux.|Analyse des flux et métadonnées, apprentissage du trafic normal.|
vpn|Concentrateur VPN|tunnel|VPN|L’entrée sécurisée des personnes à distance.|IPsec IKEv2, SSL ou WireGuard, MFA conseillée.|r
proxy|Proxy web|filtre|PROXY|Un intermédiaire qui filtre la navigation.|Proxy direct, authentification, inspection TLS.|v
rproxy|Proxy inverse|filtre|RPX|La réception des sites : il renvoie vers le bon serveur.|Terminaison TLS, routage par nom d’hôte, cache.|v
bastion|Bastion|cadenas|PAM|Le passage obligé des administrateurs, tout y est enregistré.|Hôte de rebond, coffre de secrets, enregistrement de session.|v
nac|Contrôle d’accès réseau|badge|NAC|Il vérifie qui a le droit de se brancher.|802.1X, MAB, posture, VLAN dynamique.|v
radius|Serveur RADIUS|badge|AAA|Il vérifie les identités pour le Wi-Fi et le réseau.|RADIUS (RFC 2865), EAP-TLS ou PEAP.|v
tacacs|Serveur TACACS+|badge|TAC+|Il contrôle qui administre les équipements.|TACACS+ (RFC 8907), autorisation par commande.|v
siem|SIEM|courbe|SIEM|Il rassemble les journaux et repère les attaques.|Corrélation, règles de détection, conservation.|v
soc|Centre de sécurité|groupe|SOC|L’équipe qui surveille la sécurité.|Supervision, réponse aux incidents, SOAR.|
edr|Protection des postes|bouclier|EDR|Il protège les ordinateurs et peut les isoler.|EDR ou XDR : télémétrie, isolement, chasse.|v
sandbox|Bac à sable|piege|SBX|Il ouvre les fichiers suspects dans un lieu sans danger.|Analyse dynamique des pièces jointes et exécutables.|v
ddos|Protection contre les saturations|bouclier|DDoS|Il absorbe les attaques qui noient un site.|Nettoyage du trafic, Flowspec BGP, RTBH.|
mailsec|Filtre de messagerie|mail|ANTI|Il retire les courriels dangereux.|SPF, DKIM, DMARC, antispam, analyse des liens.|v
dlp|Anti-fuite de données|bouclier|DLP|Il empêche des données sensibles de sortir.|Classification, règles sur réseau et postes.|v
hsm|Module de sécurité matériel|cle|HSM|Un coffre électronique pour les clés de chiffrement.|FIPS 140, clés non exportables.|
pki|Autorité de certification|cle|PKI|Elle délivre les cartes d’identité numériques.|AC racine hors ligne, AC émettrice, CRL et OCSP.|v
honeypot|Pot de miel|piege|POT|Un leurre pour piéger les attaquants.|Serveur factice instrumenté, isolé du reste.|v
diode|Diode réseau|diode|DIODE|Les données passent dans un seul sens.|Unidirectionnelle matérielle, protocoles adaptés sans retour.|
chiffreur|Chiffreur de lien|cadenas|CHIF|Il chiffre tout ce qui passe entre deux sites.|MACsec, IPsec ou chiffrement de couche 1.|
ztna|Accès zéro confiance|bouclier|ZTNA|Chaque accès est vérifié, même à l’intérieur.|ZTNA ou SASE : identité et contexte à chaque session.|v
`],
['wifi','Wi-Fi et radio courte portée','#6a3fa3',`
ap|Borne Wi-Fi|ap|Wi-Fi|Elle diffuse le Wi-Fi.|Point d’accès 802.11ax ou be, alimenté en 802.3at ou bt.|be
apo|Borne Wi-Fi extérieure|apext|IP67|Une borne Wi-Fi qui résiste à la pluie.|Protection foudre, DFS à 5 GHz, puissance rayonnée limitée.|be
apm|Borne Wi-Fi mesh|mesh|MESH|Des bornes qui se relient entre elles sans câble.|802.11s ou propriétaire, liaison de retour dédiée conseillée.|b
wlc|Contrôleur Wi-Fi|ctrl|WLC|Il règle toutes les bornes à la fois.|CAPWAP, itinérance 802.11r, k et v, gestion radio.|
wlcc|Contrôleur Wi-Fi en ligne|nuage|WLC|Les bornes se règlent depuis Internet.|Plan de gestion hébergé, trafic commuté sur place.|v
repwifi|Répéteur Wi-Fi|repet|Wi-Fi|Il rallonge le Wi-Fi, avec moins de débit.|Même canal : le débit utile est divisé par deux environ.|b
ptp|Pont radio point à point|pont|PtP|Deux antennes qui remplacent un câble entre deux bâtiments.|5 GHz ou 60 GHz, visibilité directe et zone de Fresnel dégagée.|be
ptmp|Base radio multipoint|secteur|PtMP|Une antenne centrale pour plusieurs clients radio.|Accès partagé TDMA, secteurs de 90 ou 120 degrés.|be
cperadio|Client radio|parabole|CPE|L’antenne posée chez le client.|CPE 5 GHz ou 60 GHz, gain de 16 à 30 dBi.|be
zigbee|Coordinateur Zigbee|mesh|ZB|Il commande les petits objets de la maison.|802.15.4 à 2,4 GHz, maillage, clé réseau AES-128.|
thread|Routeur de bordure Thread|mesh|THR|Il relie les objets Thread et Matter au réseau.|802.15.4 et IPv6 6LoWPAN, compatible Matter.|r
zwave|Contrôleur Z-Wave|mesh|ZW|Il commande des objets domotiques sur une autre fréquence.|868,4 MHz en Europe, maillage.|
lora|Passerelle LoRaWAN|omni|LoRa|Elle capte de petits capteurs à plusieurs kilomètres.|868 MHz en Europe, classes A, B et C, limite de temps d’émission.|e
loraserv|Serveur LoRaWAN|appli|LNS|Il trie les messages des capteurs.|Network server et join server, ADR, déduplication.|v
sigfox|Station Sigfox|omni|SFX|Elle reçoit de tout petits messages de très loin.|UNB à 868 MHz, 12 octets, 140 messages par jour.|
ble|Balise Bluetooth|capteur|BLE|Une balise qui signale sa présence.|Bluetooth Low Energy, iBeacon ou Eddystone.|
uwb|Ancre UWB|capteur|UWB|Elle localise à quelques dizaines de centimètres.|802.15.4z, mesure du temps de vol.|e
rfid|Lecteur RFID|capteur|RFID|Il lit des étiquettes sans contact.|125 kHz, 13,56 MHz ou UHF 865 à 868 MHz.|te
nfc|Lecteur NFC|capteur|NFC|Il lit un badge ou un téléphone posé dessus.|13,56 MHz, ISO 14443, quelques centimètres.|t
`],
['srv','Serveurs et services','#17263c',`
srv|Serveur|serveur||Un ordinateur puissant qui rend un service aux autres.|Double alimentation, BMC (IPMI ou Redfish), RAID.|
srvr|Serveurs en baie|rackmount|1U|Des serveurs plats, empilés dans une baie.|1U ou 2U, 25 ou 100 Gb/s, processeurs doubles.|s
lames|Châssis de lames|lames|BLADE|Beaucoup de serveurs dans une seule boîte.|Alimentation, réseau et ventilation communs.|s
hci|Hyperconvergence|hyper|HCI|Calcul et stockage réunis dans les mêmes serveurs.|Stockage distribué sur trois nœuds au moins.|
hyp|Hyperviseur|hyper|HYP|Un serveur qui en contient plusieurs, virtuels.|Type 1 : KVM, ESXi, Hyper-V, Xen.|s
vm|Machine virtuelle|vm|VM|Un ordinateur simulé dans un autre.|vCPU, vNIC, instantanés, migration à chaud.|v
ct|Conteneur|conteneur|CT|Une application emballée avec tout ce qu’il lui faut.|Image OCI, espaces de noms et cgroups.|v
k8s|Grappe Kubernetes|k8s|K8s|Elle répartit et relance les conteneurs.|Plan de contrôle à trois nœuds, CNI, Ingress, CSI.|v
gpu|Serveur GPU|gpu|GPU|Un serveur pour l’intelligence artificielle ou l’image.|Interconnexion GPU, RDMA RoCE ou InfiniBand.|s
hpc|Calcul intensif|datacentre|HPC|Des centaines de serveurs pour un seul calcul.|InfiniBand, système de fichiers parallèle, ordonnanceur.|s
mf|Mainframe|mainframe|MF|Le très gros ordinateur des banques et administrations.|FICON, partitions logiques, disponibilité extrême.|s
web|Serveur web|globe|WEB|Il affiche les sites.|HTTP/2, HTTP/3, TLS 1.3.|v
app|Serveur d’applications|appli|APP|Il fait tourner le logiciel métier.|Niveau applicatif d’une architecture en trois niveaux.|v
bdd|Base de données|bdd|SQL|Elle range les informations.|Réplication, sauvegarde à un instant donné, chiffrement au repos.|v
cache|Cache mémoire|bdd|CACHE|Une mémoire très rapide pour aller plus vite.|Clé-valeur en mémoire, durée de vie, éviction.|v
mq|File de messages|file|MQ|Une boîte aux lettres entre logiciels.|AMQP, MQTT, Kafka : découplage, garantie de livraison.|v
api|Passerelle d’API|appli|API|Le guichet unique des logiciels.|Quotas, OAuth 2, versions, journalisation.|v
mail|Serveur de messagerie|mail|SMTP|Il envoie et reçoit les courriels.|SMTP 25 et 587, IMAP 993, SPF, DKIM, DMARC.|v
dns|Serveur DNS|annuaire|DNS|L’annuaire : il traduit un nom en adresse.|UDP et TCP 53, DoT, DoH, DNSSEC, récursif ou autoritaire.|v
dhcp|Serveur DHCP|annuaire|DHCP|Il donne une adresse à chaque appareil.|UDP 67 et 68, relais par VLAN, réservations.|v
ad|Annuaire d’entreprise|annuaire|LDAP|La liste des comptes et de leurs droits.|Active Directory ou LDAP, Kerberos, deux contrôleurs au moins.|v
sso|Fournisseur d’identité|badge|SSO|Un seul mot de passe pour tous les logiciels.|SAML 2.0, OpenID Connect, MFA, FIDO2.|v
fic|Serveur de fichiers|dossier|SMB|Les dossiers partagés de l’entreprise.|SMB 445 ou NFS 2049, quotas, versions précédentes.|v
impsrv|Serveur d’impression|imprim|IPP|Il distribue les impressions.|IPP 631, files, pilotes.|v
bck|Serveur de sauvegarde|sauve|3-2-1|Il garde des copies en cas de problème.|Trois copies, deux supports, une hors site et une immuable.|s
ntp|Serveur de temps|horloge|NTP|Il met toutes les horloges à la même heure.|NTP UDP 123, strate, sources multiples.|
ptp1588|Horloge maîtresse PTP|horloge|PTP|Une heure précise au millionième de seconde.|IEEE 1588-2019, grandmaster GNSS, profils télécom G.8275.|
sup|Supervision|courbe|NMS|L’écran qui dit si tout va bien.|SNMPv3, télémétrie, alertes, graphiques.|v
log|Serveur de journaux|dossier|LOG|Le carnet de bord des équipements.|Syslog 514 ou TLS 6514, rétention.|v
flux|Collecteur de flux|courbe|FLOW|Il montre qui parle à qui.|NetFlow v9, IPFIX, sFlow.|v
ipam|Gestion des adresses|annuaire|IPAM|Le registre de toutes les adresses.|IPAM et DCIM, source de vérité pour l’automatisation.|v
auto|Automatisation|appli|IaC|Il configure les équipements tout seul.|NETCONF, gNMI, Ansible, Terraform, dépôt Git.|v
mdm|Gestion des mobiles|mobile|MDM|Il règle et protège les téléphones de l’entreprise.|Profils, effacement à distance, conformité.|v
vsw|Switch virtuel|switch|vSW|Un switch logiciel à l’intérieur d’un serveur.|OVS ou vSwitch distribué, port-groups, SR-IOV.|vb
vrt|Routeur virtuel|routeur|vRTR|Un routeur logiciel.|VNF ou CNF, DPDK.|vr
sdn|Contrôleur SDN|ctrl|SDN|Il pilote tout le réseau par logiciel.|OpenFlow, EVPN, API nord et sud.|v
`],
['sto','Stockage et SAN','#8a4b2d',`
nas|NAS|nas|NAS|Un disque partagé sur le réseau.|SMB, NFS, iSCSI, RAID 1, 5, 6 ou 10.|s
san|Baie de stockage SAN|baiesan|SAN|Un énorme disque partagé par les serveurs.|Double contrôleur, multichemin ALUA, volumes LUN.|s
flash|Baie tout flash|baiesan|NVMe|Une baie de stockage très rapide.|NVMe, déduplication en ligne, latence inférieure à la milliseconde.|s
jbod|Tiroir de disques|rackmount|JBOD|Une boîte de disques en plus.|SAS 12 ou 24 Gb/s, chaînage redondant.|s
swfc|Switch Fibre Channel|switch|FC|Un switch réservé au stockage.|FC 16, 32 ou 64 Gb/s, zoning par WWPN, deux fabrics séparées.|s
dirfc|Directeur Fibre Channel|chassis|FC|Un très gros switch de stockage.|Châssis redondant, centaines de ports, ISL.|s
hba|Carte HBA|hba|HBA|La prise du serveur vers le stockage.|FC ou SAS, WWNN et WWPN, multichemin.|ps
cna|Carte convergée|hba|CNA|Une carte pour le réseau et le stockage à la fois.|FCoE, DCB (PFC et ETS).|ps
iscsi|Cible iSCSI|baiesan|iSCSI|Du stockage par le réseau ordinaire.|TCP 3260, MTU 9000, CHAP, MPIO.|s
nvmeof|Cible NVMe-oF|baiesan|NVMe|Du stockage très rapide à travers le réseau.|NVMe/TCP, RoCEv2 ou FC-NVMe.|s
s3|Stockage objet|seau|S3|Un grand dépôt de fichiers accessible par le web.|API S3, versions, verrouillage WORM.|vs
bande|Bandothèque|bande|LTO|Des cassettes pour garder les données longtemps.|LTO-9 : 18 To natifs, copie hors ligne.|s
vtl|Bandothèque virtuelle|bande|VTL|Des disques qui se font passer pour des cassettes.|Émulation de bandes, déduplication.|s
repl|Réplication|sauve|REPL|Elle recopie les données sur un autre site.|Synchrone si l’aller-retour est court, asynchrone sinon ; RPO et RTO.|v
fcrouteur|Routeur Fibre Channel|routeur|FCIP|Il relie deux réseaux de stockage éloignés.|FCIP, routage inter-fabric.|s
`],
['opt','Fibre et transport optique','#b4531f',`
nro|Nœud de raccordement optique|nro|NRO|Le central d’où partent les fibres du quartier.|Héberge les OLT, jusqu’à 20 km des abonnés en GPON.|
pm|Point de mutualisation|armoire|PM|L’armoire de rue où les opérateurs se partagent les fibres.|Coupleurs et brassage, SRO en zone moins dense.|p
pbo|Point de branchement|boitier|PBO|Le petit boîtier près de chez vous, au poteau ou au palier.|Dernier point avant le câble de branchement.|p
pto|Prise fibre (PTO)|prise|PTO|La prise murale de la fibre, dans le logement.|Connecteurs SC/APC, une à quatre fibres.|p
olt|OLT|olt|OLT|L’équipement de l’opérateur qui parle à tous les boîtiers fibre.|GPON : 2,488 Gb/s descendant, 1,244 montant ; XGS-PON : 9,953 symétrique.|b
coupleur|Coupleur optique|coupleur|1:32|Il partage une fibre entre plusieurs abonnés, sans électricité.|Splitter PLC : environ 17 dB de perte en 1:32.|p
odf|Tiroir optique|tiroir|ODF|Le tableau de branchement des fibres.|Pigtails et traversées SC, LC ou MPO, polissage APC ou UPC.|p
bpe|Boîte d’épissure|epissure|BPE|La boîte étanche où l’on soude les fibres.|Protection d’épissure, cassettes, étanche IP68.|p
chambre|Chambre de tirage|chambre|CHB|Le regard dans le trottoir où passent les câbles.|Types L0T à L6T, love de câble.|p
mux|Multiplexeur optique|prisme|WDM|Il met plusieurs couleurs de lumière dans une seule fibre.|CWDM (18 canaux) ou DWDM (grille G.694.1).|p
oadm|OADM|prisme|OADM|Il retire ou ajoute une couleur au passage.|Insertion et extraction fixes de longueurs d’onde.|
roadm|ROADM|roadm|ROADM|Un carrefour de lumière réglable à distance.|WSS, sans couleur ni direction imposées, grille flexible.|
edfa|Amplificateur optique|ampli|EDFA|Il renforce la lumière sans la transformer en courant.|Bande C, tous les 80 km environ, surveiller l’OSNR.|
transp|Transpondeur|convert|λ|Il donne à un signal sa propre couleur de lumière.|100G à 800G cohérent, FEC, DP-QPSK ou DP-16QAM.|
muxp|Muxpondeur|convert|MXP|Il regroupe plusieurs liens dans une seule couleur.|10 × 10G ou 4 × 100G vers une longueur d’onde.|
otn|Commutateur OTN|roadm|OTN|Il transporte et protège les très gros débits.|G.709, ODUk, protection en 50 ms.|
sdh|Multiplexeur SDH|anneau|ADM|L’ancien réseau de transport des opérateurs, en anneau.|STM-1 à STM-64, protection MS-SPRing ou SNCP.|
regen|Régénérateur|repet|3R|Il reconstruit un signal affaibli.|Réamplification, remise en forme, resynchronisation.|
cable_sm|Câble sous-marin|sousmarin|SMF|La fibre posée au fond de la mer.|Répéteurs EDFA alimentés en courant continu à haute tension.|p
atterr|Station d’atterrissement|rive|CLS|L’endroit où le câble sous-marin arrive à terre.|SLTE et alimentation des répéteurs.|
sfp|Module optique|sfp|SFP|La petite pièce qui permet de brancher une fibre.|SFP, SFP+, SFP28, QSFP28, QSFP-DD ; vérifier la compatibilité.|p
otdr|Réflectomètre|reflecto|OTDR|Il trouve où une fibre est abîmée.|Mesure dans les deux sens, à 1310, 1550 et 1625 nm.|t
attenu|Atténuateur optique|filtre|dB|Il réduit une lumière trop forte.|Fixe ou variable, évite de saturer le récepteur.|p
`],
['fai','Opérateur, GPON et FTTH','#0c5f8a',`
oltc|OLT en châssis|chassis|OLT|La grosse machine de l’opérateur : elle sert des milliers d’abonnés fibre.|Châssis à cartes GPON, XGS-PON ou Combo, deux cartes de contrôle, montée de 100 Gb/s ou plus.|b
oltm|OLT compact|olt|OLT|Une petite OLT pour un village ou un immeuble.|1U, 8 ou 16 ports PON, montée 10 ou 25 Gb/s.|b
oltx|OLT XGS-PON|olt|XGS|L’OLT des offres à 8 Gb/s.|XGS-PON : 9,953 Gb/s dans les deux sens, 1577 nm descendant, 1270 nm montant.|b
carteg|Carte GPON|carte|GPON|Une carte de l’OLT, avec ses ports fibre.|8 ou 16 ports, 64 ou 128 abonnés par port selon la classe optique.|p
cartex|Carte XGS-PON ou Combo|carte|XGS|Une carte qui sert les anciens et les nouveaux boîtiers.|Combo : GPON et XGS-PON sur le même port, par longueurs d’onde différentes.|p
sfpb|Module GPON classe B+|sfp|B+|La petite pièce optique d’un port d’OLT.|Budget de 13 à 28 dB, 1490 nm descendant, 1310 nm montant.|p
sfpc|Module GPON classe C+|sfp|C+|Un module plus puissant, pour aller plus loin.|Budget de 17 à 32 dB, correction d’erreurs montante.|p
cp2|Coupleur 1:2|coupleur|1:2|Il partage une fibre en 2.|3,7 dB environ.|p
cp4|Coupleur 1:4|coupleur|1:4|Il partage une fibre en 4.|7,3 dB environ.|p
cp8|Coupleur 1:8|coupleur|1:8|Il partage une fibre en 8.|10,5 dB environ, souvent en deux étages avec un autre 1:8.|p
cp16|Coupleur 1:16|coupleur|1:16|Il partage une fibre en 16.|13,8 dB environ.|p
cp32|Coupleur 1:32|coupleur|1:32|Il partage une fibre en 32.|17,1 dB environ.|p
cp64|Coupleur 1:64|coupleur|1:64|Il partage une fibre en 64.|20,5 dB environ, à réserver aux distances courtes.|p
cp128|Coupleur 1:128|coupleur|1:128|Il partage une fibre en 128.|24 dB environ, classe C+ ou supérieure.|p
cpa|Coupleur asymétrique|coupleur|90/10|Il prélève un peu de lumière et laisse passer le reste.|FTTH en chaîne pour les zones rurales, 90/10 à 50/50.|p
wdm1r|Filtre de coexistence|prisme|WDM1r|Il fait passer deux générations de fibre sur le même câble.|GPON et XGS-PON sur le même arbre, 1 dB environ.|p
cwdm|Multiplexeur CWDM passif|prisme|CWDM|Il réunit plusieurs couleurs de lumière, sans courant.|8 ou 16 canaux, pas de 20 nm.|p
sro|Armoire de rue (SRO)|armoire|SRO|L’armoire où chaque opérateur se branche au quartier.|Sous-répartiteur optique, point de mutualisation de 300 lignes ou plus.|p
bpi|Boîtier de pied d’immeuble|boitier|BPI|Le boîtier fibre en bas de l’immeuble.|Point de mutualisation intérieur, colonne montante.|p
ontg|ONT GPON|boitier|GPON|Le boîtier fibre du client.|Pont ou routeur, OMCI, enregistrement par numéro de série.|
ontx|ONT XGS-PON|boitier|XGS|Le boîtier fibre des offres rapides.|Port 10 Gb/s, un seul abonné ou un petit site.|
ontr|ONT avec routeur Wi-Fi|box|ONT|Le boîtier fibre et la box en un seul appareil.|HGU : NAT, IPv6, Wi-Fi, TR-069 ou USP.|rb
onu|ONU d’immeuble (MDU)|olt|MDU|Un boîtier fibre qui sert tout un immeuble en cuivre.|8 à 24 ports Ethernet ou VDSL2, alimentation secourue.|b
aon|Nœud d’accès Ethernet|switch|AON|Un accès fibre où chaque client a sa propre fibre.|Point à point 1 ou 10 Gb/s, sans coupleur.|b
nid|Boîtier de démarcation|boitier|NID|La limite entre le réseau de l’opérateur et celui du client.|OAM 802.1ag et Y.1731, Q-in-Q, test RFC 2544 ou Y.1564.|b
agg|Routeur d’agrégation|l3|AGG|Il rassemble les équipements d’une ville avant le cœur.|IS-IS, Segment Routing, EVPN ou pseudofils vers le BNG.|r
csr|Routeur de site mobile|routeur|CSR|Le routeur au pied d’une antenne.|SyncE et PTP G.8275.1, durci, montée en anneau.|r
peer|Routeur de peering|routeur|PEER|Il échange le trafic avec les autres opérateurs.|eBGP, RPKI, communautés, uRPF souple, limite de préfixes.|r
transit|Transitaire IP|globe|IP|L’opérateur qui donne accès à tout l’Internet.|Table complète ou route par défaut en eBGP.|vc
vbng|BNG virtuel|routeur|vBNG|Un BNG qui tourne sur des serveurs.|Séparation des plans de contrôle et de transfert (CUPS).|vr
lac|LAC (accès revendu)|routeur|LAC|Il transmet les abonnés à un autre opérateur.|L2TP, collecte pour un opérateur tiers.|r
lns|LNS|routeur|LNS|Il reçoit les abonnés collectés par un autre opérateur.|L2TP vers PPP, RADIUS, VRF par revendeur.|r
aftr|Passerelle DS-Lite|nat|AFTR|Elle porte l’ancien Internet dans le nouveau.|AFTR (RFC 6333) : IPv4 dans IPv6, puis NAT.|r
nat64|NAT64 et DNS64|nat|NAT64|Il permet à un appareil IPv6 de joindre un site IPv4.|Préfixe 64:ff9b::/96, RFC 6146 et 6147.|r
mapbr|Relais MAP-E ou MAP-T|nat|MAP|Il partage une adresse IPv4 sans garder d’état.|RFC 7597 et 7599, plage de ports par abonné.|r
wag|Passerelle Wi-Fi opérateur|routeur|WAG|Elle relie les bornes publiques de l’opérateur.|Tunnels GRE ou CAPWAP, authentification 802.1X.|r
aaa|Serveur AAA|badge|AAA|Il vérifie l’abonné et son offre.|RADIUS ou Diameter, comptabilité, changement en direct (CoA).|v
acs|Serveur ACS|serveur|TR-069|Il règle les box à distance.|TR-069 ou USP (TR-369).|v
nms|Gestion du réseau (NMS)|courbe|NMS|L’écran qui surveille et règle tout le réseau.|FCAPS, NETCONF, gNMI, SNMP, inventaire.|v
oss|Système d’information opérateur|bdd|OSS|Les commandes, les lignes et la facturation.|OSS et BSS, éligibilité, activation automatique.|v
rpki|Validateur RPKI|cle|RPKI|Il vérifie qui a le droit d’annoncer une adresse.|ROA, protocole RTR vers les routeurs de bordure.|v
cdnop|Cache vidéo chez l’opérateur|serveur|CACHE|Il garde les vidéos populaires près des abonnés.|Cache embarqué, annonces eBGP des préfixes servis.|
oxc|Brasseur optique|roadm|OXC|Il aiguille des couleurs de lumière sans les convertir.|Maillage optique, restauration automatique.|
ila|Site d’amplification|ampli|ILA|Une cabane qui redonne de la force à la lumière.|EDFA ou Raman, tous les 80 km environ.|
`],
['logi','Architecture logique','#6b3fa0',`
vdom|VDOM|bouclier|VDOM|Un pare-feu virtuel dans un vrai pare-feu.|Table de routage, règles et administrateurs séparés.|vr
vsys|Système virtuel|bouclier|VSYS|Un pare-feu virtuel, chez d’autres marques.|VSYS, contexte de sécurité ou système logique.|vr
irb|Interface de VLAN|l3|SVI|La passerelle d’un VLAN dans un switch.|SVI ou IRB, une adresse IPv4 et une IPv6 par VLAN.|vr
bdom|Domaine de pontage|vlan|BD|Un grand switch imaginaire partagé par plusieurs lieux.|Bridge domain, associé à un VNI ou à un VPLS.|v
vtep|VTEP|tunnel|VTEP|L’entrée et la sortie d’un tunnel VXLAN.|Adresse de boucle, encapsulation UDP 4789.|v
evi|Instance EVPN|nuage|EVI|Le carnet d’adresses partagé des tunnels.|RD et RT, routes de type 2, 3 et 5.|v
vsi|Instance VPLS|nuage|VPLS|Un switch géant à travers l’opérateur.|Pseudofils MPLS en maillage complet, horizon coupé.|v
srgb|Segment Routing|tunnel|SR|Le chemin est écrit dans le paquet.|SR-MPLS ou SRv6, TI-LFA, sans LDP.|v
hsrp|Passerelle partagée|equilibre|VRRP|Deux routeurs qui portent la même adresse.|VRRP ou HSRP, adresse virtuelle, priorité et suivi.|v
zbf|Zone de sécurité|zone|ZONE|Un groupe d’interfaces qui suivent les mêmes règles.|Politique de zone à zone, refus par défaut.|v
qosp|Politique de qualité|filtre|QoS|Elle fait passer la voix avant le reste.|DSCP, files, limitation et mise en forme.|v
rpol|Politique de routage|filtre|RPOL|Elle choisit les routes acceptées et annoncées.|Route map, listes de préfixes, communautés.|v
`],
['voix','Téléphonie IP et centraux','#7a5a00',`
nra|Central téléphonique|central|NRA|Le bâtiment où arrivent les lignes de téléphone.|Nœud de raccordement d’abonnés, répartiteur et DSLAM.|
dslam|DSLAM|rackmount|DSL|Il fournit l’ADSL à tout un quartier.|ADSL2+ ou VDSL2 avec vectoring, remontée en fibre.|b
sr|Sous-répartiteur|armoire|SR|L’armoire de rue du téléphone.|Point de flexibilité transport et distribution.|p
pc_cu|Point de concentration|boitier|PC|Le petit boîtier du téléphone sur le poteau.|Boîtier de 7, 14 ou 28 paires.|p
dti|DTI et prise T|prise|DTI|L’arrivée du téléphone dans le logement.|Dispositif de terminaison intérieure, limite du réseau public.|p
pstn|Réseau téléphonique|central|RTC|Le réseau téléphonique historique.|Commutation de circuits, signalisation SS7.|v
pabx|Standard téléphonique|pabx|PABX|Le standard de l’entreprise.|Autocommutateur TDM, T0 et T2.|
ipbx|Standard téléphonique IP|pabx|IPBX|Le standard, mais qui passe par le réseau informatique.|SIP, RTP, G.711, G.722 ou Opus, VLAN voix.|v
sbc|Contrôleur de session|bouclier|SBC|Le gardien des appels téléphoniques par Internet.|SIP TLS et SRTP, masquage de topologie, transcodage.|r
gwvoix|Passerelle voix|convert|FXS|Elle relie d’anciens téléphones au réseau IP.|FXS, FXO, T0, T2 vers SIP.|
siptrunk|Opérateur de téléphonie IP|nuage|SIP|Les lignes de téléphone, livrées par Internet.|Trunk SIP, nombre d’appels simultanés, portabilité.|v
telip|Téléphone IP|telip|SIP|Un téléphone branché sur le réseau.|PoE classe 1 à 3, LLDP-MED, VLAN voix, DSCP EF.|te
tel|Téléphone analogique|tel|RTC|Le téléphone de toujours.|Paire cuivre, 48 V, numérotation DTMF.|t
soft|Téléphone logiciel|casque|SIP|Un téléphone dans l’ordinateur.|Client SIP ou WebRTC.|vt
dectb|Base DECT|ap|DECT|Elle relie les téléphones sans fil.|1880 à 1900 MHz, multicellulaire, synchronisation entre bases.|e
dect|Téléphone sans fil|talkie|DECT|Le téléphone sans fil du bureau ou de la maison.|DECT GAP ou CAT-iq.|t
fax|Télécopieur|fax|FAX|Il envoie des feuilles par le téléphone.|T.38 sur IP, G.711 en repli.|t
visio|Visioconférence|visio|VISIO|La salle de réunion avec caméra.|H.323, SIP ou WebRTC, 2 à 4 Mb/s par flux.|t
svi|Serveur vocal|casque|SVI|« Tapez 1, tapez 2. »|SVI, VoiceXML, reconnaissance vocale.|v
cc|Centre d’appels|groupe|ACD|L’équipe qui répond aux clients.|Distribution des appels, couplage téléphonie informatique.|
interph|Interphone IP|badge|SIP|L’interphone relié au réseau.|SIP, ONVIF, relais d’ouverture, PoE.|te
stp7|Point de transfert SS7|stp|STP|Il aiguille les messages entre centraux.|MTP3, SCCP, SIGTRAN.|
ata|Adaptateur pour téléphone ancien|convert|ATA|Il branche un ancien téléphone ou un fax sur Internet.|1 à 8 ports FXS, SIP, T.38 pour la télécopie.|
gwfxo|Passerelle vers lignes analogiques|convert|FXO|Elle relie le standard IP aux anciennes lignes de l’opérateur.|Ports FXO : elle se comporte comme un téléphone.|
gwt0|Passerelle RNIS T0|convert|T0/SIP|Elle relie un accès numérique de base au monde IP.|1 à 8 BRI, 2 appels par accès, côté réseau ou terminal.|
gwt2|Passerelle RNIS T2|rackmount|T2/SIP|Elle relie trente lignes numériques au monde IP.|PRI E1, Q.931 vers SIP, transcodage par DSP.|
gwgsm|Passerelle mobile|sim|GSM|Elle passe les appels du standard par une carte SIM.|SIP vers 4G VoLTE, soumise aux conditions de l’opérateur.|
survie|Survie locale du site|bouclier|SRST|Elle garde les appels du site quand le lien vers le siège est coupé.|Enregistrement SIP de secours, sortie locale, numéros d’urgence.|
prov|Serveur de configuration des postes|dossier|PROV|Il règle les téléphones tout seul au premier branchement.|DHCP option 66 ou 160, HTTPS, certificat du poste.|v
vmail|Messagerie vocale|bande|VM|Elle garde les messages quand personne ne répond.|Dépôt par renvoi, envoi par courriel, voyant MWI.|v
enregv|Enregistreur d’appels|micro|REC|Il garde une copie des conversations.|SIPREC ou port miroir ; information des personnes obligatoire.|v
taxa|Taxation des appels|courbe|CDR|Il compte les appels et leur coût.|Tickets CDR, par service ou par poste.|v
centrex|Standard hébergé (Centrex)|nuage|CTX|Le standard est chez l’opérateur, il ne reste que les postes.|IP Centrex : SIP par Internet ou lien dédié.|v
ucaas|Téléphonie dans la messagerie|nuage|UCaaS|Le téléphone est dans l’outil de réunion de l’entreprise.|Routage direct par SBC ou forfait de l’éditeur.|v
softsw|Commutateur logiciel|central|SSW|Le cerveau d’un opérateur de téléphonie IP.|Softswitch classe 4 ou 5, IMS, ENUM.|v
mgw|Passerelle média d’opérateur|convert|MGW|Elle transforme la voix numérique en paquets.|TDM vers RTP, commandée en H.248 ou MGCP.|
pieuvre|Téléphone de conférence|pieuvre|CONF|Le téléphone au milieu de la table de réunion.|PoE, micros d’extension, G.722.|te
telvideo|Téléphone vidéo|visio|VIDÉO|Un téléphone avec écran et caméra.|H.264, PoE ou PoE+, interphone possible.|te
hpsip|Haut-parleur SIP|onde|SIP|Il diffuse une annonce dans tout le bâtiment.|Multicast RTP, PoE, sonneries et alertes.|te
telwifi|Téléphone Wi-Fi|mobile|VoWi|Un téléphone sans fil qui passe par les bornes Wi-Fi.|802.11r, k et v, WMM, puce de localisation.|t
popc|Poste de standardiste|casque|POPC|L’écran de la personne qui accueille les appels.|Supervision des postes, transfert, annuaire.|t
pti|Alarme de travailleur isolé|bipeur|PTI|Il prévient si une personne tombe ou ne bouge plus.|DATI, perte de verticalité, DECT ou 4G.|t
`],
['telh','Téléphonie analogique, RNIS et Minitel','#8a4b1f',`
s63|Téléphone à cadran|cadran|S63|Le téléphone à cadran des années 1960 à 1980.|Numérotation décimale par ouverture de boucle, 48 V.|t
repond|Répondeur|bande|RÉP|Il décroche et enregistre un message.|Sur la même paire que le téléphone, en parallèle.|t
publi|Téléphone public|cabine|PUBLI|La cabine téléphonique à carte.|Publiphone, ligne analogique, télétaxe 12 kHz.|t
minitel|Minitel 1|minitel||Le terminal qui donnait l’annuaire et les services en ligne.|Vidéotex, modem V.23 (1200 et 75 bauds), 40 colonnes sur 25 lignes, 7 bits, parité paire.|t
minitel1b|Minitel 1B|minitel|1B|Un Minitel qui affiche aussi 80 colonnes.|Bistandard Télétel et ASCII, prise péri-informatique jusqu’à 4800 bauds.|t
minitel2|Minitel 2|minitel|M2|Un Minitel avec mots de passe et polices dessinées.|DRCS, protection par mot de passe, prise péri-informatique jusqu’à 9600 bauds.|t
magis|Minitel à carte|minitel|CARTE|Un Minitel qui lit une carte à puce pour payer.|Magis, lecteur de carte intégré.|t
impmini|Imprimante de Minitel|imprim|IMP|Elle garde une page de Minitel sur papier.|Prise péri-informatique, recopie d’écran.|t
ponmini|Pont Minitel vers Internet|passiot|WS|Une petite carte qui relie un Minitel aux services d’aujourd’hui.|Série 1200 7E1 vers WebSocket, souvent un ESP32 avec adaptation de niveau.|
pavi|Point d’accès vidéotex|central|PAVI|La porte entre le téléphone et les services Minitel.|Il répondait au 3613, 3614 ou 3615 et ouvrait un appel X.25.|
transpac|Réseau Transpac|nuage|X.25|Le réseau de données qui portait le Minitel.|Commutation de paquets X.25, circuits virtuels, facturation au volume.|c
servmini|Centre serveur Minitel|rackmount|3615|L’ordinateur qui envoyait les pages du service.|Accès X.25, une voie logique par visiteur, pages vidéotex.|
pad|Assembleur de paquets|convert|PAD|Il fait parler un simple terminal sur un réseau X.25.|X.3, X.28 et X.29.|
telex|Télex|telexm|TLX|Il écrivait à distance, lettre par lettre, avant la télécopie.|50 bauds, code Baudot ITA2, boucle de courant, réseau séparé.|t
centtlx|Central télex|central|TLX|Il reliait les télex entre eux.|Commutation à 50 bauds, indicatif de réponse.|
telnum|Poste numérique|telip|NUM|Le téléphone à écran d’un standard d’entreprise.|Liaison propriétaire Up0 ou UA, une paire, propre à chaque marque.|t
tels0|Téléphone RNIS|telip|S0|Un téléphone branché en numérique sur le bus S0.|DSS1 (Q.931), numéro MSN ou SDA.|t
tarnis|Adaptateur RNIS|convert|TA|Il relie un ordinateur ou un ancien appareil au RNIS.|V.110, V.120 ou 64 kb/s transparents, un ou deux canaux B.|
tnr0|Terminaison numérique T0|boitier|TNR|Le boîtier de l’opérateur : deux appels à la fois.|2 canaux B à 64 kb/s et un canal D à 16 kb/s, interface S0 côté client.|
tnr2|Terminaison numérique T2|boitier|TNL|Le boîtier de l’opérateur : jusqu’à trente appels à la fois.|30 canaux B et un canal D à 64 kb/s, 2,048 Mb/s, G.703.|
cartez|Carte de postes analogiques|carte|Z|La carte du standard où l’on branche les téléphones simples.|8 à 32 ports FXS, sonnerie et 48 V.|
cartel|Carte de lignes analogiques|carte|LR|La carte du standard qui reçoit les lignes de l’opérateur.|Ports FXO, détection de sonnerie et de tonalité.|
cartet|Carte T0 ou T2|carte|RNIS|La carte du standard qui reçoit les lignes numériques.|Synchronisation du standard sur l’horloge de l’opérateur.|
repart|Répartiteur téléphonique|reglette|RG|Le mur de fils où l’on croise lignes et postes.|Réglettes à couteaux ou autodénudantes, jarretières, côté réseau et côté postes.|p
reglet|Réglette de 10 paires|reglette|10P|Dix paires à portée d’outil.|Modules coupables pour isoler et mesurer une ligne.|p
parafou|Parafoudre de ligne|bouclier|PF|Il protège la ligne de la foudre.|Éclateur à gaz et fusible, à relier à la terre.|p
priset|Prise téléphonique en T|prise|T|La prise murale en forme de T des anciens logements.|Prise gigogne à 8 contacts, paire sur 1 et 3.|p
prisej|Prise RJ11|prise|RJ11|La petite prise du téléphone.|Paire sur les contacts 3 et 4.|p
filtre|Filtre ADSL|filtre|FILTRE|Il sépare la voix et l’Internet sur la même ligne.|Passe-bas sous 4 kHz, un par téléphone.|p
caa|Commutateur d’abonnés|central|CAA|Le central qui connaît votre numéro et vous donne la tonalité.|Commutation à autonomie d’acheminement, cartes d’abonnés, 64 kb/s par voie.|
cts|Commutateur de transit|central|CTS|Il relie les centraux des grandes villes.|Centre de transit secondaire, faisceaux de circuits, SS7.|
cti|Commutateur international|globe|CTI|La sortie du réseau téléphonique vers les autres pays.|Échange de circuits internationaux, conversion de signalisation.|
urad|Concentrateur d’abonnés|armoire|URAD|Il rapproche le central des quartiers éloignés.|Unité de raccordement distante, MIC à 2 Mb/s vers le CAA.|
telalarm|Transmetteur d’alarme|sirene|RTC|Il appelle la télésurveillance par la ligne.|Contact ID ou FSK, à remplacer par IP et 4G.|t
ascens|Téléalarme d’ascenseur|telip|ASC|Le bouton d’appel de la cabine d’ascenseur.|Appel automatique, secours sur batterie, test tous les trois jours (EN 81-28).|t
tpertc|Terminal de paiement sur ligne|tpe|TPE|Il paie par la ligne de téléphone.|Modem V.22bis, à remplacer par IP ou 4G.|t
portier|Portier à deux fils|porte|2F|L’interphone de l’immeuble relié au téléphone.|Bus 2 fils ou port de poste, gâche commandée par touche.|t
bipeur|Récepteur de messages|bipeur|PAGER|Le petit boîtier qui sonne et affiche un numéro.|POCSAG ou ERMES, réception seule.|t
bibop|Bi-Bop|talkie|CT2|Le téléphone de ville des années 1990.|CT2, 864 à 868 MHz, près des bornes seulement.|t
rad2000|Radiocom 2000|voiture|R2000|Le premier téléphone de voiture grand public.|Analogique, bandes VHF et 400 MHz, avant le GSM.|t
`],
['mob','Réseau mobile','#a02a8c',`
bts|Antenne 2G|pylone|2G|L’antenne des premiers téléphones portables.|BTS GSM 900 et 1800, reliée au BSC (Abis).|
nodeb|Antenne 3G|pylone|3G|L’antenne de l’Internet mobile des années 2000.|NodeB UMTS 900 et 2100, interface Iub.|
enb|Antenne 4G|pylone|4G|L’antenne qui relie les téléphones 4G.|eNodeB LTE, interfaces S1 et X2.|
gnb|Antenne 5G|antenne5g|5G|L’antenne qui relie les téléphones 5G.|gNodeB NR, interfaces NG et Xn, 700 MHz, 3,5 GHz et 26 GHz.|
aau|Antenne active|panneauact|MIMO|Un panneau d’antennes qui vise chaque téléphone.|AAU, massive MIMO 32T32R ou 64T64R, formation de faisceau.|
rru|Tête radio|rru|RRU|Le boîtier radio posé près de l’antenne.|RRU ou RRH, reliée par CPRI ou eCPRI.|
bbu|Unité de bande de base|bbu|BBU|Le cerveau de l’antenne, au pied du pylône.|Traitement numérique, synchronisation GNSS ou PTP.|
du|Unité distribuée|bbu|DU|La partie de l’antenne 5G proche du terrain.|O-DU : RLC, MAC et couche physique haute.|
cu|Unité centralisée|bbu|CU|La partie de l’antenne 5G regroupée plus loin.|O-CU : PDCP, SDAP, RRC, interface F1.|v
small|Petite cellule|petitecell|SMALL|Une petite antenne pour une rue ou un hall.|Pico ou micro cellule, quelques centaines de mètres.|e
femto|Femtocellule|petitecell|FEMTO|Une mini antenne de téléphone pour la maison.|HeNB relié par l’accès Internet et IPsec.|e
das|Antennes réparties|mesh|DAS|De petites antennes dans tout un bâtiment.|DAS passif ou actif, multi-opérateurs.|
repgsm|Répéteur mobile|repet|REP|Il renforce le signal du téléphone.|Soumis à l’accord de l’opérateur.|
bsc|Contrôleur 2G|ctrl|BSC|Il commande les antennes 2G.|Interface A vers MSC, Gb vers SGSN.|
rnc|Contrôleur 3G|ctrl|RNC|Il commande les antennes 3G.|Interfaces Iu, Iur et Iub.|
msc|Commutateur mobile|central|MSC|Il connecte les appels des portables.|MSC-S et MGW, VLR intégré.|
hlr|Base des abonnés|bdd|HLR|La liste des abonnés et de leurs forfaits.|HLR ou HSS, authentification AuC, Diameter S6a.|
sgsn|SGSN|coeurmob|SGSN|Il gère les données des téléphones 2G et 3G.|Mobilité et sessions, interface Gn vers GGSN.|
ggsn|GGSN|coeurmob|GGSN|La porte vers Internet en 2G et 3G.|Contextes PDP, APN, interface Gi.|r
mme|MME|coeurmob|MME|Il suit les téléphones 4G et vérifie leurs droits.|Plan de contrôle EPC, S1-MME, S11, S6a.|
sgw|SGW|coeurmob|SGW|Il transporte les données des téléphones 4G.|Ancre de mobilité, GTP-U, S1-U et S5.|
pgw|PGW|coeurmob|PGW|La porte vers Internet en 4G.|Adresse IP du mobile, APN, SGi, PCEF.|r
pcrf|PCRF|coeurmob|PCRF|Il applique les règles du forfait.|Politique et facturation, Gx et Rx.|v
amf|AMF|coeurmob|AMF|Il accueille et suit les téléphones 5G.|Accès et mobilité, N1 et N2.|v
smf|SMF|coeurmob|SMF|Il ouvre les connexions de données en 5G.|Sessions PDU, pilote l’UPF par N4 (PFCP).|v
upf|UPF|coeurmob|UPF|Les données 5G passent par lui.|Plan utilisateur : N3, N6 et N9, GTP-U.|r
ausf|AUSF|coeurmob|AUSF|Il vérifie l’identité des abonnés 5G.|5G-AKA et EAP-AKA’.|v
udm|UDM|bdd|UDM|La liste des abonnés 5G.|Données d’abonnement avec l’UDR.|v
nrf|NRF|annuaire|NRF|L’annuaire des services du réseau 5G.|Découverte de services, architecture SBA en HTTP/2.|v
nssf|NSSF|coeurmob|NSSF|Il choisit la tranche de réseau adaptée.|Network slicing, S-NSSAI.|v
pcf|PCF|coeurmob|PCF|Il décide des règles et priorités en 5G.|Politiques de session, remplace le PCRF.|v
nef|NEF|coeurmob|NEF|Il ouvre le réseau 5G aux applications.|Exposition contrôlée d’API.|v
ims|Cœur IMS|coeurmob|IMS|Il fait passer les appels par la 4G et la 5G.|P-CSCF, I-CSCF et S-CSCF, VoLTE et VoNR.|
smsc|Centre de SMS|mail|SMS|Il garde et distribue les SMS.|SMSC, SMPP, SS7 ou Diameter.|
mec|Calcul en périphérie|rackmount|MEC|Des serveurs tout près des antennes.|ETSI MEC, UPF local, faible latence.|
epdg|ePDG ou N3IWF|tunnel|WiFi|Il permet de téléphoner par le Wi-Fi.|IPsec IKEv2 depuis un accès non 3GPP.|r
segw|Passerelle de sécurité|tunnel|SeGW|Elle protège le lien entre l’antenne et le cœur.|IPsec sur le backhaul.|r
sim|Carte SIM ou eSIM|sim|SIM|La carte qui identifie l’abonné.|IMSI, clé K, profil eUICC.|t
tetra|Relais TETRA|pylone|TETRA|La radio des secours et des transports.|PMR numérique, 380 à 400 MHz, appels de groupe.|
gsmr|Antenne ferroviaire|pylone|GSM-R|Le téléphone des trains.|Bande des 900 MHz, successeur FRMCS en 5G.|
`],
['radio','Radio et faisceaux hertziens','#3a6b1f',`
fh|Faisceau hertzien|gdeparabole|FH|Deux paraboles qui se visent pour remplacer un câble.|6 à 80 GHz, licence le plus souvent, disponibilité selon la pluie.|
odu|Unité radio extérieure|rru|ODU|La partie radio, derrière la parabole.|Émetteur-récepteur, reliée à l’IDU en coaxial ou Ethernet.|
idu|Unité radio intérieure|bbu|IDU|La partie du faisceau installée à l’abri.|Modem, XPIC, modulation adaptative.|
pyl|Pylône|pylone||La grande tour qui porte les antennes.|Autoportant ou haubané, balisage, terre et paratonnerre.|p
eau|Château d’eau|eau||Un point haut souvent utilisé pour les antennes.|Site point haut, convention d’occupation.|p
relais|Relais radio|repet|RPT|Il répète les messages pour couvrir plus loin.|Répéteur VHF ou UHF, décalage d’émission, CTCSS.|
base|Station de base radio|omni|PMR|Le poste central des talkies-walkies.|PMR, DMR (deux intervalles), dPMR.|
talkie|Talkie-walkie|talkie|PMR|Pour parler à plusieurs, en appuyant.|PMR446 (500 mW) ou réseau professionnel.|t
vhf|Radio VHF ou UHF|talkie|VHF|La radio des bateaux, des avions et des équipes.|Marine 156 à 162 MHz, aviation 118 à 137 MHz.|t
hf|Radio HF|onde|HF|La radio qui passe les océans.|3 à 30 MHz, réflexion sur l’ionosphère.|
omni|Antenne omnidirectionnelle|omni|360°|Elle rayonne tout autour.|Gain de 2 à 12 dBi, polarisation verticale.|p
sect|Antenne sectorielle|secteur|120°|Elle couvre une part de camembert.|65 à 120 degrés, inclinaison électrique.|p
yagi|Antenne Yagi|yagi|YAGI|Une antenne qui vise dans une direction.|8 à 18 dBi, éléments directeurs.|p
paneau|Antenne panneau|panneauact|PAN|Une antenne plate qui vise devant elle.|8 à 20 dBi.|p
dish|Antenne parabolique|parabole|dBi|Une antenne qui vise très loin et très fin.|Gain selon le diamètre et la fréquence.|p
fm|Émetteur FM|pylone|FM|Il diffuse la radio FM.|87,5 à 108 MHz, RDS, excursion de 75 kHz.|
dab|Émetteur DAB+|pylone|DAB+|Il diffuse la radio numérique.|Bande III, multiplex OFDM, réseau à fréquence unique.|
am|Émetteur AM|pylone|AM|Il diffuse la radio à grande distance.|Ondes longues et moyennes.|
stl|Liaison studio-émetteur|onde|STL|Elle amène le son du studio à l’antenne.|Codec audio IP ou FH, SMPTE 2022-7.|
studio|Studio radio|micro|ON AIR|Le lieu où l’on fait la radio.|AES67, console, automate de diffusion.|
rds|Codeur RDS|encodeur|RDS|Il envoie le nom de la station à l’autoradio.|Sous-porteuse à 57 kHz.|
duplex|Duplexeur|filtre|DPX|Une seule antenne pour émettre et recevoir.|Filtre à cavités, isolation supérieure à 70 dB.|p
amprf|Amplificateur radio|ampli|PA|Il donne de la puissance au signal.|Classe AB ou Doherty, surveiller le ROS.|
radar|Radar|parabole|RADAR|Il repère des objets par écho.|Bandes S, C ou X.|
ais|Balise AIS ou ADS-B|omni|AIS|Les bateaux et avions donnent leur position.|AIS à 162 MHz, ADS-B à 1090 MHz.|
sdr|Radio logicielle|onde|SDR|Une radio réglée par un logiciel.|Numérisation directe, échantillons IQ.|
radioam|Station radioamateur|onde|HAM|La station d’un passionné autorisé.|Certificat et indicatif obligatoires.|
`],
['spa','Satellite','#1f4b8f',`
geo|Satellite géostationnaire|sat|GEO|Un satellite toujours au même endroit du ciel.|35 786 km d’altitude, environ 500 à 600 ms aller-retour.|
meo|Satellite en orbite moyenne|sat|MEO|Un satellite à mi-hauteur.|2 000 à 35 786 km, environ 150 ms aller-retour.|
leo|Satellite en orbite basse|sat|LEO|Un satellite proche, donc rapide à répondre.|Moins de 2 000 km, environ 20 à 50 ms aller-retour.|
constel|Constellation|constel|LEO|Des centaines de satellites qui se passent le relais.|Liaisons laser entre satellites, relève permanente.|
gnss|Satellite de navigation|gps|GNSS|Il donne la position et l’heure.|GPS, Galileo, GLONASS, BeiDou ; bande L.|
gw_sat|Station terrienne|gdeparabole|GW|La grande antenne qui relie le satellite à Internet.|Téléport, bandes C, Ku ou Ka, diversité de site.|
hubsat|Hub VSAT|rackmount|HUB|Le centre qui commande toutes les petites paraboles.|DVB-S2X à l’aller, MF-TDMA au retour.|r
vsat|Terminal VSAT|parabole|VSAT|La parabole qui donne Internet loin de tout.|0,75 à 2,4 m, BUC et LNB, pointage soigné.|
termleo|Terminal orbite basse|panneauact|LEO|L’antenne plate qui suit les satellites toute seule.|Réseau à commande de phase, bandes Ku ou Ka.|
modsat|Modem satellite|modem|SAT|Il traduit le signal du satellite.|DVB-S2X, ACM, accélération TCP.|
buc|Émetteur BUC|ampli|BUC|Il envoie le signal vers le satellite.|Conversion bande L vers Ku ou Ka, 2 à 40 W.|p
lnb|Tête de réception|lnb|LNB|La pièce devant la parabole, qui capte le signal.|Oscillateur à 9,75 et 10,6 GHz, bascule à 22 kHz.|p
telsat|Téléphone satellite|talkie|SAT|Un téléphone qui marche en mer ou au désert.|Bande L, Iridium, Inmarsat ou Thuraya.|t
sng|Car satellite|camion|SNG|Le camion qui envoie les reportages.|Parabole pointée en route, encodeur DVB-S2.|
avion|Avion connecté|avion|IFC|Il a Internet en vol.|Antenne Ku ou Ka, ou stations au sol.|
bateau|Bateau connecté|bateau|VSAT|Il a Internet en mer.|Antenne stabilisée, L en secours, SMDSM.|
balise|Balise de détresse|capteur|406|Elle appelle les secours par satellite.|406 MHz, Cospas-Sarsat.|t
recgnss|Récepteur GNSS|gps|1PPS|Il reçoit l’heure exacte des satellites.|10 MHz et 1PPS, sert d’horloge aux réseaux.|
`],
['tele','Télévision et diffusion','#5a2a82',`
tetetv|Tête de réseau TV|regie|TV|L’endroit où l’on rassemble toutes les chaînes.|Réception, transcodage, chiffrement, multiplexage.|
tnt|Émetteur TNT|pylone|TNT|La tour qui diffuse la télévision.|DVB-T ou DVB-T2, UHF 470 à 694 MHz.|
rateau|Antenne râteau|rateau|UHF|L’antenne de télévision sur le toit.|UHF bande IV et V, filtre 4G et 5G.|p
parabtv|Parabole TV|parabole|DVB-S|Elle capte la télévision par satellite.|DVB-S2, Astra 19,2° E, Eutelsat 5° O.|p
multisw|Multiswitch|multi|SAT|Il partage une parabole entre plusieurs logements.|5 ou 9 entrées, DiSEqC, ou unicable.|
ampcoax|Amplificateur coaxial|ampli|dBµV|Il renforce le signal de télévision.|Viser 47 à 77 dBµV à la prise en TNT.|
repcoax|Répartiteur coaxial|coupleur|1:4|Il partage le câble de télévision.|Environ 4 dB de perte en deux voies, 8 dB en quatre.|p
derivcoax|Dérivateur|tap|TAP|Il prend un peu de signal au passage.|Atténuation de dérivation de 10 à 24 dB.|p
prisetv|Prise TV|prise|TV|La prise de l’antenne au mur.|Connecteur IEC 9,52 mm ou F.|p
cmts|CMTS|rackmount|CMTS|Il donne Internet par le câble TV à tout un quartier.|DOCSIS 3.1, CCAP, Remote PHY.|r
noeudhfc|Nœud optique|convert|HFC|Il fait passer de la fibre au câble TV.|Fibre jusqu’au quartier, puis coaxial.|
amphfc|Amplificateur de réseau câblé|ampli|HFC|Il renforce le câble TV dans la rue.|Téléalimenté en 60 ou 90 V alternatif.|
enco|Encodeur vidéo|encodeur|HEVC|Il réduit la taille de la vidéo.|H.264, HEVC ou AV1, SRT ou RTMP.|
muxtv|Multiplexeur TV|coupleur|MUX|Il réunit plusieurs chaînes sur un canal.|Flux de transport MPEG, statmux.|
modtv|Modulateur|onde|QAM|Il prépare le signal pour l’antenne ou le câble.|DVB-T2, DVB-C ou DVB-S2.|
deco|Décodeur|decodeur|STB|La boîte branchée à la télévision.|IPTV multicast (IGMP) ou OTT, carte ou DRM.|t
iptv|Serveur IPTV|serveur|IPTV|Il envoie les chaînes par Internet.|Multicast IGMPv3 et PIM-SSM, unicast en repli.|v
vod|Vidéo à la demande|bdd|VOD|Les films que l’on choisit.|HLS ou DASH, débit adaptatif.|v
cdn|Réseau de diffusion|constel|CDN|Des copies du contenu près des spectateurs.|Caches en périphérie, anycast.|v
drm|Serveur de droits|cadenas|DRM|Il vérifie que vous avez le droit de regarder.|Widevine, FairPlay, PlayReady.|v
camtv|Caméra de plateau|camera|SDI|La caméra du studio.|3G ou 12G-SDI, NDI ou ST 2110.|t
regie|Régie|regie|PGM|Là où l’on choisit l’image à l’antenne.|Mélangeur, incrustation, réseau d’ordres.|
grille|Grille vidéo|coeur|SDI|Elle envoie chaque image au bon endroit.|Matrice SDI, bascule dans l’intervalle vertical.|
st2110|Passerelle vidéo IP|convert|2110|Elle fait passer la vidéo du studio sur le réseau.|SMPTE ST 2110, PTP ST 2059, IGMP.|
tvpro|Écran d’affichage|tv|DS|L’écran d’information d’un hall ou d’un magasin.|Lecteur intégré, gestion à distance.|t
tv|Télévision|tv||L’écran du salon.|HDMI 2.1, TNT, HbbTV.|t
`],
['term','Utilisateurs et terminaux','#33506e',`
pc|Ordinateur fixe|pc||L’ordinateur de bureau.|1 ou 2,5 Gb/s, 802.1X, Wake-on-LAN.|t
lap|Ordinateur portable|portable||L’ordinateur que l’on emporte.|Wi-Fi 6 ou 7, station d’accueil USB-C.|t
tel_m|Téléphone portable|mobile||Le téléphone de tous les jours.|4G, 5G, Wi-Fi, VoLTE.|t
tab|Tablette|tablette||Un grand écran tactile.|Wi-Fi ou cellulaire.|t
leger|Client léger|pc|VDI|Un écran relié à un ordinateur distant.|RDP, PCoIP ou Blast vers une ferme VDI.|t
station|Station de travail|serveur|CAO|Un ordinateur puissant pour créer.|10 Gb/s, GPU professionnel.|t
impr|Imprimante|imprim||Elle imprime.|IPP, 9100, VLAN séparé conseillé.|t
copieur|Copieur multifonction|imprim|MFP|Elle imprime, copie et numérise.|Numérisation vers SMB ou courriel, badge.|t
scan|Scanner|scanner||Il numérise des documents.|TWAIN, WIA ou eSCL.|t
tpe|Terminal de paiement|tpe|CB|Pour payer par carte.|PCI DSS : réseau isolé.|t
caisse|Caisse|borneec|POS|La caisse du magasin.|Point de vente, imprimante ticket, tiroir.|t
borne|Borne interactive|borneec||Un écran à disposition du public.|Mode kiosque, réseau isolé.|t
jeu|Console de jeux|manette||Pour jouer, seul ou en ligne.|UPnP, NAT ouvert conseillé.|t
montre|Montre connectée|montre|BLE|Elle parle au téléphone.|BLE, Wi-Fi ou LTE.|t
perso|Utilisateur|perso||Une personne.|Identité, rôle et droits.|t
equipe|Équipe|groupe||Un groupe de personnes.|Groupe d’annuaire, politique commune.|t
nomade|Télétravailleur|portable|VPN|Une personne qui travaille à distance.|VPN ou ZTNA, poste géré.|t
visiteur|Visiteur|perso|INV|Un invité, avec un accès limité.|Portail captif, VLAN invité isolé.|t
`],
['iot','Objets, bâtiment et industrie','#0f7a4f',`
cam|Caméra IP|camip|IP|Elle filme et envoie l’image sur le réseau.|ONVIF, H.265, 4 à 8 Mb/s, PoE af ou at.|te
dome|Caméra dôme|dome|PTZ|Une caméra ronde, parfois orientable.|PTZ, PoE at ou bt.|te
nvr|Enregistreur vidéo|nvr|NVR|Il garde les images des caméras.|RAID, durée de conservation, VLAN vidéo.|
badgeuse|Lecteur de badge|badge|ACS|Il ouvre la porte aux bons badges.|OSDP préférable à Wiegand, DESFire.|te
porte|Porte contrôlée|porte|ACS|Une porte qui s’ouvre avec un badge.|Ventouse ou gâche, sécurité positive.|t
alarme|Centrale d’alarme|bouclier|ALM|Elle surveille et prévient.|EN 50131, double transmission IP et 4G.|
sirene|Sirène|sirene||Elle fait du bruit en cas de danger.|Autoalimentée, autoprotégée.|t
capt|Capteur|capteur||Il mesure : température, présence, porte.|MQTT, LoRaWAN, Zigbee ou Modbus.|t
thermo|Sonde de température|thermo|°C|Elle mesure la chaleur.|PT100, 1-Wire ou IP.|t
act|Actionneur|moteur|ACT|Il agit : ouvre, ferme, allume.|Relais, 0-10 V ou bus.|t
gwiot|Passerelle d’objets|passiot|IoT|Elle relie les objets au réseau.|MQTT TLS, traduction de protocoles, traitement local.|
broker|Serveur MQTT|file|MQTT|La boîte aux lettres des objets.|MQTT 1883 ou 8883, QoS 0, 1 et 2.|v
lampe|Éclairage connecté|lampe|DALI|Une lampe commandée à distance.|DALI-2, Zigbee ou PoE.|t
gtb|Gestion du bâtiment|ihm|GTB|Elle commande chauffage, air et lumière.|BACnet/IP, KNX ou Modbus TCP.|v
knx|Passerelle KNX|passiot|KNX|Elle relie le bus du bâtiment au réseau.|KNXnet/IP, KNX Secure.|
compt|Compteur communicant|compteur|kWh|Il compte l’électricité, l’eau ou le gaz.|CPL G3, M-Bus ou LoRaWAN.|t
plc|Automate industriel|automate|API|Le petit ordinateur qui commande une machine.|CEI 61131-3, PROFINET, EtherNet/IP, Modbus TCP.|
rtu|Unité distante|automate|RTU|Elle surveille un site isolé.|CEI 60870-5-104 ou DNP3.|
ihm|Écran de conduite|ihm|IHM|L’écran qui commande la machine.|OPC UA, écran tactile durci.|
scada|Supervision industrielle|courbe|SCADA|Elle montre toute l’usine sur un écran.|OPC UA, historisation, zones CEI 62443.|v
variateur|Variateur|moteur|VFD|Il règle la vitesse d’un moteur.|EtherCAT, PROFINET ou Modbus.|t
robot|Robot|robot||Le bras qui travaille à l’usine.|Temps réel, arrêt de sécurité SIL 2 ou 3.|t
gwind|Passerelle industrielle|passiot|RS485|Elle relie de vieilles machines au réseau.|Modbus RTU vers TCP, PROFIBUS vers PROFINET.|
recharge|Borne de recharge|recharge|OCPP|Elle recharge les voitures électriques.|OCPP 1.6 ou 2.0.1, délestage.|t
voit|Véhicule connecté|voiture|V2X|Une voiture reliée au réseau.|eSIM, C-V2X ou ITS-G5.|t
drone|Drone|drone||Il vole et filme.|2,4 ou 5,8 GHz, 4G, signalement électronique.|t
`],
['ener','Énergie et infrastructure','#5b5f66',`
ups|Onduleur|onduleur|UPS|Il garde le courant quand il y a une coupure.|En ligne double conversion, SNMP, autonomie à calculer.|
pdu|Réglette électrique|pdu|PDU|La multiprise de la baie.|Mesurée ou commutée, voies A et B.|p
ge|Groupe électrogène|groupe_e|GE|Le moteur qui fait du courant.|Démarrage en 10 à 15 s, inverseur ATS.|
sts|Commutateur de source|nat|STS|Il passe d’une arrivée électrique à l’autre.|Bascule statique en moins de 10 ms.|
redr|Atelier 48 V|pile_e|48V|L’alimentation des équipements télécom.|Redresseurs N+1, positif à la terre (−48 V).|
batt|Batteries|pile_e|BAT|La réserve de courant.|Plomb VRLA ou LiFePO4.|p
solaire|Panneaux solaires|soleil|PV|Du courant avec le soleil.|MPPT, sites isolés.|p
clim|Climatisation|clim|CRAC|Elle refroidit la salle.|N+1, allée froide, 18 à 27 °C conseillés à l’entrée des serveurs.|
baie|Baie|baie|42U|L’armoire où l’on range les équipements.|19 pouces, 600 ou 800 mm de large.|p
coffret|Coffret réseau|baie|9U|Une petite baie murale.|19 pouces, 6 à 12U.|p
patch|Panneau de brassage|panneau|24|Les prises murales arrivent ici.|24 ports Cat 6A, masse reprise.|p
rj|Prise murale RJ45|prise|RJ45|La prise réseau au mur.|T568B, Cat 6 ou 6A, 90 m de câble fixe au plus.|p
armrue|Armoire de rue|armoire||L’armoire technique sur le trottoir.|IP55, énergie et ventilation.|p
terre|Terre|terre|PE|Elle évacue le courant dangereux.|Équipotentialité des baies et des mâts.|p
bat|Bâtiment|batiment||Un immeuble ou un bureau.|Site, local technique par étage.|
mais|Maison|maison||Un logement.|Tableau de communication, RJ45 en étoile.|
dc|Centre de données|datacentre|DC|Le bâtiment où vivent les serveurs.|Niveaux Tier I à IV ou EN 50600.|
usine|Usine|usine||Un site industriel.|Réseau OT séparé de l’IT.|
shelter|Local technique|nro|SHELT|Le petit local au pied de l’antenne.|Énergie, clim, terre, alarme intrusion.|
`],
['cloud','Cloud et éléments logiques','#2a6f97',`
net|Internet|globe|WWW|Le réseau mondial.|AS multiples, BGP.|vc
nuage|Réseau ou nuage|nuage||Un réseau dont on ne montre pas le détail.|Domaine externe ou abstrait.|vc
fai|Opérateur|nuage|FAI|L’entreprise qui fournit la connexion.|AS de transit ou d’accès, engagement de service.|vc
mpls|Réseau privé d’opérateur|nuage|MPLS|Un réseau privé loué pour relier des sites.|L3VPN ou VPLS, classes de service.|vc
pub|Cloud public|nuage|CLOUD|Des serveurs loués par Internet.|IaaS et PaaS, responsabilité partagée.|v
prive|Cloud privé|nuage|PRIV|Un cloud réservé à une seule entreprise.|Sur site ou hébergé.|v
region|Région cloud|zone|REG|Un groupe de centres de données d’un même pays.|Plusieurs zones de disponibilité.|v
az|Zone de disponibilité|zone|AZ|Un centre de données indépendant des autres.|Énergie et réseau séparés.|v
vpc|Réseau virtuel (VPC)|zone|VPC|Votre réseau privé dans le cloud.|CIDR sans recouvrement, tables de routage.|vr
subnet|Sous-réseau|vlan|IP|Un petit réseau dans le grand.|Préfixe, passerelle, plage DHCP.|v
vlan|VLAN|vlan|VLAN|Un réseau séparé sur les mêmes câbles.|802.1Q, 1 à 4094.|v
vxlan|Réseau superposé|vlan|VNI|Un réseau dessiné par-dessus un autre.|VXLAN UDP 4789, EVPN, MTU + 50 octets.|v
vrf|VRF|coeur|VRF|Plusieurs routeurs dans un seul.|Tables de routage isolées, RD et RT.|vr
asn|Système autonome|zone|AS|Un réseau dirigé par une seule organisation.|ASN 16 ou 32 bits, privé 64512 à 65534.|v
dmz|Zone démilitarisée|zone|DMZ|La zone tampon entre Internet et l’entreprise.|Services exposés, aucun flux direct vers l’intérieur.|v
natgw|Passerelle NAT|nat|NAT|Les serveurs sortent sur Internet sans être visibles.|Sortie seulement, adresse publique partagée.|vr
vpngw|Passerelle VPN cloud|tunnel|VPN|Le tunnel entre l’entreprise et le cloud.|IPsec, BGP, deux tunnels.|vr
direct|Liaison cloud dédiée|repet|DX|Un câble privé vers le cloud.|1 à 100 Gb/s en colocation, eBGP, VLAN.|v
clb|Répartiteur cloud|equilibre|LB|Il partage les visiteurs entre serveurs cloud.|L4 ou L7, multizone.|v
faas|Fonction sans serveur|fonction|FaaS|Un petit programme lancé à la demande.|Déclenché par événement, démarrage à froid.|v
saas|Logiciel en ligne|appli|SaaS|Un logiciel utilisé par Internet.|SSO, SCIM, sortie locale conseillée.|v
vip|Adresse virtuelle|equilibre|VIP|Une adresse partagée par deux appareils.|VRRP (RFC 9568), HSRP ou CARP.|v
txt|Texte libre|texte||Un titre ou une remarque.||v
`],...SERVICES];
export const EQ={};export const FA={};
for(const[k,n,c,s]of FAM){FA[k]={k,n,c,L:[]};for(const l of s.trim().split('\n')){const[id,nom,g,b,s1,x,f='',logo='']=l.split('|');EQ[id]={id,n:nom,g,b,s:s1,x,f,fam:k,c,...(logo?{logo}:{})};FA[k].L.push(EQ[id])}}
export const a=(k,f)=>!!EQ[k]?.f.includes(f);
/* Liaisons : clé|nom|couleur|trait|explication simple|précision|longueur maximale (m)|débit habituel|support
   trait : épaisseur, puis - tirets, . pointillés, z onde radio, = double */
export const LFAM=[
['cu','Cuivre et RJ45',`
rj5e|RJ45 Cat 5e|#2553c9|3|Le câble réseau courant.|1000BASE-T, 2,5GBASE-T, 100 m.|100|1 Gb/s|cu
rj6|RJ45 Cat 6|#1c6fd1|3|Un câble réseau pour la maison et le bureau.|1000BASE-T sur 100 m, 10GBASE-T sur 55 m sans blindage.|100|1 Gb/s|cu
rj6a|RJ45 Cat 6A|#0a6fb0|3.5|Un câble réseau pour les hauts débits.|10GBASE-T sur 100 m, 500 MHz.|100|10 Gb/s|cu
rj7|RJ45 Cat 7 ou 7A|#0a5a92|3.5|Un câble réseau blindé, en fixe.|600 à 1000 MHz, S/FTP, GG45 ou TERA d’origine.|100|10 Gb/s|cu
rj8|RJ45 Cat 8|#083f6b|4|Un câble très rapide et court, entre serveurs.|25 ou 40GBASE-T sur 30 m.|30|25 Gb/s|cu
poe|RJ45 avec PoE|#c98a00|3.5|Le câble réseau qui donne aussi le courant.|802.3af 15,4 W, at 30 W, bt 60 ou 90 W au départ.|100|1 Gb/s|cu
dac|DAC (cuivre direct)|#3b4a63|4.5|Un câble court et rapide, dans la même baie.|Twinax passif SFP+, SFP28 ou QSFP28, quelques mètres.|7|10 Gb/s|cu
croise|RJ45 croisé|#5b7fd1|3-|Un câble pour relier deux appareils identiques.|T568A vers T568B, inutile avec Auto MDI-X.|100|100 Mb/s|cu
console|Câble console|#29a3c4|2.5-|Le câble pour régler un équipement en direct.|RS-232 9600 8N1 ou USB, RJ45 inversé.|15|9,6 kb/s|cu
s0|Bus S0 (RNIS)|#a3541a|3|Huit téléphones numériques sur le même câble.|2B+D, 4 fils, résistances de 100 ohms au bout, bus court de 100 à 200 m.|1000|144 kb/s|cu
t0|Accès de base T0|#b8651f|2.5=|La ligne numérique d’un petit bureau : deux appels.|2 canaux B et un canal D à 16 kb/s.|1000|144 kb/s|cu
upn|Ligne de poste numérique|#9a6b3a|2.5-|La paire d’un poste numérique d’entreprise.|Up0 ou UA, une paire, longueur donnée par la marque.|1000|144 kb/s|cu
perite|Prise péri-informatique|#5f6b4a|2-|Le câble entre le Minitel et un autre appareil.|DIN 5 broches, collecteur ouvert, 1200 bauds, 7 bits, parité paire.|10|1200 b/s|cu
x25|Liaison X.25|#4a6b7a|3-|Un ancien lien de données entre entreprises.|LAPB, 9,6 à 64 kb/s, V.35 ou V.24.|5000|64 kb/s|cu
telexl|Ligne télex|#6b5a3a|2.|La ligne séparée du télex.|Boucle de courant, 50 bauds.|10000|50 b/s|cu
spe|Ethernet sur une paire|#4d6db3|2.5|Un câble réseau à deux fils, pour l’usine.|10BASE-T1L, jusqu’à 1000 m, PoDL.|1000|10 Mb/s|cu
paire|Paire téléphonique|#8a6d3b|2|La ligne de téléphone.|SYT ou 88 series, analogique 48 V.|5000|64 kb/s|cu
xdsl|Ligne ADSL ou VDSL|#a5661a|2.5-|Internet sur la ligne de téléphone.|ADSL2+ jusqu’à 24 Mb/s, VDSL2 jusqu’à 100 Mb/s près du DSLAM.|5000|20 Mb/s|cu
e1|E1, T2 ou T1|#7d5a12|3|Trente conversations dans un seul câble.|2,048 Mb/s, G.703, 120 ohms.|200|2 Mb/s|cu
usb|USB|#6b7687|2.5|Le câble des accessoires.|USB 2.0 : 5 m ; USB 3 : 3 m environ.|5|480 Mb/s|cu
hdmi|HDMI ou DisplayPort|#6b7687|3|Le câble de l’écran.|HDMI 2.1 48 Gb/s, court en passif.|5|48 Gb/s|cu
rs232|Série RS-232|#7a8496|2-|Un vieux câble pour deux appareils.|15 m, point à point.|15|115 kb/s|cu
rs485|Bus RS-485 ou Modbus|#0f7a4f|2.5-|Un câble commun à plusieurs machines.|1200 m, 32 charges, résistances de 120 ohms.|1200|100 kb/s|cu
bus|Bus de terrain|#16803f|3-|Le câble des automates.|PROFIBUS, CAN, KNX ou DALI selon le métier.|1000|500 kb/s|cu
cpl|Courant porteur (CPL)|#b97a00|2.5.|Le réseau dans les fils électriques.|HomePlug AV2, même tableau et même phase.|200|200 Mb/s|cu
`],
['fo','Fibre optique',`
os2|Fibre monomode OS2|#e0b400|3.5|La fibre des longues distances. Gaine jaune.|9/125 µm, 1310 et 1550 nm, LR 10 km, ER 40 km.|10000|10 Gb/s|sm
om1|Fibre multimode OM1 ou OM2|#e07a10|3|Une ancienne fibre de bâtiment. Gaine orange.|62,5 ou 50 µm, 1000BASE-SX 220 à 550 m.|550|1 Gb/s|mm
om3|Fibre multimode OM3|#15a8a8|3.5|La fibre des bâtiments. Gaine turquoise.|10GBASE-SR 300 m, 100GBASE-SR4 70 m.|300|10 Gb/s|mm
om4|Fibre multimode OM4|#b0418f|3.5|Une fibre plus performante. Gaine turquoise ou violette.|10GBASE-SR 400 m, 100GBASE-SR4 100 m.|400|10 Gb/s|mm
om5|Fibre multimode OM5|#8dbb1f|3.5|La fibre multimode la plus récente. Gaine vert citron.|SWDM de 850 à 953 nm.|400|100 Gb/s|mm
bidi|Fibre bidirectionnelle|#c9a400|3-|Une seule fibre pour l’aller et le retour.|BX : 1310/1490 ou 1270/1330 nm, modules appairés.|10000|10 Gb/s|sm
aoc|AOC (fibre active)|#ff6f3c|4|Un câble de fibre avec ses modules collés.|SFP+ à QSFP-DD, jusqu’à 100 m.|100|40 Gb/s|mm
mpo|Tronc MPO ou MTP|#12807f|6|Douze fibres ou plus dans un seul câble.|8, 12 ou 24 fibres, polarité A, B ou C.|100|400 Gb/s|mm
pon|Fibre d’abonné (PON)|#d99a00|3-|La fibre partagée jusqu’à la maison.|GPON 2,488/1,244 Gb/s ou XGS-PON 9,953 Gb/s, 20 km.|20000|8 Gb/s|sm
gpon|GPON|#c98200|3-|La fibre partagée des abonnés, jusqu’à 2,5 Gb/s.|G.984 : 1490 nm descendant, 1310 nm montant, 20 km.|20000|2,5 Gb/s|sm
xgpon|XGS-PON|#a86a00|3.5-|La fibre partagée des offres à 8 Gb/s.|G.9807.1 : 1577 nm descendant, 1270 nm montant, 20 km.|20000|10 Gb/s|sm
epon|EPON|#b59a00|3-|Une fibre partagée, fréquente en Asie.|IEEE 802.3ah : 1,25 Gb/s ; 802.3av : 10 Gb/s.|20000|1 Gb/s|sm
noire|Fibre noire|#3a3a3a|4|Une fibre louée sans équipement.|IRU, réflectométrie à la livraison.|80000|selon l’équipement|sm
wdm|Longueur d’onde (WDM)|#d6246e|4=|Une couleur de lumière dans une fibre partagée.|DWDM 50, 75 ou 100 GHz, cohérent.|80000|100 Gb/s|sm
sdh|SDH ou OTN|#8a4b2d|4=|Le transport protégé de l’opérateur.|STM-16 : 2,5 Gb/s ; OTU4 : 112 Gb/s.|80000|10 Gb/s|sm
mer|Câble sous-marin|#0b4f8a|6=|La fibre au fond de l’océan.|Répéteurs tous les 60 à 100 km.|15000000|dizaines de Tb/s|sm
cpri|Liaison d’antenne CPRI|#a02a8c|3.5|La fibre entre l’antenne et son cerveau.|CPRI ou eCPRI, 25 Gb/s, latence de 100 µs environ.|20000|25 Gb/s|sm
`],
['san','Stockage et calcul',`
fc|Fibre Channel|#e0601f|4|Le lien réservé au stockage.|16GFC : 125 m en OM4 ; 32GFC : 100 m ; 10 km en monomode.|125|16 Gb/s|san
fcoe|FCoE|#d9822b|4-|Le stockage sur le réseau Ethernet.|DCB, sans perte, VLAN dédié.|300|10 Gb/s|san
isc|iSCSI|#8a6d1f|3.5-|Le stockage par le réseau ordinaire.|TCP 3260, MTU 9000, réseau séparé.|100|10 Gb/s|san
nvme|NVMe-oF|#c4421a|4|Le stockage très rapide.|RoCEv2, TCP ou FC-NVMe.|100|100 Gb/s|san
sas|SAS|#7a4a22|4|Le câble des tiroirs de disques.|12 ou 24 Gb/s par voie, quelques mètres en cuivre.|10|48 Gb/s|san
ib|InfiniBand|#5a2a82|5|Le réseau des supercalculateurs.|HDR 200, NDR 400 Gb/s, RDMA natif.|100|200 Gb/s|san
`],
['cx','Coaxial et vidéo',`
coax|Coaxial TV|#5b5f66|3|Le câble de l’antenne ou de la parabole.|75 ohms, 17 VATC, 950 à 2150 MHz en satellite.|100|TV|coax
hfc|Câble opérateur (HFC)|#7a4a22|4|Le câble TV de la rue, avec Internet.|DOCSIS 3.1 : 10 Gb/s descendant partagé.|1000|1 Gb/s|coax
rf|Câble d’antenne 50 ohms|#3f7d3a|3|Le câble entre la radio et son antenne.|Type LMR-400 ou 7/8 de pouce, limiter la longueur.|100|radio|coax
sdi|SDI|#16803f|3.5|Le câble des caméras de télévision.|3G-SDI 100 m environ, 12G-SDI 60 m environ.|100|3 Gb/s|coax
guide|Guide d’onde|#6b4a2d|5|Un tuyau creux pour les ondes très hautes.|Faisceaux au-delà de 6 GHz, pressurisé.|60|radio|coax
`],
['air','Sans fil',`
wifi|Wi-Fi|#6a3fa3|3z|Sans câble, dans la maison ou le bureau.|802.11ax ou be, 2,4, 5 et 6 GHz, WPA3.|50|300 Mb/s|air
wifip|Pont Wi-Fi|#8453c9|3z|Un lien radio entre deux bâtiments.|5 GHz : quelques km ; 60 GHz : 1 km environ.|5000|500 Mb/s|air
m2|2G|#c06bb2|2z|Les appels et SMS des premiers portables.|GSM, GPRS et EDGE.|35000|200 kb/s|air
m3|3G|#b04aa0|2.5z|L’Internet mobile des années 2000.|UMTS et HSPA+.|10000|10 Mb/s|air
m4|4G|#a02a8c|3z|L’Internet mobile courant.|LTE, 700 à 2600 MHz.|10000|100 Mb/s|air
m5|5G|#82106e|3.5z|L’Internet mobile le plus rapide.|NR, 700 MHz, 3,5 GHz et 26 GHz.|5000|1 Gb/s|air
fhz|Faisceau hertzien|#3a6b1f|4z|Deux paraboles face à face.|6 à 80 GHz, de 1 à 50 km selon la bande.|50000|1 Gb/s|air
satu|Lien satellite|#1f4b8f|3.5z|La liaison entre le sol et le satellite.|Bandes L, C, Ku ou Ka ; pluie à prendre en compte.|40000000|100 Mb/s|air
isl|Lien entre satellites|#4a86d8|3z|Les satellites se parlent par laser.|Liaison optique, 100 Gb/s annoncés.|5000000|100 Gb/s|air
bt|Bluetooth|#2f7fd6|2z|Pour les accessoires tout proches.|BLE, 2,4 GHz, 10 à 100 m.|30|1 Mb/s|air
zb|Zigbee, Thread ou Z-Wave|#16803f|2z|Les petits objets de la maison.|Maillage, 250 kb/s au plus.|30|250 kb/s|air
lora|LoRaWAN ou Sigfox|#0f7a4f|2.5z|De petits messages, très loin.|868 MHz, 2 à 15 km.|15000|5 kb/s|air
nfcz|NFC ou RFID|#5b7f1f|2z|Sans contact, à quelques centimètres.|13,56 MHz ou UHF.|10|424 kb/s|air
decz|DECT|#b97a00|2z|Le téléphone sans fil.|1,9 GHz, 50 m dedans, 300 m dehors.|300|32 kb/s|air
pmr|Radio professionnelle|#4d7f3e|2.5z|Les talkies-walkies.|VHF ou UHF, DMR, TETRA.|40000|9,6 kb/s|air
diff|Diffusion TV ou radio|#5a2a82|3z|Un émetteur, des milliers de récepteurs.|TNT, FM, DAB+ ou satellite TV.|80000|24 Mb/s|air
laser|Liaison laser (FSO)|#d6246e|3z|Un rayon de lumière dans l’air.|Sensible au brouillard, 1 à 2 km.|2000|10 Gb/s|air
gnssz|Signal GNSS|#54637a|2z|L’heure et la position venues du ciel.|Bande L1 à 1575,42 MHz.|25000000|50 b/s|air
`],
['log','Liens logiques',`
trunk|Trunk 802.1Q|#17263c|4|Un câble qui porte plusieurs réseaux séparés.|VLAN étiquetés, VLAN natif à préciser.||selon le lien|log
lag|Agrégat LACP|#17263c|5=|Plusieurs câbles qui n’en font qu’un.|802.3ad ou 802.1AX, équilibrage par flux.||n × débit|log
ipsec|Tunnel IPsec|#c42d52|3-|Un tunnel secret à travers Internet.|IKEv2, ESP, AES-GCM.||selon l’accès|log
wg|Tunnel WireGuard|#8a1f3c|3-|Un tunnel secret, simple et rapide.|UDP 51820, clés Curve25519.||selon l’accès|log
gre|Tunnel GRE|#b4531f|3-|Un tunnel simple, sans secret.|Protocole 47, MTU 1476.||selon l’accès|log
vx|Tunnel VXLAN|#7a3fa8|3-|Un réseau dessiné par-dessus un autre.|UDP 4789, 50 octets d’en-tête.||selon le lien|log
gnv|Tunnel GENEVE|#8d4fc0|3-|Un réseau superposé, très souple.|UDP 6081, options extensibles (RFC 8926).||selon le lien|log
qinq|Q-in-Q|#3b4a63|4|Un VLAN rangé dans un autre VLAN.|802.1ad, étiquette de service 0x88A8.||selon le lien|log
srv6|SRv6 ou SR-MPLS|#0d8f7a|3-|Le chemin est écrit dans le paquet.|Liste de segments, TI-LFA, sans LDP.||selon le lien|log
pw|Pseudofil ou VPLS|#2f6f8f|3-|Un câble imaginaire à travers l’opérateur.|EoMPLS, VPWS ou EVPN-VPWS.||selon le contrat|log
l2tp|Tunnel L2TP|#a5491a|3-|Un tunnel qui transporte des abonnés.|L2TPv2, UDP 1701, entre LAC et LNS.||selon l’accès|log
pppoe|Session PPPoE ou IPoE|#7a5a00|2.5-|La connexion d’un abonné à son opérateur.|PPPoE : MTU 1492 ; IPoE : DHCP et option 82.||selon l’offre|log
dslite|IPv4 dans IPv6|#5a6f1f|3-|L’ancien Internet transporté dans le nouveau.|DS-Lite, MAP-E ou 464XLAT, MTU à surveiller.||selon l’accès|log
lsp|Chemin MPLS|#0b7a80|3-|Une route réservée chez l’opérateur.|LDP, RSVP-TE ou Segment Routing.||selon le contrat|log
ebgp|Session eBGP|#0a5a92|2.5.|Deux organisations échangent leurs routes.|TCP 179, AS différents.|||log
ibgp|Session iBGP|#4a86d8|2.5.|Les routes partagées dans un même réseau.|Même AS, maillage complet ou réflecteur.|||log
vpnv4|MP-BGP VPN|#6b3fa0|2.5.|Les routes des clients voyagent sans se mélanger.|VPNv4 et VPNv6, RD et RT par VRF.|||log
evpn|Session EVPN|#8a3fb0|2.5.|Les switchs s’échangent leurs carnets d’adresses.|MP-BGP, famille L2VPN EVPN, types 2, 3 et 5.|||log
ospf|Voisinage OSPF ou IS-IS|#16803f|2.5.|Les routeurs se racontent les chemins.|OSPFv2, OSPFv3 ou IS-IS, zones et coûts.|||log
sip|Appels (SIP et RTP)|#7a5a00|2.5.|Le chemin des conversations.|SIP 5060 ou 5061, RTP en UDP.|||log
appel|Appel téléphonique|#8a4b1f|2.5.|Une conversation de bout en bout.|Circuit commuté à 64 kb/s ou flux RTP.|||log
ttel|Session Minitel|#4d7a3a|2.5.|Les pages que le Minitel échange avec un service.|Vidéotex sur V.23, puis X.25.||1200 b/s|log
ss7l|Signalisation SS7|#7a2f5a|2.5.|Les centraux préparent les appels par un réseau à part.|ISUP, MTP, 64 kb/s par canal sémaphore.|||log
h248|Commande de passerelle|#5a4b8a|2.5.|Le cerveau commande les passerelles de voix.|H.248 ou MGCP.|||log
app|Flux d’application|#54637a|2.5-|Qui parle à qui.|Port et protocole à noter.|||log
ha|Secours (HA)|#c98a00|3.|Deux appareils qui se surveillent.|Battement de cœur, VRRP, synchronisation d’état.|||log
rep|Réplication|#8a4b2d|3-|Une copie permanente vers un autre lieu.|Synchrone ou asynchrone.|||log
oob|Administration|#8792a5|2-|Le chemin réservé aux administrateurs.|Réseau de gestion hors bande.|||log
`],
['en','Énergie',`
v230|Courant 230 V|#c42d52|2.5|L’alimentation électrique.|3G1,5 ou 3G2,5, voies A et B.|50|courant|en
v48|Courant 48 V|#8a1f3c|3|L’alimentation des équipements télécom.|−48 V continu, forte section.|30|courant|en
pe|Mise à la terre|#5b8f1f|2.5-|Elle protège les personnes et le matériel.|Vert et jaune, 6 mm² au moins pour une baie.|50|terre|en
`]];
export const LI={};for(const[k,,s]of LFAM)for(const l of s.trim().split('\n')){const[id,n,c,t,s1,x,m,v,u]=l.split('|');LI[id]={id,n,c,w:parseFloat(t),t:t.replace(/[\d.]*\d/,''),s:s1,x,m:+m||0,v,u,fam:k}}
/* zones : clé, nom, couleur, explication */
export const ZN={site:['Site ou bâtiment','#54637a','Tout ce qui se trouve au même endroit.'],etage:['Étage ou local','#7d8798','Une partie du bâtiment.'],salle:['Salle technique','#3b4a63','La pièce des équipements.'],baie:['Baie','#17263c','Une armoire de matériel.'],vlan:['VLAN ou sous-réseau','#2553c9','Un réseau séparé des autres.'],vrf:['VRF','#6b3fa0','Une table de routage séparée.'],vdom:['VDOM','#a8385a','Un pare-feu virtuel.'],vni:['Réseau VXLAN','#7a3fa8','Un même réseau étiré sur plusieurs lieux.'],coeurm:['Cœur MPLS ou SR','#0b7a80','Les routeurs qui portent les étiquettes de l’opérateur.'],pop:['Point de présence','#0c5f8a','Un lieu où l’opérateur rassemble ses équipements.'],dmz:['Zone exposée (DMZ)','#c42d52','Une zone tampon entre Internet et l’intérieur.'],confiance:['Zone de confiance','#16803f','Le réseau protégé.'],hote:['Hyperviseur','#e06a00','Un serveur qui en contient plusieurs, virtuels.'],conteneurs:['Hôte Docker','#1d63ed','Les conteneurs qui tournent sur une même machine.'],grappe:['Grappe Kubernetes ou d’hyperviseurs','#326ce5','Plusieurs machines qui travaillent ensemble.'],cloud:['Cloud ou région','#2a6f97','Des serveurs loués ailleurs.'],as:['Système autonome (AS)','#0b7a80','Un réseau dirigé par une seule organisation.'],ospf:['Zone de routage','#8a4b2d','Des routeurs qui partagent la même carte.'],couv:['Zone de couverture','#6a3fa3','L’endroit où la radio fonctionne.'],ot:['Zone industrielle','#0f7a4f','Le réseau des machines, séparé des bureaux.']};

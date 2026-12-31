/* Services, logiciels, clouds et marques des schémas réseau. Même format que js/topo/catalogue.js, avec le logo en plus :
   clé|nom|pictogramme|pastille|explication simple|précision d'expert|drapeaux|logo (clé de js/topo/logos.js ; vide : pastille au nom du service) */
export const SERVICES=[
['cldp','Clouds publics et privés','#2a6f97',`
aws|AWS|nuage||Le cloud d’Amazon.|Régions, zones de disponibilité, VPC, IAM.|v|amazonaws
awsvpc|AWS VPC|zone|VPC|Votre réseau privé chez Amazon.|Sous-réseaux par zone, tables de routage, passerelles.|vr|amazonaws
awsec2|Amazon EC2|vm|EC2|Un serveur virtuel loué chez Amazon.|Instances, groupes de sécurité, EBS.|v|amazonec2
awss3|Amazon S3|bdd|S3|Des fichiers rangés chez Amazon.|Stockage objet, versions, règles de cycle de vie.|v|amazons3
awsrds|Amazon RDS|bdd|RDS|Une base de données gérée par Amazon.|Multi-AZ, réplicas en lecture, sauvegardes.|v|amazonrds
awslam|AWS Lambda|fonction|FaaS|Un petit programme lancé à la demande.|Facturé à l’exécution, déclenché par événement.|v|awslambda
awseks|Amazon EKS|k8s|EKS|Kubernetes géré par Amazon.|Plan de contrôle géré, nœuds EC2 ou Fargate.|v|amazoneks
awsecs|Amazon ECS|conteneur|ECS|Des conteneurs gérés par Amazon.|Services, tâches, Fargate ou EC2.|v|amazonecs
awsdyn|Amazon DynamoDB|bdd|NoSQL|Une base très rapide chez Amazon.|Clé-valeur, capacité à la demande.|v|amazondynamodb
awsr53|Amazon Route 53|annuaire|DNS|L’annuaire des noms chez Amazon.|DNS public et privé, contrôles d’état.|v|amazonroute53
awscw|Amazon CloudWatch|courbe|LOG|Il surveille ce qui tourne chez Amazon.|Métriques, journaux, alarmes.|v|amazoncloudwatch
awsiam|AWS IAM|cle|IAM|Qui a le droit de faire quoi chez Amazon.|Rôles, politiques, moindre privilège.|v|amazoniam
azure|Microsoft Azure|nuage||Le cloud de Microsoft.|Régions, groupes de ressources, VNet, Entra ID.|v|microsoftazure
azvnet|Réseau virtuel Azure|zone|VNet|Votre réseau privé chez Microsoft.|Sous-réseaux, NSG, appairage, passerelle VPN.|vr|microsoftazure
azvm|Machine virtuelle Azure|vm|VM|Un serveur loué chez Microsoft.|Groupes à haute disponibilité, disques gérés.|v|microsoftazure
azsql|Azure SQL|bdd|SQL|Une base SQL gérée par Microsoft.|Base unique, pool élastique ou instance gérée.|v|microsoftazure
azaks|Azure AKS|k8s|AKS|Kubernetes géré par Microsoft.|Pools de nœuds, Azure CNI.|v|microsoftazure
azfun|Azure Functions|fonction|FaaS|Un petit programme lancé à la demande.|Déclencheurs, liaisons, plan Consommation.|v|azurefunctions
azblob|Stockage Azure|bdd|BLOB|Des fichiers rangés chez Microsoft.|Blob, Files, redondance LRS à GZRS.|v|microsoftazure
azdev|Azure DevOps|appli|DEV|Les projets et les livraisons de code.|Dépôts, pipelines, artefacts.|v|azuredevops
gcp|Google Cloud|nuage||Le cloud de Google.|VPC mondial, projets, Compute Engine, GKE.|v|googlecloud
bigq|BigQuery|bdd|SQL|De très gros calculs sur des données.|Entrepôt de données sans serveur.|v|googlebigquery
firebase|Firebase|bdd||Des services prêts pour les applications mobiles.|Base temps réel, authentification, hébergement.|v|firebase
supabase|Supabase|bdd||Une base PostgreSQL prête à l’emploi.|API REST, RLS, authentification, stockage.|v|supabase
ibmc|IBM Cloud|nuage||Le cloud d’IBM.|VPC, Power, OpenShift géré.|v|ibmcloud
oci|Oracle Cloud|nuage|OCI|Le cloud d’Oracle.|VCN, bases autonomes, Exadata.|v|oracle
ovh|OVHcloud|nuage||Un hébergeur français.|Serveurs dédiés, vRack, Public Cloud.|v|ovh
scw|Scaleway|nuage||Un hébergeur français.|Instances, Kapsule, stockage objet.|v|scaleway
hetzner|Hetzner|nuage||Un hébergeur allemand.|Serveurs dédiés et cloud, vSwitch.|v|hetzner
digoc|DigitalOcean|nuage||Des serveurs simples à louer.|Droplets, VPC, Kubernetes géré.|v|digitalocean
vultr|Vultr|nuage||Des serveurs loués dans beaucoup de villes.|Instances, BGP, bare metal.|v|vultr
alibaba|Alibaba Cloud|nuage||Un grand cloud asiatique.|ECS, VPC, OSS.|v|alibabacloud
cflare|Cloudflare|bouclier||Il protège et accélère les sites.|CDN anycast, WAF, DNS, tunnels, Zero Trust.|v|cloudflare
akamai|Akamai|nuage|CDN|Il rapproche les sites des visiteurs.|CDN, anti-DDoS, calcul en périphérie.|v|akamai
vercel|Vercel|nuage||Il publie des sites web.|Déploiement continu, fonctions en périphérie.|v|vercel
netlify|Netlify|nuage||Il publie des sites web.|Sites statiques, fonctions, formulaires.|v|netlify
openstk|OpenStack|nuage||De quoi monter son propre cloud.|Nova, Neutron, Cinder, Keystone.|v|openstack
`],
['virt','Virtualisation et conteneurs','#b4531f',`
pve|Proxmox VE|hyper||Un hyperviseur gratuit : plusieurs serveurs dans un seul.|KVM et LXC, grappe Corosync, ZFS, Ceph. Interface : port 8006.|s|proxmox
pbs|Proxmox Backup Server|sauve|PBS|Il garde les sauvegardes des machines Proxmox.|Sauvegardes incrémentales dédupliquées, port 8007.|v|proxmox
esxi|VMware ESXi|hyper|ESXi|L’hyperviseur de VMware.|Type 1, vSwitch, vMotion avec vCenter.|s|vmware
vcenter|VMware vCenter|hyper|VC|Il pilote tous les serveurs VMware.|DRS, HA, vMotion, commutateurs distribués.|v|vmware
hyperv|Microsoft Hyper-V|hyper|H-V|L’hyperviseur de Microsoft.|Type 1, commutateur virtuel, réplica, basculement.|s|windows11
xenc|Citrix XenServer|hyper|XEN|L’hyperviseur de Citrix.|Type 1, pools, XenMotion.|s|citrix
nutanix|Nutanix AHV|hyper|AHV|Serveurs et stockage réunis.|Hyperconvergence, Prism, CVM.|s|nutanix
qemu|QEMU et KVM|hyper|KVM|La virtualisation de Linux.|KVM dans le noyau, libvirt, virtio.|s|qemu
vbox|VirtualBox|vm||Des machines virtuelles sur un ordinateur.|Type 2, réseau NAT, pont ou privé hôte.|v|virtualbox
lxc|Conteneur LXC|conteneur|LXC|Un petit Linux isolé et léger.|Espaces de noms, cgroups, noyau partagé.|v|linuxcontainers
docker|Docker|conteneur||Il fait tourner des applications emballées.|Images OCI, réseaux bridge et macvlan, Compose.|v|docker
podman|Podman|conteneur||Des conteneurs sans service central.|Sans démon, sans droits administrateur, compatible OCI.|v|podman
portain|Portainer|conteneur||Il gère les conteneurs à la souris.|Docker, Swarm, Kubernetes. Port 9443.|v|portainer
kube|Kubernetes|k8s||Il répartit et relance les conteneurs.|Plan de contrôle, kubelet, CNI, Ingress.|v|kubernetes
k3s|K3s|k8s||Un Kubernetes léger.|Un seul programme, SQLite ou etcd.|v|k3s
rancher|Rancher|k8s||Il gère plusieurs grappes Kubernetes.|RKE2, K3s, droits centralisés.|v|rancher
oshift|Red Hat OpenShift|k8s||Le Kubernetes de Red Hat pour les entreprises.|Opérateurs, routes, SCC.|v|redhatopenshift
helm|Helm|k8s||Il installe des applications sur Kubernetes.|Chartes, versions, retour arrière.|v|helm
harbor|Harbor|conteneur||Il range les images de conteneurs.|Registre OCI, analyse, signatures.|v|harbor
argocd|Argo CD|k8s|GitOps|Il installe ce qui est écrit dans Git.|Réconciliation continue Kubernetes.|v|argo
istio|Istio|k8s||Il sécurise les échanges entre services.|Maillage de services, mTLS, Envoy.|v|istio
cilium|Cilium|k8s|CNI|Le réseau rapide de Kubernetes.|eBPF, politiques L3 à L7, Hubble.|v|cilium
`],
['msft','Microsoft','#0b62a8',`
winsrv|Windows Server|serveur|WIN|Le système des serveurs Microsoft.|Rôles AD DS, DNS, DHCP, IIS, Hyper-V.|v|windows
adds|Active Directory|annuaire|AD|La liste des utilisateurs et des ordinateurs.|LDAP 389 et 636, Kerberos 88, GPO, réplication.|v|windows
entra|Microsoft Entra ID|annuaire|ID|Les comptes Microsoft en ligne.|OIDC, SAML, accès conditionnel, MFA.|v|microsoft
mssql|Microsoft SQL Server|bdd|SQL|La base de données de Microsoft.|TCP 1433, Always On, instances nommées.|v|microsoftsqlserver
exch|Microsoft Exchange|mail||La messagerie de Microsoft.|MAPI sur HTTPS, SMTP, DAG.|v|microsoftexchange
shpt|Microsoft SharePoint|appli||Les documents partagés de l’entreprise.|Sites, bibliothèques, IIS et SQL Server.|v|microsoftsharepoint
teams|Microsoft Teams|appli||Réunions et messages.|SaaS, média UDP 3478 à 3481.|v|microsoftteams
m365|Microsoft 365|appli|365|Word, Excel et le courrier en ligne.|SaaS, Entra ID, sortie Internet locale conseillée.|v|microsoftoffice
onedrv|OneDrive|appli||Les fichiers personnels en ligne.|Synchronisation, partage, rétention.|v|microsoftonedrive
powerbi|Power BI|appli|BI|Des tableaux et des courbes.|Modèle DAX, passerelle de données.|v|powerbi
wsus|WSUS|appli|MAJ|Il distribue les mises à jour Windows.|Ports 8530 et 8531, IIS.|v|windows
tsrds|Bureau à distance Windows|pc|RDS|Travailler sur un ordinateur éloigné.|RDP 3389, passerelle HTTPS, courtier.|v|windows11
win11|Poste Windows|pc|WIN|Un ordinateur Windows.|802.1X, WPA3, BitLocker.|t|windows11
`],
['dbase','Bases de données et messages','#33506e',`
pgsql|PostgreSQL|bdd||Une base de données libre et solide.|TCP 5432, réplication WAL, extensions.|v|postgresql
mysql|MySQL|bdd||Une base de données très répandue.|TCP 3306, InnoDB, réplication GTID.|v|mysql
mariadb|MariaDB|bdd||Une base de données libre, cousine de MySQL.|TCP 3306, Galera pour la grappe.|v|mariadb
oracledb|Oracle Database|bdd|DB|La grande base de données des entreprises.|TCP 1521, RAC, Data Guard.|v|oracle
mongo|MongoDB|bdd||Une base qui range des documents.|TCP 27017, jeux de réplicas, partitions.|v|mongodb
redis|Redis|bdd||Une mémoire très rapide pour les applications.|TCP 6379, Sentinel, grappe.|v|redis
sqlite|SQLite|bdd||Une base dans un seul fichier.|Embarquée, sans serveur.|v|sqlite
influx|InfluxDB|bdd||Elle range des mesures dans le temps.|TCP 8086, séries temporelles.|v|influxdb
elastic|Elasticsearch|bdd||Un moteur de recherche dans les données.|TCP 9200, index, nœuds et réplicas.|v|elasticsearch
opensea|OpenSearch|bdd||Un moteur de recherche libre.|TCP 9200, tableaux de bord.|v|opensearch
cassan|Apache Cassandra|bdd||Une base répartie sur beaucoup de serveurs.|TCP 9042, anneau, cohérence réglable.|v|apachecassandra
clickh|ClickHouse|bdd||Des statistiques sur de très gros volumes.|Colonnes, TCP 8123 et 9000.|v|clickhouse
neo4j|Neo4j|bdd||Une base qui range des liens.|Graphe, Bolt TCP 7687.|v|neo4j
memcach|Memcached|bdd|MC|Une mémoire rapide et simple.|TCP 11211, à ne jamais exposer.|v|
rabbit|RabbitMQ|file||Il fait passer les messages entre applications.|AMQP 5672, files et échanges.|v|rabbitmq
kafka|Apache Kafka|file||Un grand tuyau de messages.|TCP 9092, partitions, KRaft.|v|apachekafka
mosq|Mosquitto (MQTT)|file|MQTT|Il fait parler les objets connectés.|TCP 1883, 8883 en TLS.|v|eclipsemosquitto
`],
['webs','Web, développement et identité','#6b3fa0',`
nginx|NGINX|globe||Il affiche les sites et répartit les visiteurs.|Serveur web et mandataire inverse, HTTP/3.|v|nginx
npm|Nginx Proxy Manager|globe|NPM|Il aiguille vos sites, avec certificats.|Mandataire inverse, Let’s Encrypt, port 81.|v|nginxproxymanager
apache|Apache HTTP|globe||Un serveur web très répandu.|Modules, .htaccess, MPM event.|v|apache
tomcat|Apache Tomcat|appli||Il fait tourner des applications Java.|Servlets, port 8080.|v|apachetomcat
iis|Microsoft IIS|globe|IIS|Le serveur web de Windows.|Pools d’applications, authentification Windows.|v|windows
traefik|Traefik|globe||Il aiguille vers les conteneurs tout seul.|Découverte Docker et Kubernetes, ACME.|v|traefikproxy
caddy|Caddy|globe||Un serveur web avec HTTPS automatique.|ACME intégré, HTTP/3.|v|caddy
haprox|HAProxy|equilibre||Il partage les visiteurs entre serveurs.|L4 et L7, contrôles d’état, VRRP à côté.|v|haproxy
envoy|Envoy|equilibre||Un aiguilleur pour les gros services.|xDS, HTTP/2, gRPC.|v|envoyproxy
leten|Let’s Encrypt|cle|ACME|Des certificats gratuits pour le HTTPS.|ACME, défis HTTP-01 et DNS-01.|v|letsencrypt
wpress|WordPress|globe||Un site ou un blog.|PHP, MySQL ou MariaDB.|v|wordpress
presta|PrestaShop|globe||Une boutique en ligne.|PHP, MySQL.|v|prestashop
odoo|Odoo|appli|ERP|La gestion d’une entreprise.|Python, PostgreSQL, port 8069.|v|odoo
sapsrv|SAP|appli|ERP|La gestion des grandes entreprises.|HANA, NetWeaver, ports 32xx.|v|sap
sforce|Salesforce|appli|CRM|Le suivi des clients.|SaaS, SSO SAML.|v|salesforce
glpi|GLPI|appli|GLPI|Le parc informatique et les demandes d’aide.|PHP, MariaDB, inventaire par agent.|v|
gitlab|GitLab|appli||Le code et les livraisons d’une équipe.|Dépôts, CI/CD, registre.|v|gitlab
github|GitHub|appli||Le code partagé en ligne.|Dépôts, Actions, SaaS.|v|github
gitea|Gitea|appli||Un petit GitHub chez soi.|Port 3000, SSH 22.|v|gitea
jenkins|Jenkins|appli|CI|Il fabrique et teste les logiciels.|Pipelines, agents, port 8080.|v|jenkins
sonarq|SonarQube|appli||Il relit la qualité du code.|Port 9000, PostgreSQL.|v|sonarqube
jira|Jira|appli||Les tâches d’une équipe.|SaaS ou centre de données.|v|jira
conflu|Confluence|appli||Le wiki d’une équipe.|SaaS ou centre de données.|v|confluence
ansible|Ansible|appli||Il règle les serveurs tout seul.|SSH, sans agent, rôles.|v|ansible
terraf|Terraform|appli|IaC|Il crée les serveurs à partir d’un texte.|Fournisseurs, état distant.|v|terraform
hvault|HashiCorp Vault|cle||Un coffre pour les mots de passe des logiciels.|Port 8200, secrets dynamiques.|v|vault
consul|Consul|annuaire||Il sait où tourne chaque service.|Découverte, port 8500.|v|consul
keyclk|Keycloak|cle|SSO|Une seule connexion pour toutes les applications.|OIDC, SAML, fédération LDAP.|v|keycloak
authk|authentik|cle|SSO|Une seule connexion pour vos services.|OIDC, SAML, mandataire intégré.|v|authentik
authelia|Authelia|cle|2FA|Une double vérification devant vos sites.|Portail devant un mandataire inverse.|v|authelia
okta|Okta|cle|SSO|Les comptes d’entreprise en ligne.|SaaS, OIDC, SCIM.|v|okta
ollama|Ollama|gpu|IA|Une intelligence artificielle chez soi.|Port 11434, modèles locaux, GPU conseillé.|v|ollama
openai|OpenAI|nuage|IA|Une intelligence artificielle en ligne.|API HTTPS.|v|openai
n8nsrv|n8n|appli||Il enchaîne des tâches automatiquement.|Port 5678, webhooks.|v|n8n
`],
['superv','Supervision, sécurité et sauvegarde','#8a2f4b',`
grafana|Grafana|courbe||Des tableaux de bord en direct.|Port 3000, sources multiples, alertes.|v|grafana
prom|Prometheus|courbe||Il relève les mesures des serveurs.|Port 9090, exportateurs, PromQL.|v|prometheus
zabbix|Zabbix|courbe|ZBX|Il surveille serveurs et réseau.|Ports 10050 et 10051, SNMP, modèles.|v|
centreon|Centreon|courbe|CTN|Il surveille l’informatique d’une entreprise.|Sondes Nagios, SNMP, collecteurs.|v|
nagios|Nagios|courbe|NAG|Il vérifie que tout répond.|Greffons, NRPE 5666.|v|
checkmk|Checkmk|courbe||Il surveille serveurs et réseau.|Agent 6556, SNMP.|v|checkmk
icinga|Icinga|courbe||Il surveille serveurs et réseau.|API 5665, zones.|v|icinga
kuma|Uptime Kuma|courbe||Il prévient quand un site tombe.|Port 3001, HTTP, ping, notifications.|v|uptimekuma
netdata|Netdata|courbe||Les mesures d’un serveur, à la seconde.|Port 19999.|v|netdata
kibana|Kibana|courbe||Il montre les données d’Elasticsearch.|Port 5601.|v|kibana
logst|Logstash|courbe||Il trie les journaux.|Entrées Beats 5044, filtres, sorties.|v|logstash
graylog|Graylog|courbe|LOG|Il rassemble les journaux.|Syslog, GELF 12201, port 9000.|v|graylog
splunk|Splunk|courbe|SIEM|Il cherche des anomalies dans les journaux.|Ports 8000, 8089, 9997.|v|splunk
datadog|Datadog|courbe||La surveillance en ligne.|SaaS, agent, APM.|v|datadog
wazuh|Wazuh|bouclier|SIEM|Il surveille la sécurité des ordinateurs.|Agents 1514 et 1515, règles, conformité.|v|
snortids|Snort|bouclier|IDS|Il repère les attaques dans le trafic.|Signatures, IDS ou IPS en coupure.|v|snort
pihole|Pi-hole|bouclier|DNS|Il bloque les publicités pour toute la maison.|DNS filtrant, DHCP facultatif.|v|pihole
adguard|AdGuard Home|bouclier|DNS|Il bloque publicités et pisteurs.|DNS filtrant, DoH, DoT.|v|adguard
bitward|Bitwarden|cle||Le coffre à mots de passe.|Chiffrement de bout en bout.|v|bitwarden
vaultw|Vaultwarden|cle||Un coffre à mots de passe chez soi.|Compatible Bitwarden, conteneur léger.|v|vaultwarden
wgsrv|Serveur WireGuard|tunnel|VPN|Un accès sécurisé à la maison.|UDP 51820, clés publiques.|v|wireguard
ovpnsrv|Serveur OpenVPN|tunnel|VPN|Un accès sécurisé à distance.|UDP 1194, certificats.|v|openvpn
tailsc|Tailscale|tunnel|VPN|Un réseau privé sans réglage.|WireGuard, DERP, listes d’accès.|v|tailscale
zerot|ZeroTier|tunnel|VPN|Un réseau privé par Internet.|UDP 9993, réseau virtuel L2.|v|zerotier
veeam|Veeam|sauve|SAUV|Il sauvegarde les machines virtuelles.|Dépôts immuables, réplication, port 9392.|v|veeam
veritas|Veritas NetBackup|sauve|SAUV|Les sauvegardes des grandes entreprises.|Déduplication, bandes, port 1556.|v|veritas
duplica|Duplicati|sauve|SAUV|Des sauvegardes chiffrées en ligne.|Port 8200, incrémentales.|v|duplicati
borg|BorgBackup|sauve|SAUV|Des sauvegardes qui prennent peu de place.|Déduplication, SSH.|v|borgbackup
`],
['maisonn','Maison, média et auto-hébergement','#0f7a4f',`
hass|Home Assistant|maison|HA|Il pilote la maison connectée.|Port 8123, mDNS, MQTT, Zigbee.|v|homeassistant
nodered|Node-RED|file||Il relie des actions entre elles.|Port 1880, flux JavaScript.|v|nodered
esphome|ESPHome|capteur||Il programme ses propres capteurs.|ESP32, API 6053.|v|esphome
z2m|Zigbee|passiot|ZB|Le réseau radio des capteurs.|Clé de coordination, maillage 2,4 GHz.|v|zigbee
frigate|Frigate|dome|NVR|Il enregistre les caméras et reconnaît les personnes.|Port 5000, RTSP, accélérateur.|v|frigate
plex|Plex|tv||Ses films sur tous les écrans.|Port 32400, transcodage.|v|plex
jellyf|Jellyfin|tv||Ses films chez soi, gratuit.|Port 8096, transcodage matériel.|v|jellyfin
emby|Emby|tv||Ses films sur tous les écrans.|Port 8096.|v|emby
kodi|Kodi|tv||Un lecteur de films pour la télévision.|Port 8080, JSON-RPC.|v|kodi
sonarr|Sonarr|appli||Il range les séries.|Port 8989.|v|sonarr
radarr|Radarr|appli||Il range les films.|Port 7878.|v|radarr
nextcl|Nextcloud|nuage||Ses fichiers, agendas et contacts chez soi.|WebDAV, CalDAV, PHP.|v|nextcloud
owncl|ownCloud|nuage||Ses fichiers chez soi.|WebDAV, OCIS.|v|owncloud
immich|Immich|appli||Ses photos chez soi.|Port 2283, PostgreSQL, Redis.|v|immich
paperl|Paperless-ngx|appli||Ses papiers scannés et classés.|Port 8000, reconnaissance de texte.|v|paperlessngx
onlyof|ONLYOFFICE|appli||Écrire à plusieurs dans un document.|Serveur de documents, WOPI.|v|onlyoffice
syncth|Syncthing|appli||Les mêmes fichiers sur tous ses appareils.|TCP et UDP 22000, sans serveur.|v|syncthing
homepg|Homepage|appli||La page d’accueil de ses services.|Port 3000, widgets.|v|homepage
minecr|Serveur Minecraft|appli|JEU|Un monde pour jouer entre amis.|TCP 25565, Java.|v|minecraft
steam|Steam|appli|JEU|Des jeux en ligne.|UDP 27015 à 27050.|v|steam
`],
['osys','Systèmes','#54637a',`
debian|Debian|serveur||Un Linux solide pour les serveurs.|APT, versions stables longues.|v|debian
ubuntu|Ubuntu|serveur||Un Linux facile, sur serveur ou ordinateur.|LTS tous les deux ans, Netplan.|v|ubuntu
rhel|Red Hat Enterprise Linux|serveur|RHEL|Un Linux avec assistance.|DNF, SELinux, dix ans de suivi.|v|redhat
rocky|Rocky Linux|serveur||Un Linux compatible Red Hat.|DNF, SELinux.|v|rockylinux
alma|AlmaLinux|serveur||Un Linux compatible Red Hat.|DNF, SELinux.|v|almalinux
centos|CentOS|serveur||Un Linux proche de Red Hat.|Stream, DNF.|v|centos
suse|SUSE Linux|serveur||Un Linux d’entreprise.|Zypper, YaST, Btrfs.|v|suse
fedora|Fedora|serveur||Un Linux récent.|DNF, noyau récent.|v|fedora
arch|Arch Linux|serveur||Un Linux à monter soi-même.|Pacman, mise à jour continue.|v|archlinux
alpine|Alpine Linux|serveur||Un tout petit Linux pour conteneurs.|musl, apk.|v|alpinelinux
kali|Kali Linux|serveur||Un Linux pour tester sa sécurité.|Seulement sur ses propres réseaux.|v|kalilinux
freebsd|FreeBSD|serveur||Un système proche d’Unix.|pf, jails, ZFS.|v|freebsd
linuxs|Linux|serveur||Un système libre.|Noyau, nftables, systemd.|v|linux
rpi|Raspberry Pi|carte|PI|Un petit ordinateur pas cher.|ARM, GPIO, PoE avec carte.||raspberrypi
macos|macOS|pc|MAC|Un ordinateur Apple.|Bonjour, profils MDM.|t|apple
androidt|Appareil Android|mobile||Un téléphone ou une tablette Android.|MAC aléatoire par réseau.|t|android
truenas|TrueNAS|nas||Un serveur de fichiers libre.|ZFS, SMB, NFS, iSCSI.|s|truenas
unraid|Unraid|nas||Un serveur de fichiers et d’applications.|Parité, Docker, KVM.|s|unraid
omv|OpenMediaVault|nas|OMV|Un serveur de fichiers libre.|Debian, SMB, NFS.|s|openmediavault
minio|MinIO|bdd|S3|Du stockage compatible S3 chez soi.|Ports 9000 et 9001, codes d’effacement.|v|minio
cephs|Ceph|bdd||Un stockage réparti sur plusieurs serveurs.|OSD, MON, RBD, CephFS.|s|ceph
pfsense|pfSense|mur||Un pare-feu libre.|FreeBSD, CARP, IPsec, WireGuard.|r|pfsense
opnsense|OPNsense|mur||Un pare-feu libre.|FreeBSD, Suricata, CARP.|r|opnsense
openwrt|OpenWrt|routeur||Un système libre pour routeur.|nftables, LuCI.|r|openwrt
inconnu|Appareil non reconnu|boitier|?|Un appareil trouvé sur le réseau, à identifier.|Voir le début de l’adresse MAC et les ports ouverts.||
asterisk|Asterisk|telip|PBX|Un standard téléphonique libre.|SIP 5060, RTP.|v|asterisk
`]];

/* Lexique du réseau et du téléphone : [mot français, mot anglais, définition courte, autres écritures reconnues]. */
export const LEXIQUE=`Adresse IP|IP address|Le numéro d’un appareil sur le réseau, comme une adresse postale.|IPv4
Adresse MAC|MAC address|Le numéro gravé dans la carte réseau par le fabricant. Il ne sort pas du réseau local.|MAC
Adresse privée|Private address|Une adresse réservée aux réseaux internes : 10.x, 172.16 à 172.31, 192.168.x. Internet ne la voit jamais.|
Agrégat de liens|Link aggregation|Plusieurs câbles réunis en un seul lien, plus large et plus sûr.|LACP|LAG
Alimentation par le câble réseau|Power over Ethernet|Le courant passe dans le câble réseau : pas de prise à côté de la borne ou de la caméra.|PoE
Authentification à deux facteurs|Multi-factor authentication|Un mot de passe, plus une preuve sur un autre appareil.|MFA|2FA
Autonégociation|Auto-negotiation|Deux ports choisissent ensemble la meilleure vitesse commune.|
Bail DHCP|DHCP lease|La durée pendant laquelle un appareil garde l’adresse prêtée.|bail
Bande passante|Bandwidth|La quantité de données qui peut passer par seconde.|
Boucle réseau|Network loop|Deux chemins entre les mêmes switchs : les messages tournent sans fin et bloquent tout.|boucle
Bus S0|S0 bus|Le câble à quatre fils qui relie jusqu’à huit appareils RNIS.|
Canal Wi-Fi|Wi-Fi channel|Le couloir radio choisi par la borne. Deux voisines sur le même canal se partagent le temps.|
Certificat|Certificate|La carte d’identité d’un site ou d’un serveur, signée par une autorité.|
Chiffrement|Encryption|Rendre un message illisible pour qui n’a pas la clé.|
Codec|Codec|La façon de transformer la voix en données. G.711 prend 64 kb/s, Opus s’adapte.|G.711|G.722|Opus
Cœur de réseau|Core|Les switchs du centre, par où tout passe.|
Commutateur|Switch|Il envoie chaque message au bon port, d’après l’adresse MAC.|switch|switchs
Contrôleur de session|Session border controller|Le gardien des appels entre l’entreprise et l’opérateur.|SBC
Débit|Throughput|La quantité réellement transmise par seconde.|
DECT|DECT|La radio des téléphones sans fil, vers 1 900 MHz.|
Délai|Latency|Le temps que met un message pour arriver. Au téléphone, restez sous 150 ms.|latence
DHCP|DHCP|Le service qui donne une adresse à chaque appareil qui arrive.|
DMZ|Demilitarized zone|Une zone à part pour les serveurs visibles depuis Internet.|
DNS|DNS|L’annuaire qui change un nom de site en adresse IP.|
DTMF|DTMF|Les deux notes entendues quand on appuie sur une touche du téléphone.|
Fibre monomode|Single-mode fiber|La fibre des longues distances, gaine jaune, un seul rayon de lumière.|OS2
Fibre multimode|Multimode fiber|La fibre des courtes distances dans un bâtiment.|OM3|OM4
File d’attente|Queue|L’endroit où les paquets, ou les appels, attendent leur tour.|
Filtre ADSL|DSL filter|Il sépare la voix et l’ADSL sur la même ligne.|
FXO|FXO|Le côté qui reçoit la ligne : le téléphone, ou la passerelle branchée sur la ligne.|
FXS|FXS|Le côté qui donne la tonalité et fait sonner un téléphone.|
Gigue|Jitter|La variation du délai. Elle hache la voix.|
GPON|GPON|Une fibre partagée entre plusieurs foyers grâce à un coupleur, 2,5 Gb/s en descente.|XGS-PON
Impulsions|Pulse dialing|La numérotation des téléphones à cadran : le nombre de coupures donne le chiffre.|numérotation décimale
Interface virtuelle de VLAN|Switched virtual interface|L’adresse d’un switch de niveau 3 dans un VLAN.|SVI
IPv6|IPv6|Les adresses longues, assez nombreuses pour tout le monde.|
Liaison montante|Uplink|Le câble qui relie un switch à l’étage du dessus.|uplink
Masque|Subnet mask|Il dit quelle partie de l’adresse désigne le réseau.|masque de sous-réseau
Minitel|Minitel|Le terminal français de 1980 à 2012 : un écran, un clavier et un modem dans un seul boîtier.|
Modem|Modem|Il transforme les données en sons ou en ondes pour une ligne, et l’inverse.|
Modem V.23|V.23 modem|Le modem du Minitel : 1 200 bits par seconde en descente, 75 en montée.|V.23
MTU|MTU|La taille du plus gros paquet accepté, 1 500 octets d’habitude.|
NAT|Network address translation|La box remplace les adresses internes par la sienne pour sortir sur Internet.|
OSPF|OSPF|Les routeurs se décrivent le réseau et calculent le chemin le plus court.|
Paire torsadée|Twisted pair|Deux fils enroulés, qui se protègent des parasites.|paire
Pare-feu|Firewall|Il laisse passer ce qui est permis, et bloque le reste.|
Passerelle par défaut|Default gateway|Le routeur à qui l’on confie tout ce qui sort du réseau local.|passerelle
Perte de paquets|Packet loss|Les messages qui n’arrivent jamais.|
Point d’accès|Access point|La borne qui relie les appareils sans fil au câble.|borne Wi-Fi
Port de switch|Switch port|Une prise du switch. Chacune a son numéro et ses réglages.|
Préfixe|Prefix|La partie commune à toutes les adresses d’un réseau, écrite /24 par exemple.|
Prise T|French phone socket|La prise téléphonique française à huit contacts, en forme de T.|
QoS|Quality of service|Faire passer la voix et les urgences avant le reste.|DSCP
Redondance|Redundancy|Un second appareil ou chemin, prêt à prendre le relais.|
Répartiteur|Distribution frame|Le panneau où les lignes de la rue rejoignent celles du bâtiment.|
RNIS|ISDN|Le téléphone numérique des années 1990 : voix et données sur la même ligne.|Numéris
Routage|Routing|Choisir le chemin d’un paquet entre plusieurs réseaux.|
Routeur|Router|Il relie des réseaux différents.|
Sauvegarde|Backup|Une copie gardée ailleurs, que l’on sait relire.|
Segmentation|Segmentation|Séparer les appareils en groupes pour limiter les dégâts.|
Signalisation|Signaling|Les messages qui établissent et terminent un appel, à côté de la voix.|SS7
SIP|SIP|La langue des téléphones IP pour s’appeler.|
SNMP|SNMP|Le moyen de demander à un équipement comment il va.|
Sonnerie|Ringing|Un courant alternatif envoyé sur la ligne analogique, environ 80 V à 50 Hz en France.|
Sous-réseau|Subnet|Un morceau d’un réseau plus grand.|
Spanning Tree|Spanning Tree|Il coupe les chemins en trop entre switchs, et les rouvre en cas de panne.|STP|RSTP|MSTP
SSID|SSID|Le nom du réseau Wi-Fi.|
Standard téléphonique|Private branch exchange|L’appareil qui distribue les appels dans l’entreprise.|PABX|IPBX|PBX
T0|Basic rate interface|La ligne RNIS de base : deux conversations à la fois.|
T2|Primary rate interface|La ligne RNIS des standards : trente conversations à la fois.|E1
Télétel|Videotex|Le réseau français qui reliait les Minitel aux services 3611 à 3617, arrêté le 30 juin 2012.|vidéotex
Tête de ligne|Off-hook|Décrocher ferme le circuit : le central voit le courant et envoie la tonalité.|décroché
Trame|Frame|L’enveloppe d’un message sur un câble réseau.|
Trunk|Trunk|Un câble qui transporte plusieurs VLAN à la fois. En téléphonie : un groupe de lignes.|802.1Q
Tunnel|Tunnel|Un passage chiffré au travers d’un autre réseau.|VPN|IPsec|WireGuard
VLAN|VLAN|Un réseau séparé des autres, sur les mêmes switchs.|
VLAN natif|Native VLAN|Le VLAN des messages sans étiquette sur un trunk.|
VRF|VRF|Plusieurs tables de routage dans le même routeur, qui ne se mélangent pas.|
VXLAN|VXLAN|Un VLAN transporté dans des paquets IP, pour les centres de données.|
Wi-Fi 7|Wi-Fi 7|La génération 802.11be, avec des canaux de 320 MHz.|802.11be
Zone de couverture|Coverage|L’endroit où la borne est assez forte pour être utile.|couverture`.split('\n').map(l=>{const[f,e,d,...x]=l.split('|');return[f,e,d,x.filter(Boolean)]});
const M=new Map();for(const[f,,,x]of LEXIQUE)for(const w of[f,...x])M.set(w.toLowerCase(),f);
const RX=new RegExp('(?<![\\p{L}\\d./-])('+[...M.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\d/-])','giu');
/* rend cliquable la première apparition de chaque mot, dans les phrases seulement */
export function marquer(r){const vus=new Set(),T=[],w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,p=n.parentElement;if(!p||p.closest('button,a,select,textarea,input,label,summary,h2,h3,code,pre,svg,legend,option,.mot,dt')||!p.closest('p,li,dd,td'))continue;if(n.data.length>2)T.push(n)}
  for(const n of T.slice(0,400)){RX.lastIndex=0;let m,i=0,f=null;const s=n.data;while(m=RX.exec(s)){const c=M.get(m[1].toLowerCase());if(!c||vus.has(c))continue;vus.add(c);f=f||document.createDocumentFragment();f.append(s.slice(i,m.index));const b=document.createElement('button');b.type='button';b.className='mot';b.dataset.mot=c;b.textContent=m[1];b.title='Définition';f.append(b);i=m.index+m[1].length}if(f){f.append(s.slice(i));n.replaceWith(f)}}}

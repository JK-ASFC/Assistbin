/* Schémas prêts à l'emploi, à modifier. Adresses, longueurs et débits sont des exemples. Écriture : voir lire() dans modele.js */
export const EX=[
['maison','Maison avec box','La box, le Wi-Fi, la télévision et un NAS.',`
[site 0,.45 6.2x4 Maison]
i=net 3,-.4 Internet
b=box 3,1 Box Internet;192.168.1.1
s=sw 1.4,2 Switch du salon
ap=ap 4.8,2 Borne de l’étage;192.168.1.5
j=injpoe 4.2,1.1 Injecteur PoE
tv=tv .6,3.3 Télévision
d=deco 1.6,3.3 Décodeur
n=nas 2.6,3.3 NAS;192.168.1.10
pc=pc 3.5,3.3 Ordinateur
t=tel_m 4.5,3.3 Téléphones
l=lap 5.5,3.3 Portable
i-b pon 8 Gb/s
b-s rj6 12 1 Gb/s;LAN 1
b-j rj6 1 1 Gb/s;LAN 2
j-ap poe 18 1 Gb/s
s-tv rj6 3
s-d rj6 3
s-n rj6 2
b-pc rj6 9;LAN 3
ap-t wifi
ap-l wifi`],
['pme','Petite entreprise','Pare-feu, VLAN, Wi-Fi, téléphones et serveur.',`
[site 0,.5 8x5.2 Entreprise]
[salle 2.05,.62 3.9x2.65 Local technique]
i=net 4,-.5 Internet
i2=rt4g 6.6,1.2 Secours 5G
f=ngfw 4,1.2 Pare-feu;192.168.99.1/24;;Routage entre VLAN
s=swp 4,2.3 SW1;192.168.99.2/24;10, 20, 30, 40;Switch principal
srv=srvr 2.6,2.3 Serveur;192.168.20.10/24;20
u=ups 5.4,2.3 Onduleur;192.168.99.20/24;99
s2=swp 1.2,3.6 SW2, étage;192.168.99.3/24;10, 30, 40
ap=ap 6.4,3.6 Wi-Fi bureaux;192.168.99.30/24;10, 40
c=cam 4,3.7 Caméra d’entrée;192.168.50.11/24;50
pc=pc .6,4.9 Postes;auto;10
tel=telip 1.8,4.9 Téléphones;auto;30
imp=impr 3,4.9 Imprimante;192.168.10.50/24;10
lap=lap 5.8,4.9 Portables;auto;10
inv=visiteur 7,4.9 Invités;auto;40
i-f os2 1 Gb/s;WAN 1
i2-f rj6 6;;WAN 2
f-s dac+ 1 10 Gb/s;SFP 1;SFP 1;Trunk
f-s dac+ 1 10 Gb/s;SFP 2;SFP 2;Trunk
s-srv rj6a 2 10 Gb/s;1;;20
s-u rj6 2 1 Gb/s;2;;99
s-s2 om4 45 10 Gb/s;SFP 3;SFP 1;Trunk
s-ap poe 38 2,5 Gb/s;5;;Trunk
s-c poe 27 1 Gb/s;6;;50
s2-pc rj6 25 1 Gb/s;1-20;;10
s2-tel poe 25 1 Gb/s;21-30;;30
s2-imp rj6 18 1 Gb/s;31;;10
ap-lap wifi
ap-inv wifi`],
['campus','Campus à trois niveaux','Cœur, distribution et accès, tout en double.',`
!stp
i=net 3.5,-.6 Internet
f1=ngfw 2.6,.6 FW1;10.0.99.1/24
f2=ngfw 4.4,.6 FW2;10.0.99.2/24
c1=coeur 2.4,1.8 Cœur 1;10.0.0.1/32;;OSPF zone 0
c2=coeur 4.6,1.8 Cœur 2;10.0.0.2/32;;OSPF zone 0
d1=dist .8,3 Distribution A1;10.0.0.11/32
d2=dist 2.2,3 Distribution A2;10.0.0.12/32
d3=dist 4.8,3 Distribution B1;10.0.0.21/32
d4=dist 6.2,3 Distribution B2;10.0.0.22/32
a1=acc .8,4.3 Accès A, étage 1;10.10.99.11/24;10, 20, 30
a2=acc 2.2,4.3 Accès A, étage 2;10.10.99.12/24;10, 20, 30
a3=acc 4.8,4.3 Accès B, étage 1;10.20.99.11/24;10, 20, 30
a4=acc 6.2,4.3 Accès B, étage 2;10.20.99.12/24;10, 20, 30
p1=equipe .8,5.5 Utilisateurs
p2=ap 2.2,5.5 Wi-Fi
p3=equipe 4.8,5.5 Utilisateurs
p4=ap 6.2,5.5 Wi-Fi
[site .1,2.45 2.8x3.75 Bâtiment A]
[site 4.1,2.45 2.8x3.75 Bâtiment B]
i-f1 os2 10 Gb/s
i-f2 os2 10 Gb/s
f1-f2 ha
f1-c1 dac 3 25 Gb/s
f2-c2 dac 3 25 Gb/s
c1-c2 os2+ 20 100 Gb/s
c1-d1 os2 350 40 Gb/s;;;;10.0.1.0/31;OSPF
c1-d2 os2 350 40 Gb/s;;;;10.0.1.2/31;OSPF
c2-d1 os2 350 40 Gb/s;;;;10.0.1.4/31;OSPF
c2-d2 os2 350 40 Gb/s;;;;10.0.1.6/31;OSPF
c1-d3 os2 600 40 Gb/s;;;;10.0.1.8/31;OSPF
c1-d4 os2 600 40 Gb/s;;;;10.0.1.10/31;OSPF
c2-d3 os2 600 40 Gb/s;;;;10.0.1.12/31;OSPF
c2-d4 os2 600 40 Gb/s;;;;10.0.1.14/31;OSPF
d1-a1 om4 80 10 Gb/s;;;10, 20, 30
d2-a1 om4 80 10 Gb/s;;;10, 20, 30
d1-a2 om4 90 10 Gb/s;;;10, 20, 30
d2-a2 om4 90 10 Gb/s;;;10, 20, 30
d3-a3 om4 80 10 Gb/s;;;10, 20, 30
d4-a3 om4 80 10 Gb/s;;;10, 20, 30
d3-a4 om4 90 10 Gb/s;;;10, 20, 30
d4-a4 om4 90 10 Gb/s;;;10, 20, 30
a1-p1 rj6 60 1 Gb/s
a2-p2 poe 60 2,5 Gb/s
a3-p3 rj6 60 1 Gb/s
a4-p4 poe 60 2,5 Gb/s`],
['dc','Centre de données et SAN','Spine et leaf en VXLAN, deux fabrics de stockage.',`
[salle -.1,.5 8.2x5.4 Salle serveurs]
r1=rt 2.6,-.4 Bordure 1;10.255.0.1/32;;AS 65000
r2=rt 5.4,-.4 Bordure 2;10.255.0.2/32;;AS 65000
s1=spine 2.6,1.2 Spine 1;10.255.1.1/32;;AS 65100
s2=spine 5.4,1.2 Spine 2;10.255.1.2/32;;AS 65100
l1=leaf .8,2.5 Leaf 1;10.255.2.1/32;;AS 65101, VTEP
l2=leaf 2.9,2.5 Leaf 2;10.255.2.2/32;;AS 65101, VTEP
l3=leaf 5.1,2.5 Leaf 3;10.255.2.3/32;;AS 65102, VTEP
l4=leaf 7.2,2.5 Leaf 4;10.255.2.4/32;;AS 65102, VTEP
h1=srvr 1.85,3.7 Hyperviseur 1;10.10.10.11/24;10
h2=srvr 6.15,3.7 Hyperviseur 2;10.10.10.12/24;10
fa=swfc 2.9,4.6 Fabric A
fb=swfc 5.1,4.6 Fabric B
b=flash 4,5.35 Baie de stockage
r1-s1 os2 40 100 Gb/s
r1-s2 os2 40 100 Gb/s
r2-s1 os2 40 100 Gb/s
r2-s2 os2 40 100 Gb/s
s1-l1 mpo 30 100 Gb/s;;;;10.1.0.0/31;eBGP
s1-l2 mpo 30 100 Gb/s;;;;10.1.0.2/31;eBGP
s1-l3 mpo 30 100 Gb/s;;;;10.1.0.4/31;eBGP
s1-l4 mpo 30 100 Gb/s;;;;10.1.0.6/31;eBGP
s2-l1 mpo 30 100 Gb/s;;;;10.1.0.8/31;eBGP
s2-l2 mpo 30 100 Gb/s;;;;10.1.0.10/31;eBGP
s2-l3 mpo 30 100 Gb/s;;;;10.1.0.12/31;eBGP
s2-l4 mpo 30 100 Gb/s;;;;10.1.0.14/31;eBGP
l1-h1 dac 3 25 Gb/s;;;10
l2-h1 dac 3 25 Gb/s;;;10
l3-h2 dac 3 25 Gb/s;;;10
l4-h2 dac 3 25 Gb/s;;;10
h1-fa fc 15 32 Gb/s
h1-fb fc 15 32 Gb/s
h2-fa fc 15 32 Gb/s
h2-fb fc 15 32 Gb/s
fa-b fc 10 32 Gb/s
fb-b fc 10 32 Gb/s
l1-l3 vx`],
['sites','Entreprise à plusieurs sites','Siège, agences, MPLS et tunnels de secours.',`
[site -.5,2 3x3 Siège]
[site 3.1,2 2x3 Agence de Lyon]
[site 5.6,2 2x3 Agence de Nantes]
m=mpls 2.4,0 Réseau de l’opérateur
i=net 5.4,0 Internet
r1=ce 1.7,2.7 Routeur siège;10.0.0.1/24;;AS 65001
f1=ngfw .4,2.7 Pare-feu siège;10.0.0.2/24
s1=coeur 1,3.6 Cœur;10.0.0.3/24;10, 20
v1=srvr .4,4.5 Serveurs;10.0.20.10/24;20
p1=equipe 1.7,4.5 200 personnes
r2=sdwan 4.1,2.7 SD-WAN Lyon;10.1.0.1/24
s2=swp 4.1,3.6 Switch Lyon;10.1.0.2/24;10
p2=equipe 4.1,4.5 25 personnes
r3=sdwan 6.6,2.7 SD-WAN Nantes;10.2.0.1/24
s3=swp 6.6,3.6 Switch Nantes;10.2.0.2/24;10
p3=equipe 6.6,4.5 12 personnes
m-r1 os2 1 Gb/s;;;;172.16.0.0/30;eBGP
m-r2 os2 100 Mb/s;;;;172.16.0.4/30;eBGP
m-r3 os2 100 Mb/s;;;;172.16.0.8/30;eBGP
i-f1 os2 1 Gb/s
i-r2 pon 1 Gb/s
i-r3 m5 300 Mb/s
r1-s1 rj6a 5 10 Gb/s
f1-s1 rj6a 5 10 Gb/s
s1-v1 dac 3 10 Gb/s
s1-p1 rj6 60 1 Gb/s
r2-s2 rj6 3 1 Gb/s
s2-p2 rj6 40 1 Gb/s
r3-s3 rj6 3 1 Gb/s
s3-p3 rj6 30 1 Gb/s
f1-r2 ipsec
f1-r3 ipsec`],
['ftth','Fibre jusqu’au logement','Du central à la prise : OLT, coupleur, PM, PBO et PTO.',`
i=net 0,0 Internet
c=prt 1.5,0 Cœur opérateur
b=bng 3,0 BNG
o=olt 4.5,0 OLT
t=odf 6,0 Tiroir optique
[salle 3.9,-.6 2.75x1.6 NRO]
m=pm 6,1.7 PM de quartier
k=coupleur 4.5,1.7 Coupleur
p1=pbo 3,1.7 PBO, rue des Lilas
p2=pbo 4.5,3 PBO, rue du Port
a=pto 1.5,1.7 Prise 1
a1=ont 0,1.7 Boîtier 1
a2=box 0,3 Box 1
q=pto 6,3 Prise 2
q1=ont 6,4.2 Boîtier 2
q2=box 4.5,4.2 Box 2
i-c wdm 100 Gb/s
c-b os2 100 Gb/s
b-o os2 40 Gb/s
o-t os2 10
t-m pon 6500
m-k pon 2
k-p1 pon 400
k-p2 pon 650
p1-a pon 40
a-a1 pon 2
a1-a2 rj6 1 1 Gb/s
p2-q pon 60
q-q1 pon 2
q1-q2 rj6 1 1 Gb/s`],
['mobile','Réseau mobile 4G et 5G','Des téléphones au cœur de réseau, puis à Internet.',`
t=tel_m 0,1.4 Téléphones
g=gnb 1.5,.6 Site 5G
e=enb 1.5,2.2 Site 4G
r=rt 3,1.4 Routeur de collecte
sg=segw 4.3,1.4 Passerelle IPsec
[salle 5,-.55 4.7x4.4 Cœur de réseau]
amf=amf 5.7,.2 AMF
smf=smf 6.9,.2 SMF
udm=udm 8,.2 UDM
upf=upf 6.9,1.4 UPF
ims=ims 9,.8 IMS
mme=mme 5.7,2.9 MME
sgw=sgw 6.9,2.9 SGW
pgw=pgw 8,2.9 PGW
i=net 10.6,1.4 Internet
v=pstn 10.6,0 Réseau téléphonique
t-g m5 1 Gb/s
t-e m4 150 Mb/s
g-r os2 4000 10 Gb/s
e-r fhz 8000 1 Gb/s
r-sg wdm 100 Gb/s
sg-amf os2;;;;;N2
sg-upf os2 100 Gb/s;;;;;N3
sg-mme os2;;;;;S1-MME
sg-sgw os2 40 Gb/s;;;;;S1-U
amf-smf os2;;;;;N11
smf-udm os2;;;;;N10
smf-upf os2;;;;;N4
mme-sgw os2;;;;;S11
sgw-pgw os2;;;;;S5
upf-i os2 100 Gb/s;;;;;N6
pgw-i os2 40 Gb/s;;;;;SGi
upf-ims os2
ims-v os2`],
['sat','Accès par satellite','Satellite géostationnaire et constellation en orbite basse.',`
i=net 0,2.4 Internet
h=hubsat 1.5,2.4 Hub VSAT
a=gw_sat 2.6,1.4 Station terrienne
g=geo 4,0 Satellite à 35 786 km
v=vsat 5.4,1.4 Parabole du site
m=modsat 5.4,2.4 Modem satellite
r=rt 6.6,2.4 Routeur du site;10.50.0.1/24
s=swp 6.6,3.6 Switch;10.50.0.2/24
k=leo 7.8,0 Satellite bas
y=termleo 7.8,1.4 Antenne plate
b=bateau 4,1.6 Navire
p=pc 5.6,4.7 Poste de travail
w=ap 7.6,4.7 Wi-Fi du site
[site 4.8,.85 3.65x4.6 Site isolé]
i-h os2 1 Gb/s
h-a rf 40
a-g satu 100 Mb/s
g-v satu 50 Mb/s
g-b satu 10 Mb/s
v-m coax 30
m-r rj6 3 1 Gb/s;;WAN 1
k-y satu 200 Mb/s
y-r rj6a 20 1 Gb/s;;WAN 2
r-s rj6 2 1 Gb/s
s-p rj6 20 1 Gb/s
s-w poe 30 1 Gb/s`],
['tv','Télévision','TNT, satellite, câble et distribution dans un immeuble.',`
r=regie 0,0 Régie
e=enco 1.4,0 Encodeur
m=muxtv 2.8,0 Multiplexeur
t=tnt 4.2,0 Émetteur TNT
g=geo 2.8,-1.3 Satellite TV
st=gw_sat 1.4,-1.3 Station d’émission
[site 3.4,1 4x4.4 Immeuble]
a=rateau 4.2,1.7 Antenne râteau
p=parabtv 5.8,1.7 Parabole
x=multisw 5,2.8 Multiswitch
d1=prisetv 4.2,3.9 Prise, logement 1
d2=prisetv 5.8,3.9 Prise, logement 2
v1=tv 4.2,4.8 Télévision 1
v2=deco 5.8,4.8 Décodeur 2
c=cmts .4,2.4 Tête de réseau câblé
n=noeudhfc .4,3.6 Nœud optique
f=amphfc 1.8,3.6 Amplificateur de rue
o=modemc 1.8,4.8 Modem câble
r-e sdi 30 3 Gb/s
e-m rj6a 10 1 Gb/s
m-t fhz 12000 200 Mb/s
m-st os2 800
st-g satu
g-p diff
t-a diff
a-x coax 15
p-x coax 15
x-d1 coax 25
x-d2 coax 30
d1-v1 coax 2
d2-v2 coax 2
m-c os2 10 Gb/s
c-n os2 9000 10 Gb/s
n-f hfc 300
f-o hfc 120 1 Gb/s`],
['radio','Radio et faisceaux hertziens','Studio, émetteurs FM et DAB+, talkies-walkies et relais.',`
s=studio 0,1 Studio
l=stl 1.4,1 Liaison studio
f=fh 2.8,1 Faisceau, ville
[site 3.6,-.45 3x3 Point haut]
g=fh 4.3,1 Faisceau, montagne
w=swind 5.4,1 Switch du site
m=fm 4.7,.1 Émetteur FM
d=dab 5.9,.1 Émetteur DAB+
b=base 5.9,2 Relais numérique
v=voit 5.3,-1.4 Autoradios
t=talkie 5.3,3.4 Équipes sur le terrain
x=relais 4.7,2 Relais de secours
s-l rj6 20
l-f rf 30
f-g fhz 28000 150 Mb/s
g-w rj6a 25 1 Gb/s
w-m rj6 10
w-d rj6 10
w-b rj6 10
w-x rj6 10
m-v diff
d-v diff
b-t pmr
x-t pmr`],
['usine','Usine et automates','Réseau industriel séparé des bureaux.',`
!stp
[site -.6,-1.1 3.2x2.6 Bureaux]
[ot -.6,2.1 7.4x3.7 Atelier]
[dmz 3.2,-1.1 3.4x2.6 Zone tampon]
i=net 1,-1.9 Internet
f=ngfw 1,-.5 Pare-feu bureaux;10.0.0.1/24
s=swl3 0,.6 Réseau des bureaux;10.0.0.2/24
p=equipe 1.8,.6 Bureaux
f2=fw 4,-.2 Pare-feu industriel;10.100.0.1/24
h=bdd 5.6,-.2 Historique de production;10.90.0.10/24
j=bastion 5.6,.8 Bastion de maintenance;10.90.0.11/24
r1=swind 1.5,2.9 Switch 1, anneau;10.100.0.11/24
r2=swind 4.6,2.9 Switch 2, anneau;10.100.0.12/24
r3=swind 3,3.7 Switch 3, anneau;10.100.0.13/24
sc=scada 6.1,2.9 Supervision;10.100.0.20/24
a1=plc .2,3.8 Automate 1;10.100.0.31/24
a2=plc 4.6,4.8 Automate 2;10.100.0.32/24
b=robot .2,5 Robot
v=variateur 1.5,5 Variateur
c=ihm 6.1,4.8 Écran de conduite;10.100.0.41/24
q=capt 3,5 Capteurs
i-f os2 1 Gb/s
f-s rj6a 5 10 Gb/s
s-p rj6 40 1 Gb/s
f-f2 om4 120 10 Gb/s
f2-h rj6 10 1 Gb/s
f2-j rj6 10 1 Gb/s
f2-r1 om4 150 1 Gb/s
r1-r2 om4 200 1 Gb/s
r2-r3 om4 150 1 Gb/s
r3-r1 om4 150 1 Gb/s
r2-sc rj6 30 1 Gb/s
r1-a1 rj6 40 100 Mb/s
r2-a2 rj6 50 100 Mb/s
a1-b bus 20
a1-v rs485 60
r2-c rj6 45 100 Mb/s
r3-q spe 120 10 Mb/s`],
['cloud','Cloud hybride','L’entreprise reliée à un cloud sur deux zones.',`
[site -.6,1 2.9x3.2 Entreprise]
[cloud 3.6,-.6 5x5.2 Région cloud]
u=net 1,-.3 Internet
f=ngfw 1,1.8 Pare-feu;10.0.0.1/24
s=swl3 1,3.2 Réseau interne;10.0.0.2/24
a=ad -.1,3.2 Annuaire;10.0.0.10/24
g=vpngw 4.4,1.8 Passerelle VPN
w=waf 4.4,.3 Protection web
l=clb 5.7,.3 Répartiteur
a1=app 5.7,1.8 Application, zone A;10.20.1.10/24
a2=app 7.3,1.8 Application, zone B;10.20.2.10/24
d1=bdd 5.7,3.4 Base principale;10.20.11.10/24
d2=bdd 7.3,3.4 Base de secours;10.20.12.10/24
o=s3 8,.3 Sauvegardes
c=visiteur 2.6,-.9 Clients
u-f os2 1 Gb/s
f-s rj6a 3 10 Gb/s
s-a rj6 5 1 Gb/s
c-u wifi
u-w app TCP 443
w-l app TCP 443
l-a1 app TCP 8080
l-a2 app TCP 8080
a1-d1 app TCP 5432
a2-d1 app TCP 5432
d1-d2 rep
d1-o rep
f-g ipsec;;;;169.254.10.0/30;BGP
g-a1 app`,'log'],
['video','Vidéosurveillance','Caméras PoE, enregistreur et accès à distance.',`
[site 0,.4 6.4x4.1 Bâtiment]
i=net 3,-.6 Internet
f=fw 3,1 Pare-feu;192.168.50.1/24
s=swp 3,2.2 Switch PoE;192.168.50.2/24;50
n=nvr 1.4,2.2 Enregistreur;192.168.50.10/24;50
u=ups 1.4,1 Onduleur
c1=cam .6,3.6 Entrée;192.168.50.11/24;50
c2=dome 1.9,3.6 Accueil;192.168.50.12/24;50
c3=cam 3.2,3.6 Parking;192.168.50.13/24;50
c4=cam 4.5,3.6 Quai;192.168.50.14/24;50
c5=badgeuse 5.7,3.6 Lecteur de badge;192.168.50.21/24;50
m=tel_m 5.4,-.6 Téléphone du gérant
i-f os2 1 Gb/s
f-s rj6 2 1 Gb/s
s-n rj6 2 1 Gb/s
s-c1 poe 35 100 Mb/s;1
s-c2 poe 28 100 Mb/s;2
s-c3 poe 72 100 Mb/s;3
s-c4 poe 64 100 Mb/s;4
s-c5 poe 20 100 Mb/s;5
u-s v230 2
u-n v230 2
m-i m5`],
['voip','Téléphonie IP','Standard, opérateur SIP, téléphones et passerelle analogique.',`
o=siptrunk 3,-.7 Opérateur SIP
[site 0,.2 6.3x5.4 Entreprise]
b=sbc 3,.8 Contrôleur de session;10.30.0.2/24;30
s=swp 3,2 Switch PoE;10.30.0.3/24;30
p=ipbx 1.2,2 Standard IP;10.30.0.10/24;30
g=gwvoix 5,2 Passerelle analogique;10.30.0.20/24;30
t1=telip .7,3.5 Accueil;auto;30;Poste 100
t2=telip 1.9,3.5 Bureaux;auto;30;Postes 101 à 130
d=dectb 3.1,3.5 Base sans fil;10.30.0.30/24;30
x=fax 4.4,3.5 Télécopieur
a=tel 5.6,3.5 Ascenseur
h=dect 3.1,4.7 Combinés sans fil
o-b os2 100 Mb/s;;;;;SIP TLS
b-s rj6 2 1 Gb/s
s-p rj6 2 1 Gb/s
s-g rj6 5 100 Mb/s
s-t1 poe 30 1 Gb/s
s-t2 poe 50 1 Gb/s
s-d poe 40 100 Mb/s
g-x paire 25
g-a paire 60
d-h decz
o-p sip`],
['dorsale','Dorsale et câble sous-marin','Longueurs d’onde, amplificateurs et pays reliés par la mer.',`
a=dc 0,0 Centre de données, Paris
x=transp 1.4,0 Transpondeurs
m=mux 2.8,0 Multiplexeur
e=edfa 4.2,0 Amplificateur, km 80
r=roadm 5.6,0 Aiguillage optique, Rennes
f=edfa 5.6,1.5 Amplificateur
s=atterr 5.6,3 Station côtière, Bretagne
c=cable_sm 3.5,3 Câble sous-marin
t=atterr 1.4,3 Station côtière, Amérique
d=dc 0,3 Centre de données, New York
q=ixp 0,1.5 Point d’échange
n=ixp 7,0 Point d’échange local
a-x os2 100 400 Gb/s
x-m os2 20 400 Gb/s
m-e wdm 80000 96 × 400 Gb/s
e-r wdm 75000 96 × 400 Gb/s
r-f wdm 80000
f-s wdm 78000
s-c mer 3300000
c-t mer 3300000
t-d wdm 60000
a-q os2 2000 100 Gb/s
r-n os2 5000 100 Gb/s`]];

import {VOIX,LIEUX} from './exemples2.js';
/* sixième case : la famille, pour ranger la liste */
EX.forEach(e=>{e[4]=e[4]||'phy';e[5]=e[5]||'Pour commencer'});EX.push(...VOIX,...LIEUX);

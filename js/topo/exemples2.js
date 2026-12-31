/* Exemples : téléphonie de toutes les époques, puis lieux courants. Même écriture que exemples.js.
   Les adresses et les numéros sont inventés. Ordre : clé, nom, phrase, schéma, vue, famille. */
import {a as fl} from './catalogue.js';
/* ---------- lieux courants ----------
   net : accès Internet « type Nom liaison débit » ; pf, sw : pare-feu et switch central ; srv : à côté du switch central
   z : zones [nom, switch, appareils]. « ap Borne>tel_m Clients » pose un appareil sous un autre. « ;50 » donne le VLAN. */
const WI=['ap','apo','apm','rtsoho','box'],vl=s=>s?';;'+s:'';
export function lieu({net=['net Internet pon 1 Gb/s'],pf='utm Pare-feu',sw='swp Switch principal',srv=[],z}){const T=[],L=[];let i=0;const id=()=>'e'+(++i),mis=(s,x,y)=>{const[g,v]=s.split(';'),m=/^(\w+) (.*)$/.exec(g),k=m[1],n=id(),ip=v&&['srvr','nas','nvr','impr','cam','dome','ipbx','copieur'].includes(k)?`10.0.${v}.${10+i}/24`:'';T.push(`${n}=${k} ${x.toFixed(2)},${y.toFixed(2)} ${m[2]};${ip};${v||''}`);return{n,k,v}},
  lie=(a,b,l='')=>{const k=l||(b.k==='ups'?'v230':['box','rtsoho'].includes(a.k)&&!['lap','tel_m','tab','repwifi'].includes(b.k)?'rj6':WI.includes(a.k)?'wifi':['ata','pabx','tnr0','dti','gwvoix'].includes(a.k)?a.k==='tnr0'?'s0':'paire':a.k==='dectb'?'decz':['lora','loraserv'].includes(a.k)?'lora':['plc','gtb'].includes(a.k)&&['capt','act','variateur','thermo','clim'].includes(b.k)?'bus':['tnt','rateau'].includes(b.k)?'coax':fl(b.k,'e')?'poe':'rj6');L.push(`${a.n}-${b.n} ${k}${['wifi','decz','lora','v230'].includes(k)?'':' '+(10+(i*7)%55)}${b.v&&!['wifi','decz','lora','paire','bus','s0','coax'].includes(k)?' ;;;'+b.v:''}`)};
  /* largeur de chaque zone : quatre appareils par rangée au plus */
  const W=z.map(q=>Math.max(1,Math.min(4,q[2].length))*1.05+.35),tot=W.reduce((a,b)=>a+b,0)+(W.length-1)*.25,cx=tot/2,N=net.map((s,j)=>{const m=/^(\w+) (.*?) (\w+)(?: ([\d.,]+ [GM]b\/s))?$/.exec(s),o=mis(m[1]+' '+m[2],cx+(j-(net.length-1)/2)*1.6,0);o.l=m[3];o.d=m[4]||'';return o}),P=mis(pf,cx,1.25),S=sw?mis(sw,cx,2.5):P;for(const n of N)L.push(`${n.n}-${P.n} ${n.l}${['rj6','rj6a'].includes(n.l)?' 5':''} ${n.d}`.trim());if(sw)L.push(`${P.n}-${S.n} rj6a 3 1 Gb/s`);srv.forEach((s,j)=>lie(S,mis(s,cx+(j%2?-1:1)*(1.3+Math.floor(j/2)*1.15),2.5)));
  let x=0;z.forEach(([nom,s,A],j)=>{const w=W[j],l=Math.min(4,A.length),c=s?mis(/^sw(ind)? /.test(s)&&A.some(t=>fl(t.split(' ')[0],'e'))?s.replace(/^\w+/,'swp'):s,x+w/2,4.05):S;if(s)L.push(`${S.n}-${c.n} ${j%2?'om4 60 10 Gb/s':'rj6a 40 1 Gb/s'}`);let y=5.35,h=0;for(let r=0;r<A.length;r+=l){let prof=1;A.slice(r,r+l).forEach((t,k)=>{const ch=t.split('>');let a=c;ch.forEach((q,d)=>{const b=mis(q,x+w/2+(k-(Math.min(l,A.length-r)-1)/2)*1.05,y+d*1.2);lie(a,b);a=b});prof=Math.max(prof,ch.length)});y+=prof*1.2;h=y}T.push(`[site ${x.toFixed(2)},3.42 ${w.toFixed(2)}x${(h-3.42).toFixed(2)} ${nom}]`);x+=w+.25});
  return[...T,...L].join('\n')}
const V='Voix, de toutes les époques',C='Commerces et accueil',E='Enseignement et culture',P='Santé et services publics',H='Habitat',B='Entreprises et terrain';
export const VOIX=[
['minitel','Maison des années 1980','Ligne analogique, prise en T, téléphone, Minitel et répondeur.',`
[site 1.55,-.6 5.1x4.6 Maison]
c=nra -1.2,1 Central téléphonique
p=pc_cu .4,1 Point de concentration
d=dti 2.2,1 Arrivée de la ligne
a=priset 3.6,1 Prise de l’entrée
b=priset 5.6,1 Prise du bureau
t=s63 3,2.6 Téléphone à cadran
r=repond 4.2,2.6 Répondeur
m=minitel1b 5.4,2.6 Minitel 1B
i=impmini 6.05,-.1 Imprimante
c-p paire 1800
p-d paire 60
d-a paire 8
a-b paire 12
a-t paire 2
a-r paire 2
b-m paire 2
m-i perite 1`],
['teletel','Télétel, le réseau du Minitel','Du Minitel au centre serveur : téléphone, PAVI et Transpac.',`
m=minitel 0,0 Minitel d’un foyer
n=minitel2 0,1.6 Minitel d’un bureau
g=magis 0,3.2 Minitel à carte
u=urad 1.6,.8 Concentrateur
c=caa 3.2,.8 Commutateur local
v=pavi 4.8,.8 Point d’accès vidéotex
t=transpac 6.4,.8 Transpac
p=pad 6.4,2.6 Assembleur de paquets
s=servmini 8,0 Annuaire, 3611
b=servmini 8,1.6 Banque, 3615
q=servmini 8,3.2 Service professionnel, 3617
[site 4.2,-.75 4.5x4.8 Réseau vidéotex]
m-u paire 900
n-u paire 1400
g-u paire 700
u-c e1 150
c-v e1 100
v-t x25 200 64 kb/s
t-s x25 3000 64 kb/s
t-b x25 3000 64 kb/s
t-p x25 200
p-q x25 40
m-s ttel
n-b ttel`,'phy'],
['minitel-net','Minitel d’aujourd’hui','Un vieux Minitel relié à Internet par un petit pont, sans ligne téléphonique.',`
i=net 0,0 Internet
b=box 0,1.3 Box Internet;192.168.1.1/24
w=ponmini 1.9,1.3 Pont Wi-Fi;192.168.1.40/24
m=minitel1b 3.6,1.3 Minitel 1B
p=impmini 5.2,1.3 Imprimante
s=servmini 1.9,-.2 Service Minitel en ligne
l=lap 0,2.8 Ordinateur de réglage;192.168.1.20/24
i-b pon 1 Gb/s
b-w wifi
w-m perite 1
m-p perite 1
b-l wifi
i-s os2 1 Gb/s
w-s ttel`],
['pme-rnis','PME en RNIS, 2 lignes T0','Terminaisons T0, standard, bus S0, télécopieur et postes numériques.',`
[site 1.3,-.75 6.1x5.5 Entreprise]
c=caa -1.2,.6 Commutateur d’abonnés
a=tnr0 2,0 Terminaison T0 n° 1
b=tnr0 2,1.3 Terminaison T0 n° 2
p=pabx 3.8,.6 Standard
x=telnum 5.4,0 Poste d’accueil
y=telnum 6.6,0 Direction
z=telnum 5.4,1.4 Atelier
f=fax 6.6,1.4 Télécopieur
s=tels0 2,2.8 Téléphone RNIS
v=visio 3.2,2.8 Visioconférence RNIS
r=tarnis 4.4,2.8 Adaptateur RNIS
o=pc 4.4,4 Ordinateur
t=tpertc 5.8,2.8 Terminal de paiement
c-a t0 900
c-b t0 900
a-p s0 6
b-p s0 6
p-x upn 25
p-y upn 40
p-z upn 60
p-f paire 30
p-s s0 20
p-v s0 25
p-r s0 30
r-o usb 1
p-t paire 45`],
['pabx-t2','Grand standard numérique','Une ligne T2, répartiteur, postes numériques, analogiques et DECT.',`
[salle 1.35,-.75 4.55x2.3 Local téléphonique]
[etage -.6,2.65 4.1x1.75 Bureaux]
[etage 3.75,2.65 4.1x1.75 Ateliers et accueil]
c=caa -.6,.1 Commutateur d’abonnés
e=tnr2 1.95,.1 Terminaison T2
p=pabx 3.5,.1 Standard numérique
r=repart 5.2,.1 Répartiteur
v=vmail 6.7,-.5 Messagerie vocale
t=taxa 6.7,.8 Taxation
g=reglet 1.4,1.95 Réglette bureaux
h=reglet 5.6,1.95 Réglette ateliers
a=telnum 0,3.3 Direction
b=telnum 1.3,3.3 Secrétariat
d=tel 2.7,3.3 Salle de réunion
k=popc 4.4,3.3 Standardiste
f=fax 5.6,3.3 Télécopieur
s=dectb 6.8,3.3 Base DECT
q=dect 8.4,3.3 Agent mobile
c-e e1 150
e-p e1 5
p-r reglette
r-g syt
r-h syt
g-a upn 35
g-b upn 40
g-d paire 45
h-k upn 20
h-f paire 25
h-s upn 60
s-q decz
p-v rj6 3
p-t rj6 3`.replace('reglette','paire 6').replace(/syt/g,'paire 80')],
['telex','Télex et télégraphie','Deux téléimprimeurs, des centraux télex et une ligne internationale.',`
a=telex 0,0 Agence maritime
b=telex 0,1.7 Banque
c=centtlx 2,.8 Central télex de Paris
d=centtlx 4.2,.8 Central télex international
e=centtlx 6.4,.8 Central télex de Londres
f=telex 8.2,0 Armateur
g=telex 8.2,1.7 Bourse
a-c telexl 4000
b-c telexl 6000
c-d telexl 3000
d-e telexl
e-f telexl 5000
e-g telexl 3500`],
['pabx-ip','Passage du standard vers la voix IP','Les deux standards ensemble pendant les travaux, relié par une passerelle T2.',`
[site 0,-.75 7.7x5.3 Entreprise]
o=siptrunk -1.3,.2 Opérateur SIP
c=pstn -1.3,2.6 Réseau téléphonique
s=sbc .7,.2 Contrôleur de session;10.0.30.2/24;30
i=ipbx 2.4,.2 Nouveau standard IP;10.0.30.10/24;30
g=gwt2 2.4,1.6 Passerelle T2;10.0.30.11/24;30
p=pabx 2.4,2.9 Ancien standard
n=tnr2 .7,2.6 Terminaison T2
w=swp 4.2,.2 Switch PoE;10.0.99.2/24;30
a=telip 5.8,-.05 Bureaux déjà passés;;30
b=telip 7,.2 Accueil;;30
t=ata 5.8,1.3 Adaptateur;10.0.30.12/24;30
f=fax 7,1.5 Télécopieur
x=telnum 4.2,3.5 Étage à passer
y=tel 5.6,3.5 Atelier à passer
z=telalarm 7,3.5 Alarme
o-s os2 ;;;;;SIP
s-w rj6 3;;;30
i-w rj6 3;;;30
g-w rj6 3;;;30
g-p e1 4
c-n e1 150
n-p e1 3
w-a poe 30;;;30
w-b poe 45;;;30
w-t rj6 25;;;30
t-f paire 3
p-x upn 60
p-y paire 80
p-z paire 50`],
['voip-double','Voix IP sans point faible','Deux opérateurs, deux accès, deux contrôleurs de session, deux standards.',`
!stp
o=siptrunk 1,-.2 Opérateur A
q=siptrunk 5,-.2 Opérateur B
i=net 1,1.1 Internet, accès 1
j=net 5,1.1 Internet, accès 2
f=ngfw 2,2.2 Pare-feu 1
g=ngfw 4,2.2 Pare-feu 2
s=sbc .4,2.4 Contrôleur 1;10.0.30.2/24;30
t=sbc 5.6,2.4 Contrôleur 2;10.0.30.3/24;30
a=swl3 2,3.5 Cœur 1
b=swl3 4,3.5 Cœur 2
p=ipbx .4,3.6 Standard 1;10.0.30.10/24;30
r=ipbx 5.6,3.6 Standard 2;10.0.30.11/24;30
c=swp 2,4.9 Switch PoE étage 1
d=swp 4,4.9 Switch PoE étage 2
u=ups .4,4.9 Onduleur
x=telip 1.4,6.2 Étage 1;;30
y=pieuvre 2.6,6.2 Salle de réunion;;30
z=telip 3.8,6.2 Étage 2;;30
k=telvideo 5,6.2 Direction;;30
i-f os2 1 Gb/s
j-g os2 1 Gb/s
f-g ha
f-a rj6a 2 10 Gb/s
g-b rj6a 2 10 Gb/s
a-b dac 1 25 Gb/s
s-a rj6 2;;;30
t-b rj6 2;;;30
p-a rj6 2;;;30
r-b rj6 2;;;30
p-r rep
o-s os2 ;;;;;SIP
q-t os2 ;;;;;SIP
a-c om4 50 10 Gb/s
b-c om4 50 10 Gb/s
a-d om4 60 10 Gb/s
b-d om4 60 10 Gb/s
u-c v230
c-x poe 35;;;30
c-y poe 25;;;30
d-z poe 40;;;30
d-k poe 30;;;30`],
['voip-sites','Téléphonie de plusieurs sites','Un standard au siège, une survie locale dans chaque agence.',`
[site 1.9,-.7 4.4x3.1 Siège]
[site -.8,3.1 4.2x3.4 Agence de Nantes]
[site 4.6,3.1 4.2x3.4 Agence de Lyon]
o=siptrunk .2,.4 Opérateur SIP
p=ipbx 2.6,0 Standard du siège;10.1.30.10/24;30
b=sbc 2.6,1.4 Contrôleur de session;10.1.30.2/24;30
s=swp 4.1,.7 Switch;10.1.99.2/24;30
t=telip 5.6,0 Postes du siège;;30
r=ngfw 5.6,1.5 Pare-feu
m=mpls 4,2.75 Réseau entre sites
n=ce .2,3.8 Routeur de Nantes
u=survie 2.6,3.8 Survie locale;10.2.30.10/24;30
v=swp 1.4,4.7 Switch de Nantes;;30
w=telip .4,5.8 Postes;;30
x=telwifi 2.4,5.8 Téléphones Wi-Fi;;30
y=ce 5.6,3.8 Routeur de Lyon
z=survie 8,3.8 Survie locale;10.3.30.10/24;30
c=swp 6.8,4.7 Switch de Lyon;;30
d=telip 5.8,5.8 Postes;;30
e=ata 7.8,5.8 Adaptateur;10.3.30.12/24;30
o-b os2 ;;;;;SIP
p-s rj6 2;;;30
b-s rj6 2;;;30
s-t poe 30;;;30
s-r rj6 3
r-m os2 100 Mb/s
m-n os2 50 Mb/s
m-y os2 50 Mb/s
n-v rj6 3
u-v rj6 2;;;30
v-w poe 25;;;30
v-x wifi
y-c rj6 3
z-c rj6 2;;;30
c-d poe 25;;;30
c-e rj6 20;;;30`],
['centrex','Standard hébergé chez l’opérateur','Aucun standard sur place : box, switch PoE, postes et mobiles.',`
[site 0,1.5 5.6x3.7 Bureau]
c=centrex 1.2,-.4 Standard hébergé
i=net 2.8,.4 Internet
u=ucaas 4.4,-.4 Téléphonie dans la messagerie
r=utm 2.8,1.9 Pare-feu et routeur
w=swp 2.8,3.1 Switch PoE
a=telip .6,4.4 Accueil;;30
b=telip 1.9,4.4 Bureaux;;30
s=soft 3.2,4.4 Téléphone logiciel;;10
t=ata 4.6,3.1 Adaptateur;;30
f=fax 4.6,4.4 Télécopieur
m=tel_m 5.9,.6 Mobile en déplacement
c-i os2
u-i os2
i-r pon 1 Gb/s
r-w rj6 2
w-a poe 25;;;30
w-b poe 30;;;30
w-s rj6 20;;;10
w-t rj6 5;;;30
t-f paire 2
m-i m5
a-c sip
b-c sip`],
['appels','Centre d’appels','Serveur vocal, files d’attente, enregistrement, supervision et conseillers.',`
[salle 1.4,-.7 6.2x3.1 Salle technique]
[salle 1.4,2.95 6.2x2.6 Plateau]
o=siptrunk -.6,-.1 Opérateur principal
q=siptrunk -.6,1.5 Opérateur de secours
b=sbc 2,-.1 Contrôleur de session;10.0.30.2/24;30
s=swl3 3.6,.8 Switch central;10.0.99.2/24
v=svi 5.2,-.1 Serveur vocal;10.0.30.20/24;30
c=cc 7,-.1 Files d’attente;10.0.30.21/24;30
e=enregv 5.2,1.5 Enregistreur;10.0.30.22/24;30
d=bdd 7,1.5 Fichier clients;10.0.20.10/24;20
w=swp 3.6,3.5 Switch du plateau
a=soft 2,4.7 Conseillers;;10
t=telip 3.6,4.7 Superviseurs;;30
k=tvpro 5.4,4.7 Tableau des files;;10
n=nomade -.6,4.7 Conseillers à distance
i=net -.6,3.2 Internet
o-b os2 ;;;;;SIP
q-b os2 ;;;;;SIP
b-s rj6a 2;;;30
s-v rj6a 3;;;30
s-c rj6a 3;;;30
s-e rj6a 3;;;30
s-d rj6a 3;;;20
s-w om4 40 10 Gb/s
w-a rj6 25;;;10
w-t poe 20;;;30
w-k rj6 35;;;10
n-i wifi
i-b os2 1 Gb/s`],
['hotel-tel','Téléphonie d’un hôtel','Chambres en analogique, accueil en IP, réveil, taxation et ascenseur.',`
[site 1,-.7 6.7x5.7 Hôtel]
o=siptrunk -.8,0 Opérateur SIP
p=ipbx 1.6,0 Standard de l’hôtel;10.0.30.10/24;30
w=swp 3.2,0 Switch PoE;;30
g=gwvoix 3.2,1.4 Passerelle 48 lignes;10.0.30.11/24;30
r=repart 3.2,2.8 Répartiteur
a=telip 4.8,0 Réception;;30
b=dectb 6.4,0 Base DECT;;30
c=dect 6.4,1.4 Femmes et hommes de chambre
t=taxa 1.6,1.4 Taxation;10.0.30.12/24;30
d=tel 2,4.2 Chambres, étage 1
e=tel 3.2,4.2 Chambres, étage 2
f=tel 4.4,4.2 Chambres, étage 3
x=ascens 5.8,4.2 Cabine d’ascenseur
h=hpsip 4.8,1.4 Sonorisation;;30
u=ups 1.6,2.8 Onduleur
u-g v230
u-p v230
u-w v230
o-p os2 ;;;;;SIP
p-w rj6 2;;;30
t-w rj6 2;;;30
g-w rj6 2;;;30
g-r paire 4
r-d paire 60
r-e paire 65
r-f paire 70
r-x paire 40
w-a poe 25;;;30
w-b poe 30;;;30
w-h poe 45;;;30
b-c decz`],
['rtc','Réseau téléphonique national','De la prise murale au central international, avec la signalisation SS7.',`
t=tel -.6,0 Abonné à la ville
p=pc_cu .8,0 Point de concentration
s=sr 2.2,0 Sous-répartiteur
u=urad 3.6,0 Concentrateur
c=caa 5,0 Commutateur d’abonnés 1
v=tel -.6,3.6 Abonné à la campagne
q=pc_cu .8,3.6 Point de concentration
z=urad 3.6,3.6 Concentrateur distant
d=caa 5,3.6 Commutateur d’abonnés 2
a=cts 6.8,0 Commutateur de transit 1
b=cts 6.8,3.6 Commutateur de transit 2
i=cti 8.6,1.8 Commutateur international
x=stp7 5,1.8 Signalisation SS7, A
y=stp7 6.8,1.8 Signalisation SS7, B
k=cable_sm 10.2,1.8 Câble sous-marin
[site 2.95,-.7 6.4x5.4 Réseau de l’opérateur]
t-p paire 120
p-s paire 900
s-u paire 1500
u-c e1 100
v-q paire 400
q-z paire 3200
z-d os2 8000
c-a sdhl
d-b sdhl
a-b sdhl
a-i sdhl
b-i sdhl
i-k mer
x-y ss7l
c-x ss7l
d-x ss7l
a-y ss7l
b-y ss7l
i-y ss7l`.replace(/sdhl/g,'wdm 60000 2,5 Gb/s')]].map(e=>[e[0],e[1],e[2],e[3],e[4]||'phy',V]);
const L=(k,n,d,g,o)=>[k,n,d,lieu(o),'phy',g];
export const LIEUX=[
L('ecole','École primaire','Classes, écrans, bornes Wi-Fi et bureau de direction.',E,{net:['net Internet pon 1 Gb/s'],pf:'utm Pare-feu et filtre web',srv:['nas Dossiers de l’école;20'],z:[['Classes','swp Switch classes;10',['tvpro Écrans interactifs;10','ap Bornes des classes;10>tab Tablettes','rj Prises murales']],['Direction','sw Switch bureau',['pc Direction;20','copieur Copieur;20','telip Téléphones;30','interph Portail;50']]]}),
L('college','Collège','Réseau des élèves séparé de l’administration, salle informatique et CDI.',E,{pf:'ngfw Pare-feu et filtre web',sw:'swl3 Cœur de réseau',srv:['srvr Annuaire et fichiers;20','nas Sauvegarde;20'],z:[['Élèves','swp Switch élèves',['pc Salle informatique;10','ap Bornes;10>lap Portables','tvpro Écrans des classes;10','impr CDI;10']],['Administration','swp Switch administration',['pc Vie scolaire;20','telip Téléphones;30','copieur Copieur;20']],['Bâtiment','swp Switch technique',['cam Entrées;50','badgeuse Accès;50','hpsip Sonnerie et alerte;30']]]}),
L('univ','Campus universitaire','Amphithéâtres, recherche, résidence et Wi-Fi des étudiants.',E,{net:['fai Réseau de la recherche os2 10 Gb/s','net Secours os2 1 Gb/s'],pf:'fwha Pare-feux en double',sw:'coeur Cœur de réseau',srv:['wlc Contrôleur Wi-Fi;99','radius Comptes des étudiants;20','hpc Calcul;60','log Journaux;99'],z:[['Amphithéâtres','swp Switch amphi',['ap Bornes haute densité;40>lap Étudiants','camtv Captation;70','tvpro Vidéoprojection;70']],['Laboratoires','swp Switch recherche',['station Stations;60','impr Imprimantes;60','capt Mesures;65']],['Résidence','swp Switch résidence',['ap Bornes des chambres;40>jeu Consoles','rj Prises des chambres']]]}),
L('biblio','Bibliothèque municipale','Postes publics, prêt automatique et Wi-Fi des lecteurs.',E,{srv:['srvr Catalogue;20'],z:[['Public','swp Switch public',['pc Postes publics;40','borne Prêt automatique;25','ap Bornes;40>lap Lecteurs']],['Équipe','sw Switch équipe',['pc Bureau;20','rfid Étiquettes;25','telip Téléphones;30','impr Imprimante;20']]]}),
L('musee','Musée','Audioguides, écrans, caméras et mesure du climat des salles.',E,{sw:'swl3 Cœur de réseau',srv:['nvr Enregistreur;50','srvr Contenus;70'],z:[['Salles','swp Switch salles',['ap Bornes;40>tab Audioguides','tvpro Écrans;70','dome Caméras;50','thermo Climat des œuvres;60']],['Accueil','swp Switch accueil',['caisse Billetterie;25','tpe Paiement;25','badgeuse Tourniquets;50','telip Téléphones;30']]]}),
L('theatre','Salle de spectacle','Son, lumière, retours vidéo et billetterie séparés.',E,{sw:'swl3 Cœur de réseau',srv:['regie Régie;70'],z:[['Scène','swp Switch scène',['camtv Retour scène;70','lampe Lumières (DMX sur IP);75','hpsip Appel des artistes;30']],['Hall','swp Switch hall',['caisse Billetterie;25','tpe Paiement;25','ap Bornes;40>tel_m Public','tvpro Affiches;70']]]}),
L('hotel','Hôtel de 40 chambres','Wi-Fi des clients, télévision, serrures, caisse et téléphones.',C,{net:['net Fibre pon 1 Gb/s','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu et portail clients',sw:'swl3 Cœur de réseau',srv:['srvr Réservations;20','iptv Télévision;70','ipbx Standard;30'],z:[['Chambres','swp Switch étage',['ap Une borne pour deux chambres;40>tel_m Clients','tv Télévisions;70','telip Téléphones;30']],['Accueil','swp Switch accueil',['pc Réception;20','tpe Paiement;25','porte Serrures;60','impr Factures;20']],['Extérieur','swp Switch technique',['cam Parking;50','recharge Voitures électriques;60']]]}),
L('restaurant','Restaurant','Caisse, tablettes de commande, imprimante de cuisine et Wi-Fi des clients.',C,{pf:'rtsoho Box du restaurant',sw:'swp Switch',z:[['Salle','',['caisse Caisse;25','tpe Paiement;25','ap Borne;40>tab Prise de commande','cam Entrée;50']],['Cuisine','sw Switch cuisine',['impr Tickets de cuisine;25','thermo Chambre froide;60','tv Écran des commandes;25']]]}),
L('boutique','Boutique','Une caisse, un terminal de paiement, une caméra et la musique.',C,{pf:'utm Pare-feu',sw:'swp Switch',z:[['Magasin','',['caisse Caisse;25','tpe Paiement;25','ap Borne;40>tel_m Clients','cam Caméra;50']],['Réserve','sw Switch réserve',['pc Bureau;20','nvr Enregistreur;50','impr Étiquettes;20']]]}),
L('super','Supermarché','Caisses, balances, étiquettes électroniques et vidéo.',C,{net:['net Fibre os2 1 Gb/s','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['srvr Prix et stocks;20','nvr Enregistreur;50'],z:[['Caisses','swp Switch caisses',['caisse Dix caisses;25','borne Caisses rapides;25','tpe Paiement;26']],['Surface de vente','swp Switch rayons',['ap Bornes;27>scan Lecteurs des employés','gwiot Étiquettes de prix;60','dome Caméras;50']],['Réserve','swp Switch réserve',['thermo Chambres froides;60','pc Bureau;20','telip Téléphones;30','impr Étiquettes;20']]]}),
L('pharma','Pharmacie','Lecture de la carte Vitale, robot de stock et croix lumineuse.',C,{srv:['srvr Logiciel métier;20'],z:[['Comptoir','swp Switch comptoir',['pc Postes;20','scan Ordonnances;20','tpe Paiement;25','telip Téléphones;30']],['Arrière','sw Switch arrière',['robot Robot de stock;60','thermo Réfrigérateur;60','cam Caméra;50']]]}),
L('salon','Salon de coiffure','Réservation en ligne, caisse, musique et Wi-Fi des clients.',C,{net:['net Internet pon 500 Mb/s'],pf:'box Box Internet',sw:'',z:[['Salon','',['caisse Caisse et agenda','tpe Paiement','repwifi Répéteur>tel_m Clients','tv Musique et vidéo']]]}),
L('camping','Camping','Bornes extérieures, ponts radio entre bâtiments et piscine.',C,{net:['net Fibre pon 1 Gb/s','vsat Secours satellite rj6'],pf:'utm Pare-feu et portail clients',srv:['nvr Enregistreur;50'],z:[['Accueil','sw Switch accueil',['pc Réception;20','tpe Paiement;25','telip Téléphones;30']],['Emplacements','swp Switch extérieur',['apo Borne nord;40>tel_m Vacanciers','apo Borne sud;40>tab Tablettes','porte Barrière;60','cam Entrée;50']]]}),
L('station','Station-service','Pompes, paiement automatique, boutique et caméras de plaques.',C,{net:['net Fibre os2 1 Gb/s','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu',srv:['nvr Enregistreur;50'],z:[['Piste','swind Switch industriel',['tpe Automates de paiement;26','plc Pompes;60','recharge Bornes électriques;60']],['Boutique','swp Switch boutique',['caisse Caisse;25','tpe Paiement;26','cam Plaques;50','impr Tickets;25']]]}),
L('clinique','Clinique','Dossiers, imagerie, appel des patients, tout en double.',P,{net:['net Fibre 1 os2 1 Gb/s','net Fibre 2 os2 1 Gb/s'],pf:'fwha Pare-feux en double',sw:'coeur Cœur de réseau',srv:['srvr Dossiers des patients;20','san Imagerie;21','ipbx Standard;30','bck Sauvegarde;22'],z:[['Soins','swp Switch soins',['lap Chariots;20','telwifi Téléphones des soignants;30','interph Appel des patients;35']],['Imagerie','swp Switch imagerie',['station Lecture;21','scan Scanner;21','impr Films;21']],['Accueil','swp Switch accueil',['pc Admissions;20','tpe Paiement;25','ap Bornes;40>tel_m Visiteurs','cam Entrées;50']]]}),
L('cabinet','Cabinet médical','Trois médecins, un secrétariat et une salle d’attente.',P,{pf:'utm Pare-feu',srv:['nas Dossiers chiffrés;20'],z:[['Cabinets','sw Switch cabinets',['pc Médecins;20','impr Ordonnances;20','scan Cartes Vitale;20']],['Secrétariat','swp Switch accueil',['pc Secrétariat;20','telip Téléphones;30','tv Salle d’attente;40','tpe Paiement;25']]]}),
L('dentiste','Cabinet dentaire','Radio numérique, fauteuils et sauvegarde hors du cabinet.',P,{srv:['srvr Radios et dossiers;20'],z:[['Fauteuils','swp Switch soins',['pc Fauteuil 1;20','pc Fauteuil 2;20','camtv Radio panoramique;21']],['Accueil','sw Switch accueil',['pc Accueil;20','tpe Paiement;25','impr Imprimante;20']]]}),
L('ehpad','Résidence pour personnes âgées','Appel malade, téléphones des chambres et portes sécurisées.',P,{net:['net Fibre pon 1 Gb/s','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['ipbx Standard;30','srvr Dossiers de soins;20','ups Onduleur'],z:[['Chambres','swp Switch chambres',['interph Appel malade;35','ata Passerelle;30>tel Téléphones simples','tv Télévisions;70']],['Soins','swp Switch soins',['telwifi Soignants;30','lap Chariots;20','ap Bornes;40>tab Résidents']],['Sécurité','swp Switch sécurité',['porte Portes à code;60','cam Entrées;50','capt Détecteurs de chute;60']]]}),
L('mairie','Mairie','État civil, téléphonie, salle du conseil et bâtiments reliés.',P,{net:['net Fibre os2 1 Gb/s'],pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['srvr État civil et finances;20','ipbx Standard;30','bck Sauvegarde;22'],z:[['Services','swp Switch services',['pc Agents;10','telip Téléphones;30','copieur Copieur;10','borne Accueil du public;40']],['Salle du conseil','swp Switch conseil',['visio Visioconférence;70','camtv Diffusion;70','ap Borne;40>lap Élus']],['Voie publique','swp Switch extérieur',['cam Caméras de rue;50','tvpro Panneaux;70','lora Capteurs;60>compt Compteurs d’eau']]]}),
L('creche','Crèche','Interphone, badge des parents et téléphones simples.',P,{pf:'utm Pare-feu',z:[['Crèche','swp Switch',['interph Portail;50','badgeuse Parents;50','telip Téléphones;30','ap Borne;10>tab Suivi des enfants']],['Bureau','sw Switch bureau',['pc Direction;20','impr Imprimante;20']]]}),
L('pompiers','Caserne de pompiers','Alerte reçue par trois chemins, radio et portes automatiques.',P,{net:['fai Réseau de secours os2 100 Mb/s','vsat Satellite rj6','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu',srv:['srvr Alerte;20'],z:[['Standard','swp Switch standard',['pc Départs;20','telip Téléphones;30','base Radio;60']],['Remise','swp Switch remise',['hpsip Appel général;30','tvpro Écran des départs;20','porte Portes de garage;60']]]}),
L('maison2','Maison connectée','Réseau séparé pour les objets, caméras et serveur domotique.',H,{pf:'rtsoho Routeur',sw:'swp Switch du garage',srv:['nas NAS;10','mini Serveur domotique;60'].map(s=>s.replace('mini ','srv ')),z:[['Rez-de-chaussée','',['ap Borne salon;10>tel_m Téléphones','tv Télévision;10','thermo Chauffage;60','interph Portail;50']],['Étage','sw Switch étage',['ap Borne étage;10>lap Portables','pc Bureau;10','jeu Console;10']]]}),
L('studio','Appartement étudiant','Une box, un répéteur et tout en sans fil.',H,{net:['net Internet pon 1 Gb/s'],pf:'box Box Internet',sw:'',z:[['Appartement','',['lap Portable','repwifi Répéteur>tel_m Téléphone','tv Télévision','jeu Console']]]}),
L('teletravail','Maison en télétravail','Le poste du bureau séparé du reste de la maison.',H,{net:['net Fibre pon 1 Gb/s','rt4g Secours 4G rj6'],pf:'rtsoho Routeur à deux réseaux',sw:'swp Switch;10, 20',z:[['Bureau','',['lap Portable professionnel;20','telip Téléphone du bureau;20','impr Imprimante;20']],['Famille','',['tv Télévision;10','ap Borne;10>tab Tablettes','nas Photos;10']]]}),
L('copro','Immeuble et parties communes','Portiers, ascenseur, caméras, chaufferie et fibre des logements.',H,{net:['net Fibre pon 1 Gb/s'],pf:'utm Pare-feu des communs',srv:['nvr Enregistreur;50'],z:[['Hall','swp Switch hall',['interph Portier;50','cam Hall;50','tvpro Affichage;70']],['Technique','swp Switch technique',['gtb Chaufferie;60>thermo Sondes','ata Passerelle;30>ascens Ascenseur','compt Compteurs;60']],['Parking','swp Switch parking',['porte Porte de garage;50','recharge Bornes électriques;60','cam Parking;50']]]}),
L('avocats','Cabinet d’avocats','Dossiers confidentiels, accès à distance et double sauvegarde.',B,{net:['net Fibre 1 os2 1 Gb/s','net Fibre 2 pon 1 Gb/s'],pf:'ngfw Pare-feu et VPN',srv:['srvr Dossiers;20','bck Sauvegarde;22'],z:[['Bureaux','swp Switch bureaux',['lap Avocats;10','telip Téléphones;30','copieur Copieur;10']],['Accueil','swp Switch accueil',['pc Assistance;10','ap Borne;40>visiteur Clients','visio Salle de réunion;70']]]}),
L('cowork','Espace de coworking','Un réseau par entreprise, bornes et cabines d’appel.',B,{net:['net Fibre 1 os2 10 Gb/s','net Fibre 2 os2 1 Gb/s'],pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['radius Comptes des membres;99'],z:[['Plateau','swp Switch plateau',['ap Bornes;40>lap Membres','impr Imprimantes;45','tvpro Écrans;70']],['Bureaux fermés','swp Switch bureaux',['rj Bureau A','rj Bureau B','telip Cabines;30','badgeuse Accès;50']]]}),
L('entrepot','Entrepôt logistique','Lecteurs des caristes, convoyeurs, quais et grande hauteur.',B,{net:['net Fibre os2 1 Gb/s','rt4g Secours 5G rj6'],pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['srvr Gestion des stocks;20','wlc Contrôleur Wi-Fi;99'],z:[['Allées','swind Switch nord',['ap Bornes hautes;27>scan Lecteurs','cam Allées;50','robot Chariots autonomes;65']],['Quais','swind Switch quais',['plc Convoyeur;65','porte Portes de quai;60','tvpro Affectation;20','rfid Portiques;27']],['Bureaux','swp Switch bureaux',['pc Exploitation;10','telip Téléphones;30','impr Étiquettes;10']]]}),
L('ferme','Exploitation agricole','Capteurs LoRaWAN, robot de traite et pont radio vers la grange.',B,{net:['net Fibre pon 500 Mb/s','termleo Satellite rj6'],pf:'rtsoho Routeur',sw:'swp Switch de la ferme',srv:['nas Données;20'],z:[['Maison','',['pc Bureau;20','ap Borne;10>tab Tablette']],['Étable','swind Switch étable',['robot Robot de traite;65','cam Vêlage;50','lora Passerelle LoRaWAN;60>capt Sol et silos']]]}),
L('atelier','Atelier de fabrication','Machines, écrans de conduite et bureau d’études séparés.',B,{pf:'ngfw Pare-feu',sw:'swl3 Cœur de réseau',srv:['srvr Production;20','scada Supervision;65'],z:[['Machines','swind Switch atelier',['plc Presse;65>capt Capteurs','robot Robot;65','ihm Conduite;65','variateur Moteurs;65']],['Bureau d’études','swp Switch bureaux',['station Conception;10','impr Traceur;10','telip Téléphones;30']]]}),
L('chantier','Base de chantier','Tout en 5G et satellite, dans une armoire que l’on déplace.',B,{net:['rt4g Routeur 5G rj6','termleo Satellite rj6'],pf:'utm Pare-feu',sw:'swp Switch du coffret',srv:['ups Onduleur'],z:[['Bungalows','',['ap Borne;10>lap Conducteurs','impr Traceur;10','telip Téléphone;30']],['Terrain','swind Switch extérieur',['cam Caméras;50','porte Tourniquet;50','apo Borne extérieure;10>tab Plans']]]}),
L('stream','Studio de streaming','Deux accès, régie, caméras et deux ordinateurs.',B,{net:['net Fibre 1 pon 8 Gb/s','net Fibre 2 pon 1 Gb/s'],pf:'rt Routeur à deux accès',sw:'swm Switch 10 Gb/s',srv:['nas Vidéos;10'],z:[['Plateau','',['station Jeu;10','regie Régie;10','camtv Caméras;10','lampe Lumières;60']]]}),
L('labo','Labo pour apprendre','Trois routeurs, deux switchs et des postes, comme en certification.',E,{net:['net Internet de la box rj6'],pf:'rt R1',sw:'swl3 SW-CŒUR',srv:['rt R2','rt R3'],z:[['Réseau A','swm SW-A;10',['pc PC-A1;10','pc PC-A2;10']],['Réseau B','swm SW-B;20',['pc PC-B1;20','srvr SRV-B;20']]]}),
L('stade','Stade','Wi-Fi très chargé, billetterie, presse et écrans géants.',E,{net:['net Fibre 1 os2 10 Gb/s','net Fibre 2 os2 10 Gb/s'],pf:'fwha Pare-feux en double',sw:'coeur Cœur de réseau',srv:['wlc Contrôleur Wi-Fi;99','nvr Enregistreur;50','iptv Vidéo du match;70'],z:[['Tribunes','swp Switch tribunes',['ap Bornes sous les sièges;40>tel_m Public','dome Caméras;50','das Relais mobile']],['Portes','swp Switch portes',['badgeuse Tourniquets;25','caisse Buvettes;25','tpe Paiement;26']],['Presse','swp Switch presse',['rj Tables de presse','camtv Plateaux;70','tvpro Écran géant;70']]]})];

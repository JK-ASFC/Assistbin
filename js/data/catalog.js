import {slug} from '../util.js';
/* Prix : ordres de grandeur TTC en euros, France, fin 2026. L'utilisateur peut les remplacer dans l'interface. */
/* mois où l'ensemble des prix indicatifs a été fixé */
export const PDATE='2026-12-01';
export const C={}; export const CAT=[];
function add(trade,type,rows,fn){for(const r of rows){const o={trade,type,...fn(r)};o.id=slug([type,o.b,o.n].join('-'));CAT.push(o);C[o.id]=o}}
export const TIER={1:'Économique',2:'Équilibré',3:'Haut de gamme'};

/* ================= VIDÉOSURVEILLANCE ================= */
// objectifs au choix [libellé, champ horizontal] : fiches techniques Hikvision et Dahua
const LENS={'DS-2CD2043G2-I':[['2,8 mm',103],['4 mm',84],['6 mm',52]],'DS-2CD2143G2-I':[['2,8 mm',103],['4 mm',84]],'DS-2CD2347G2-LU ColorVu':[['2,8 mm',112],['4 mm',95],['6 mm',58]],'DS-2CD2087G2-LU ColorVu':[['2,8 mm',102],['4 mm',88],['6 mm',54]],'IPC-HFW2449S-S-IL':[['2,8 mm',95],['3,6 mm',78]],'IPC-HDW3849H-AS-PV TiOC':[['2,8 mm',106],['3,6 mm',85]],'TrackMix PoE':[['Grand angle',104],['Téléobjectif',38,1920]]};
// zoom optique : champ au zoom maximal, publié ; sinon calculé d'après le grossissement
const TELE={'RLC-811A':31,'IPC-HFW2831T-ZS':31},NOZ=['TrackMix PoE','SoloCam S340'];
const vf=(n,f,z)=>z>1&&!NOZ.includes(n)?[TELE[n]||Math.max(2,Math.round(2*Math.atan(Math.tan(f*Math.PI/360)/z)*180/Math.PI)),f]:null;
// marque, modèle, prix, gamme, forme, résolution H, MP, champ°, zoom, IR m, alim, W, IP, note
add('video','cam',[
['Reolink','RLC-510A',60,1,'bullet',2560,5,80,0,30,'PoE',8,'IP66','Le ticket d’entrée filaire'],
['Reolink','RLC-520A',62,1,'dome',2560,5,80,0,30,'PoE',8,'IP66','Tourelle discrète sous avancée de toit'],
['Reolink','RLC-810A',90,1,'bullet',3840,8,87,0,30,'PoE',12,'IP67','4K simple et fiable, sans abonnement','best'],
['Reolink','RLC-820A',90,1,'dome',3840,8,87,0,30,'PoE',12,'IP66','La RLC-810A en format tourelle'],
['Reolink','RLC-811A',120,2,'bullet',3840,8,105,5,30,'PoE',12,'IP67','Zoom optique ×5 pour une allée'],
['Reolink','RLC-840A',115,2,'dome',3840,8,92,0,30,'PoE',12,'IK10','Tourelle antivandale avec projecteurs'],
['Reolink','RLC-1212A',130,2,'bullet',4512,12,93,0,30,'PoE',12,'IP66','12 MP pour lire les détails'],
['Reolink','CX410',100,2,'bullet',2560,4,89,0,20,'PoE',12,'IP67','Couleur de nuit, grande ouverture'],
['Reolink','CX810',130,2,'bullet',3840,8,89,0,20,'PoE',12,'IP67','4K en couleur la nuit'],
['Reolink','Duo 3 PoE',165,2,'pano',7680,16,180,0,30,'PoE',12,'IP67','Une façade entière avec un seul câble'],
['Reolink','TrackMix PoE',150,2,'ptz',3840,8,104,6,30,'PoE',19,'IP66','Suit la personne et zoome'],
['Reolink','RLC-823A 16X',270,3,'ptz',3840,8,58,16,80,'PoE+',24,'IP66','Motorisée pour grand terrain'],
['Reolink','Argus 4 Pro',180,2,'pano',5120,8,180,0,10,'Batterie Wi-Fi',0,'IP66','Sans câble, panneau solaire possible'],
['Reolink','E1 Zoom',75,1,'int',2880,5,98,3,12,'Wi-Fi',7,'Intérieur','Intérieure motorisée'],
['Ubiquiti UniFi','G5 Turret Ultra',96,1,'dome',2688,4,102,0,30,'PoE',4,'IPX6','Minuscule, idéale en façade','best'],
['Ubiquiti UniFi','G5 Bullet',155,1,'bullet',2688,4,85,0,10,'PoE',4,'IPX4','Compacte, abritée'],
['Ubiquiti UniFi','G6 Bullet',236,2,'bullet',3840,8,110,0,30,'PoE',10,'IP66','4K, visages et plaques reconnus en local','best'],
['Ubiquiti UniFi','G6 Turret',236,2,'dome',3840,8,110,0,30,'PoE',12,'IP66','Même capteur, format tourelle'],
['Ubiquiti UniFi','G6 Dome',330,3,'dome',3840,8,110,0,30,'PoE',9,'IK10','Antivandale, zone accessible'],
['Ubiquiti UniFi','G6 Pro Bullet',568,3,'bullet',3840,8,109,2.36,40,'PoE+',15,'IP66','Capteur 1/1,2″ et zoom optique'],
['Ubiquiti UniFi','G6 Pro Turret',568,3,'dome',3840,8,109,2.36,40,'PoE+',15,'IP66','Haut de gamme discret'],
['Ubiquiti UniFi','G6 Instant',215,2,'int',3840,8,110,0,6,'USB-C Wi-Fi',7,'IPX5','Intérieur ou balcon abrité'],
['Hikvision','DS-2CD2043G2-I',110,1,'bullet',2688,4,103,0,40,'PoE',7,'IP67','AcuSense, valeur sûre des installateurs'],
['Hikvision','DS-2CD2143G2-I',130,2,'dome',2688,4,103,0,30,'PoE',7,'IK10','Dôme AcuSense antivandale'],
['Hikvision','DS-2CD2347G2-LU ColorVu',155,2,'dome',2688,4,112,0,30,'PoE',8,'IP67','Couleur jour et nuit, micro'],
['Hikvision','DS-2CD2087G2-LU ColorVu',210,2,'bullet',3840,8,102,0,60,'PoE',10,'IP67','4K couleur de nuit','best'],
['Hikvision','DS-2CD2387G2P-LSU/SL',290,3,'pano',5120,8,180,0,30,'PoE',14,'IP67','Panoramique 180° avec alarme sonore'],
['Hikvision','DS-2DE4425IW-DE',520,3,'ptz',2560,4,57,25,100,'PoE+',18,'IP66','PTZ zoom ×25'],
['Dahua','IPC-HFW2449S-S-IL',95,1,'bullet',2688,4,95,0,30,'PoE',6,'IP67','WizSense, double éclairage'],
['Dahua','IPC-HFW2831T-ZS',129,2,'bullet',3840,8,113,5,60,'PoE',11,'IP67','8 MP varifocale motorisée','best'],
['Dahua','IPC-HDW3849H-AS-PV TiOC',185,2,'dome',3840,8,106,0,30,'PoE',10,'IP67','Lumière et sirène dissuasives'],
['Dahua','IPC-HDBW3841E-AS',170,2,'dome',3840,8,105,0,30,'PoE',8,'IK10','Dôme antivandale 4K'],
['Dahua','SD49425DB-HNY',480,3,'ptz',2560,4,57,25,100,'PoE+',20,'IP66','PTZ zoom ×25'],
['Axis','M2036-LE',420,3,'bullet',2688,4,130,0,20,'PoE',9,'IP66','Suivi de sécurité long, conforme NDAA'],
['Axis','P3268-LVE',950,3,'dome',3840,8,100,2.1,40,'PoE',12,'IK10','Référence professionnelle','best'],
['Axis','P1468-LE',900,3,'bullet',3840,8,109,2.2,40,'PoE',12,'IP66','4K pro, cybersécurité soignée'],
['Hanwha Vision','QNV-C8083R',360,3,'dome',2592,5,104,0,30,'PoE',10,'IK10','Dôme IA conforme NDAA'],
['Bosch','Flexidome IP starlight 5000i',620,3,'dome',2592,5,100,3,30,'PoE',9,'IK10','Très bonne en basse lumière'],
['TP-Link VIGI','C340',75,1,'bullet',2560,4,97,0,30,'PoE',7,'IP66','Couleur de nuit à petit prix'],
['TP-Link VIGI','C540V',120,2,'ptz',2560,4,93,3,30,'PoE',10,'IP66','Double objectif motorisé'],
['TP-Link Tapo','C520WS',65,1,'ptz',2560,4,95,0,30,'Wi-Fi/Ethernet',9,'IP66','Extérieure orientable, simple à poser'],
['TP-Link Tapo','C120',38,1,'int',2560,4,120,0,10,'Wi-Fi',5,'IP66','Petite et polyvalente'],
['TP-Link Tapo','C425',95,1,'bullet',2560,4,150,0,15,'Batterie Wi-Fi',0,'IP66','Sur batterie, stockage microSD'],
['Foscam','V8EP',110,1,'bullet',3840,8,97,0,30,'PoE',10,'IP66','4K avec projecteurs'],
['EZVIZ','H8c 2K+',80,1,'ptz',2560,4,104,0,30,'Wi-Fi/Ethernet',10,'IP65','Orientable avec suivi'],
['Eufy','SoloCam S340',180,2,'ptz',3072,5,135,8,15,'Batterie Wi-Fi',0,'IP65','Solaire, double objectif'],
['Eufy','eufyCam S3 Pro',250,3,'bullet',3840,8,135,0,10,'Batterie Wi-Fi',0,'IP67','4K sur batterie, base locale'],
['Netatmo','Caméra extérieure intelligente',290,2,'bullet',1920,2,100,0,15,'Secteur Wi-Fi',12,'IP54','Remplace un luminaire, marque française'],
['Arlo','Pro 5S 2K',230,2,'bullet',2560,4,160,0,10,'Batterie Wi-Fi',0,'IP65','Fonctions avancées sur abonnement'],
['Google Nest','Cam extérieure ou intérieure',180,2,'bullet',1920,2,130,0,6,'Batterie Wi-Fi',0,'IP54','Intégrée à Google Home, historique sur abonnement'],
['Ring','Stick Up Cam Pro',180,2,'bullet',2560,4,140,0,10,'Batterie Wi-Fi',0,'IPX5','Historique sur abonnement'],
['Ajax','BulletCam 8 Mp / 2.8 mm',210,2,'bullet',3840,8,110,0,35,'PoE',8,'IP65','S’affiche dans l’application de l’alarme Ajax'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],form:r[4],res:r[5],mp:r[6],fov:r[7],zoom:r[8],ir:r[9],pow:r[10],w:r[11],ip:r[12],note:r[13],best:r[14],lens:LENS[r[1]],vf:vf(r[1],r[7],r[8]),vfCalc:r[8]>1&&!TELE[r[1]],poe:r[10].startsWith('PoE'),specs:[r[6]+' MP','champ '+(LENS[r[1]]?LENS[r[1]].map(x=>x[1]).join(', ')+'° au choix':vf(r[1],r[7],r[8])?vf(r[1],r[7],r[8]).join(' à ')+'° réglable':r[7]+'°'),'nuit '+r[9]+' m',r[10],r[12],...(r[8]>1?['zoom ×'+String(r[8]).replace('.',',')]:[])]}));
add('video','sonnette',[
['Reolink','Video Doorbell PoE',120,2,2560,5,135,'PoE',8,'Filaire, enregistrement local','best'],
['Ubiquiti UniFi','G4 Doorbell Pro PoE',420,3,1600,5,140,'PoE',12,'Deuxième caméra pour les colis'],
['Hikvision','DS-KV6113-WPE1',160,2,1920,2,129,'PoE',10,'Portier vidéo avec badge'],
['2N','IP Style',1500,3,2560,5,144,'PoE',12,'Portier haut de gamme à écran'],
['DoorBird','D1101V',420,3,1920,2,180,'PoE',10,'Portier IP ouvert, API locale'],
['Netatmo','Sonnette vidéo intelligente',250,2,1920,2,140,'Filaire 8-24 V',6,'Se branche à la place d’une sonnette'],
['Eufy','Video Doorbell E340',150,2,2048,3,120,'Batterie Wi-Fi',0,'Double caméra, sans abonnement'],
['Ring','Battery Video Doorbell Pro',200,2,1536,2,150,'Batterie Wi-Fi',0,'Historique sur abonnement'],
['TP-Link Tapo','D235',90,1,2560,5,180,'Batterie Wi-Fi',0,'Abordable, stockage microSD'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],res:r[4],mp:r[5],fov:r[6],ir:6,pow:r[7],w:r[8],note:r[9],best:r[10],poe:r[7]==='PoE',specs:[r[5]+' MP','champ '+r[6]+'°',r[7]]}));
add('video','nvr',[
['Reolink','RLN8-410 (2 To)',260,1,8,8,1,'8 ports PoE intégrés, disque fourni','best'],
['Reolink','RLN16-410 (4 To)',430,2,16,16,2,'16 ports PoE intégrés'],
['Reolink','Home Hub Pro (2 To)',290,2,24,0,2,'Pour caméras Wi-Fi et batterie'],
['Ubiquiti UniFi','UNVR Instant',215,1,6,6,1,'6 caméras 4K, switch PoE intégré','best'],
['Ubiquiti UniFi','UNVR',323,2,18,0,4,'Rack 1U, 4 baies, disques en plus'],
['Ubiquiti UniFi','UNVR Pro',539,3,24,0,7,'Rack 2U, 7 baies, disques en plus'],
['Hikvision','DS-7608NXI-K2/8P',290,2,8,8,2,'Tri AcuSense sur toutes les voies','best'],
['Hikvision','DS-7616NXI-K2/16P',430,2,16,16,2,'16 voies PoE'],
['Dahua','NVR4108-8P-4KS3',230,1,8,8,1,'8 voies PoE compact'],
['Dahua','NVR5216-16P-EI',480,2,16,16,2,'WizSense 16 voies'],
['Axis','Camera Station S3008',1100,3,8,8,1,'Logiciel professionnel inclus'],
['Synology','DS225+ avec Surveillance Station',370,2,25,0,2,'NAS et enregistreur ; 2 licences caméra incluses'],
['Synology','DVA1622',700,3,16,0,2,'Analyse vidéo par IA, 8 licences'],
['QNAP','TS-264 avec QVR Pro',480,2,8,0,2,'NAS polyvalent'],
['Frigate','Mini PC N150 + Google Coral',300,2,12,0,1,'Libre, détection locale, parfait avec Home Assistant','best'],
['TP-Link VIGI','NVR1008H-8MP',120,1,8,8,1,'Entrée de gamme'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],ch:r[4],ports:r[5],bays:r[6],note:r[7],best:r[8],specs:[r[4]+' caméras',r[5]?r[5]+' ports PoE':'sans port PoE',r[6]+(r[6]>1?' baies':' baie')]}));
add('video','disque',[
['WD','Purple 2 To',95,1,2],['WD','Purple 4 To',130,2,4,'best'],['WD','Purple 8 To',240,2,8],['Seagate','SkyHawk 4 To',130,2,4],['Seagate','SkyHawk 8 To',240,2,8],['Seagate','SkyHawk AI 16 To',480,3,16],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],to:r[4],best:r[5],note:'Prévu pour l’écriture continue',specs:[r[4]+' To']}));

/* ================= ALARME ================= */
const AL=(type,rows)=>add('alarme',type,rows,r=>({b:r[0],n:r[1],price:r[2],tier:r[3],specs:r[4]||[],note:r[5]||'',best:r[6],range:r[7],fov:r[8]}));
AL('centrale',[
['Ajax','Hub 2 4G',262,2,['Ethernet + 4G','100 appareils','Grade 2'],'Le bon compromis pour une maison'],
['Ajax','Hub 2 Plus',299,3,['Wi-Fi + Ethernet + 2 SIM 4G','200 appareils','Grade 2'],'Quatre canaux de secours','best'],
['Ajax','Hub BP',330,3,['Sur batterie','4G'],'Sans secteur : chantier, dépendance'],
['Somfy','Home Alarm Advanced (kit)',550,2,['Wi-Fi + GSM en option','Kit complet'],'Pilote aussi les volets Somfy'],
['Diagral','DIAG90AGGK',430,3,['NF&A2P','Radio TwinBand','Ethernet/Wi-Fi/4G'],'Certifiée NF&A2P, fabriquée en France','best'],
['Delta Dore','Tyxal+ CS 8000',420,3,['NF&A2P selon version','Radio X3D'],'Dialogue avec Tydom et le chauffage'],
['Daitem','e-Nova / e-Square SH340AF',650,3,['NF&A2P 2 boucliers','4G/IP'],'Posée par un réseau d’installateurs'],
['Hikvision','AX PRO DS-PWA64-L-WE',230,2,['Wi-Fi + Ethernet + 4G','Grade 2'],'S’accorde aux caméras Hikvision'],
['Dahua','AirShield ARC3000H-03-GW2',200,2,['Wi-Fi + Ethernet + 4G','Grade 2'],'S’accorde aux caméras Dahua'],
['Risco','Agility 4',330,2,['Radio','IP/GSM'],'Levée de doute photo'],
['Honeywell','Galaxy Flex 20',420,3,['Filaire + radio','Grade 2'],'Filaire évolutive, à programmer'],
['Paradox','EVO192 + IP150',430,3,['Filaire','192 zones'],'Filaire pro, intégrable en domotique'],
['Bosch','Smart Home Contrôleur II',180,2,['Zigbee + radio','Local'],'Alarme et domotique dans une seule box'],
['Eufy','Security Alarm 5 pièces (HomeBase 2)',190,1,['Wi-Fi','Sans abonnement'],'Kit simple pour appartement'],
['Ring','Alarm Pack M (2e gén.)',250,1,['Wi-Fi + batterie','Z-Wave'],'Prix serré, secours mobile sur abonnement'],
['Konyks / Tuya','Alarme Wi-Fi + GSM',130,1,['Wi-Fi + GSM'],'Petit budget, sans certification'],
['Home Assistant','Alarmo (logiciel)',0,1,['Gratuit','Local'],'Utilise vos capteurs Zigbee ; non certifié'],
]);
AL('clavier',[['Ajax','KeyPad Plus',120,2,['Code + badge'],'Désarmement au badge','best'],['Ajax','KeyPad TouchScreen',210,3,['Écran 5″']],['Diagral','DIAG45ACK',130,2,['Lecteur de badge']],['Somfy','Clavier à badge',100,2,['Badge']],['Hikvision','DS-PK1-LT-WE',75,1,['LCD']],['Dahua','ARK30T-W2',70,1,['Badge']],['Delta Dore','CLT 8000 Tyxal+',210,3,['Écran tactile']],['Aqara','Hub M3 + clavier virtuel',130,2,['Zigbee/Thread']]]);
AL('ouverture',[['Ajax','DoorProtect',29,1,['Radio 1 200 m','Pile 7 ans'],'','best'],['Ajax','DoorProtect Plus',41,2,['+ choc et inclinaison'],'Détecte le choc avant l’ouverture'],['Diagral','DIAG30APK',62,2,['NF&A2P']],['Somfy','IntelliTAG',50,2,['Vibration + ouverture'],'Alerte avant l’effraction'],['Hikvision','DS-PDMC-EG2-WE',30,1,['Radio']],['Dahua','ARD323-W2',28,1,['Radio']],['Delta Dore','DO Tyxal+',75,3,['NF&A2P']],['Eufy','Capteur d’entrée',30,1,['Radio']],['Aqara','Capteur de porte P2',30,1,['Thread/Matter'],'Compatible Home Assistant']]);
AL('mouvement',[['Ajax','MotionProtect',48,1,['12 m','Immunité animaux 20 kg'],'','',12,88],['Ajax','MotionCam (PhOD)',120,2,['12 m','Photo à l’alerte'],'Levée de doute par photo','best',12,88],['Ajax','CombiProtect',75,2,['12 m','+ bris de vitre'],'','',12,88],['Diagral','DIAG20AVK',85,2,['12 m','NF&A2P'],'','',12,90],['Somfy','Détecteur de mouvement',55,1,['7 m','Animaux 25 kg'],'','',7,100],['Hikvision','DS-PDPC12P-EG2-WE',95,2,['12 m','Photo'],'','',12,86],['Dahua','ARD1233-W2',35,1,['12 m'],'','',12,85],['Delta Dore','DMB Tyxal+',120,3,['12 m','NF&A2P'],'','',12,90],['Bosch','Blue Line Gen2 (filaire)',35,1,['12 m','Filaire'],'','',12,90],['Eufy','Capteur de mouvement',35,1,['9 m'],'','',9,100]]);
AL('mouvement_ext',[['Ajax','MotionProtect Outdoor',150,2,['15 m','Anti-masque'],'','',15,90],['Ajax','MotionCam Outdoor (PhOD)',220,3,['15 m','Photo'],'Alerte avant l’effraction','best',15,90],['Ajax','DualCurtain Outdoor',190,3,['2 × 15 m','Rideau'],'Longe une façade','',15,12],['Optex','VXI-ST',190,3,['12 m','Filaire'],'','',12,90],['Diagral','DIAG28AVX',240,3,['12 m'],'','',12,90],['Hikvision','DS-PDTT15AM-LM-WE',150,2,['15 m'],'','',15,90]]);
AL('sirene_int',[['Ajax','HomeSiren',48,1,['105 dB'],'','best'],['Diagral','DIAG51BCX',110,2,['NF&A2P']],['Somfy','Sirène intérieure',90,2,['112 dB']],['Hikvision','DS-PS1-I-WE',50,1,['110 dB']],['Dahua','ARA12-W2',45,1,['110 dB']],['Delta Dore','SI Tyxal+',130,3,['NF&A2P']]]);
AL('sirene_ext',[['Ajax','StreetSiren',93,2,['113 dB','LED'],'','best'],['Ajax','StreetSiren DoubleDeck',115,3,['113 dB','Façade personnalisable']],['Diagral','DIAG50AAX',210,3,['NF&A2P','Flash']],['Somfy','Sirène extérieure',160,2,['112 dB','Flash']],['Hikvision','DS-PS1-E-WE',95,2,['110 dB']],['Dahua','ARA13-W2',85,1,['110 dB']],['Delta Dore','SEF Tyxal+',270,3,['NF&A2P']]]);
AL('fumee',[['Ajax','FireProtect 2 (Heat/Smoke)',75,2,['EN 14604','Interconnecté'],'Relié à l’alarme','best'],['Ajax','FireProtect 2 (Heat/Smoke/CO)',130,3,['+ monoxyde de carbone'],'Si chaudière ou poêle'],['Netatmo','Détecteur de fumée intelligent',100,2,['EN 14604','Pile 10 ans']],['Kidde','2030-DSR',25,1,['EN 14604','Autonome']],['Hager','TG600AL',35,1,['NF','Interconnectable']],['X-Sense','XS01-WR (lot de 3)',90,1,['EN 14604','Interconnecté']],['Diagral','DIAG33APK',85,2,['NF']],['Delta Dore','DF Tyxal+',120,3,['NF']]]);
AL('eau',[['Ajax','LeaksProtect',45,2,['IP65'],'','best'],['Ajax','WaterStop 1/2″',330,3,['Vanne motorisée'],'Coupe l’eau toute seule'],['Aqara','Détecteur de fuite T1',20,1,['Zigbee']],['Somfy','Détecteur de fuite',60,2,['Radio']],['Diagral','DIAG50AIX',80,2,['Radio']]]);
AL('bris',[['Ajax','GlassProtect',45,2,['9 m'],'Pour les grandes baies','best',9],['Bosch','DS1101i (filaire)',45,2,['7,6 m'],'','',8],['Hikvision','DS-PDBG8-EG2-WE',45,1,['8 m'],'','',8]]);
AL('telecommande',[['Ajax','SpaceControl',30,1,['4 boutons'],'','best'],['Diagral','DIAG41ACK',45,2,['4 touches']],['Somfy','Badge mains libres',40,2,['Désarmement automatique']],['Hikvision','DS-PKF1-WE',22,1,['4 boutons']]]);

/* ================= ÉLECTRICITÉ ================= */
// Tableau : prix unitaires par gamme. clé -> [référence type, prix]
export const PANEL={
legrand:{n:'Legrand',g:'DNX³ / DX³',ref:{d2:['406771',11],d10:['406773',7.5],d16:['406774',7.5],d20:['406775',8],d32:['406777',12],d40:['406778',32],idAC40:['411632',45],idA40:['411638',55],idA63:['411639',45],idF40:['411692',115],idF63:['411693',125],dd16A:['410718',75],dd20A:['410756',80],dd40A:['411638 + 406778',95],ct:['412501',38],tl:['412408',22],spd:['412221',95],peigne:['404926',11],sonnerie:['413091',28],cpt:['412068',55],del:['412602',60]},enc:[['1 rangée 13 M','Drivia 13','401211',22,1],['2 rangées 26 M','Drivia 13','401212',36,2],['3 rangées 39 M','Drivia 13','401213',52,3],['4 rangées 52 M','Drivia 13','401214',72,4],['4 rangées 72 M','Drivia 18','401224',120,4,18],['3 rangées 54 M','Drivia 18','401223',95,3,18],['2 rangées 36 M','Drivia 18','401222',70,2,18]]},
schneider:{n:'Schneider Electric',g:'Resi9 XP / XE',ref:{d2:['R9PFC602',12],d10:['R9PFC610',8],d16:['R9PFC616',8],d20:['R9PFC620',8.5],d32:['R9PFC632',13],d40:['R9PFC640',33],idAC40:['R9PRC240',42],idA40:['R9PRA240',58],idA63:['R9PRA263',78],idF40:['R9PRF240',120],idF63:['R9PRF263',135],dd16A:['R9PDCB16',78],dd20A:['R9PDCB20',82],dd40A:['R9PRA240 + R9PFC640',92],ct:['R9PCTH20',40],tl:['R9PCL116',24],spd:['R9PLC',110],peigne:['R9PXH213',12],sonnerie:['A9A15216',30],cpt:['R9M60',110],del:['R9PDCB AFDD',95]},enc:[['1 rangée 13 M','Resi9','R9H13401',24,1],['2 rangées 26 M','Resi9','R9H13402',38,2],['3 rangées 39 M','Resi9','R9H13403',55,3],['4 rangées 52 M','Resi9','R9H13404',78,4]]},
hager:{n:'Hager',g:'Affaire / Gamma+',ref:{d2:['MFN702',11],d10:['MFN710',7],d16:['MFN716',7],d20:['MFN720',7.5],d32:['MFN732',12],d40:['MFN740',30],idAC40:['CDC743F',40],idA40:['CDA743F',52],idA63:['CDA763F',62],idF40:['CDF743F',110],idF63:['CDF763F',125],dd16A:['ADC816F',70],dd20A:['ADC820F',74],dd40A:['CDA743F + MFN740',82],ct:['ETC225S',36],tl:['EPN510',20],spd:['SPN715D',105],peigne:['KBN663A',10],sonnerie:['ST301',26],cpt:['ECN140D',95],del:['ARC916D',90]},enc:[['1 rangée 13 M','Gamma+','GD113E',20,1],['2 rangées 26 M','Gamma+','GD213E',34,2],['3 rangées 39 M','Gamma+','GD313E',50,3],['4 rangées 52 M','Gamma+','GD413E',70,4]]},
eaton:{n:'Eaton',g:'xComfort / PLN',ref:{d2:['PLN4-C2',10],d10:['PLN4-C10',6.5],d16:['PLN4-C16',6.5],d20:['PLN4-C20',7],d32:['PLN4-C32',11],d40:['PLN4-C40',26],idAC40:['PF6-40/2/003',34],idA40:['PF6-40/2/003-A',44],idA63:['PF6-63/2/003-A',55],idF40:['type F 40 A',100],idF63:['type F 63 A',112],dd16A:['PKN4-16/1N',55],dd20A:['PKN4-20/1N',58],dd40A:['ID A 40 A + C40',70],ct:['Z-SCH230',32],tl:['Z-S230',18],spd:['SPCT2',85],peigne:['peigne 13 M',9],sonnerie:['TR-G',24],cpt:['EME1P32',70],del:['AFDD+',95]},enc:[['1 rangée 13 M','KLV','1 × 13',19,1],['2 rangées 26 M','KLV','2 × 13',32,2],['3 rangées 39 M','KLV','3 × 13',46,3],['4 rangées 52 M','KLV','4 × 13',64,4]]},
abb:{n:'ABB',g:'SN201 / F200',ref:{d2:['SN201-C2',11],d10:['SN201-C10',7],d16:['SN201-C16',7],d20:['SN201-C20',7.5],d32:['SN201-C32',12],d40:['SN201-C40',28],idAC40:['F202AC-40/0.03',38],idA40:['F202A-40/0.03',50],idA63:['F202A-63/0.03',62],idF40:['F202 type F 40',112],idF63:['F202 type F 63',128],dd16A:['DS201 C16 A30',58],dd20A:['DS201 C20 A30',62],dd40A:['DS201 C40 A30',85],ct:['ESB20',34],tl:['E290-16',20],spd:['OVR T2',95],peigne:['peigne 13 M',9],sonnerie:['TM15',24],cpt:['B21',95],del:['S-ARC1',95]},enc:[['1 rangée 13 M','Coffret ABB','1 × 13',20,1],['2 rangées 26 M','Coffret ABB','2 × 13',33,2],['3 rangées 39 M','Coffret ABB','3 × 13',48,3],['4 rangées 52 M','Coffret ABB','4 × 13',68,4]]}};
// Appareillage : prix par point complet (mécanisme + plaque + boîte)
export const DEVICES={
dooxie:{n:'Legrand dooxie',t:1,p:{prise:7,inter:7,rj45:17,volet:16,prise_co:48}},
celiane:{n:'Legrand Céliane',t:3,p:{prise:17,inter:16,rj45:34,volet:36,prise_co:70}},
mosaic:{n:'Legrand Mosaic',t:2,p:{prise:12,inter:12,rj45:22,volet:26,prise_co:60}},
ovalis:{n:'Schneider Ovalis',t:1,p:{prise:6,inter:6,rj45:15,volet:15,prise_co:48}},
odace:{n:'Schneider Odace',t:2,p:{prise:9,inter:9,rj45:20,volet:20,prise_co:58}},
unica:{n:'Schneider Unica',t:2,p:{prise:12,inter:12,rj45:24,volet:27,prise_co:68}},
essensya:{n:'Hager essensya',t:1,p:{prise:7,inter:7,rj45:16,volet:17,prise_co:50}},
gallery:{n:'Hager gallery',t:2,p:{prise:12,inter:12,rj45:23,volet:26,prise_co:65}},
niloe:{n:'Eur’Ohm Esprit',t:1,p:{prise:6,inter:6,rj45:14,volet:14,prise_co:45}}};
export const WIRE={'1.5':.55,'2.5':.85,'4':1.6,'6':2.3,'10':3.8,'16':6.2};
add('elec','lumiere',[['Générique','Boîte DCL + douille + ampoule LED',14,1,['IP20']],['Philips','Plafonnier LED CL550',45,2,['18 W']],['SLV','Spot encastré LED (lot de 4)',90,2,['IP65'],'best']],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],specs:r[4],best:r[5]}));
const EL=(t,rows)=>add('elec',t,rows,r=>({b:r[0],n:r[1],price:r[2],tier:r[3],specs:r[4]||[],note:r[5]||'',best:r[6]}));
EL('applique',[['Générique','Applique extérieure LED IP65',35,1,['IP65'],'','best'],['Philips','Applique myGarden',60,2,['IP44']],['Steinel','L 910 à détecteur',130,3,['IP44','Détection 180°']]]);
EL('sortie32',[['Legrand','Sortie de câble 32 A',9,1,['6 mm²'],'','best'],['Schneider Electric','Prise 32 A Odace',22,2,['32 A']]]);
EL('vmc',[['Atlantic','Autocosy IH (simple flux hygro)',220,1,['Très basse consommation']],['Aldes','Bahia Compact Micro-Watt',330,2,['Hygro B'],'','best'],['Unelvent','Ozeo Flat H',300,2,['Extra-plate']],['Aldes','InspirAIR Home (double flux)',2600,3,['Récupération de chaleur']],['Zehnder','ComfoAir Q350',3600,3,['Double flux']]]);
EL('chauffe_eau',[['Atlantic','Zénéo 200 L',620,2,['2,2 kW'],'','best'],['Thermor','Duralis 200 L',640,2,['2,2 kW']],['Ariston','Velis Evo 80 L',330,1,['Plat']],['Atlantic','Calypso Connecté 200 L (thermodynamique)',1900,3,['Consomme 3 fois moins']]]);
EL('radiateur',[['Générique','Panneau rayonnant 1 000 W',90,1,['Fil pilote']],['Atlantic','Agilia connecté 1 000 W',480,3,['Chaleur douce']],['Thermor','Ovation 3 1 000 W',430,2,['Fil pilote 6 ordres'],'','best'],['Noirot','Calidou Smart 1 000 W',420,2,['Fabriqué en France']]]);
EL('borne',[['Legrand','Green’Up Access 3,7 kW',95,1,['Prise renforcée 16 A']],['Wallbox','Pulsar Max 7,4 kW',650,2,['32 A','Délestage en option'],'','best'],['Hager','witty share 7,4 kW',900,3,['32 A']],['Schneider Electric','EVlink Home 7,4 kW',750,2,['32 A']],['Legrand','Green’Up One 7,4 kW',700,2,['32 A']],['Tesla','Wall Connector 7,4 kW',500,2,['32 A']]]);
EL('pac',[['Atlantic','Alféa Extensa Duo 8 kW',9500,2,['Air/eau']],['Daikin','Altherma 3 R 8 kW',11000,3,['Air/eau'],'','best'],['Mitsubishi Electric','MSZ-AY35 (mono-split)',1100,2,['Air/air']],['Daikin','Perfera FTXM35 (mono-split)',1500,3,['Air/air']]]);
EL('portail',[['Somfy','Elixo 500 3S io',480,2,['Coulissant'],'','best'],['Nice','Robus 400 HS',420,2,['Coulissant']],['Came','BXV 400',450,2,['Coulissant']],['Somfy','Evolvia 450',620,3,['Battant']]]);
EL('rj45_pan',[['Legrand','Coffret VDI Grade 3TV 8 RJ45',230,2,['Grade 3'],'','best'],['Schneider Electric','LexCom Home 8 RJ45',250,2,['Grade 3']],['Michaud','Coffret Grade 3 8 RJ45',180,1,['Grade 3']]]);

/* ================= FLUIDES : ordres de grandeur ================= */
const FL=(t,rows)=>add('fluide',t,rows,r=>({b:r[0],n:r[1],price:r[2],tier:r[3],specs:r[4]||[],note:r[5]||'',best:r[6]}));
FL('f_arr',[['Générique','Vanne, réducteur 3 bars et clapet',75,2,['Avec manomètre'],'Juste après le compteur','best'],['Générique','Vanne et clapet anti-retour',30,1]]);FL('f_van',[['Générique','Vanne à bille 3/4',12,2,['Quart de tour'],'','best'],['Générique','Vanne motorisée connectée',120,3,['Coupe l’eau à distance']]]);
FL('f_nour',[['Générique','Nourrice eau froide et chaude, 5 départs',95,2,['Robinet par départ'],'','best'],['Générique','Nourrice 3 départs',45,1],['Générique','Coffret nourrice 8 départs',190,3,['Coffret métal']]]);
FL('f_evier',[['Générique','Mitigeur d’évier',80,2,['Bec haut'],'','best'],['Générique','Mitigeur simple',35,1],['Grohe','Mitigeur avec douchette',220,3]]);FL('f_lav',[['Générique','Mitigeur de lavabo',55,2,[],'','best'],['Générique','Mitigeur simple',25,1],['Grohe','Mitigeur de lavabo',140,3]]);
FL('f_douche',[['Générique','Colonne de douche thermostatique',160,2,['Limite à 38 °C'],'','best'],['Générique','Mitigeur de douche',60,1],['Hansgrohe','Colonne thermostatique',420,3]]);FL('f_bain',[['Générique','Mitigeur thermostatique bain et douche',130,2,[],'','best'],['Générique','Mitigeur de baignoire',70,1]]);
FL('f_wc',[['Générique','WC au sol double chasse 3/6 L',160,2,[],'','best'],['Générique','WC suspendu avec bâti-support',420,3],['Générique','WC à poser simple',90,1]]);FL('f_ll',[['Générique','Robinet et siphon de machine',18,2,[],'','best']]);FL('f_lv',[['Générique','Robinet et siphon de machine',18,2,[],'','best']]);
FL('f_ext',[['Générique','Robinet antigel avec clapet',45,2,['Hors gel'],'','best'],['Générique','Robinet de puisage',15,1]]);FL('f_chute',[['Générique','Culotte, té de visite et ventilation',55,2,[],'','best']]);
FL('f_col',[['Générique','Collecteur 7 circuits avec débitmètres',260,2,['Débit réglable'],'','best'],['Générique','Collecteur simple 5 circuits',110,1]]);FL('f_rad',[['Générique','Radiateur acier 1 000 W, tête thermostatique',170,2,['ΔT 50'],'','best'],['Générique','Radiateur acier 1 000 W',95,1],['Générique','Radiateur basse température ventilé',480,3,['Pour pompe à chaleur']]]);
FL('f_ui',[['Générique','Unité murale 2,5 kW',480,2,['R32'],'','best'],['Générique','Unité murale 2,5 kW, entrée de gamme',300,1,['R32']],['Générique','Unité gainable 3,5 kW',900,3,['Discrète']]]);FL('f_ue',[['Générique','Groupe multisplit jusqu’à 5 kW',1500,2,['R32'],'Pose et mise en service par une entreprise attestée','best'],['Générique','Groupe monosplit 2,5 kW',700,1,['R32']],['Générique','Groupe multisplit 8 kW',2400,3,['R32']]]);
FL('f_bou',[['Générique','Bouche hygroréglable',38,2,[],'','best'],['Générique','Bouche autoréglable',14,1],['Générique','Bouche hygro à détection de présence',75,3]]);FL('f_ea',[['Générique','Entrée d’air hygroréglable',22,2,[],'','best'],['Générique','Entrée d’air autoréglable',9,1],['Générique','Entrée d’air acoustique',45,3,['Atténue la rue']]]);
FL('f_cuve',[['Générique','Cuve enterrée 3 000 L avec filtre',1900,2,['Filtre 1 mm'],'','best'],['Générique','Cuve aérienne 1 000 L',150,1,['Opaque']],['Générique','Cuve enterrée 5 000 L et groupe de surpression',3900,3]]);

/* ================= HOME ASSISTANT ================= */
const HA=(type,rows)=>add('ha',type,rows,r=>({b:r[0],n:r[1],price:r[2],tier:r[3],proto:r[4],specs:[r[4],...(r[5]||[])],note:r[6]||'',best:r[7]}));
HA('hub',[['Nabu Casa','Home Assistant Green',179,1,'Ethernet',['4 Go / 32 Go'],'Prête à brancher, sans radio intégrée','best'],['Raspberry Pi','5 (8 Go) + SSD NVMe',190,2,'Ethernet',['À assembler'],'Silencieux, évolutif'],['GMKtec / Beelink','Mini PC Intel N150 16 Go',230,2,'Ethernet',['Proxmox possible'],'Assez puissant pour Frigate et la voix locale','best'],['ASUS','NUC 14 Essential N150',260,2,'Ethernet',['16 Go']],['Lenovo','ThinkCentre Tiny reconditionné',150,1,'Ethernet',['8 Go'],'Bon plan d’occasion'],['Synology','Conteneur Docker sur NAS existant',0,1,'Ethernet',['Sans add-ons']]]);
HA('coordinateur',[['Nabu Casa','Connect ZBT-2',45,2,'Zigbee ou Thread',[],'Clé officielle','best'],['Nabu Casa','Connect ZWA-2',59,3,'Z-Wave',['Longue portée']],['Sonoff','ZBDongle-E',20,1,'Zigbee',[],'Petit prix'],['SMLIGHT','SLZB-06',45,2,'Zigbee PoE',['Ethernet/PoE'],'À placer au centre de la maison','best'],['Aeotec','Z-Stick 7',50,2,'Z-Wave']]);
HA('wifi',[['Ubiquiti UniFi','U7 Lite',107,1,'Wi-Fi 7',['PoE'],'','best'],['Ubiquiti UniFi','U7 Pro',190,2,'Wi-Fi 7',['PoE+','6 GHz']],['Ubiquiti UniFi','U6+',95,1,'Wi-Fi 6',['PoE']],['TP-Link Omada','EAP650',95,1,'Wi-Fi 6',['PoE+']],['TP-Link Omada','EAP773',200,3,'Wi-Fi 7',['PoE+','10G']],['MikroTik','cAP ax',125,2,'Wi-Fi 6',['PoE']],['Aruba','Instant On AP22',130,2,'Wi-Fi 6',['PoE']],['Zyxel','NWA50AX Pro',110,1,'Wi-Fi 6',['PoE+']]]);
HA('temp',[['Aqara','Température et humidité T1',20,1,'Zigbee'],['Sonoff','SNZB-02D',18,1,'Zigbee',['Écran'],'','best'],['Shelly','H&T Gen3',35,2,'Wi-Fi',['Encre électronique']],['Aqara','W100',35,2,'Thread/Matter',['Écran']]]);
HA('presence',[['Aqara','Présence FP2 (mmWave)',80,2,'Wi-Fi',['5 zones'],'Détecte une personne immobile'],['Aqara','Présence FP300',50,2,'Thread/Zigbee',['Sur pile'],'','best'],['Philips Hue','Capteur de mouvement',45,2,'Zigbee'],['IKEA','VALLHORN',10,1,'Zigbee'],['Everything Presence','Lite',55,3,'Wi-Fi/ESPHome',['Libre']]]);
HA('relais',[['Shelly','1 Mini Gen4',17,1,'Wi-Fi/Zigbee/Matter',['8 A'],'Derrière un interrupteur existant','best'],['Shelly','2PM Gen4',35,2,'Wi-Fi/Zigbee/Matter',['Volet ou 2 lumières','Mesure']],['Sonoff','ZBMINIR2',14,1,'Zigbee'],['Legrand','Micromodule Netatmo',55,3,'Zigbee',['Garantie Legrand']],['Fibaro','Single Switch 2',60,3,'Z-Wave']]);
HA('volet_co',[['Shelly','2PM Gen4 (volet)',35,2,'Wi-Fi/Zigbee/Matter',['Position'],'','best'],['Somfy','TaHoma switch (box)',160,2,'io-homecontrol',['Pour volets Somfy']],['Legrand','Inter volet Céliane with Netatmo',95,3,'Zigbee'],['Sonoff','Dual R3',22,1,'Wi-Fi']]);
HA('ampoule',[['IKEA','TRÅDFRI E27',9,1,'Zigbee'],['Philips Hue','White & Color E27',50,3,'Zigbee',['1 100 lm']],['Philips Hue','White E27',18,2,'Zigbee',[],'','best'],['WiZ','E27 couleur',13,1,'Wi-Fi/Matter']]);
HA('vanne',[['Sonoff','TRVZB',35,1,'Zigbee',[],'','best'],['Aqara','E1',50,2,'Zigbee'],['Tado','X',95,3,'Thread/Matter'],['Netatmo','Vanne connectée',80,2,'Radio 868 MHz'],['Heatzy','Pilote Pro',60,2,'Wi-Fi',['Radiateur à fil pilote'],'Pour radiateurs électriques']]);
HA('prise_co',[['Shelly','Plug S Gen3',22,2,'Wi-Fi/Matter',['Mesure','10 A'],'','best'],['Sonoff','S60ZBTPF',15,1,'Zigbee',['Mesure','16 A']],['IKEA','INSPELNING',13,1,'Zigbee',['Mesure']],['Legrand','Prise Céliane with Netatmo',70,3,'Zigbee',['16 A']]]);
HA('compteur',[['Shelly','Pro 3EM',110,2,'Wi-Fi/Ethernet',['Triphasé ou 3 circuits'],'Se monte dans le tableau','best'],['Shelly','EM Mini Gen4',28,1,'Wi-Fi',['1 circuit']],['LiXee','ZLinky TIC',55,2,'Zigbee',['Compteur Linky'],'Lit le Linky en direct, sans pile','best']]);
HA('serrure',[['Nuki','Smart Lock Pro (5e gén.)',270,3,'Wi-Fi/Thread/Matter',[],'','best'],['Nuki','Smart Lock Go',150,2,'Thread/Matter'],['Aqara','U200',250,3,'Thread/Matter',['Clavier']],['Yale','Linus L2',220,2,'Wi-Fi']]);
HA('voix',[['Nabu Casa','Voice Preview Edition',59,2,'Wi-Fi',['Local'],'Assistant vocal privé','best'],['Seeed','ReSpeaker Lite',35,1,'Wi-Fi/ESPHome',['À assembler']]]);

/* ================= HOME CINÉMA ================= */
add('cinema','ampli',[
['Yamaha','RX-V4A',470,1,5,80,'YPAO',0,'5.2, sans Dolby Atmos'],
['Denon','AVR-X1800H',629,1,7,80,'Audyssey MultEQ XT',0,'Atmos 5.1.2 abordable','best'],
['Yamaha','RX-V6A',650,1,7,100,'YPAO',0,'Atmos 5.1.2, musical'],
['Onkyo','TX-NR6100',790,2,7,100,'AccuEQ',0,'THX Select'],
['Denon','AVC-X2850H',839,2,7,95,'Audyssey MultEQ XT',0,'Polyvalent'],
['Marantz','Cinema 70s',849,2,7,50,'Audyssey',0,'Très fin, pour un meuble étroit'],
['Onkyo','TX-NR7100',990,2,9,100,'Dirac Live',0,'9 canaux et Dirac inclus','best'],
['Yamaha','RX-A2A',990,2,7,100,'YPAO R.S.C.',0,'Aventage, bonne finition'],
['Denon','AVC-X3800H',1159,2,9,105,'Audyssey XT32',0,'4 caissons indépendants, 7.1.4 avec ampli externe','best'],
['Onkyo','TX-RZ30',1249,2,9,100,'Dirac Live',0,'5.1.4 ou 7.1.2'],
['Marantz','Cinema 60',1390,2,7,100,'Audyssey XT',0,'Orienté musique'],
['Onkyo','TX-RZ50',1590,3,9,120,'Dirac Live',0,'Alimentation généreuse'],
['Marantz','Cinema 50',1890,3,9,110,'Audyssey XT32',0,'9.4 canaux'],
['Denon','AVC-X4800H',2049,3,9,125,'Audyssey XT32',0,'11.4 en traitement'],
['Marantz','Cinema 40',2390,3,9,125,'Audyssey XT32',0,'11.4 en traitement'],
['Yamaha','RX-A8A',2900,3,11,150,'YPAO 3D',0,'11 canaux intégrés'],
['Denon','AVC-X6800H',3300,3,11,140,'Audyssey XT32',0,'7.1.4 sans ampli externe','best'],
['Anthem','MRX 1140 8K',4500,3,11,140,'ARC Genesis',0,'Correction de pièce de référence'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],ch:r[4],w:r[5],eq:r[6],note:r[8],best:r[9],specs:[r[4]+' canaux amplifiés',r[5]+' W/canal',r[6]]}));
// enceintes : famille ; prix [paire avant, centrale, paire surround, paire hauteur], sensibilité dB, puissance W, f basse
add('cinema','enceintes',[
['Klipsch','Reference R-605FA',520,1,96,100,38,[520,270,250,300],'Sensible, effets percutants'],
['Polk Audio','Signature Elite ES60',800,2,89,200,32,[800,350,330,250],'Douce et équilibrée'],
['Focal','Theva N°2',1200,2,91,160,40,[1200,400,500,500],'Fabriquée en France','best'],
['Focal','Aria Evo X N°2',2600,3,92,250,37,[2600,900,1100,600],'Haut de gamme français'],
['DALI','Oberon 5',900,2,88,150,39,[900,400,450,300],'Fine, bien en petite pièce'],
['KEF','Q7 Meta',1300,2,87,200,48,[1300,600,600,500],'Large zone d’écoute'],
['KEF','Ci5160REFM-THX (encastrée)',7000,3,87,300,30,[14000,4500,6000,3500],'Salle dédiée, encastrée'],
['Bowers & Wilkins','603 S3',2000,3,90,200,29,[2000,800,900,700],'Détaillée'],
['Monitor Audio','Bronze 200 7G',1000,2,87,120,38,[1000,450,450,450],'Compacte'],
['Elipson','Prestige Facet II 14F',900,2,92,120,40,[900,350,420,400],'Marque française'],
['Jamo','S 809 HCS',650,1,89,120,37,[450,150,150,250],'Pack 5.0 très abordable','best'],
['Klipsch','RP-6000F II',1300,2,97,125,34,[1300,550,600,550],'Rendement exceptionnel','best'],
['JBL','Stage 2 260F',650,1,90,225,37,[650,280,260,300],'Dynamique'],
['Sonance','PS / VP66 (encastrée)',1200,2,89,125,42,[1200,600,800,700],'Invisible dans le mur'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],sens:r[4],pmax:r[5],f0:r[6],set:r[7],note:r[8],best:r[9],specs:[r[4]+' dB','dès '+r[6]+' Hz',r[5]+' W max']}));
add('cinema','caisson',[['SVS','PB-1000 Pro',800,2,17,115],['SVS','PB-2000 Pro',1150,3,16,119,'best'],['SVS','SB-1000 Pro',700,2,20,112],['Klipsch','R-120SW',330,1,29,112],['BK Electronics','XXLS400',600,2,18,113],['Focal','Sub 600P',800,2,29,112],['REL','HT/1205 MKII',900,2,22,112],['Arendal','1723 Subwoofer 1S',1300,3,16,118],['Yamaha','NS-SW300',500,1,20,108],['Polk Audio','PSW10E',180,1,35,104],['JBL','Stage 200P',330,1,32,108]],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],f0:r[4],spl:r[5],best:r[6],specs:['dès '+r[4]+' Hz',r[5]+' dB max']}));
// projecteurs / TV : lumens, ratio de projection min-max
add('cinema','image',[
['Epson','EH-TW7100',1500,1,'proj',3000,1.32,2.15,'4K PRO-UHD, lampe'],
['BenQ','W2720i',1600,1,'proj',2500,1.13,1.47,'4K, LED, Android TV'],
['BenQ','TK710',1700,1,'proj',3200,1.15,1.5,'4K laser, pièce claire'],
['BenQ','W4100i',2290,2,'proj',3200,1.15,1.5,'4K, 4LED, colorimétrie soignée','best'],
['Hisense','M2 Pro',1090,1,'proj',1300,1.0,1.3,'4K laser compact'],
['Hisense','C2 Ultra',2500,2,'proj',3000,.9,1.5,'4K tri-laser motorisé'],
['XGIMI','Titan',3199,2,'proj',5000,1.2,1.5,'4K double laser, très lumineux'],
['Epson','EH-LS12000B',3999,3,'proj',2700,1.35,2.84,'4K laser, grande souplesse de pose'],
['Epson','EH-QB1000',4999,3,'proj',3300,1.35,2.84,'4K laser 3LCD','best'],
['JVC','DLA-NZ500',5199,3,'proj',2000,1.34,2.14,'4K natif, noirs profonds','best'],
['Sony','BRAVIA Projector 7',6999,3,'proj',2200,1.38,2.21,'4K natif SXRD laser'],
['JVC','DLA-NZ700',7999,3,'proj',2300,1.34,2.14,'4K natif'],
['Sony','BRAVIA Projector 8',13990,3,'proj',2700,1.35,2.84,'4K natif'],
['Hisense','PX3-Pro (ultracourte)',2190,2,'ust',3000,.22,.25,'Contre le mur, 80 à 150″'],
['Formovie','Theater Premium (ultracourte)',2999,3,'ust',2200,.23,.24,'Tri-laser, bon contraste'],
['LG','OLED evo C5 55″',1100,1,'tv',0,55,55,'Petite pièce ou chambre'],
['LG','OLED evo C5 65″',1500,2,'tv',0,65,65,'Pièce moyenne'],
['LG','OLED evo C5 77″',2200,2,'tv',0,77,77,'Noir absolu, sans travaux','best'],
['Samsung','QD-OLED S95F 77″',3300,3,'tv',0,77,77,'Antireflet mat'],
['TCL','C7K 85″',1500,1,'tv',0,85,85,'Mini-LED très lumineuse'],
['Hisense','U7Q 100″',2300,2,'tv',0,100,100,'Taille de projecteur en plein jour'],
['Sony','BRAVIA 9 85″',3500,3,'tv',0,85,85,'Mini-LED haut de gamme'],
],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],kind:r[4],lm:r[5],t0:r[6],t1:r[7],note:r[8],best:r[9],specs:r[4]==='tv'?[r[6]+'″']:[r[5].toLocaleString('fr-FR')+' lm','ratio '+String(r[6]).replace('.',',')+'–'+String(r[7]).replace('.',',')]}));
add('cinema','ecran',[['Lumene','Movie Palace UHD 4K',450,1,1.0,['Motorisé']],['Projecta','HomeScreen Deluxe (cadre)',900,2,1.0,['Cadre fixe'],'best'],['Screenline','Majestic (cadre)',1200,2,1.0,['Cadre fixe']],['Elite Screens','Sable Frame B2',350,1,1.1,['Cadre fixe']],['Oray','Orion (cadre) toile transonore',1500,3,.95,['Transonore','Enceintes derrière']],['Lumene','Movie Palace Premium tensionné',1100,2,1.0,['Motorisé tensionné']],['Vividstorm','S Pro ALR (ultracourte)',2200,3,.6,['ALR, sort du sol']],['Peinture','Screen Goo sur mur lisse',160,1,1.0,['Peinture technique']]],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],gain:r[4],specs:['gain '+String(r[4]).replace('.',','),...r[5]],best:r[6]}));
// traitement acoustique : unité, coef absorption bandes 125..4000
add('cinema','acoustique',[['GIK Acoustics','242 (panneau 60×120, 10 cm)',95,2,'panneau',.72,[.5,.95,1.1,1.05,1,.95],'Premières réflexions','best'],['GIK Acoustics','Monster Bass Trap',140,2,'piège à basses',.72,[1.1,1.2,1.2,1,.8,.6],'Dans les angles','best'],['Vicoustic','Flat Panel VMT 60×120',110,3,'panneau',.72,[.15,.4,.8,.95,.95,.9],'Décoratif'],['EQ Acoustics','Classic Wedge 30 (lot 16)',90,1,'mousse',1.44,[.1,.2,.5,.8,.9,.9],'Aigus surtout'],['DIY','Cadre bois + laine 45 kg/m³',35,1,'panneau',.72,[.4,.85,1,1,.95,.9],'Le meilleur rapport efficacité/prix','best'],['Vicoustic','Multifuser DC3',95,3,'diffuseur',.36,[.1,.1,.12,.15,.15,.15],'Mur arrière']],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],kind:r[4],m2:r[5],abs:r[6],note:r[7],best:r[8],specs:[r[4],String(r[5]).replace('.',',')+' m²']}));
add('cinema','fauteuil',[['Générique','Fauteuil relax électrique',450,1,['1 place']],['Valencia','Tuscany (rangée de 3)',3900,3,['Cuir','3 places'],'best'],['Oseat','Fauteuil cinéma (rangée de 3)',2400,2,['3 places']],['Mon canapé','Déjà en place',0,1,['0 €']]],r=>({b:r[0],n:r[1],price:r[2],tier:r[3],specs:r[4],best:r[5]}));

/* ================= COMMUN / BAIE : prix connus ================= */
export const byType=(t)=>CAT.filter(p=>p.type===t);
export const brands=t=>[...new Set(byType(t).map(p=>p.b))].sort((a,b)=>a.localeCompare(b));

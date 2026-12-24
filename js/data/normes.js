/* Textes : n = Loi (obligatoire), Norme (référence technique, souvent rendue obligatoire), Conseil. w = contexte requis. f = contrôle automatique sur le projet. */
const lf=q=>'https://www.legifrance.gouv.fr/search/all?query='+encodeURIComponent(q);
const LEG='https://www.legrand.fr/questions-frequentes/quelle-est-la-norme-electrique-a-appliquer-pour-le-disjoncteur-en-2026',LEGT='https://www.legrand.fr/questions-frequentes/quelle-est-la-norme-pour-un-tableau-electrique-dans-une-maison-individuelle-en-2026',HAG='https://hager.com/fr/normes/nfc-15-100/disjoncteur',CNIL='https://cnil.fr/fr/la-videosurveillance-videoprotection-chez-soi',SDB='https://www.legrand.fr/actualites/nf-c-15-100-ce-quil-faut-savoir-pour-linstallation-electrique-dune-salle-de-bains',DAAF='https://www.service-public.gouv.fr/particuliers/vosdroits/F19950',GC='https://www.service-public.gouv.fr/particuliers/vosdroits/F481',DEC='https://www.service-public.gouv.fr/particuliers/vosdroits/F34905',DP='https://www.service-public.gouv.fr/particuliers/vosdroits/F17578',PIS='https://www.service-public.gouv.fr/particuliers/actualites/A16519',VMC='https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000862344',PR='https://www.legrand.fr/questions-frequentes/quelle-est-la-norme-nf-c-15-100-pour-les-prises-de-courant',BR='https://www.bruit.fr/images/ressources/fiche_pompe_a_chaleur_cidB.pdf';
export const DOM={bati:'Bâtiment et escaliers',elec:'Électricité',video:'Vidéosurveillance',alarme:'Alarme et incendie',cinema:'Home cinéma et bruit',rack:'Baie et réseau',ha:'Domotique et données',admin:'Démarches et assurances'};
export const CTX={neuf:'Construction neuve',reno:'Rénovation complète de l’électricité',loc:'Logement mis en location',copro:'Copropriété',emp:'Un salarié travaille chez vous',pisc:'Piscine enterrée',ve:'Véhicule électrique',gaz:'Gaz, poêle ou cheminée',ancien:'Logement d’avant 1997'};
export const RULES=[
/* bâti */
['bati','Loi','Surface et hauteur d’un logement décent','Au moins une pièce principale de 9 m² avec 2,20 m sous plafond, ou un volume de 20 m³.','Décret n° 2002-120, art. 4',DEC,'decent'],
['bati','Loi','Garde-corps à partir de 1 m','Balcons, terrasses, loggias et galeries en étage : garde-corps de 1 m au moins (0,80 m si plus de 50 cm d’épaisseur).','Code de la construction, art. R134-59',GC,'gc'],
['bati','Loi','Fenêtres basses à l’étage','Si le bas de la fenêtre est à moins de 90 cm du sol, une protection doit monter à 1 m.','Code de la construction, art. R134-59',GC,'allege'],
['bati','Norme','Vides d’un garde-corps','Pas plus de 11 cm entre éléments verticaux, et rien qui permette d’escalader sur les 45 premiers centimètres.','NF P01-012','https://qualiteconstruction.com/wp-content/uploads/2024/05/Fiche-Qualite-Reglementaire-A02-Protection-Chute-Escalade-Passage-Garde-Corps-AQC.pdf'],
['bati','Conseil','Confort des escaliers','2 hauteurs + 1 giron entre 60 et 64 cm, marche de 17 à 18 cm, giron de 24 cm ou plus, passage de 80 cm, échappée de 1,90 m.','Règle de Blondel, NF P21-210','https://abctravaux.org/norme-escalier/','stairs'],
['bati','Loi','Escalier d’un logement neuf en immeuble','18 cm au plus par marche, giron de 24 cm au moins, largeur de 80 cm.','Accessibilité des bâtiments d’habitation collectifs neufs','https://www.finistere.gouv.fr/index.php/contenu/telechargement/4787/30370/file/FICHE_5.pdf',null,'neuf'],
['bati','Loi','Ventilation permanente','Chaque pièce d’eau a une extraction ; l’air neuf entre par les pièces principales.','Arrêté du 24 mars 1982 modifié',VMC,'vmc'],
['bati','Loi','Piscine enterrée','Un des quatre dispositifs : barrière (NF P90-306), alarme (NF P90-307), couverture (NF P90-308) ou abri (NF P90-309).','Code de la construction, art. L134-10',PIS,'pool','pisc'],
['bati','Conseil','Mur porteur, poutre et trémie','Avant d’ouvrir un mur porteur ou un plancher, faites dimensionner la reprise par un bureau d’études structure. En copropriété, l’accord de l’assemblée générale est nécessaire.','Responsabilité décennale, loi du 10 juillet 1965',lf('mur porteur copropriété article 25'),'beam'],
['bati','Loi','Amiante et plomb avant travaux','Permis de construire d’avant juillet 1997 : repérage de l’amiante avant de percer. Avant 1949 : attention aux peintures au plomb.','Code du travail, art. R4412-97 ; code de la santé publique',lf('repérage amiante avant travaux R4412-97'),null,'ancien'],
/* électricité */
['elec','Norme','Prises par pièce','Séjour : 5, et 7 au-delà de 28 m². Chambre : 3. Cuisine : 6 dont 4 au-dessus du plan de travail. Autres pièces de plus de 4 m² : 1.','NF C 15-100-10',PR,'min'],
['elec','Norme','Points par circuit','Éclairage : 8. Prises : 12 en 2,5 mm², 8 en 1,5 mm². Prises de cuisine : 6.','NF C 15-100-10',HAG,'pts'],
['elec','Norme','Sections et calibres','1,5 mm² : 16 A. 2,5 mm² : 20 A. 6 mm² : 32 A pour la plaque.','NF C 15-100-10',LEG,'sect'],
['elec','Norme','Deux circuits d’éclairage','Au moins deux au-delà de 35 m².','NF C 15-100-10','https://assets.legrand.com/editorial/legrandfr/normes/infographie-norme-nfc15100-grand-public.pdf','lum2'],
['elec','Norme','Interrupteurs différentiels 30 mA','Deux au moins, dont un de type A, et 8 circuits au plus par différentiel.','NF C 15-100-10',LEGT,'diff'],
['elec','Norme','Type F pour les moteurs à variateur','Pompe à chaleur, climatisation, pompe de piscine.','NF C 15-100-1','https://hager.com/fr/normes/nfc-15-100','typeF'],
['elec','Norme','Circuits spécialisés','Plaque, four, lave-linge, lave-vaisselle, chauffe-eau, VMC : chacun son circuit.','NF C 15-100-10',LEGT,'spec'],
['elec','Norme','Réserve dans le tableau','Garder des emplacements libres pour l’avenir : 20 % est l’usage.','NF C 15-100-10',LEGT,'res'],
['elec','Norme','Chute de tension','3 % au plus pour l’éclairage, 5 % pour les autres usages.','NF C 15-100, partie 5-52',lf('chute de tension installation électrique logement'),'du'],
['elec','Norme','Volumes de la salle de bains','Volume 1 : au-dessus de la baignoire ou de la douche, jusqu’à 2,25 m. Volume 2 : 60 cm autour. Pas de prise ni d’interrupteur ordinaires dedans.','NF C 15-100-7-701',SDB,'bain'],
['elec','Norme','Hauteurs de pose','Interrupteurs entre 0,90 et 1,30 m. Prises à 5 cm du sol au moins, 12 cm pour une 32 A, et 1,30 m au plus.','NF C 15-100-10','https://www.domomat.com/norme-nf-c-15-100','haut'],
['elec','Norme','Gaine technique logement','60 cm de large, 25 cm de profondeur, du sol au plafond. Deux prises sur un circuit réservé.','NF C 15-100-10','https://www.domomat.com/norme-nf-c-15-100','gtl','neuf'],
['elec','Norme','Prises RJ45','Deux dans le séjour et une par chambre, reliées en étoile au coffret de communication.','NF C 15-100-10','https://www.lamaisonsaintgobain.fr/guides-travaux/electricite/mettre-son-electricite-aux-normes-mode-d-emploi','rj'],
['elec','Norme','Parafoudre','Obligatoire dans les zones très foudroyées ou avec paratonnerre, conseillé ailleurs.','NF C 15-100-4-443','https://www.domomat.com/norme-nf-c-15-100','spd'],
['elec','Loi','Attestation Consuel','Obligatoire pour une installation neuve, ou une rénovation avec coupure par le distributeur. Sans elle, pas de mise en service.','Décret n° 72-1120 modifié','https://enedis.fr/media/2199/download',null,'neuf|reno'],
['elec','Loi','Recharge de plus de 3,7 kW','Pose par un professionnel qualifié IRVE. Circuit dédié avec différentiel 30 mA.','Décret n° 2017-26, code de l’énergie','https://www.capeb.fr/www/capeb/media//herault/document/irve.pdf','irve'],
['elec','Loi','Diagnostic électrique','Installation de plus de 15 ans : diagnostic exigé à la vente et à la location.','Code de la construction ; loi du 6 juillet 1989',lf('diagnostic installation intérieure électricité quinze ans location'),null,'loc'],
['elec','Norme','Prise de terre','100 ohms au plus, tous les circuits reliés, liaison équipotentielle dans les pièces d’eau.','NF C 15-100, partie 5-54',lf('prise de terre 100 ohms logement décret')],
/* vidéo */
['video','Loi','Ne pas filmer la rue','Un particulier ne filme que sa propriété, même pour surveiller sa voiture garée devant chez lui.','CNIL ; code de la sécurité intérieure, art. L251-2 et suivants',CNIL,'rue'],
['video','Loi','Vie privée des voisins','Ni leur jardin, ni leurs fenêtres. Atteinte punie jusqu’à un an de prison et 45 000 €.','Code civil, art. 9 ; code pénal, art. 226-1',lf('code pénal 226-1')],
['video','Loi','Salariés à domicile','Garde d’enfant, aide ménagère : les informer avant, et ne jamais les filmer en permanence.','CNIL ; code du travail, art. L1222-4',CNIL,null,'emp'],
['video','Loi','Conservation des images','Un mois au plus en règle générale, moins si possible.','CNIL','https://www.cnil.fr/en/cnil-direct/question/un-particulier-employeur-peut-il-installer-un-dispositif-de-videosurveillance','jours'],
['video','Loi','Parties communes','Une caméra dans un couloir ou un hall se vote en assemblée générale.','Loi du 10 juillet 1965',lf('vidéosurveillance parties communes copropriété assemblée générale'),null,'copro'],
['video','Conseil','Micro coupé','Enregistrer des paroles privées sans accord est interdit : désactivez le son des caméras extérieures.','Code pénal, art. 226-1',lf('code pénal 226-1')],
/* alarme */
['alarme','Loi','Détecteur de fumée','Un au moins par logement, marqué CE et NF EN 14604, de préférence dans le couloir des chambres.','Code de la construction, art. R142-2 et suivants',DAAF,'fumee'],
['alarme','Conseil','Un détecteur par étage','Au-delà du minimum légal, un par niveau et par chambre.','Recommandation de sécurité incendie',DAAF,'fumee2'],
['alarme','Conseil','Monoxyde de carbone','Détecteur NF EN 50291 près de tout appareil à combustion, et entretien annuel.','NF EN 50291',lf('monoxyde de carbone détecteur entretien chaudière'),null,'gaz'],
['alarme','Loi','Bruit d’une sirène','Aucun bruit ne doit troubler le voisinage par sa durée, sa répétition ou son intensité. Réglez la sirène extérieure à 3 minutes au plus et vérifiez l’arrêté de votre commune.','Code de la santé publique, art. R1336-5',lf('R1336-5 code de la santé publique'),'sirene'],
['alarme','Norme','Niveau de certification','NF&A2P ou EN 50131 grade 2 : relisez votre contrat d’assurance avant l’achat.','NF&A2P, EN 50131','https://comparateuralarmes.fr/alarme-ajax/'],
['alarme','Loi','Appel aux forces de l’ordre','La transmission automatique directe à la police ou à la gendarmerie est réservée aux télésurveilleurs, après levée de doute.','Code de la sécurité intérieure, art. L613-6',lf('L613-6 code de la sécurité intérieure levée de doute')],
/* cinéma */
['cinema','Loi','Bruit chez les voisins','Interdit de jour comme de nuit s’il trouble la tranquillité. Repère mesurable : 5 dB(A) au-dessus du bruit ambiant le jour, 3 la nuit.','Code de la santé publique, art. R1336-5 et suivants',BR,'bruit'],
['cinema','Conseil','Protéger ses oreilles','85 dB pendant 8 heures par jour est le seuil de danger. À 95 dB, moins d’une heure.','Code du travail, art. R4431-2 (repère)',lf('R4431-2 valeurs limites exposition bruit')],
['cinema','Norme','Matériaux et feu','Mousses et tissus muraux : demandez un classement M1 ou Euroclasse B. La mousse brute s’enflamme vite.','NF EN 13501-1',lf('réaction au feu euroclasses')],
['cinema','Norme','Alimentation','Une ligne 20 A dédiée, projecteur relié à la terre.','NF C 15-100','https://www.legrand.fr/questions-frequentes/quelle-est-la-norme-electrique-a-appliquer-pour-le-disjoncteur-en-2026'],
/* baie */
['rack','Norme','Longueur des liaisons','90 m de câble fixe et 10 m de cordons au plus en catégorie 6.','ISO/IEC 11801, EN 50173',lf('fibre optique câblage logement neuf'),'cat'],
['rack','Loi','Logement neuf : fibre et RJ45','Tout logement neuf est pré-équipé en fibre et en câblage de communication.','Code de la construction, équipement en fibre des logements neufs',lf('logements neufs lignes de communication fibre optique code de la construction'),null,'neuf'],
['rack','Norme','Mise à la terre','Baie, panneaux blindés et onduleur reliés à la terre du logement.','NF C 15-100, EN 50310',lf('mise à la terre installation communication')],
['rack','Conseil','Charge et profondeur','Respecter la charge de la baie et fixer un coffret mural dans un support porteur.','Notice du fabricant','https://www.apc.com/fr/fr/','baie'],
['rack','Loi','Déchets électroniques','Onduleurs, batteries et ordinateurs se rapportent en déchetterie ou en magasin.','Code de l’environnement, art. R543-172 et suivants',lf('déchets équipements électriques électroniques R543')],
['rack','Loi','Puissance du Wi-Fi','5 GHz : 200 mW en intérieur sur les canaux 36 à 64. Réglez le pays sur France dans vos bornes.','Décisions Arcep, ETSI EN 301 893',lf('Arcep réseaux locaux radioélectriques 5 GHz')],
/* domotique */
['ha','Loi','Marquage CE','Modules et relais achetés hors d’Europe : vérifiez le marquage CE et la documentation. Un module non conforme peut faire jouer une exclusion d’assurance.','Directives 2014/35/UE et 2014/53/UE',lf('marquage CE équipement radioélectrique')],
['ha','Norme','Relais derrière un interrupteur','Neutre présent, puissance respectée, disjoncteur 16 A au plus, boîte assez profonde.','NF C 15-100, NF EN 60669','https://hager.com/fr/normes/nfc-15-100/disjoncteur','relais'],
['ha','Loi','Portail et porte de garage motorisés','Détection d’obstacle, déverrouillage manuel et marquage CE.','NF EN 13241, NF EN 12453','https://www.ecologie.gouv.fr/politiques-publiques/protection-piscines-portes-garages','portail'],
['ha','Conseil','Données personnelles','Usage privé : le RGPD ne s’applique pas dans le foyer. Il s’applique dès qu’un salarié ou un locataire est concerné.','RGPD, art. 2',CNIL],
['ha','Conseil','Sortie de secours','Une serrure connectée doit s’ouvrir de l’intérieur sans clé ni téléphone.','Bon sens incendie',DAAF,'lock'],
/* admin */
['admin','Loi','Modifier la façade','Fenêtre créée ou changée de modèle, volet, unité de climatisation, isolation extérieure : déclaration préalable en mairie.','Code de l’urbanisme, art. R421-17',DP],
['admin','Loi','Agrandir','De 5 à 20 m² : déclaration préalable, jusqu’à 40 m² en zone urbaine avec PLU. Au-delà : permis de construire.','Code de l’urbanisme, art. R421-14 et R421-17',DP],
['admin','Loi','Architecte','Obligatoire au-delà de 150 m² de surface de plancher.','Code de l’urbanisme, art. R431-2',lf('R431-2 code de l’urbanisme 150 m²'),'archi'],
['admin','Loi','Assurances','Dommages-ouvrage avant les gros travaux, attestation décennale de chaque artisan. Travaux faits soi-même : prévenir son assureur.','Code des assurances, art. L242-1',lf('L242-1 code des assurances')],
['admin','Loi','Accord du propriétaire ou de la copropriété','Locataire : pas de transformation sans accord écrit. Copropriété : vote si façade ou parties communes.','Loi du 6 juillet 1989 ; loi du 10 juillet 1965',lf('locataire transformation accord écrit bailleur')],
];

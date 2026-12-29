/* Répertoire de textes techniques. Une ligne : référence|sujet en clair|bâtiments (m maison, e entreprise et accueil du public, r résidence).
   Les sujets sont résumés, ce ne sont pas les titres officiels. L'édition en vigueur se vérifie sur le site de l'AFNOR. */
export const SRC={
dtu:['Listes des DTU, CAPEB (2026) et Batirama','https://www.capeb.fr/www/capeb/media//aube/document/Infos-Pratiques-CSTB-2026-Syndicat-departementaux-CAPEB-Liste-DTU-Tarifs-2026.pdf'],
euro:['Liste des Eurocodes, AFNOR','https://normalisation.afnor.org/wp-content/uploads/2016/05/liste-eurocodes.pdf'],
elec:['Index des normes électriques, gouvernement de Nouvelle-Calédonie','https://gouv.nc/sites/default/files/atoms/files/annexe16-installations_electriques_et_de_consommation.pdf'],
feu:['Index des normes incendie, gouvernement de Nouvelle-Calédonie','https://gouv.nc/sites/default/files/atoms/files/annexe21-securite_incendie.pdf'],
circ:['Index circulations et ascenseurs, gouvernement de Nouvelle-Calédonie','https://gouv.nc/sites/default/files/atoms/files/annexe22-securite_des_circulations.pdf'],
acc:['Index accessibilité, gouvernement de Nouvelle-Calédonie','https://gouv.nc/sites/default/files/atoms/files/annexe20-accessibilite_handicapes.pdf'],
lum:['Inventaire des normes d’éclairage, Light ZOOM Lumière','https://www.lightzoomlumiere.fr/article/normes-eclairage-et-electricite-inventaire-essentiel-utile/'],
sur:['Catalogue AFNOR','https://www.boutique.afnor.org/fr-fr/norme/nf-en-5013128/systemes-dalarme-systemes-dalarme-contre-lintrusion-et-les-holdup-partie-28/fa206063/449237'],
ce:['Matériels électriques et électroniques, ministère de l’Économie','https://www.entreprises.gouv.fr/espace-entreprises/s-informer-sur-la-reglementation/reglementation-applicable-aux-materiels'],
the:['Rénovation, exigences réglementaires, ministère','https://rt-re-batiment.developpement-durable.gouv.fr/IMG/pdf/fiche-exigences-reglementaires-renovation.pdf'],
aco:['Fiche acoustique, DREAL Occitanie','https://www.occitanie.developpement-durable.gouv.fr/IMG/pdf/103-_acoustique_-v10-2022.pdf']};
const D=(k,n,src,t)=>[k,n,src,t.trim().split('\n').map(l=>{const[r,s,b='mer']=l.split('|');return{r,s,b}})];
export const REP=[
D('fond','Fondations et sols porteurs','dtu',`
DTU 13.1|Fondations superficielles
DTU 13.2|Fondations profondes
DTU 13.3|Dallages : conception, calcul et exécution
DTU 14.1|Cuvelage, sous-sols face à l’eau`),
D('gros','Maçonnerie et béton','dtu',`
DTU 20.1|Murs et parois en maçonnerie de petits éléments
DTU 20.12|Maçonnerie des toitures destinées à une étanchéité
DTU 20.13|Cloisons en maçonnerie de petits éléments
DTU 21|Exécution des ouvrages en béton
DTU 22.1|Grands panneaux préfabriqués de façade en béton|er
DTU 23.1|Murs en béton banché
DTU 23.2|Planchers à dalles alvéolées préfabriquées
DTU 23.3|Ossatures en éléments industrialisés en béton|er
DTU 23.4|Planchers à prédalles industrialisées
DTU 23.5|Planchers à poutrelles en béton
DTU 26.1|Enduits de mortier
DTU 26.2|Chapes et dalles à base de liants hydrauliques`),
D('bois','Bois et métal','dtu',`
DTU 31.1|Charpente en bois
DTU 31.2|Maisons et bâtiments à ossature en bois
DTU 31.3|Charpentes en bois assemblées par connecteurs ou goussets
DTU 31.4|Façades à ossature en bois
DTU 32.1|Charpente en acier
DTU 32.3|Ossatures en acier de maisons et résidences
DTU 51.3|Planchers en bois ou en panneaux de bois
DTU 51.4|Platelages extérieurs en bois
DTU 36.3|Escaliers et garde-corps en bois`),
D('toit','Couverture','dtu',`
DTU 40.11|Ardoises naturelles
DTU 40.13|Ardoises en fibres-ciment
DTU 40.14|Bardeaux bitumés
DTU 40.21|Tuiles de terre cuite à emboîtement ou à glissement à relief
DTU 40.211|Tuiles de terre cuite à emboîtement à pureau plat
DTU 40.22|Tuiles canal en terre cuite
DTU 40.23|Tuiles plates en terre cuite
DTU 40.24|Tuiles en béton à glissement et emboîtement longitudinal
DTU 40.241|Tuiles planes en béton à glissement et emboîtement
DTU 40.25|Tuiles plates en béton
DTU 40.29|Écrans souples de sous-toiture
DTU 40.35|Plaques nervurées en acier revêtu
DTU 40.36|Plaques nervurées en aluminium
DTU 40.37|Plaques ondulées en fibres-ciment
DTU 40.41|Couverture en zinc
DTU 40.44|Couverture en acier inoxydable
DTU 40.45|Couverture en cuivre
DTU 40.46|Couverture en plomb sur support continu
DTU 40.5|Évacuation des eaux pluviales`),
D('etan','Étanchéité et façades','dtu',`
DTU 43.1|Étanchéité des toits sur maçonnerie, climat de plaine
DTU 43.11|Étanchéité des toits sur maçonnerie, climat de montagne
DTU 43.3|Toitures en tôle d’acier nervurée avec étanchéité|er
DTU 43.4|Toitures en bois ou panneaux de bois avec étanchéité
DTU 43.5|Réfection des étanchéités de toiture
DTU 43.6|Étanchéité des planchers intérieurs
DTU 44.1|Joints de façade par mastics
DTU 42.1|Réfection de façades par revêtements d’imperméabilité
DTU 41.2|Bardages extérieurs en bois
DTU 33.1|Façades rideaux|er
DTU 33.2|Tolérances du gros œuvre recevant une façade rideau|er
DTU 55.2|Revêtements muraux attachés en pierre mince`),
D('menu','Fenêtres, portes et vitrages','dtu',`
DTU 36.2|Menuiseries intérieures en bois
DTU 36.5|Pose des fenêtres et portes extérieures
DTU 34.1|Fermetures pour baies libres, portes et portails
DTU 34.3|Choix des portes industrielles et de garage selon le vent
DTU 34.4|Pose des fermetures et des stores
DTU 34.5|Pose des blocs-portes motorisés pour piétons|er
DTU 39|Vitrerie et miroiterie, sécurité des vitrages`),
D('isol','Isolation et énergie','dtu',`
DTU 45.1|Isolation des bâtiments frigorifiques et des locaux à ambiance régulée|e
DTU 45.2|Isolation des circuits, appareils et accessoires
DTU 45.3|Guide d’isolation des bâtiments neufs par l’extérieur
DTU 45.4|Isolation extérieure avec bardage et lame d’air ventilée
DTU 45.10|Combles isolés par panneaux ou rouleaux de laine minérale
DTU 45.11|Combles isolés par soufflage d’isolant en vrac
DTU 27.1|Projection pneumatique de laine minérale avec liant|er
DTU 27.2|Projection de produits pâteux|er
DTU 52.10|Sous-couches isolantes sous chape ou carrelage
Arrêté du 3 mai 2007|Performance minimale des éléments remplacés en rénovation
NF EN 12664, 12667, 12939|Mesure de la résistance thermique des isolants
NF EN ISO 22097|Mesure des isolants minces réfléchissants
Arrêté du 30 juin 1999|Acoustique des logements neufs|mr`),
D('fini','Cloisons, plafonds et finitions','dtu',`
DTU 25.1|Enduits intérieurs en plâtre
DTU 25.231|Plafonds suspendus en éléments de terre cuite
DTU 25.31|Cloisons en carreaux de plâtre
DTU 25.41|Ouvrages en plaques de plâtre
DTU 25.42|Doublages en complexes et sandwichs plaque et isolant
DTU 25.51|Plafonds en staff
DTU 35.1|Cloisons démontables|er
DTU 57.1|Planchers surélevés à libre accès|e
DTU 58.1|Plafonds suspendus modulaires
DTU 58.2|Plafonds tendus
DTU 51.1|Parquets cloués
DTU 51.11|Parquets et panneaux en pose flottante
DTU 51.2|Parquets collés
DTU 52.1|Revêtements de sol scellés
DTU 52.2|Pose collée de carrelage et de pierre
DTU 53.12|Préparation des supports et sols souples
DTU 54.1|Sols coulés en résine
DTU 59.1|Peinture des bâtiments
DTU 59.3|Peinture de sols
DTU 59.4|Papiers peints et revêtements muraux
DTU 59.5|Peintures intumescentes sur acier|er`),
D('eau','Eau et évacuations','dtu',`
DTU 60.1|Plomberie sanitaire
DTU 60.11|Calcul des installations de plomberie et d’eaux pluviales
DTU 60.2|Canalisations en fonte
DTU 60.31|PVC : eau froide sous pression
DTU 60.32|PVC : descentes d’eaux pluviales
DTU 60.33|PVC : eaux usées et eaux-vannes
DTU 60.5|Canalisations en cuivre
DTU 64.1|Assainissement autonome des maisons|m
NF D11-201|Montage des lavabos accessibles`),
D('gaz','Gaz, conduits et chaufferies','dtu',`
DTU 61.1|Installations de gaz dans les logements|mr
DTU 24.1|Fumisterie et évacuation des produits de combustion
DTU 24.2|Âtrerie, cheminées et foyers
DTU 65.4|Chaufferies au gaz et aux hydrocarbures liquéfiés|er
NF EN 50291-1|Détecteurs de monoxyde de carbone`),
D('chau','Chauffage, froid et ventilation','dtu',`
DTU 65.3|Sous-stations d’échange à eau chaude|er
DTU 65.7|Planchers chauffants électriques
DTU 65.9|Transport de chaleur, de froid et d’eau chaude entre bâtiments|er
DTU 65.11|Dispositifs de sécurité du chauffage central
DTU 65.12|Capteurs solaires thermiques vitrés
DTU 65.14|Planchers chauffants à eau chaude
DTU 65.16|Pompes à chaleur
DTU 68.3|Ventilation mécanique
NF EN 378|Systèmes frigorifiques et pompes à chaleur, sécurité
NF EN 15450|Conception du chauffage par pompe à chaleur
NF EN 14337|Conception du chauffage électrique direct`),
D('elec','Électricité','elec',`
NF C 14-100|Branchements à basse tension
NF C 15-100|Installations électriques à basse tension
DTU 70.1|Installations électriques des logements|mr
UTE C 15-103|Choix du matériel selon les influences externes
UTE C 15-105|Section des conducteurs et choix des protections
UTE C 15-106|Conducteurs de protection, de terre et liaisons
UTE C 15-443|Protection contre les surtensions et parafoudres
UTE C 15-520|Modes de pose et connexions
UTE C 15-559|Éclairage à très basse tension
UTE C 15-201|Cuisines professionnelles|e
NF C 15-211|Locaux à usage médical|e
UTE C 15-722|Recharge des véhicules électriques
UTE C 15-712-1|Panneaux solaires raccordés au réseau
UTE C 15-712-2|Panneaux solaires autonomes avec batteries
UTE C 15-400|Raccordement des générateurs au réseau public
UTE C 15-401|Groupes électrogènes
UTE C 15-402|Alimentations sans interruption|er
UTE C 15-755|Installations d’origines différentes dans un même local|er
NF C 13-100|Postes de livraison jusqu’à 33 kV|er
NF C 13-200|Installations à haute tension|e
NF C 17-200|Installations électriques extérieures
FD C 16-600|État de l’installation électrique d’un logement|mr
NF C 18-510|Prévention du risque électrique|er
NF S70-003|Travaux à proximité des réseaux
NF EN 60529|Indices de protection IP
NF EN 62262|Indices de protection IK
NF EN 60335-1|Sécurité des appareils électrodomestiques
NF EN 50107-1|Enseignes lumineuses|e`),
D('foud','Foudre','elec',`
NF EN 62305-1|Protection contre la foudre : principes généraux
NF EN 62305-2|Protection contre la foudre : évaluation du risque
NF EN 62305-3|Protection contre la foudre : structures et personnes
NF EN 62305-4|Protection contre la foudre : réseaux dans les structures
NF C 17-102|Paratonnerres à dispositif d’amorçage`),
D('reso','Réseaux et baies','elec',`
NF EN 50173|Systèmes de câblage générique
NF EN 50174|Installation des câblages
NF EN 50310|Mise à la terre des locaux informatiques|er
UTE C 90-483|Câblage résidentiel|mr
UTE C 15-900|Cohabitation des réseaux de puissance et de communication
NF EN 60728-11|Sécurité des réseaux de télédistribution`),
D('ecla','Éclairage','lum',`
NF EN 12464-1|Éclairage des lieux de travail intérieurs|er
NF EN 12464-2|Éclairage des lieux de travail extérieurs|er
NF EN 12193|Éclairage des installations sportives|er
NF EN 12665|Termes et critères de base de l’éclairage
NF EN 13201|Éclairage public|er
NF EN 15193-1|Énergie de l’éclairage des bâtiments|er
NF EN 17037|Lumière naturelle dans les bâtiments
NF X35-103|Ergonomie de l’éclairage au travail|e
NF EN 60598|Luminaires, exigences et essais
NF EN 1838|Éclairage de secours|er
NF EN 50172|Systèmes d’éclairage de sécurité|er
NF EN 62034|Essais automatiques des éclairages de secours|er
NF C 71-800|Blocs autonomes d’évacuation|er
NF C 71-801|Blocs autonomes d’ambiance|er
NF C 71-805|Blocs autonomes pour bâtiments d’habitation|r
NF C 71-830|Maintenance des blocs autonomes|er`),
D('incd','Détection, alarme et désenfumage','feu',`
NF EN 14604|Détecteurs de fumée des logements|mr
NF EN 54|Systèmes de détection et d’alarme incendie|er
NF S61-970|Installation des systèmes de détection incendie|er
NF S61-931|Systèmes de sécurité incendie, dispositions générales|er
NF S61-932|Installation du système de mise en sécurité|er
NF S61-933|Exploitation et maintenance du système de sécurité|er
NF S61-934|Centralisateurs de mise en sécurité|er
NF S61-936|Équipements d’alarme pour l’évacuation|er
NF S61-937|Dispositifs actionnés de sécurité : portes, clapets, volets|er
NF S61-938|Commandes manuelles et signalisations|er
NF S61-940|Alimentations électriques de sécurité|er
NF C 48-150|Blocs autonomes d’alarme sonore|er
NF EN 12101|Contrôle des fumées et de la chaleur|er`),
D('ince','Extinction et secours','feu',`
NF EN 3|Extincteurs portatifs|er
NF S61-919|Maintenance des extincteurs|er
NF EN 671|Robinets d’incendie armés|er
NF S62-201|Installation et maintenance des robinets d’incendie armés|er
NF S61-759|Colonnes d’incendie sèches et en charge|er
NF S62-200|Poteaux et bouches d’incendie|er
NF EN 12845|Extinction automatique à eau|er
NF X08-070|Plans et consignes d’évacuation|er
NF EN ISO 7010|Pictogrammes de sécurité|er`),
D('incr','Tenue au feu','feu',`
NF EN 13501-1|Classement de réaction au feu
NF EN 13501-2|Classement de résistance au feu
NF EN 13501-3|Classement des conduits et clapets|er
NF EN 13501-5|Toitures exposées à un feu extérieur
NF EN 1634-1|Essais des portes, volets et fenêtres résistant au feu
NF P92-507|Classement M des matériaux d’aménagement|er
NF EN 357|Éléments vitrés résistant au feu`),
D('alar','Intrusion, accès et vidéo','sur',`
NF EN 50131-1|Alarme intrusion : exigences du système
NF EN 50131-3|Alarme intrusion : centrales
NF EN 50131-4|Alarme intrusion : sirènes
NF EN 50131-8|Alarme intrusion : générateurs de fumée|me
NF EN 60839-11-1|Contrôle d’accès électronique : système et composants|er
NF EN 60839-11-2|Contrôle d’accès électronique : règles d’application|er
NF EN 62676-4|Vidéosurveillance : règles d’application`),
D('acce','Accessibilité','acc',`
NF EN 81-70|Ascenseurs accessibles à tous|er
NF EN 81-41|Plates-formes élévatrices verticales
NF EN 81-40|Sièges et plates-formes d’escalier
NF P98-350|Cheminements piétonniers accessibles|er
NF P98-351|Bandes d’éveil de vigilance|er
FD X08-040-3|Symboles et signaux de l’accessibilité|er
BP P96-101|Évacuation des personnes handicapées|e
BP X35-075|Franchir la marche d’entrée d’un commerce|e`),
D('circ','Escaliers, garde-corps et ascenseurs','circ',`
NF P01-011|Dimensions des escaliers droits en maçonnerie
NF P01-012|Dimensions des garde-corps et rampes
NF P01-013|Essais des garde-corps
XP P21-211|Escaliers en bois
NF EN ISO 14122|Accès aux machines : échelles, passerelles, escaliers|e
NF EN 81-20|Construction et installation des ascenseurs|er
NF EN 81-21|Ascenseurs neufs dans un bâtiment existant|er
NF EN 81-28|Téléalarme des ascenseurs|er
NF EN 81-72|Ascenseurs pour les pompiers|er
NF EN 81-73|Ascenseurs en cas d’incendie|er
NF EN 81-80|Sécurité des ascenseurs existants|er
NF EN 13015|Maintenance des ascenseurs et escaliers mécaniques|er
NF EN 115-1|Escaliers mécaniques et trottoirs roulants|e
NF EN 13241|Portes et portails industriels et de garage
NF EN 12453|Sécurité des portes motorisées
NF EN 516 et 517|Accès et crochets de sécurité en toiture`),
D('calc','Calcul des structures','euro',`
NF EN 1990|Bases de calcul des structures
NF EN 1991-1-1|Poids propres et charges d’exploitation
NF EN 1991-1-2|Actions en cas d’incendie
NF EN 1991-1-3|Charges de neige
NF EN 1991-1-4|Actions du vent
NF EN 1991-1-5|Actions thermiques
NF EN 1991-1-6|Actions pendant le chantier
NF EN 1991-1-7|Actions accidentelles
NF EN 1991-2|Trafic sur les ponts|e
NF EN 1992-1-1|Béton : règles pour les bâtiments
NF EN 1992-1-2|Béton : calcul au feu
NF EN 1992-4|Fixations dans le béton
NF EN 1993-1-1|Acier : règles pour les bâtiments
NF EN 1993-1-2|Acier : calcul au feu
NF EN 1993-1-8|Acier : assemblages
NF EN 1994-1-1|Mixte acier et béton : bâtiments|er
NF EN 1995-1-1|Bois : règles pour les bâtiments
NF EN 1995-1-2|Bois : calcul au feu
NF EN 1996-1-1|Maçonnerie : règles communes
NF EN 1996-1-2|Maçonnerie : calcul au feu
NF EN 1996-3|Maçonnerie : méthodes simplifiées
NF EN 1997-1|Géotechnique : règles générales
NF EN 1997-2|Géotechnique : reconnaissance et essais
NF EN 1998-1|Séisme : règles pour les bâtiments
NF EN 1998-3|Séisme : renforcement de l’existant
NF EN 1998-5|Séisme : fondations et soutènements
NF EN 1999-1-1|Aluminium : règles générales`),
D('tron','Électronique et marquage CE','ce',`
Directive 2014/35/UE|Sécurité du matériel à basse tension|me
Directive 2014/30/UE|Compatibilité électromagnétique|me
Directive 2014/53/UE|Équipements radio, Wi-Fi et Bluetooth compris|me
Directive 2011/65/UE|Substances dangereuses, RoHS|me`)];

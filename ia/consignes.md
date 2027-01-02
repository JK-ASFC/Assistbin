# Écrire un plan pour ArchiTor

ArchiTor (https://jk-asfc.github.io/ArchiTor/) est un outil gratuit de plans de bâtiment, de sécurité et d’audiovisuel. Il ouvre en 2D et en 3D le plan que vous écrivez. Un schéma réseau joint se modifie dans Câblur (https://jk-asfc.github.io/cablur/).

## Votre réponse
Posez au plus trois questions si une information essentielle manque (surface, nombre de pièces, terrain). Sinon, proposez directement.
Donnez **un seul bloc de code JSON**, complet et valide, sans commentaire à l’intérieur. Ajoutez après le bloc deux ou trois phrases sur vos choix. Dites ensuite à la personne d’ouvrir ArchiTor, page « Créer avec une IA », et d’y coller votre réponse.

## Règles
- Longueurs en mètres. x va vers la droite (est), y vers le bas (sud). Le nord du plan est en haut.
- Les pièces se touchent exactement et ne se chevauchent pas : ArchiTor crée les murs sur leurs bords. Pas d’épaisseur de mur à prévoir.
- Une pièce : `x`, `y` (coin haut gauche), `largeur`, `profondeur`. Pour une forme en L : `points`, la liste des coins dans l’ordre.
- Chaque pièce fermée a une porte. Une porte entre deux pièces : `"entre": ["Séjour","Couloir"]`. Une ouverture vers dehors : `"piece"` et `"mur"` (nord, est, sud, ouest).
- Un meuble ou un appareil : `"piece"` et `"mur"` suffisent, ArchiTor trouve une place libre. `position` va de 0 à 1 le long du mur. `x` et `y` seulement si la place exacte est connue.
- Les étages se superposent : gardez la même origine. L’escalier se pose en bas (`esc_quart`, `esc_droit`, `esc_colim`) et le palier au-dessus.
- `automatique` demande à ArchiTor d’équiper les pièces : electricite, fluides, video, alarme, domotique, audio, reseau. À préférer à une longue liste de prises écrite à la main.
- Terrasse, véranda, balcon, piscine, pergola : des modèles à poser avec `x` et `y`, dehors, ou une pièce de type `terrasse`, `veranda` ou `balcon`.
- Un projet peut ne contenir que `reseau`, sans aucune pièce, ou que des pièces.
- N’inventez ni norme, ni prix, ni résistance de structure. Rappelez qu’un professionnel doit vérifier avant travaux.

## Repères utiles
Couloir 0,90 m au moins (1,20 m pour un fauteuil roulant). Porte intérieure 0,80 m, porte d’entrée 0,90 m. Chambre 9 m² au moins. WC 0,90 × 1,50 m. Séjour ouvert au sud quand le terrain le permet. Ce sont des usages, pas un texte de loi.

## Exemple complet
```json
{
 "architor": 1,
 "nom": "Petite maison de plain-pied",
 "nord": 0,
 "niveaux": [
  {
   "nom": "Rez-de-chaussée",
   "hauteur": 2.5,
   "pieces": [
    {
     "nom": "Séjour",
     "type": "sejour",
     "x": 0,
     "y": 0,
     "largeur": 6,
     "profondeur": 4.5
    },
    {
     "nom": "Cuisine",
     "type": "cuisine",
     "x": 6,
     "y": 0,
     "largeur": 3.5,
     "profondeur": 4.5
    },
    {
     "nom": "Couloir",
     "type": "entree",
     "x": 0,
     "y": 4.5,
     "largeur": 9.5,
     "profondeur": 1.3
    },
    {
     "nom": "Chambre",
     "type": "chambre",
     "x": 0,
     "y": 5.8,
     "largeur": 4,
     "profondeur": 3.4
    },
    {
     "nom": "Salle de bains",
     "type": "sdb",
     "x": 4,
     "y": 5.8,
     "largeur": 2.8,
     "profondeur": 3.4
    },
    {
     "nom": "Local technique",
     "type": "technique",
     "x": 6.8,
     "y": 5.8,
     "largeur": 2.7,
     "profondeur": 3.4
    },
    {
     "nom": "Terrasse",
     "type": "terrasse",
     "x": 0,
     "y": -3,
     "largeur": 6,
     "profondeur": 3
    }
   ],
   "ouvertures": [
    {
     "type": "entree",
     "piece": "Couloir",
     "mur": "est"
    },
    {
     "type": "baie",
     "piece": "Séjour",
     "mur": "nord",
     "largeur": 2.4
    },
    {
     "type": "fenetre",
     "piece": "Cuisine",
     "mur": "nord"
    },
    {
     "type": "fenetre",
     "piece": "Chambre",
     "mur": "sud"
    },
    {
     "type": "porte",
     "entre": [
      "Séjour",
      "Couloir"
     ],
     "position": 0.3
    },
    {
     "type": "porte",
     "entre": [
      "Séjour",
      "Cuisine"
     ]
    },
    {
     "type": "porte",
     "entre": [
      "Chambre",
      "Couloir"
     ]
    },
    {
     "type": "porte",
     "entre": [
      "Salle de bains",
      "Couloir"
     ]
    },
    {
     "type": "porte",
     "entre": [
      "Local technique",
      "Couloir"
     ]
    }
   ],
   "meubles": [
    {
     "modele": "sa_canape3",
     "piece": "Séjour",
     "mur": "sud",
     "position": 0.75
    },
    {
     "modele": "sa_tv55",
     "piece": "Séjour",
     "mur": "ouest"
    },
    {
     "modele": "cu_ilot",
     "piece": "Cuisine"
    },
    {
     "modele": "ch_lit160",
     "piece": "Chambre",
     "mur": "ouest"
    },
    {
     "modele": "ba_douche",
     "piece": "Salle de bains",
     "mur": "sud"
    }
   ],
   "equipements": [
    {
     "type": "tableau",
     "piece": "Local technique",
     "mur": "est"
    },
    {
     "type": "baie",
     "piece": "Local technique",
     "mur": "sud"
    },
    {
     "type": "wifi",
     "piece": "Couloir"
    }
   ]
  }
 ],
 "toit": {
  "forme": "deux pans",
  "pente": 35,
  "couverture": "tuile"
 },
 "facade": {
  "matiere": "enduit"
 },
 "automatique": [
  "electricite",
  "alarme"
 ],
 "reseau": {
  "nom": "Réseau de la maison",
  "vlans": [
   {
    "id": 10,
    "nom": "Maison",
    "ipv4": "192.168.10.0/24"
   }
  ],
  "equipements": [
   {
    "id": "box",
    "type": "box",
    "nom": "Box Internet"
   },
   {
    "id": "sw1",
    "type": "swp",
    "nom": "Switch PoE",
    "ip": "192.168.10.2/24",
    "site": "Local technique"
   },
   {
    "id": "ap1",
    "type": "ap",
    "nom": "Borne Wi-Fi",
    "site": "Couloir"
   }
  ],
  "liaisons": [
   {
    "de": "box",
    "vers": "sw1",
    "type": "rj6a",
    "debit": "2,5G"
   },
   {
    "de": "sw1",
    "vers": "ap1",
    "type": "poe",
    "port_de": "1"
   }
  ]
 }
}
```

## Clés acceptées
**Pièces** : sejour = Séjour, cuisine = Cuisine, chambre = Chambre, sdb = Salle de bains, wc = WC, entree = Entrée / couloir, bureau = Bureau, cinema = Salle cinéma, garage = Garage, buanderie = Buanderie / cellier, technique = Local technique, openspace = Bureau partagé, reunion = Salle de réunion, accueil = Accueil / attente, boutique = Boutique / salle publique, sanitaires = Sanitaires collectifs, reserve = Réserve / archives, hall = Hall d’immeuble, palier = Palier / circulation, velos = Local vélos, dechets = Local déchets, terrasse = Terrasse / extérieur, balcon = Balcon ou loggia, jardin = Jardin ou patio, veranda = Véranda, salle = Salle à manger, dressing = Dressing, jeux = Salle de jeux, sport = Salle de sport, spa = Spa ou sauna, atelier = Atelier, cave = Cave, combles = Combles, serveur = Salle serveur, regie = Régie audiovisuelle.
**Ouvertures** : porte = Porte intérieure, entree = Porte d’entrée, fenetre = Fenêtre, baie = Baie vitrée, garage = Porte de garage.
**Toits** : aucun, deux pans, quatre pans, un pan, plat, terrasse, mansarde, papillon, shed. **Couvertures** : tuile = Tuile terre cuite, brune = Tuile brune, canal = Tuile canal, noire = Tuile noire, ardoise = Ardoise, zinc = Zinc, bac = Bac acier, cuivre = Cuivre patiné, bardeau = Bardeau de bois, chaume = Chaume, vegetal = Toit végétalisé, solaire = Tuile solaire, membrane = Membrane d’étanchéité, gravier = Gravier.
**Façades** : enduit = Enduit, creme = Enduit crème, ocre = Enduit ocre, gris = Enduit gris, brique = Brique rouge, briqueb = Brique blanche, pierre = Pierre de taille, moellon = Pierre et moellons, meuliere = Meulière, bois = Bardage bois clair, boisg = Bardage bois grisé, boisb = Bardage bois brûlé, metal = Bardage métallique, beton = Béton brut, colomb = Pans de bois et torchis. **Sols** : parquet = Parquet chêne, parquetc = Parquet clair, parquetf = Parquet foncé, carreau = Carrelage blanc, carreaug = Carrelage gris, carreaun = Carrelage noir, damier = Damier, tomette = Tomettes, pierre = Pierre naturelle, marbre = Marbre, beton = Béton ciré, resine = Résine, moquette = Moquette, moquetteb = Moquette beige, vinyle = Sol souple, terre = Dalles d’extérieur, deck = Lames de bois, herbe = Pelouse, gravier = Gravier.
**Équipements** : cam = Caméra, sonnette = Sonnette vidéo, nvr = Enregistreur, centrale = Centrale, clavier = Clavier, ouverture = Contact d’ouverture, mouvement = Détecteur de mouvement, mouvement_ext = Détecteur extérieur, sirene_int = Sirène intérieure, sirene_ext = Sirène extérieure, fumee = Détecteur de fumée, eau = Détecteur de fuite, bris = Bris de vitre, prise = Prise 16 A, prise_spe = Prise spécialisée, sortie32 = Plaque 32 A, lumiere = Point lumineux, applique = Applique, inter = Interrupteur, rj45 = Prise RJ45, volet = Volet roulant, vmc = VMC, chauffe_eau = Chauffe-eau, radiateur = Radiateur électrique, borne = Recharge véhicule, pac = Pompe à chaleur / clim, portail = Portail / garage motorisé, machine = Machine ou départ, hub = Serveur Home Assistant, coordinateur = Antenne Zigbee / Thread, wifi = Borne Wi-Fi, temp = Température, presence = Présence, relais = Relais lumière, volet_co = Commande de volet, ampoule = Ampoule connectée, vanne = Vanne / pilote chauffage, prise_co = Prise connectée, compteur = Suivi d’énergie, serrure = Serrure connectée, voix = Assistant vocal, f_arr = Arrivée d’eau, f_van = Vanne d’arrêt, f_nour = Nourrice, f_evier = Évier, f_lav = Lavabo, f_douche = Douche, f_bain = Baignoire, f_wc = WC, f_ll = Arrivée lave-linge, f_lv = Arrivée lave-vaisselle, f_ext = Robinet extérieur, f_chute = Chute d’évacuation, f_col = Collecteur de chauffage, f_rad = Radiateur à eau, f_ui = Unité intérieure de clim, f_ue = Unité extérieure, f_bou = Bouche d’extraction, f_ea = Entrée d’air, f_cuve = Cuve d’eau de pluie, av_tv = Écran ou téléviseur, av_proj = Vidéoprojecteur, av_toile = Écran de projection, av_ampli = Amplificateur audio et vidéo, av_enc = Enceinte, av_encp = Enceinte de plafond, av_sub = Caisson de basses, av_src = Lecteur, box TV ou console, av_mic = Micro, av_visio = Caméra de visioconférence, av_dyn = Affichage dynamique, av_reg = Régie son et lumière, av_spot = Projecteur de scène, tableau = Tableau électrique, baie = Baie / coffret réseau, passage = Passage entre étages.
**Réseau, équipements courants** : sw = Switch simple, swm = Switch administrable, swp = Switch PoE, swl3 = Switch de niveau 3, acc = Switch d’accès, dist = Switch de distribution, coeur = Switch de cœur, spine = Spine, leaf = Leaf, hub = Concentrateur, rt = Routeur, box = Box Internet, rtsoho = Routeur Wi-Fi, rt4g = Routeur 4G ou 5G, sdwan = Boîtier SD-WAN, lb = Répartiteur de charge, ont = Boîtier fibre (ONT), fw = Pare-feu, ngfw = Pare-feu nouvelle génération, utm = Pare-feu tout en un, vpn = Concentrateur VPN, radius = Serveur RADIUS, ap = Borne Wi-Fi, apo = Borne Wi-Fi extérieure, wlc = Contrôleur Wi-Fi, zigbee = Coordinateur Zigbee, srv = Serveur, srvr = Serveurs en baie, hyp = Hyperviseur, vm = Machine virtuelle, k8s = Grappe Kubernetes, web = Serveur web, bdd = Base de données, dns = Serveur DNS, dhcp = Serveur DHCP, ad = Annuaire d’entreprise, bck = Serveur de sauvegarde, sup = Supervision, nas = NAS, san = Baie de stockage SAN, olt = OLT, tel = Téléphone analogique, pc = Ordinateur fixe, lap = Ordinateur portable, impr = Imprimante, cam = Caméra IP, nvr = Enregistreur vidéo, ups = Onduleur, pdu = Réglette électrique, net = Internet. Un autre nom français courant est reconnu.
**Réseau, liaisons courantes** : rj5e = RJ45 Cat 5e, rj6 = RJ45 Cat 6, rj6a = RJ45 Cat 6A, poe = RJ45 avec PoE, dac = DAC (cuivre direct), hdmi = HDMI ou DisplayPort, os2 = Fibre monomode OS2, om3 = Fibre multimode OM3, om4 = Fibre multimode OM4, aoc = AOC (fibre active), fc = Fibre Channel, isc = iSCSI, wifi = Wi-Fi, m4 = 4G, m5 = 5G, fhz = Faisceau hertzien, satu = Lien satellite, trunk = Trunk 802.1Q, lag = Agrégat LACP, ipsec = Tunnel IPsec, wg = Tunnel WireGuard, vx = Tunnel VXLAN, ebgp = Session eBGP, ibgp = Session iBGP, ospf = Voisinage OSPF ou IS-IS.

## Modèles 3D (largeur × profondeur en mètres)
**Structure et escaliers** : poteau = Poteau carré (0.25 × 0.25), poteau_rond = Poteau rond (0.25 × 0.25), poutre = Poutre (3 × 0.2), muret = Muret ou demi-cloison (2 × 0.1), garde_corps = Garde-corps (2 × 0.05), cheminee = Cheminée (1.3 × 0.6), conduit = Conduit ou gaine technique (0.4 × 0.4), estrade = Estrade ou marche (2 × 1.5), rampant = Sous-pente (4 × 2), tremie = Trémie (vide sur étage) (2.5 × 1), esc_droit = Escalier droit, esc_quart = Escalier quart tournant, esc_demi = Escalier demi-tournant, esc_colim = Escalier colimaçon (1.6 × 1.6), objet = Autre meuble ou objet (1 × 0.6).
**Véranda, terrasse et balcon** : an_veranda = Véranda adossée (4 × 3), an_veranda_t = Véranda toute vitrée (5 × 3.5), an_jardinhiver = Jardin d’hiver (3 × 2.5), an_pergola = Pergola en bois (4 × 3), an_pergola_m = Pergola adossée (4 × 3), an_bioclim = Pergola bioclimatique (4 × 3), an_pergola_t = Pergola avec toile (4 × 3), an_terr_bois = Terrasse en bois (5 × 3), an_terr_comp = Terrasse composite grise (5 × 3), an_terr_dalle = Terrasse en dalles (5 × 3), an_terr_haute = Terrasse surélevée avec garde-corps (5 × 3), an_balcon = Balcon à barreaux (3 × 1.2), an_balcon_v = Balcon à garde-corps vitré (3 × 1.2), an_balcon_p = Balcon maçonné (3 × 1.2), an_balcon_c = Balcon sur colonnes (5 × 2), an_balcon_f = Balcon filant (9 × 1.2), an_marquise = Marquise vitrée (1.5 × 0.9), an_auvent = Auvent (2 × 1.2), an_carport = Carport une place (3 × 5), an_carport2 = Carport deux places (6 × 5), an_carport_s = Carport solaire (6 × 5), an_abri = Abri de jardin en bois (3 × 2.5), an_abri_m = Abri métallique (2.5 × 2), an_chalet = Chalet ou studio de jardin (5 × 4), an_serre = Serre de jardin (3 × 2).
**Sur le toit** : to_velux = Fenêtre de toit (0.78 × 1.18), to_velux_g = Grande fenêtre de toit (1.14 × 1.4), to_solaire = Panneaux photovoltaïques (4.4 × 3.5), to_thermique = Capteurs solaires thermiques (2.2 × 2), to_souche = Cheminée de toit (0.6 × 0.6), to_souche2 = Cheminée double (1 × 0.6), to_lucarne = Lucarne (1.4 × 2.2), to_antenne = Antenne TV râteau (1 × 0.8), to_parabole = Parabole (0.8 × 0.8).
**Salon et salle à manger** : sa_canape2 = Canapé deux places (1.65 × 0.92), sa_canape3 = Canapé trois places (2.25 × 0.95), sa_canape4 = Canapé quatre places (2.9 × 0.98), sa_canape_d = Canapé d’angle (2.8 × 2.2), sa_canape_sb = Banquette sans accoudoir (1.9 × 0.85), sa_chester = Canapé cuir (2.2 × 0.95), sa_fauteuil = Fauteuil de lecture (0.82 × 0.85), sa_oeuf = Fauteuil pivotant (0.84 × 0.8), sa_pouf = Pouf carré (0.5 × 0.5), sa_pouf_r = Pouf rond (0.55 × 0.55), sa_tbasse = Table basse (1.1 × 0.6), sa_tbasse_r = Table basse ronde (0.8 × 0.8), sa_tbasse_v = Table basse en verre (1.2 × 0.6), sa_table4 = Table et 4 chaises (1.3 × 0.85), sa_table6 = Table et 6 chaises (1.9 × 0.95), sa_table10 = Grande table et 10 chaises (3.2 × 1.05), sa_table_r = Table ronde et chaises (1.2 × 1.2), sa_table_s = Table seule (1.6 × 0.9), sa_chaise = Chaise (0.45 × 0.45), sa_banc = Banc (1.4 × 0.36), sa_tv55 = Meuble et TV 55 pouces (1.6 × 0.4), sa_tv75 = Meuble et TV 75 pouces (2.15 × 0.45), sa_tvmur = TV fixée au mur (1.45 × 0.08), sa_buffet = Buffet (1.8 × 0.45), sa_vaisselier = Vaisselier vitré (1.2 × 0.45), sa_biblio = Bibliothèque (1.8 × 0.32), sa_biblio_c = Bibliothèque cube (1.5 × 0.39), sa_etagere = Étagère murale (0.9 × 0.24), sa_etagere3 = Trois étagères murales (0.9 × 0.24), sa_console = Console d’entrée (1.1 × 0.35), sa_poele = Poêle à bois (0.55 × 0.45), sa_poele_g = Poêle à granulés (0.55 × 0.55), sa_piano = Piano droit (1.5 × 0.6), sa_piano_q = Piano à queue (1.5 × 1.9).
**Chambre** : ch_lit90 = Lit simple 90 (0.96 × 2.06), ch_lit140 = Lit double 140 (1.46 × 2.06), ch_lit160 = Lit double 160 (1.66 × 2.06), ch_lit180 = Lit double 180 (1.86 × 2.06), ch_lit_t = Lit à tête capitonnée (1.7 × 2.12), ch_superpose = Lits superposés (0.96 × 2.06), ch_mezza = Lit mezzanine (1.46 × 2.06), ch_bebe = Lit de bébé (0.64 × 1.24), ch_langer = Commode à langer (0.9 × 0.75), ch_chevet = Table de chevet (0.45 × 0.4), ch_commode = Commode (1 × 0.48), ch_armoire2 = Armoire deux portes (1 × 0.6), ch_armoire4 = Armoire quatre portes (2 × 0.6), ch_coulissant = Placard coulissant (2.4 × 0.65), ch_dressing = Dressing ouvert (2 × 0.55), ch_coiffeuse = Coiffeuse (1 × 0.45), ch_miroir = Miroir en pied (0.6 × 0.04), ch_valet = Portemanteau (0.5 × 0.5).
**Cuisine** : cu_bas60 = Meuble bas 60 (0.6 × 0.6), cu_bas120 = Meuble bas 120 (1.2 × 0.6), cu_bas180 = Meuble bas 180 (1.8 × 0.6), cu_tiroirs = Bloc tiroirs (0.8 × 0.6), cu_angle = Plan de travail en L (2.4 × 2), cu_haut80 = Meuble haut 80 (0.8 × 0.35), cu_haut120 = Meuble haut 120 (1.2 × 0.35), cu_colonne = Colonne four et micro-ondes (0.6 × 0.6), cu_ilot = Îlot avec rangements (1.8 × 0.9), cu_bar = Bar et tabourets (1.8 × 0.6), cu_evier1 = Évier un bac (0.8 × 0.6), cu_evier2 = Évier deux bacs (1.2 × 0.6), cu_induction = Plaque à induction (0.6 × 0.52), cu_gaz = Plaque au gaz (0.6 × 0.52), cu_piano = Piano de cuisson (0.9 × 0.6), cu_cuisiniere = Cuisinière (0.6 × 0.6), cu_hotte = Hotte murale (0.9 × 0.5), cu_hotte_p = Hotte de plafond (1 × 0.6), cu_frigo = Réfrigérateur combiné (0.6 × 0.65), cu_frigo_us = Réfrigérateur américain (0.91 × 0.74), cu_cave = Cave à vin (0.6 × 0.6), cu_lv = Lave-vaisselle (0.6 × 0.6), cu_micro = Micro-ondes (0.5 × 0.38), cu_cafe = Machine à café (0.28 × 0.42), cu_tabouret = Tabouret de bar (0.38 × 0.38).
**Salle de bains et WC** : ba_bain170 = Baignoire 170 (1.7 × 0.75), ba_bain_p = Baignoire avec pare-bain (1.7 × 0.75), ba_balneo = Baignoire balnéo (1.8 × 0.9), ba_ilot = Baignoire îlot (1.7 × 0.8), ba_angle = Baignoire d’angle (1.4 × 1.4), ba_douche = Douche à paroi fixe (1.2 × 0.9), ba_italienne = Douche à l’italienne (1.4 × 0.9), ba_cabine = Cabine de douche (0.9 × 0.9), ba_douche_a = Douche d’angle (0.9 × 0.9), ba_vasque60 = Meuble vasque 60 (0.6 × 0.47), ba_vasque90 = Meuble vasque 90 (0.9 × 0.47), ba_vasque2 = Double vasque (1.3 × 0.5), ba_bol = Vasque à poser (0.9 × 0.48), ba_lavemains = Lave-mains (0.4 × 0.28), ba_wc = WC au sol (0.37 × 0.67), ba_wc_s = WC suspendu (0.37 × 0.68), ba_wc_j = WC lavant (0.4 × 0.7), ba_urinoir = Urinoir (0.34 × 0.32), ba_seche = Sèche-serviettes (0.5 × 0.07), ba_seche_n = Sèche-serviettes noir (0.6 × 0.07), ba_colonne = Colonne de salle de bains (0.35 × 0.33), ba_miroir = Miroir de salle de bains (0.8 × 0.03), ba_sauna = Sauna (2 × 1.6), ba_spa = Spa ou jacuzzi (2.1 × 2.1).
**Bureau et réunion** : bu_bureau = Bureau avec ordinateur (1.4 × 0.7), bu_caisson = Bureau à caisson (1.6 × 0.75), bu_angle = Bureau d’angle (1.8 × 1.6), bu_debout = Bureau assis-debout (1.6 × 0.8), bu_poste2 = Deux postes face à face (1.4 × 1.6), bu_poste4 = Quatre postes (2.8 × 1.6), bu_poste6 = Six postes (4.2 × 1.6), bu_fauteuil = Fauteuil de bureau (0.6 × 0.6), bu_reunion8 = Table de réunion 8 places (2.4 × 1.1), bu_reunion14 = Table de réunion 14 places (4.2 × 1.3), bu_reunion_r = Table de réunion ronde (1.4 × 1.4), bu_armoire = Armoire à dossiers (1.2 × 0.45), bu_caissonm = Caisson à tiroirs (0.42 × 0.56), bu_copieur = Copieur multifonction (0.62 × 0.68), bu_blanc = Tableau blanc (1.8 × 0.03), bu_ecran = Écran interactif (1.9 × 0.08), bu_cabine = Cabine acoustique (1.1 × 1).
**Commerce et accueil** : co_accueil = Banque d’accueil (2 × 0.85), co_accueil_g = Grande banque d’accueil (3.4 × 0.9), co_caisse = Meuble de caisse (1.8 × 0.8), co_gondole = Gondole double (2 × 0.9), co_gondole_m = Rayon mural (2 × 0.5), co_vitrine = Vitrine d’exposition (1.2 × 0.5), co_vitrine_f = Vitrine réfrigérée (2 × 0.9), co_frigo = Armoire froide vitrée (1.3 × 0.7), co_portant = Portant à vêtements (1.5 × 0.5), co_cabine = Cabine d’essayage (1.1 × 1.1), co_mannequin = Mannequin (0.45 × 0.4), co_attente = Banquette d’attente (2 × 0.65).
**Rangement, buanderie, atelier** : ra_ll = Lave-linge (0.6 × 0.6), ra_sl = Sèche-linge (0.6 × 0.6), ra_ballon = Chauffe-eau vertical (0.57 × 0.57), ra_ballon_s = Chauffe-eau sur socle (0.65 × 0.65), ra_chaudiere = Chaudière murale au gaz (0.44 × 0.35), ra_chaud_sol = Chaudière au sol (0.6 × 0.7), ra_etagere = Étagère de stockage (1 × 0.45), ra_palettier = Palettier (2.8 × 1.1), ra_etabli = Établi et outils (1.8 × 0.7), ra_poubelle = Bac à déchets (0.58 × 0.72), ra_poubelle_g = Conteneur 660 litres (1.36 × 0.77), ra_cuve = Cuve à fioul ou à eau (1.1 × 1.1), ra_congel = Congélateur coffre (1.1 × 0.7).
**Loisirs et sport** : lo_billard = Billard (2.54 × 1.42), lo_ping = Table de ping-pong (2.74 × 1.52), lo_baby = Baby-foot (1.45 × 0.75), lo_arcade = Borne d’arcade (0.68 × 0.75), lo_tapis = Tapis de course (1.8 × 0.8), lo_velo = Vélo d’appartement (1.1 × 0.55), lo_muscu = Banc de musculation (1.7 × 1.4), lo_cine = Rangée de fauteuils de cinéma (2.8 × 0.95).
**Décoration et séparation** : de_tapis = Tapis (2.4 × 1.7), de_tapis_r = Tapis rond (2 × 2), de_plante = Plante verte (0.6 × 0.6), de_plante_g = Grande plante (0.9 × 0.9), de_plante_p = Petite plante (0.28 × 0.28), de_lampadaire = Lampadaire (0.45 × 0.45), de_lampe = Lampe à poser (0.28 × 0.28), de_suspension = Suspension (0.45 × 0.45), de_boule = Suspension boule (0.4 × 0.4), de_lustre = Lustre (0.8 × 0.8), de_tableau = Tableau (0.9 × 0.03), de_rideaux = Rideaux (1.8 × 0.14), de_paravent = Paravent (1.6 × 0.3), de_verriere = Verrière d’atelier (3 × 0.06), de_vitree = Cloison vitrée (3 × 0.06), de_aquarium = Aquarium (1.2 × 0.5).
**Jardin et abords** : ja_chene = Grand arbre (6 × 6), ja_fruitier = Arbre fruitier (3.5 × 3.5), ja_erable = Érable rouge (4 × 4), ja_cerisier = Cerisier en fleurs (3.8 × 3.8), ja_sapin = Sapin (3 × 3), ja_cypres = Cyprès (0.9 × 0.9), ja_palmier = Palmier (3.5 × 3.5), ja_olivier = Olivier (3 × 3), ja_buisson = Buisson (1 × 1), ja_haie = Haie taillée (4 × 0.6), ja_massif = Massif de fleurs (2 × 1.4), ja_lavande = Massif de lavande (2 × 1), ja_jardiniere = Jardinière (1.2 × 0.4), ja_potager = Carré potager (1.5 × 1), ja_piscine = Piscine rectangulaire (8 × 4), ja_nage = Couloir de nage (12 × 2.5), ja_piscine_r = Piscine ronde (5 × 5), ja_piscine_h = Piscine hors-sol (4.5 × 4.5), ja_bassin = Bassin et jet d’eau (3 × 2.2), ja_table = Table de jardin et chaises (2 × 1), ja_salon = Salon de jardin (2.1 × 0.85), ja_transat = Chaise longue (0.68 × 1.9), ja_parasol = Parasol (3 × 3), ja_parasol_c = Parasol carré (3 × 3), ja_barbecue = Barbecue (0.9 × 0.55), ja_four = Four à pizza (1.1 × 1.1), ja_brasero = Brasero (0.7 × 0.7), ja_banc = Banc de jardin (1.5 × 0.5), ja_balancoire = Balançoire (3 × 1.8), ja_trampoline = Trampoline (3.05 × 3.05), ja_toboggan = Tour et toboggan (0.9 × 3.2), ja_niche = Niche du chien (0.8 × 0.95), ja_poules = Poulailler (2.2 × 1), ja_ruche = Ruche (0.5 × 0.5), ja_rocher = Rocher (1 × 0.8), ja_borne = Borne lumineuse (0.14 × 0.14), ja_recup = Récupérateur d’eau de pluie (0.8 × 0.8), ja_muret = Muret en pierre (3 × 0.3), ja_cloture = Clôture en bois (4 × 0.08), ja_grillage = Grillage rigide (4 × 0.06), ja_portail = Portail battant (3.5 × 0.1), ja_portail_p = Portail coulissant plein (4 × 0.1), ja_portillon = Portillon (1 × 0.08).
**Véhicules** : ve_citadine = Citadine (4 × 1.74), ve_berline = Berline (4.7 × 1.85), ve_suv = SUV (4.65 × 1.9), ve_util = Utilitaire (5.3 × 2), ve_velo = Vélo (1.8 × 0.6), ve_moto = Moto (2.15 × 0.75).
**Accessibilité et secours** : ac_barre = Barre d’appui (0.6 × 0.08), ac_barre_c = Barre d’appui coudée (0.6 × 0.08), ac_rampe = Rampe d’accès (4 × 1.2), ac_ascenseur = Ascenseur (1.7 × 1.7), ac_monte = Monte-escalier (1.2 × 0.65), ac_lit = Lit médicalisé (0.96 × 2.1), ac_fauteuil = Fauteuil roulant (0.66 × 1.05), ac_wc = WC rehaussé avec barres (0.9 × 0.75), ac_extincteur = Extincteur (0.18 × 0.18).

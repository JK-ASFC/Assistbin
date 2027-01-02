/* Les espaces du site : chacun ne montre que ses onglets. Le bandeau n'affiche jamais les onglets des autres.
   Une page commune (plan, budget, normes) reste dans l'espace où l'on se trouve. */
export const ONGLETS={plan:['Plan','plan'],archi:['Architecte','ruler'],video:['Vidéo','video'],alarme:['Alarme','alarme'],elec:['Électricité','elec'],electro:['Électronique','elecn'],cinema:['Cinéma','cinema'],reso:['Prises réseau','topo'],audio:['Implantation','ecran'],ha:['Domotique','ha'],fluide:['Fluides et gaz','fluide'],systemd:['Système D','dtool'],isol:['Isolation','isol'],bati:['Bâti','bati'],normes:['Normes','normes'],budget:['Budget','budget']};
export const ESP={
batiment:{n:'Bâtiment',ic:'plan',c:'e-batiment',t:'Dessinez la maison, l’immeuble ou les bureaux',d:'Murs, toit, terrasse, véranda et balcon, puis l’électricité, l’eau, le gaz, le chauffage et l’isolation.',on:['plan','archi','elec','reso','fluide','isol','bati','ha','normes','budget'],
 a:[['plan','Le plan en 2D et en 3D','Pièces, murs, ouvertures, escaliers, toiture et mobilier. Tout ce que vous posez existe aussi en volume.'],['archi','Le travail d’architecte','Programme, faisabilité, permis, dangers entre métiers, simulations et matériaux.'],['elec','Électricité','Prises, éclairage, circuits, tableau et contrôle NF C 15-100.'],['reso','Prises réseau et Wi-Fi','Prises, bornes et baie posées dans les pièces, avec la longueur de chaque câble.'],['fluide','Fluides et gaz','Eau, évacuations, chauffage, climatisation, ventilation et gaz.'],['isol','Isolation','Épaisseurs, matériaux, ponts thermiques et condensation.'],['bati','Bâti','Structure, escaliers, cloisons, peinture, cuisine et salle de bains.'],['ha','Domotique','Capteurs, scénarios et simulateur Home Assistant.']]},
securite:{n:'Sécurité',ic:'alarme',c:'e-securite',t:'Protégez la maison, le commerce ou le site',d:'Caméras avec leur champ de vision, alarme anti-intrusion, incendie et contrôle d’accès, posés sur le plan.',on:['video','alarme','plan','normes','budget'],
 a:[['video','Vidéosurveillance','Caméras, champs de vision, zones cachées, enregistreur, stockage et affiche obligatoire.'],['alarme','Alarme et accès','Détecteurs, sirènes, zones, clavier, contrôle d’accès et détection incendie.'],['plan','Le plan des lieux','Les pièces et les ouvertures à protéger. Dessinez-les ou importez un plan.']]},
audiovisuel:{n:'Audiovisuel',ic:'cinema',c:'e-audiovisuel',t:'Réglez l’image et le son',d:'Home cinéma, salle de réunion, multiroom et diffusion : écran, enceintes et câbles.',on:['cinema','audio','plan','normes','budget'],
 a:[['cinema','Image et son','Écran, projecteur, enceintes, Dolby Atmos, acoustique et câblage HDMI.'],['audio','Sur le plan','Écrans, enceintes, micros, régie et projecteurs posés dans vos pièces, avec le plan des câbles.'],['plan','Le plan des lieux','La pièce où se trouve votre installation, avec ses vraies dimensions.']]},
atelier:{n:'Atelier',ic:'elecn',c:'e-atelier',t:'Fabriquez vos propres appareils',d:'Cartes électroniques, montages et récupération.',on:['electro','systemd','budget'],
 a:[['electro','Électronique','Schéma, simulation, circuit imprimé et dossier de fabrication.'],['systemd','Système D','Faites avec ce que vous avez déjà.']]}};
/* le réseau (schémas, baie, téléphonie) a son propre site */
export const CABLUR='https://jk-asfc.github.io/cablur/';
export const PRINC=['batiment','securite','audiovisuel'];
const K='architor.espace';let cur=null;try{cur=localStorage.getItem(K)}catch{}if(!Object.hasOwn(ESP,cur||''))cur=null;
export const espace=()=>cur;
export function entrer(k){if(!Object.hasOwn(ESP,k))return;cur=k;try{localStorage.setItem(K,k)}catch{}}
/* espace d'une page : celui où l'on est s'il la contient, sinon le premier qui la contient */
export function suivre(p){if(Object.hasOwn(ESP,p))entrer(p);else if(!(cur&&ESP[cur].on.includes(p))){const k=Object.keys(ESP).find(k=>ESP[k].on.includes(p));if(k)entrer(k);else if(!cur)cur='batiment'}return cur}

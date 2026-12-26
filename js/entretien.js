/* Entretien de toute la maison : seuls les gestes utiles au projet sont proposés. m = tous les n mois, s = mois conseillé */
import {S} from './store.js';import {T} from './plan.js';
const has=(...t)=>S.p.items.some(i=>t.includes(i.type)),tr=k=>S.p.items.some(i=>T[i.type][3]===k),eau=['f_evier','f_lav','f_douche','f_bain','f_wc','f_arr'];
export const TOUT=[
  ['id','Tester les interrupteurs différentiels',6,3,'Le bouton T doit couper le courant.',()=>has('tableau')||tr('elec'),'Électricité'],
  ['serrage','Contrôler le tableau : traces de chaleur, étiquettes',12,9,'À l’œil, capot fermé. Resserrage par un électricien.',()=>has('tableau'),'Électricité'],
  ['fumee','Tester les détecteurs de fumée',1,1,'Appui sur le bouton, puis dépoussiérage.',()=>true,'Sécurité'],
  ['alarme','Essayer l’alarme et les sirènes',6,4,'Prévenez les voisins, notez les piles faibles.',()=>tr('alarme'),'Sécurité'],
  ['cam','Nettoyer les caméras et relire une séquence de nuit',6,5,'Optiques, toiles d’araignée, heure, disque.',()=>has('cam','sonnette'),'Sécurité'],
  ['ecs','Manœuvrer le groupe de sécurité du chauffe-eau',1,1,'Un quart de tour, l’eau doit couler puis s’arrêter.',()=>has('chauffe_eau'),'Eau'],
  ['ecsd','Faire détartrer le chauffe-eau',36,9,'Plus souvent si l’eau est très calcaire.',()=>has('chauffe_eau'),'Eau'],
  ['van','Manœuvrer toutes les vannes d’arrêt',6,3,'Une vanne jamais tournée finit bloquée.',()=>has(...eau,'f_van'),'Eau'],
  ['siph','Nettoyer les siphons et la bonde de douche',6,2,'Évite odeurs et bouchons.',()=>has('f_evier','f_lav','f_douche','f_bain'),'Eau'],
  ['ext','Vidanger le robinet extérieur avant le gel',12,11,'Fermer à l’intérieur, ouvrir dehors.',()=>has('f_ext'),'Eau'],
  ['pluie','Nettoyer le filtre et la cuve de pluie',6,11,'Et vérifier la disconnexion avec l’eau potable.',()=>has('f_cuve'),'Eau'],
  ['vmc','Dépoussiérer bouches et entrées d’air',3,2,'Une feuille de papier doit tenir contre la bouche.',()=>has('vmc','f_bou','f_ea'),'Air'],
  ['vmcg','Contrôler le caisson de ventilation',36,6,'Moteur, gaines et fixation.',()=>has('vmc'),'Air'],
  ['clim','Nettoyer les filtres des climatiseurs',2,5,'À l’eau tiède, bien sécher.',()=>has('f_ui'),'Air'],
  ['pac','Faire entretenir la pompe à chaleur ou la climatisation',24,9,'Par un professionnel : obligatoire tous les deux ans entre 4 et 70 kW.',()=>has('pac','f_ue'),'Chauffage'],
  ['purge','Purger les radiateurs et contrôler la pression',12,10,'Avant la saison de chauffe.',()=>has('f_rad','f_col'),'Chauffage'],
  ['radel','Dépoussiérer les radiateurs électriques',12,10,'Évite l’odeur de brûlé au premier froid.',()=>has('radiateur'),'Chauffage'],
  ['borne','Contrôler la borne et son câble',12,3,'Prise, traces de chaleur, essai du différentiel.',()=>has('borne'),'Électricité'],
  ['volet','Nettoyer et essayer les volets et le portail',12,4,'Coulisses propres, arrêt sur obstacle.',()=>has('volet','portail'),'Bâti'],
  ['goutt','Nettoyer les gouttières et regarder la toiture',12,11,'Depuis le sol ou avec un professionnel.',()=>true,'Bâti'],
  ['joints','Vérifier les joints de douche et de baignoire',12,1,'Un joint noirci ou décollé laisse passer l’eau.',()=>has('f_douche','f_bain'),'Bâti'],
  ['baie','Dépoussiérer la baie et essayer l’onduleur',6,6,'Couper le secteur une minute, tout doit tenir.',()=>has('baie'),'Réseau'],
  ['sauv','Essayer une restauration de sauvegarde',6,1,'Une sauvegarde jamais relue n’en est pas une.',()=>has('baie','hub','nvr'),'Réseau'],
  ['maj','Mettre à jour box, caméras et domotique',3,2,'Après une sauvegarde.',()=>tr('ha')||tr('video')||has('baie'),'Réseau'],
  ['piles','Changer les piles des capteurs',18,1,'Tous le même jour, c’est plus simple.',()=>has('temp','presence','ouverture','mouvement','serrure','vanne'),'Domotique']];
export const tous=m=>m===1?'mois':m===12?'an':m%12===0?m/12+' ans':m+' mois';
export function gestes(){return TOUT.filter(g=>g[5]()).map(([id,t,m,s,w,,k])=>({id,t,m,s,w,k,q:tous(m)}))}
/* prochaine date : d'après le dernier geste noté, sinon le mois conseillé */
export function prochaine(g,fait,now=new Date()){if(fait){const d=new Date(fait+'T12:00');d.setMonth(d.getMonth()+g.m);return d}const d=new Date(now.getFullYear(),g.s-1,g.m===1?5:10,12);while(d<now)d.setMonth(d.getMonth()+Math.min(g.m,12));return d}

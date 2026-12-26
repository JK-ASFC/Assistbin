/* Que me manque-t-il ? Rassemble les contrôles de tous les métiers retenus. g : 0 bloquant, 1 important, 2 confort */
import {S} from './store.js';import {active} from './metiers.js';import {OUT,items,structs,T} from './plan.js';import {rooms,rname,panel,coverage,alarmScore,normCheck,videoStats} from './logic.js';import {evaluate} from './pages/normes.js';import * as FP from './fluplan.js';import {plural} from './util.js';import {score} from './cam.js';
const safe=(f,d=[])=>{try{return f()}catch(e){console.error(e);return d}};
export const drawn=()=>rooms().some(r=>!OUT(r.type));
export function manque(){const o=[],a=(g,k,t,s,h,b)=>o.push({g,k,t,s:s||'',h,b});const R=rooms().filter(r=>!OUT(r.type)),L=S.p.levels;
  if(!R.length){a(0,'plan','Aucune pièce dessinée','Tout le reste en dépend.','#/plan','Dessiner');return o}
  if(!L.some(l=>l.openings.some(x=>x.type==='entree')))a(1,'plan','Aucune porte d’entrée','La sonnette, l’alarme et l’éclairage s’en servent.','#/plan','La poser');
  if(!L.some(l=>l.openings.some(x=>/fenetre|baie/.test(x.type))))a(1,'plan','Aucune fenêtre','Il en faut pour l’alarme, le chauffage et la ventilation.','#/plan','Les poser');
  if(S.p.nord==null)a(2,'plan','Orientation inconnue','Indiquez le nord pour le soleil, la climatisation et les contre-jours.','#/plan','La régler');
  if(!S.p.terrain&&active('video')&&items('video').length)a(2,'plan','Limite du terrain non tracée','Elle vérifie que les caméras ne filment pas la rue.','#/plan','La tracer');
  for(const r of R){const st=structs(r.l);if(r.type==='sdb'&&!st.some(e=>/douche|baignoire/.test(e.k)))a(1,'plan',`${rname(r)} : ni douche ni baignoire`,'Les volumes électriques ne peuvent pas être contrôlés.','#/plan','La placer')}
  if(L.length>1&&!L.some(l=>structs(l).some(e=>/^esc_/.test(e.k))))a(1,'plan','Deux niveaux sans escalier','','#/plan','Le dessiner');
  const vide=(k,n)=>active(k)&&!items(k).length&&(a(1,k,`${n} : rien de prévu`,'Demandez une proposition, ou retirez ce métier du projet.','#/'+k,'Proposer'),true);
  if(active('video')&&!vide('video','Vidéosurveillance'))safe(()=>{const c=coverage(L[0]).filter(q=>!q.by.length);if(c.length)a(1,'video',`${plural(c.length,'ouverture')} hors de vue des caméras`,'Au rez-de-chaussée.','#/video','Voir');const v=videoStats();if(v.n&&!Object.keys(S.p.extra).some(k=>/^nvr/.test(k)&&S.p.extra[k])&&!items('video').some(i=>i.type==='nvr'))a(1,'video','Pas d’enregistreur','Sans lui, aucune image n’est gardée.','#/video','Choisir')});
  if(active('alarme')&&!vide('alarme','Alarme'))safe(()=>{for(const [t,n]of[['centrale','Pas de centrale'],['clavier','Pas de clavier'],['sirene_int','Pas de sirène intérieure']])if(!items('alarme').some(i=>i.type===t))a(t==='centrale'?0:2,'alarme',n,'','#/alarme','Ajouter')});
  if(active('elec')&&!vide('elec','Électricité'))safe(()=>{if(!S.p.items.some(i=>i.type==='tableau'))a(0,'elec','Pas de tableau électrique sur le plan','Les longueurs de câble en dépendent.','#/elec','Le poser');if(!S.p.elec.spd)a(2,'elec','Parafoudre non prévu','Vérifiez s’il est obligatoire dans votre zone.','#/elec/tableau','Vérifier')});
  if(active('rack')&&!S.p.racks.length)a(2,'rack','Pas de baie réseau','Utile dès que plusieurs câbles réseau arrivent au même endroit.','#/rack','En créer une');
  if(active('cinema')&&!S.p.cinema)a(2,'cinema','Home cinéma non configuré','','#/cinema','Le configurer');
  if(active('ha')&&!vide('ha','Domotique')&&!items('ha').some(i=>i.type==='hub'))a(1,'ha','Pas de serveur domotique','','#/ha','L’ajouter');
  if(active('fluide')&&!vide('fluide','Fluides'))safe(()=>FP.checks().filter(c=>c.st!==1&&c.st!==true).forEach(c=>a(c.st===0?1:2,'fluide',c.t,c.s,'#/fluide','Voir')));
  safe(()=>evaluate().filter(x=>x.st===0).forEach(x=>a(x.r[1]==='Loi'?0:1,'normes',x.r[2],x.msg,'#/normes','Corriger')));
  return o.sort((x,y)=>x.g-y.g)}
/* avancement des cinq étapes du parcours */
export function etapes(){const R=rooms().filter(r=>!OUT(r.type)),M=['video','alarme','elec','ha','fluide'].filter(active),eq=M.filter(k=>items(k).length),mq=R.length?manque():[],k0=mq.filter(x=>x.g===0).length,d=S.p.done;
  return[{k:'plan',t:'Dessiner',ok:R.length>0&&S.p.levels.some(l=>l.openings.length>0),p:R.length?plural(R.length,'pièce')+', '+plural(S.p.levels.reduce((s,l)=>s+l.openings.length,0),'ouverture'):'Tracez une première pièce, ou importez un plan.'},{k:'equiper',t:'Équiper',ok:M.length?eq.length===M.length:R.length>0,p:M.length?`${eq.length} métier${eq.length>1?'s':''} sur ${M.length} équipé${eq.length>1?'s':''}`:'Aucun équipement à placer'},{k:'verifier',t:'Vérifier',ok:R.length>0&&k0===0,p:R.length?(k0?plural(k0,'point bloquant','points bloquants'):'Aucun point bloquant'):'Après le plan'},{k:'chiffrer',t:'Chiffrer',ok:!!d['p.chiffrer'],p:'Prix par métier, modifiables'},{k:'imprimer',t:'Imprimer',ok:!!d['p.imprimer'],p:'Plans, listes et contrôles en un seul PDF'}]}

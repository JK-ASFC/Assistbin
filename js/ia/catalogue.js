/* Listes données aux IA, tirées des vrais catalogues du site : un modèle ajouté au site est aussitôt connu ici. */
import {ROOMS,OPEN,T} from '../plan.js';import {ST} from '../struct.js';import {MOD3,FAM} from '../modeles.js';import {COUV} from '../toits.js';import {FACS,SOLS} from '../finitions.js';import {EQ,LI,FA} from '../topo/catalogue.js';
const ANCIEN='plan_trav ilot frigo evier table canape fauteuil meuble_tv armoire bureau lit2 lit1 baignoire douche lavabo wc voiture arbre haie piscine'.split(' '),m=v=>String(Math.round(v)/100),L=(O,f=e=>e[0])=>Object.entries(O).map(([k,e])=>[k,f(e)]);
export function catalogue(){return{pieces:L(ROOMS),ouvertures:L(OPEN),couvertures:L(COUV),facades:L(FACS),sols:L(SOLS),
 meubles:Object.entries(ST).filter(([k])=>!ANCIEN.includes(k)).map(([k,d])=>[k,d[0],MOD3[k]?FAM[MOD3[k][1]]:'Structure et escaliers',d[4]?`${m(d[3])} × ${m(d[4])}`:'']),
 equipements:Object.entries(T).filter(([k])=>k!=='reso_eq').map(([k,d])=>[k,d[0],{video:'Vidéosurveillance',alarme:'Alarme',elec:'Électricité',ha:'Domotique',fluide:'Fluides',audio:'Audiovisuel',commun:'Commun'}[d[3]]||'']),
 appareils:Object.entries(EQ).filter(([k])=>k!=='txt').map(([k,e])=>[k,e.n,FA[e.fam]?.n||'']),liaisons:Object.entries(LI).map(([k,e])=>[k,e.n])}}

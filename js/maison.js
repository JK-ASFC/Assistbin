/* Du schéma à la maison : pose sur le plan les appareils d'un schéma réseau, ou ceux de la salle de cinéma.
   Rien n'est proposé tant qu'aucune pièce n'est dessinée. */
import {S,snap,changed} from './store.js';import {T,OUT,items} from './plan.js';import {rooms,rname,roomOf} from './logic.js';import {uid,bbox,inPoly,dist,segDist} from './util.js';import {EQ} from './topo/catalogue.js';import {nom,zoneDe} from './topo/modele.js';
export const aMaison=()=>S.p.levels.some(l=>l.rooms.length>0);
const dedans=()=>rooms().filter(r=>!OUT(r.type));
/* appareil du schéma vers appareil du plan ; 'rack' va dans la baie, '' n'a pas de place dans une maison */
const K={cam:'cam',interph:'sonnette',ap:'wifi',apm:'wifi',apo:'wifi',repwifi:'wifi',rj:'rj45',nvr:'nvr',gwiot:'hub',alarme:'centrale',tv:'av_tv',tvpro:'av_dyn',camtv:'av_visio',regie:'av_reg',deco:'av_src',jeu:'av_src',box:'reso_eq',borneve:'borne'};
export function cible(k){if(Object.hasOwn(K,k))return K[k];const f=EQ[k]?.fam;if(k==='txt'||!f||['cloud','logi','mob','spa','fai'].includes(f)||['net','pc','perso','equipe','visiteur','nomade','lap','tel_m','tab','montre'].includes(k))return k==='pc'?'rj45':'';if(['lan','wan','secu','srv','sto','opt','ener'].includes(f))return'rack';return'reso_eq'}
const plat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* la pièce dont le nom revient dans le nom, l'emplacement ou la zone de l'appareil */
export function devinePiece(F,n){const t=' '+plat([n.site,n.name,zoneDe(F,n)].join(' ')).replace(/[^a-z0-9]+/g,' ')+' ',L=dedans().map(r=>({r,q:plat(rname(r)).replace(/[^a-z0-9]+/g,' ').trim()})),e=L.filter(x=>x.q&&t.includes(' '+x.q+' ')).sort((a,b)=>b.q.length-a.q.length)[0];if(e)return e.r;const m=L.filter(x=>x.q.split(' ').some(w=>w.length>3&&t.includes(' '+w+' ')));return m.length===1?m[0].r:null}
export const pieceTechnique=()=>{const R=dedans(),b=items().find(i=>i.type==='baie');return(b&&roomOf(b)&&R.find(r=>r.id===roomOf(b).id))||['serveur','technique','buanderie','garage','entree','bureau'].map(t=>R.find(r=>r.type===t)).find(Boolean)||R[0]};
/* place libre contre un mur, tournée vers la pièce ; au plafond : une place au milieu */
export function placeLibre(r,type){const l=r.l,b=bbox(r.pts),I=S.p.items.filter(i=>i.lvl===l.id),libre=(p,d)=>I.every(i=>dist(i,p)>d);
  if(['wifi','av_encp'].includes(type)){for(const d of[60,30,0])for(const[u,v]of[[.5,.5],[.35,.35],[.65,.35],[.35,.65],[.65,.65],[.5,.25],[.5,.75],[.25,.5],[.75,.5]]){const p={x:b.x0+(b.x1-b.x0)*u,y:b.y0+(b.y1-b.y0)*v};if(inPoly(r.pts,p.x,p.y)&&libre(p,d))return{...p,rot:0}}}
  for(const d of[55,32,16,0])for(let i=0;i<r.pts.length;i++){const a=r.pts[i],c=r.pts[(i+1)%r.pts.length],L=dist(a,c);if(L<70)continue;const ux=(c.x-a.x)/L,uy=(c.y-a.y)/L;let nx=-uy,ny=ux;if(!inPoly(r.pts,(a.x+c.x)/2+nx*20,(a.y+c.y)/2+ny*20)){nx=-nx;ny=-ny}
    for(let t=40;t<=L-35;t+=30){const m={x:a.x+ux*t,y:a.y+uy*t},p={x:m.x+nx*14,y:m.y+ny*14};if(l.openings.some(o=>Math.hypot(o.x-m.x,o.y-m.y)<o.w/2+18))continue;if(libre(p,d))return{x:Math.round(p.x),y:Math.round(p.y),rot:Math.round(Math.atan2(ny,nx)*180/Math.PI)}}}
  return{x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,rot:0}}
const pose=(type,r,o={})=>{const p=placeLibre(r,type),i={id:uid(),lvl:r.l.id,type,x:p.x,y:p.y,rot:p.rot,h:T[type][2],pid:null,...o};S.p.items.push(i);return i};
export const baie=()=>S.p.items.find(i=>i.type==='baie')||pose('baie',pieceTechnique());
/* ce que l'on peut poser : [noeud, type, pièce proposée] ; un appareil déjà posé est reconnu */
export const aPoser=F=>F.n.map(n=>({n,t:cible(n.k),r:devinePiece(F,n),i:S.p.items.find(i=>i.nid===n.id||n.it&&i.id===n.it)})).map(x=>x.i&&roomOf(x.i)?{...x,r:roomOf(x.i),t:x.i.type}:x).filter(x=>x.t);
/* choix : Map(id du noeud → id de la pièce) */
export function poserSchema(F,choix){snap();const R=dedans();let n=0,rack=0,maj=0;for(const x of aPoser(F)){if(!choix.has(x.n.id))continue;if(x.t==='rack'){baie();rack++;continue}if(x.i&&!choix.get(x.n.id))continue;const r=R.find(r=>r.id===choix.get(x.n.id))||x.r||pieceTechnique();if(x.i){if(x.i.nid)x.i.label=nom(x.n).slice(0,80);if(roomOf(x.i)?.id!==r.id){const p=placeLibre(r,x.i.type);Object.assign(x.i,{x:p.x,y:p.y,rot:p.rot,lvl:r.l.id})}maj++;continue}
    pose(x.t,r,{label:nom(x.n).slice(0,80),nid:x.n.id,...(x.t==='reso_eq'?{eq:x.n.k}:{})});n++}
  if(n&&!S.p.items.some(i=>i.type==='baie'))baie();changed();return{n,rack,maj}}
/* ---------- salle de cinéma vers la pièce ----------
   g : géométrie calculée par la page Cinéma ; le mur de l'écran est celui de la télévision, sinon celui qui a le moins d'ouvertures */
export function murEcran(r){const b=bbox(r.pts),h=b.x1-b.x0>=b.y1-b.y0,E=h?[['x0',{x:b.x0,y:(b.y0+b.y1)/2}],['x1',{x:b.x1,y:(b.y0+b.y1)/2}]]:[['y0',{x:(b.x0+b.x1)/2,y:b.y0}],['y1',{x:(b.x0+b.x1)/2,y:b.y1}]],tv=(r.l.st||[]).find(e=>/tv|TV/.test(e.k)&&inPoly(r.pts,e.x,e.y));
  const note=([k,c])=>tv?dist(tv,c):r.l.openings.filter(o=>segDist(o,k[0]==='x'?{x:c.x,y:b.y0}:{x:b.x0,y:c.y},k[0]==='x'?{x:c.x,y:b.y1}:{x:b.x1,y:c.y}).d<12).reduce((t,o)=>t+o.w,0);return E.sort((a,c)=>note(a)-note(c))[0][0]}
export function poserCinema(r,z,g,im,seul){if(!seul)snap();S.p.items=S.p.items.filter(i=>!i.cine);const b=bbox(r.pts),m=z.mur||murEcran(r),e=(r.l.tExt||20)/2+4,
  /* u : en travers, depuis la gauche quand on regarde l'écran ; v : distance à l'écran, en mètres */
  P=(u,v)=>{u=Math.min(z.W*100-e,Math.max(e,u*100));v=Math.min(z.L*100-e,Math.max(e,v*100));return m==='y0'?{x:b.x0+u,y:b.y0+v}:m==='y1'?{x:b.x1-u,y:b.y1-v}:m==='x0'?{x:b.x0+v,y:b.y1-u}:{x:b.x1-v,y:b.y0+u}},A={y0:90,y1:-90,x0:0,x1:180}[m],
  put=(type,u,v,o={})=>{const p=P(u,v),i={id:uid(),lvl:r.l.id,type,x:Math.round(p.x),y:Math.round(p.y),rot:A,h:T[type][2],pid:null,cine:1,...o};S.p.items.push(i);return i},moi=P(g.cx,g.sy);
  if(!g.sw);else if(!im)put('av_toile',g.cx,0,{label:'Écran',w:Math.round(g.sw*100)});else if(im.kind!=='tv'){put('av_toile',g.cx,0,{label:'Écran',w:Math.round(g.sw*100)});put('av_proj',g.cx,im.kind==='ust'?g.sw*im.t0+.15:Math.min(z.L-.4,Math.max(g.sy+.4,g.sw*(im.t0+im.t1)/2)),{rot:A+180,label:'Projecteur',h:im.kind==='ust'?45:Math.round(z.H*100)-15})}else put('av_tv',g.cx,0,{label:'Écran',w:Math.round(g.sw*100)});
  for(const q of g.sp){const i=put(q[3]==='h'?'av_encp':'av_enc',q[1],q[2],{label:'Enceinte '+q[0]});if(q[3]==='h')i.h=Math.round(z.H*100);else i.rot=Math.round(Math.atan2(moi.y-i.y,moi.x-i.x)*180/Math.PI);if(q[3]==='c')i.h=45}
  g.subs.forEach((q,k)=>put('av_sub',q[0],q[1],{label:'Caisson '+(k+1)}));if(z.sel.ampli!=='')put('av_ampli',Math.min(z.W-.3,g.cx+z.W*.32),.3,{label:'Ampli'});if(seul)return S.p.items.filter(i=>i.cine).length;if(!S.p.items.some(i=>i.type==='baie'))baie();changed();return S.p.items.filter(i=>i.cine).length}
/* propositions automatiques */
export function autoAudio(cine){S.p.items=S.p.items.filter(i=>!(i.auto&&T[i.type][3]==='audio'));if(cine)cine();for(const r of dedans()){if(['cuisine','sdb'].includes(r.type)&&!S.p.items.some(i=>i.type==='av_encp'&&roomOf(i)?.id===r.id))pose('av_encp',r,{auto:1,label:'Enceinte '+rname(r).toLowerCase()});if(r.type==='reunion')for(const t of['av_tv','av_visio','av_mic'])pose(t,r,{auto:1});if(['accueil','hall','boutique'].includes(r.type))pose('av_dyn',r,{auto:1})}if(!S.p.items.some(i=>i.type==='av_ampli'))pose('av_ampli',dedans().find(r=>r.type==='sejour')||pieceTechnique(),{auto:1})}
export function autoReso(){S.p.items=S.p.items.filter(i=>!(i.auto&&i.reso));baie();const L=new Set(S.p.items.filter(i=>i.type==='wifi').map(i=>i.lvl));for(const r of dedans()){if(!L.has(r.l.id)&&/sejour|palier|entree|openspace|hall/.test(r.type)){L.add(r.l.id);pose('wifi',r,{auto:1,reso:1})}const n={sejour:2,bureau:2,chambre:1,openspace:4,reunion:2,accueil:1,boutique:1,cinema:2}[r.type]||0;for(let k=S.p.items.filter(i=>i.type==='rj45'&&roomOf(i)?.id===r.id).length;k<n;k++)pose('rj45',r,{auto:1,reso:1})}}

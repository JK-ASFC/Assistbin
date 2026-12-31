import {points} from './flux.js';
import {$,$$,esc,uid,clamp,ic,icPath,area,center,bbox,inPoly,segDist,dist,rayHit,toast,modal,num,sum,dessus} from './util.js';
import {srcOf,wired,route,powerLegs} from './routes.js';import {S,level,snap,changed,save} from './store.js';
import {C} from './data/catalog.js';
import {ANN,anns,murs,murMap,murStyle,obst,drawAnn,SHOW,addAnn,multiOf,multiMove} from './ann.js';
import {arc,sagitta,V,sync,mid,turn,ST,draw2,newSt,isStair,label2,sizeStair} from './struct.js';

export const ROOMS={sejour:['Séjour','#fbf3dd'],cuisine:['Cuisine','#fde9e1'],chambre:['Chambre','#e6eefb'],sdb:['Salle de bains','#def3f3'],wc:['WC','#e3f2ec'],entree:['Entrée / couloir','#f1f1f4'],bureau:['Bureau','#ebe8fa'],cinema:['Salle cinéma','#e6dff3'],garage:['Garage','#e8ebee'],buanderie:['Buanderie / cellier','#e9f0e2'],technique:['Local technique','#e6e9f3'],openspace:['Bureau partagé','#e3e6f8'],reunion:['Salle de réunion','#efe6f6'],accueil:['Accueil / attente','#f8efdc'],boutique:['Boutique / salle publique','#fbe8e6'],sanitaires:['Sanitaires collectifs','#dcf1ee'],reserve:['Réserve / archives','#ecece4'],hall:['Hall d’immeuble','#f3f0ea'],palier:['Palier / circulation','#f1f1f4'],velos:['Local vélos','#e4f0e4'],dechets:['Local déchets','#e6e6de'],terrasse:['Terrasse / extérieur','#edf5e6'],balcon:['Balcon ou loggia','#eaf0f2'],jardin:['Jardin ou patio','#e2efd6'],veranda:['Véranda','#e4f1f0'],salle:['Salle à manger','#fbeede'],dressing:['Dressing','#ece7f6'],jeux:['Salle de jeux','#fdebf0'],sport:['Salle de sport','#e2edf6'],spa:['Spa ou sauna','#dcf0ee'],atelier:['Atelier','#ece8df'],cave:['Cave','#e3e0da'],combles:['Combles','#efe9e0'],serveur:['Salle serveur','#dfe6f3'],regie:['Régie audiovisuelle','#eae0f3']};
export const OUT=t=>t==='terrasse'||t==='balcon'||t==='jardin';
export const OPEN={porte:['Porte intérieure',80,0,204],entree:['Porte d’entrée',90,0,215],fenetre:['Fenêtre',120,95,215],baie:['Baie vitrée',240,0,215],garage:['Porte de garage',240,0,200]};
export const T={ // types d'éléments posables : libellé, icône, hauteur cm, métier, câble
cam:['Caméra','cam',280,'video','Cat6'],sonnette:['Sonnette vidéo','sonnette',140,'video','Cat6'],nvr:['Enregistreur','nvr',60,'video',null],
centrale:['Centrale','centrale',150,'alarme','Cat6'],clavier:['Clavier','clavier',140,'alarme',null],ouverture:['Contact d’ouverture','ouverture',200,'alarme',null],mouvement:['Détecteur de mouvement','mouvement',220,'alarme',null],mouvement_ext:['Détecteur extérieur','mouvement_ext',110,'alarme',null],sirene_int:['Sirène intérieure','sirene_int',220,'alarme',null],sirene_ext:['Sirène extérieure','sirene_ext',300,'alarme',null],fumee:['Détecteur de fumée','fumee',250,'alarme',null],eau:['Détecteur de fuite','eau',2,'alarme',null],bris:['Bris de vitre','bris',220,'alarme',null],
prise:['Prise 16 A','prise',30,'elec','2.5'],prise_spe:['Prise spécialisée','prise_spe',30,'elec','2.5'],sortie32:['Plaque 32 A','sortie32',30,'elec','6'],lumiere:['Point lumineux','lumiere',250,'elec','1.5'],applique:['Applique','applique',200,'elec','1.5'],inter:['Interrupteur','inter',110,'elec','1.5'],rj45:['Prise RJ45','rj45',30,'elec','Cat6'],volet:['Volet roulant','volet',220,'elec','1.5'],vmc:['VMC','vmc',250,'elec','1.5'],chauffe_eau:['Chauffe-eau','chauffe_eau',120,'elec','2.5'],radiateur:['Radiateur électrique','radiateur',30,'elec','2.5'],borne:['Recharge véhicule','borne',120,'elec','10'],pac:['Pompe à chaleur / clim','pac',30,'elec','2.5'],portail:['Portail / garage motorisé','portail',60,'elec','1.5'],machine:['Machine ou départ','machine',90,'elec','6'],
hub:['Serveur Home Assistant','hub',100,'ha','Cat6'],coordinateur:['Antenne Zigbee / Thread','coordinateur',180,'ha',null],wifi:['Borne Wi-Fi','wifi',250,'ha','Cat6'],temp:['Température','temp',150,'ha',null],presence:['Présence','presence',210,'ha',null],relais:['Relais lumière','relais',110,'ha',null],volet_co:['Commande de volet','volet_co',110,'ha',null],ampoule:['Ampoule connectée','ampoule',240,'ha',null],vanne:['Vanne / pilote chauffage','vanne',50,'ha',null],prise_co:['Prise connectée','prise_co',30,'ha',null],compteur:['Suivi d’énergie','compteur',150,'ha',null],serrure:['Serrure connectée','serrure',105,'ha',null],voix:['Assistant vocal','voix',100,'ha',null],
f_arr:['Arrivée d’eau','compteur',40,'fluide',null],f_van:['Vanne d’arrêt','vanne',50,'fluide',null],f_nour:['Nourrice','nourrice',50,'fluide',null],f_evier:['Évier','eau',60,'fluide',null],f_lav:['Lavabo','eau',60,'fluide',null],f_douche:['Douche','douche',110,'fluide',null],f_bain:['Baignoire','bain',70,'fluide',null],f_wc:['WC','wc',20,'fluide',null],f_ll:['Arrivée lave-linge','machine_eau',75,'fluide',null],f_lv:['Arrivée lave-vaisselle','machine_eau',60,'fluide',null],f_ext:['Robinet extérieur','robinet',60,'fluide',null],f_chute:['Chute d’évacuation','tremie_ronde',0,'fluide',null],f_col:['Collecteur de chauffage','nourrice',60,'fluide',null],f_rad:['Radiateur à eau','radiateur',15,'fluide',null],f_ui:['Unité intérieure de clim','clim_int',220,'fluide',null],f_ue:['Unité extérieure','pac',30,'fluide',null],f_bou:['Bouche d’extraction','bouche',240,'fluide',null],f_ea:['Entrée d’air','entree_air',215,'fluide',null],f_cuve:['Cuve d’eau de pluie','cuve',0,'fluide',null],
av_tv:['Écran ou téléviseur','ecran',110,'audio','Cat6'],av_proj:['Vidéoprojecteur','projo',235,'audio','Cat6'],av_toile:['Écran de projection','toile',110,'audio',null],av_ampli:['Amplificateur audio et vidéo','ampli',45,'audio','Cat6'],av_enc:['Enceinte','enceinte',100,'audio','HP'],av_encp:['Enceinte de plafond','haut_pl',250,'audio','HP'],av_sub:['Caisson de basses','caisson',0,'audio','HP'],av_src:['Lecteur, box TV ou console','baie',50,'audio','Cat6'],av_mic:['Micro','voix',75,'audio','Cat6'],av_visio:['Caméra de visioconférence','cam',130,'audio','Cat6'],av_dyn:['Affichage dynamique','ecran',150,'audio','Cat6'],av_reg:['Régie son et lumière','regie',90,'audio','Cat6'],av_spot:['Projecteur de scène','spot',300,'audio','DMX'],
reso_eq:['Équipement réseau','topo',35,'reso','Cat6'],
tableau:['Tableau électrique','tableau',140,'commun',null],baie:['Baie / coffret réseau','baie',100,'commun',null],passage:['Passage entre étages','passage',100,'commun',null]};
const ICO={nvr:'baie',coordinateur:'wifi',volet_co:'volet'};
export const tIcon=t=>ICO[t]||T[t][1];
/* groupes de caméras : libellé et couleur */
export const GRP={facade:['Façade','#2553c9'],acces:['Accès','#b4531f'],jardin:['Jardin','#16803f'],inter:['Intérieur','#6a3fa3']};
export const COL={video:'#0b7a80',alarme:'#c42d52',elec:'#b97a00',ha:'#16803f',commun:'#17263c',cinema:'#6a3fa3',rack:'#2553c9',fluide:'#0a6fb0',audio:'#6a3fa3',reso:'#2553c9'};

/* ---------- lecture du plan ---------- */
export const isIn=(l,x,y)=>l.rooms.some(r=>!OUT(r.type)&&inPoly(r.pts,x,y));
export const roomAt=(l,x,y)=>l.rooms.find(r=>inPoly(r.pts,x,y));
export const lvlOf=i=>S.p.levels.find(l=>l.id===i.lvl)||S.p.levels[0];
export function segs(l){const o=[];for(const r of l.rooms){if(OUT(r.type)||r.nw)continue;const cv=r.arc?.some(Boolean);r.pts.forEach((a,i)=>o.push({a,b:r.pts[(i+1)%r.pts.length],room:r,curve:cv&&!V(r).some(v=>Math.hypot(v.x-a.x,v.y-a.y)<1&&V(r).some(q=>Math.hypot(q.x-r.pts[(i+1)%r.pts.length].x,q.y-r.pts[(i+1)%r.pts.length].y)<1))}))}for(const w of l.walls){const q=arc(w.a,w.b,w.arc);for(let i=0;i<q.length-1;i++)o.push({a:q[i],b:q[i+1],wall:w,curve:q.length>2})}return o}
export const TX=l=>l.tExt||20,TI=l=>l.tInt||10;
/* murs réels : chaque pan une seule fois, coupé aux angles des pièces voisines, avec son épaisseur */
export function walls(l){const src=segs(l),pts=l.rooms.filter(r=>!OUT(r.type)).flatMap(r=>r.pts),seen=new Set(),o=[];
  for(const s of src){const L=dist(s.a,s.b);if(L<.5)continue;const ts=[0,1];if(!s.curve)for(const p of pts){const h=segDist(p,s.a,s.b);if(h.d<2&&h.t*L>3&&(1-h.t)*L>3)ts.push(h.t)}ts.sort((a,b)=>a-b);
    for(let i=0;i<ts.length-1;i++){if(ts[i+1]-ts[i]<1e-4)continue;const A={x:s.a.x+(s.b.x-s.a.x)*ts[i],y:s.a.y+(s.b.y-s.a.y)*ts[i]},B={x:s.a.x+(s.b.x-s.a.x)*ts[i+1],y:s.a.y+(s.b.y-s.a.y)*ts[i+1]};const k=[A,B].map(p=>Math.round(p.x/3)+','+Math.round(p.y/3)).sort().join('|');if(seen.has(k))continue;seen.add(k);
      let ext=false;if(!s.wall){const n=dist(A,B)||1,nx=-(B.y-A.y)/n*16,ny=(B.x-A.x)/n*16,mx=(A.x+B.x)/2,my=(A.y+B.y)/2;ext=isIn(l,mx+nx,my+ny)!==isIn(l,mx-nx,my-ny)}o.push({a:A,b:B,t:s.wall?(s.wall.t||TI(l)):ext?TX(l):TI(l),ext,curve:s.curve,wall:s.wall,room:s.room})}}return o}
export const wallT=(l,o,W=walls(l))=>{let b=null;for(const s of W){const h=segDist(o,s.a,s.b);if(!b||h.d<b.d-.5||(Math.abs(h.d-b.d)<.5&&s.t>b.t))b={d:h.d,t:s.t}}return b&&b.d<25?b.t:TX(l)};
export const structs=l=>l.st||(l.st=[]);
export function sides(l,o,d=35){const n={x:-Math.sin(o.rot*Math.PI/180),y:Math.cos(o.rot*Math.PI/180)};return[[o.x+n.x*d,o.y+n.y*d],[o.x-n.x*d,o.y-n.y*d]]}
/* ouverture extérieure : un seul côté donne dans une pièce. renvoie {n: normale vers l'extérieur, room} */
export function outer(l,o){const s=sides(l,o),i=s.map(p=>isIn(l,...p));if(i[0]===i[1])return null;const k=i[0]?1:0;return{n:{x:(s[k][0]-o.x)/35,y:(s[k][1]-o.y)/35},room:roomAt(l,...s[1-k])}}
export function snapWall(l,x,y,max=60){let b=null;for(const s of segs(l)){const h=segDist({x,y},s.a,s.b);if(h.d<max&&(!b||h.d<b.d))b={...h,s,rot:Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x)*180/Math.PI}}return b}
export const items=(trade,l)=>S.p.items.filter(i=>(!l||i.lvl===l.id)&&(trade?T[i.type][3]===trade:true));
export function addItem(type,x,y,o={},l=level()){const i={id:uid(),lvl:l.id,type,x:Math.round(x),y:Math.round(y),rot:0,h:T[type][2],pid:S.p.sel[type]||null,...o};S.p.items.push(i);return i}

/* ---------- câblage ---------- */
export const origin=i=>srcOf(i);
/* longueur à acheter : trajet réel le long des murs, 10 % de marge et 1,5 m de mou */
export function cable(i){const kind=wired(i);if(!kind)return null;const r=route(i);return r?{kind,len:Math.ceil(r.m*1.1+1.5),o:r.o,r}:{kind,len:0}}

/* ---------- vision des caméras ---------- */
export const lensName=i=>{const p=C[i.pid];if(!p||!i.fov)return'';const l=!i.libre&&p.lens?.find(x=>x[1]===i.fov);return l?l[0]:p.vf&&!i.libre?`réglée à ${i.fov}°`:`champ ${i.fov}°`};
export function camSpec(i){const p=C[i.pid]||{res:2560,fov:90,ir:30};return{res:(!i.libre&&i.fov&&p.lens?.find(x=>x[1]===i.fov)?.[2])||p.res||2560,fov:i.fov?(p.vf&&!i.libre?clamp(i.fov,p.vf[0],p.vf[1]):i.fov):p.fov||90,ir:p.ir||10}}
export function fovPoly(l,i,max,sg=segs(l)){if(i.mask&&S.p.terrain)sg=sg.concat(tseg());{const o=obst(l,i);if(o.length)sg=sg.concat(o)}const{fov}=camSpec(i),n=Math.max(12,Math.ceil(fov/3)),pts=[];
  for(let k=0;k<=n;k++){const a=(i.rot-fov/2+fov*k/n)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);let t=max;for(const s of sg){const h=rayHit(i.x,i.y,dx,dy,s);if(h<t)t=h}pts.push({x:i.x+dx*t,y:i.y+dy*t})}return pts}
/* limite du terrain et vie privée */
const tseg=()=>(S.p.terrain||[]).map((a,i,t)=>({a,b:t[(i+1)%t.length]}));
export const drawTerrain=k=>S.p.terrain?`<polygon points="${P(S.p.terrain)}" fill="none" stroke="#8a4b2d" stroke-width="${2.4*k}" stroke-dasharray="${16*k} ${5*k} ${3*k} ${5*k}" pointer-events="none"/>`:'';
/* surface filmée hors du terrain, en m² : là où une personne reste reconnaissable */
export function outside(i){const t=S.p.terrain;if(!t||i.mask||!inPoly(t,i.x,i.y))return 0;const p=fovPoly(lvlOf(i),i,Math.min(reach(i,125),camSpec(i).ir*100));let s=0;for(let k=0;k<p.length-1;k++){const m={x:(p[k].x+p[k+1].x)/2,y:(p[k].y+p[k+1].y)/2},A=Math.abs((p[k].x-i.x)*(p[k+1].y-i.y)-(p[k].y-i.y)*(p[k+1].x-i.x))/2/1e4;for(let j=0;j<20;j++){const u=(j+.5)/20;if(!inPoly(t,i.x+(m.x-i.x)*u,i.y+(m.y-i.y)*u))s+=A*((j+1)**2-j**2)/400}}return s}
export const drawNorth=(x,y,k)=>S.p.nord==null?'':`<g transform="translate(${x} ${y}) rotate(${S.p.nord}) scale(${k})" pointer-events="none"><circle r="20" fill="#fff" stroke="#17263c" stroke-width="1.4"/><path d="M0 -15L5 6L0 2L-5 6Z" fill="#c42d52"/><text y="-22" text-anchor="middle" font-size="12" class="dim2">N</text></g>`;
export function drawDims(l,k){return walls(l).filter(w=>!w.curve&&dist(w.a,w.b)>60).map(w=>{const L=dist(w.a,w.b),nx=-(w.b.y-w.a.y)/L,ny=(w.b.x-w.a.x)/L,mx=(w.a.x+w.b.x)/2,my=(w.a.y+w.b.y)/2,s=isIn(l,mx+nx*30,my+ny*30)?-1:1,o=w.t/2+(w.ext?13:9)*k;let g=Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)*180/Math.PI;if(g>91||g<-89)g+=180;return`<text transform="translate(${(mx+nx*s*o).toFixed(1)} ${(my+ny*s*o).toFixed(1)}) rotate(${g.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="${10.5*k}" class="dim" pointer-events="none">${num(L/100,2)}</text>`}).join('')}
export const reach=(i,ppm)=>{const{res,fov}=camSpec(i);return res/(ppm*2*Math.tan(Math.min(fov,150)/2*Math.PI/180))*100}; // cm pour ppm pixels/mètre
export function sees(l,i,x,y,ppm=125,sg=segs(l)){const{fov,ir}=camSpec(i),dx=x-i.x,dy=y-i.y,d=Math.hypot(dx,dy);if(d>Math.min(reach(i,ppm),ir*100))return false;
  let a=Math.atan2(dy,dx)*180/Math.PI-i.rot;a=((a+540)%360)-180;if(Math.abs(a)>fov/2)return false;if(d<30)return true;{const o=obst(l,i);if(o.length)sg=sg.concat(o)}return!sg.some(s=>rayHit(i.x,i.y,dx/d,dy/d,s)<d-14)}

const P=p=>p.map(a=>a.x.toFixed(1)+','+a.y.toFixed(1)).join(' ');
/* ---------- rendu du bâti (réutilisé pour miniature et impression) ---------- */
/* noms des pièces : posés à l'endroit le plus libre, sur un fond clair. `dessus` (util.js) les remet au premier plan */
export function noms(l,k=1,evite=[],its=(S.p?.items||[]).filter(i=>i.lvl===l.id),sous){const R=clamp(11*k,9,34)+2,O=[...its.map(i=>({x:i.x,y:i.y,r:R,w:15})),...evite.map(p=>({x:p.x,y:p.y,r:p.r||R,w:20})),...structs(l).filter(e=>/^(poteau|esc_|tremie|conduit|cheminee)/.test(e.k)).map(e=>({x:e.x,y:e.y,r:Math.min(e.w||0,e.d||0)/2,w:3}))];let s='';
  for(const r of l.rooms){const b=bbox(r.pts);if(!b)continue;const t=r.name||ROOMS[r.type][0],m=sous?.(r)||num(area(r.pts))+' m²',W=b.x1-b.x0,H=b.y1-b.y0,c=center(r.pts),but=clamp(13*k,14,44),taille=T_=>Math.min(but,W*.92/(Math.max(...T_.map(x=>x.length),3)*.6),H*.8/(T_.length*1.1+1.1));
    let L_=[t];if(taille(L_)<but&&t.includes(' ')){const M=t.split(' '),C=M.slice(1).map((_,i)=>[M.slice(0,i+1).join(' '),M.slice(i+1).join(' ')]).sort((a,b)=>Math.max(...a.map(x=>x.length))-Math.max(...b.map(x=>x.length)))[0];if(taille(C)>taille(L_))L_=C}
    const f0=taille(L_),lg=Math.max(...L_.map(x=>x.length)),nl=L_.length;if(f0<4)continue;
    const near=O.filter(o=>o.x>b.x0-o.r&&o.x<b.x1+o.r&&o.y>b.y0-o.r&&o.y<b.y1+o.r);let best=null;
    for(const q of[1,.85,.7]){const f=f0*q,w=Math.max(lg*.6*f,m.length*.46*f)/2+f*.3,h=f*(.7+.55*nl),test=(x,y)=>{let v=dist({x,y},c)/(W+H)*4+(1-q)*30;for(const[a,d]of[[-w,-h],[w,-h],[-w,h],[w,h]])if(!inPoly(r.pts,x+a,y+d))v+=30;for(const o of near){const d=Math.hypot(Math.max(0,Math.abs(o.x-x)-w),Math.max(0,Math.abs(o.y-y)-h));if(d<o.r)v+=o.w*(1.2-d/o.r)}if(!best||v<best.v)best={x,y,f,w,h,v}};
      test(c.x,c.y);if(best.v>.5)for(let i=1;i<18;i++)for(let j=1;j<18;j++)test(b.x0+W*i/18,b.y0+H*j/18);if(best.v<4)break}
    const{x,y,f,w,h}=best,X=v=>v.toFixed(1);s+=`<rect x="${X(x-w)}" y="${X(y-h)}" width="${X(2*w)}" height="${X(2*h)}" rx="${X(f*.3)}" fill="#ffffff" fill-opacity=".86"/><text x="${X(x)}" y="${X(y+f*(.43-.55*nl))}" text-anchor="middle" font-size="${X(f)}" class="rn">${esc(L_[0])}${nl>1?`<tspan x="${X(x)}" dy="1.05em">${esc(L_[1])}</tspan>`:''}<tspan x="${X(x)}" dy="1.1em" class="ra">${m}</tspan></text>`}
  return s&&`<g class="noms" pointer-events="none">${s}</g>`}
export function drawHouse(l,{sel,names=true,bg=true,k=1,evite=[],vus,sous}={}){
  let s='';
  if(bg&&l.bg&&l.bg.src)s+=`<image href="${l.bg.src}" x="${l.bg.x}" y="${l.bg.y}" width="${l.bg.w}" height="${l.bg.w*l.bg.ar}" opacity="${l.bg.op}" preserveAspectRatio="none"/>`;
  const op=l.bg&&l.bg.src&&bg?.55:1;
  for(const r of l.rooms)s+=`<polygon points="${P(r.pts)}" fill="${ROOMS[r.type][1]}" fill-opacity="${op}" data-room="${r.id}" ${OUT(r.type)?'stroke="#8fae77" stroke-width="4" stroke-dasharray="18 12"':''}/>`;
  const ST_=e=>`<g transform="translate(${e.x} ${e.y}) rotate(${e.rot})" data-st="${e.id}">${draw2(e)}${sel===e.id?`<rect x="${-(e.bw||e.w)/2-6}" y="${-e.d/2-6}" width="${(e.bw||e.w)+12}" height="${e.d+12}" fill="none" stroke="#2553c9" stroke-width="${2.5*k}"/>`:''}</g>`,low=e=>!['poteau','poteau_rond','poutre','conduit','tremie','rampant'].includes(e.k);
  for(const e of structs(l).filter(low))s+=ST_(e);
  const WL=walls(l),MM=murMap(l,WL);s+='<g fill="none" stroke="#17263c" stroke-linecap="square" pointer-events="none">';
  for(const w of WL){const q=murStyle(MM.get(w));if(!q)continue;if(q.o)s+=`<path d="M${w.a.x.toFixed(1)} ${w.a.y.toFixed(1)}L${w.b.x.toFixed(1)} ${w.b.y.toFixed(1)}" stroke="${q.o}" stroke-width="${w.t+3}"/>`;s+=`<path stroke="${q.c}" d="M${w.a.x.toFixed(1)} ${w.a.y.toFixed(1)}L${w.b.x.toFixed(1)} ${w.b.y.toFixed(1)}" stroke-width="${w.t}" ${w.curve?'stroke-linecap="round"':''}/>`;if(q.p&&!w.curve){const L=dist(w.a,w.b),n=Math.floor(L/22);let h='';for(let j=0;j<n;j++){const u=(j+.5)/n,x=w.a.x+(w.b.x-w.a.x)*u,y=w.a.y+(w.b.y-w.a.y)*u,r=w.t*.32;h+=`M${(x-r).toFixed(1)} ${(y+r).toFixed(1)}L${(x+r).toFixed(1)} ${(y-r).toFixed(1)}`}s+=`<path stroke="#fff" stroke-width="1.6" d="${h}"/>`}}
  s+='</g>';for(const e of structs(l).filter(e=>!low(e)))s+=ST_(e);
  for(const o of l.openings){const w=o.w/2,f=o.flip?-1:1,T_=wallT(l,o,WL),t=T_/2;let g=`<rect x="${-w}" y="${-t-1.5}" width="${o.w}" height="${T_+3}" fill="#fff"/><path d="M${-w} ${-t}V${t}M${w} ${-t}V${t}" stroke="#17263c" stroke-width="3"/>`;
    if(o.type==='porte'||o.type==='entree')g+=`<path d="M${-w} 0V${f*o.w}A${o.w} ${o.w} 0 0 ${f>0?0:1} ${w} 0" fill="none" stroke="#17263c" stroke-width="${o.type==='entree'?4:2.5}"/>`;
    else if(o.type==='garage')g+=`<path d="M${-w} ${-t+2}H${w}M${-w} ${t-2}H${w}" stroke="#17263c" stroke-width="3" stroke-dasharray="12 7"/>`;
    else g+=`<path d="M${-w} ${-t+1}H${w}M${-w} ${t-1}H${w}M${-w} 0H${w}M0 ${-t}V${t}" stroke="#17263c" stroke-width="2"/>`;
    s+=`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot})" data-open="${o.id}">${g}${sel===o.id?`<rect x="${-w-5}" y="${-t-5}" width="${o.w+10}" height="${T_+10}" fill="none" stroke="#2553c9" stroke-width="${3*k}"/>`:''}</g>`}
  if(names)s+=noms(l,k,evite,vus,sous);
  return s}
export function drawItem(i,k,sel,col){const t=T[i.type],r=clamp(11*k,9,34),c=col||GRP[i.grp]?.[1]||COL[t[3]];
  return`<g transform="translate(${i.x} ${i.y})" data-item="${i.id}" class="it"><circle r="${r*1.55}" fill="transparent"/>${sel?`<circle r="${r*1.45}" fill="none" stroke="${c}" stroke-width="${2*k}" stroke-dasharray="${5*k} ${3*k}"/>`:''}<circle r="${r}" fill="#fff" stroke="${c}" stroke-width="${1.7*k}"/><path transform="scale(${r/16}) translate(-12 -12)" d="${icPath(tIcon(i.type))}" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>${i.lock?`<g transform="translate(${r*.95} ${-r*.95}) scale(${r/16})"><circle r="7" fill="${c}"/><path d="M-3 0h6v4h-6zM-2 0v-2a2 2 0 0 1 4 0v2" fill="#fff" stroke="#fff" stroke-width=".6"/></g>`:""}</g>`}
/* tracé des câbles d'un niveau : l'épaisseur suit le nombre de câbles qui passent au même endroit */
export function drawRoutes(l,trades,k,hi,flux){const B=new Map(),add=(legs,c,dash)=>{for(const g of legs)if(g.lvl===l.id)for(let i=0;i<g.pts.length-1;i++){let a=g.pts[i],b=g.pts[i+1];if(dist(a,b)<2)continue;const q=[a,b].map(p=>Math.round(p.x/6)+','+Math.round(p.y/6)).sort().join('|')+c,e=B.get(q);if(e)e.n++;else B.set(q,{a,b,c,dash,n:1})}};
  for(const i of S.p.items)if((trades.includes(T[i.type][3])||trades.includes('reso')&&wired(i)==='Cat6')&&/^(Cat6|HP|DMX)$/.test(wired(i))){const r=route(i);if(r)add(r.legs,wired(i)==='Cat6'?COL[T[i.type][3]]:wired(i)==='HP'?'#a13a5a':'#7a5a00',1)}
  if(trades.includes('elec'))for(const legs of powerLegs())add(legs,COL.elec,0);
  let s=[...B.values()].sort((a,b)=>a.dash-b.dash).map(e=>`<path d="M${e.a.x.toFixed(1)} ${e.a.y.toFixed(1)}L${e.b.x.toFixed(1)} ${e.b.y.toFixed(1)}" stroke="${e.c}" stroke-width="${((1.5+Math.min(5,(e.n-1)*.45))*k).toFixed(2)}" ${e.dash?`stroke-dasharray="${6*k} ${3.5*k}"`:''}/>`).join('');
  s=[...B.values()].map(e=>`<path d="M${e.a.x.toFixed(1)} ${e.a.y.toFixed(1)}L${e.b.x.toFixed(1)} ${e.b.y.toFixed(1)}" stroke="#fff" stroke-opacity="1" stroke-linecap="round" stroke-width="${((4.6+Math.min(5,(e.n-1)*.45))*k).toFixed(2)}"/>`).join('')+s;
  for(const g of hi||[])if(g.lvl===l.id)s+=`<path d="M${g.pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L')}" stroke="#d6246e" stroke-width="${5*k}" stroke-linejoin="round" stroke-linecap="round" stroke-opacity=".85"/>`;
  if(flux){const R=[...B.values()],M=new Map();for(const e of R){const q=M.get(e.c)||[];q.push(`M${e.a.x.toFixed(1)} ${e.a.y.toFixed(1)}L${e.b.x.toFixed(1)} ${e.b.y.toFixed(1)}`);M.set(e.c,q)}for(const[c,q]of M){s+=points(q.join(''),'#fff',7*k,30*k,1.1)+points(q.join(''),c,4.6*k,30*k,1.1)}}
  return`<g fill="none" stroke-opacity="1" pointer-events="none">${s}</g>`}

/* garde portes et fenêtres accrochées à leur mur quand il bouge ou se courbe */
export function pin(l,o){const E=()=>o.a?[arc(o.a,o.b,o.arc)]:V(o).map((a,i)=>arc(a,V(o)[(i+1)%V(o).length],o.arc?.[i])),L=[];const e0=E();for(const q of[...l.openings,...murs(l)]){let b=null;e0.forEach((P,i)=>{let s=0;const T=P.slice(1).reduce((t,p,k)=>t+dist(P[k],p),0);for(let k=0;k<P.length-1;k++){const h=segDist(q,P[k],P[k+1]),d=dist(P[k],P[k+1]);if(h.d<14&&(!b||h.d<b.d))b={d:h.d,i,t:(s+h.t*d)/T};s+=d}});if(b)L.push([q,b])}
  return()=>{const e1=E();for(const[q,b]of L){const P=e1[b.i];if(!P)continue;const T=P.slice(1).reduce((t,p,k)=>t+dist(P[k],p),0);let s=b.t*T;for(let k=0;k<P.length-1;k++){const d=dist(P[k],P[k+1]);if(s<=d||k===P.length-2){const u=Math.min(1,s/(d||1));const r=Math.atan2(P[k+1].y-P[k].y,P[k+1].x-P[k].x)*180/Math.PI;const f=Math.cos((r-q.rot)*Math.PI/180)<0?180:0;q.x=P[k].x+(P[k+1].x-P[k].x)*u;q.y=P[k].y+(P[k+1].y-P[k].y)*u;q.rot=r+f;break}s-=d}}}}
export function setArc(l,r,i,v){r.arc=r.arc||V(r).map(()=>0);r.arc[i]=v;sync(r);const a=V(r)[i],b=V(r)[(i+1)%V(r).length];for(const q of l.rooms){if(q===r)continue;V(q).forEach((c,k)=>{const d=V(q)[(k+1)%V(q).length],n=(x,y)=>Math.hypot(x.x-y.x,x.y-y.y)<4;const s=n(a,d)&&n(b,c)?-1:n(a,c)&&n(b,d)?1:0;if(s){q.arc=q.arc||V(q).map(()=>0);q.arc[k]=v*s;sync(q)}})}}
/* ---------- éditeur ---------- */
export class Plan{
  constructor(el,opt){Object.assign(this,{el,o:opt,tool:'select',sel:null,pts:[],multi:new Set(),show:{cable:false,zone:true,...opt.show}});
    el.innerHTML=`<svg class="plan-svg" tabindex="0" aria-label="Plan de la maison"></svg><div class="zoom"><button data-z="in" aria-label="Agrandir">${ic('plus')}</button><button data-z="out" aria-label="Réduire">${ic('minus')}</button><button data-z="fit" aria-label="Tout afficher">${ic('fit')}</button></div><svg class="loupe" hidden aria-hidden="true"></svg><p class="hint" hidden></p>`;
    this.uid='pl'+uid();this.svg=$('svg.plan-svg',el);this.view={x:-100,y:-100,w:1400};this.ptr=new Map();
    const v=this.svg;v.addEventListener('pointerdown',e=>this.down(e));v.addEventListener('pointermove',e=>this.move(e));for(const n of['pointerup','pointercancel'])v.addEventListener(n,e=>this.up(e));
    v.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY>0?1.12:1/1.12,this.at(e))},{passive:false});
    v.addEventListener('dblclick',()=>{if(this.isPoly)this.endPoly()});
    v.addEventListener('keydown',e=>this.key(e));
    $('.zoom',el).onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const c={x:this.view.x+this.view.w/2,y:this.view.y+this.vh()/2};b.dataset.z==='fit'?this.fit():this.zoom(b.dataset.z==='in'?1/1.3:1.3,c)};
    this.ro=new ResizeObserver(()=>{if(!this.did&&el.clientWidth){this.did=1;this.fit()}else this.draw()});this.ro.observe(el)}
  destroy(){this.ro.disconnect()}
  vh(){return this.view.w*(this.el.clientHeight||1)/(this.el.clientWidth||1)}
  get annK(){return this.tool.startsWith('ann:')?this.tool.slice(4):''}
  get isLine(){return ANN[this.annK]?.[2]==='l'}
  get isPoly(){return this.tool==='poly'||this.tool==='terrain'||'la'.includes(ANN[this.annK]?.[2]||'-')}
  get groups(){return this.o.build?SHOW.plan:SHOW[(this.o.trades||[]).filter(t=>t!=='commun')[0]]||SHOW.commun}
  /* angle droit ou 45 degrés quand on en est proche */
  ortho(a,q){const d=dist(a,q);if(d<15)return q;const g=Math.atan2(q.y-a.y,q.x-a.x),s=Math.round(g/(Math.PI/4))*Math.PI/4;return Math.abs(g-s)<.075?{x:Math.round(a.x+Math.cos(s)*d*Math.cos(g-s)),y:Math.round(a.y+Math.sin(s)*d*Math.cos(g-s))}:q}
  /* ajoute un point à une longueur (cm) et un angle (degrés, 0 vers la droite, 90 vers le haut) */
  step(L,g){const a=this.pts[this.pts.length-1];if(!a||!(L>0))return;this.pts.push({x:Math.round(a.x+Math.cos(g*Math.PI/180)*L),y:Math.round(a.y-Math.sin(g*Math.PI/180)*L)});this.hov=null;this.draw();this.o.onPts?.()}
  get k(){return this.view.w/(this.el.clientWidth||800)}
  at(e){const r=this.svg.getBoundingClientRect();return{x:this.view.x+(e.clientX-r.left)*this.k,y:this.view.y+(e.clientY-r.top)*this.k}}
  zoom(f,c){const w=clamp(this.view.w*f,150,12000);f=w/this.view.w;this.view.x=c.x-(c.x-this.view.x)*f;this.view.y=c.y-(c.y-this.view.y)*f;this.view.w=w;this.draw()}
  fit(){const l=level(),pts=l.rooms.flatMap(r=>r.pts).concat(l.walls.flatMap(w=>[w.a,w.b]),items(null,l),structs(l),anns(l).flatMap(a=>a.pts||[a]));if(l.bg&&l.bg.src)pts.push({x:l.bg.x,y:l.bg.y},{x:l.bg.x+l.bg.w,y:l.bg.y+l.bg.w*l.bg.ar});
    const b=bbox(pts)||{x0:0,y0:0,x1:1000,y1:700},m=this.o.margin||110,W=b.x1-b.x0+2*m,H=b.y1-b.y0+2*m,a=(this.el.clientWidth||1)/(this.el.clientHeight||1);this.view.w=Math.max(W,H*a);this.view.x=(b.x0+b.x1)/2-this.view.w/2;this.view.y=(b.y0+b.y1)/2-this.vh()/2;this.draw()}
  setTool(t,h){this.tool=t;if(t==='select')this.taille='';this.pts=[];this.svg.style.cursor=t==='select'?'':'crosshair';const p=$('.hint',this.el);p.hidden=!h;p.textContent=h||'';this.draw();this.o.onTool?.(t)}
  select(id){this.sel=id;if(id)this.multi.clear();this.draw();this.o.onSelect?.(id)}
  snapPt(p,skip){const g=5;let q={x:Math.round(p.x/g)*g,y:Math.round(p.y/g)*g};const th=12*this.k;let bx=th,by=th;
    for(const r of level().rooms){if(r.id===skip)continue;for(const a of r.pts){if(Math.abs(a.x-p.x)<bx){bx=Math.abs(a.x-p.x);q.x=a.x}if(Math.abs(a.y-p.y)<by){by=Math.abs(a.y-p.y);q.y=a.y}}}
    for(const w of level().walls)for(const a of[w.a,w.b]){if(Math.abs(a.x-p.x)<bx){bx=Math.abs(a.x-p.x);q.x=a.x}if(Math.abs(a.y-p.y)<by){by=Math.abs(a.y-p.y);q.y=a.y}}return q}
  key(e){if((e.key==='Delete'||e.key==='Backspace')&&this.sel){e.preventDefault();this.del()}if(e.key==='Escape')this.setTool('select');if(e.key==='Enter'&&this.isPoly)this.endPoly();
    const d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key],i=S.p.items.find(x=>x.id===this.sel);if(d&&i&&!i.lock){e.preventDefault();i.x+=d[0];i.y+=d[1];changed()}}
  del(){const l=level(),id=this.sel;if(!id)return;if(S.p.items.find(i=>i.id===id)?.lock)return toast('Cet élément est verrouillé. Déverrouillez-le avant de le supprimer.');snap();S.p.items=S.p.items.filter(i=>i.id!==id);l.rooms=l.rooms.filter(i=>i.id!==id);l.walls=l.walls.filter(i=>i.id!==id);l.openings=l.openings.filter(i=>i.id!==id);l.st=structs(l).filter(i=>i.id!==id);l.ann=anns(l).filter(i=>i.id!==id);this.select(null);changed()}
  endPoly(){if(this.annK&&this.pts.length>(this.isLine?1:2)){snap();const a=addAnn(level(),this.annK,{pts:this.pts.filter((p,i,q)=>!i||dist(p,q[i-1])>4).map(p=>({x:p.x,y:p.y}))});this.setTool('select');this.select(a.id);changed();return}if(this.pts.length>2){snap();if(this.tool==='terrain'){S.p.terrain=this.pts.map(p=>({x:p.x,y:p.y}));this.setTool('select');changed();toast('Limite du terrain enregistrée.');return}const r={id:uid(),type:this.o.roomType?.()||'sejour',name:'',pts:this.pts.filter((p,i,a)=>!i||dist(p,a[i-1])>4)};level().rooms.push(r);this.setTool('select');this.select(r.id);changed()}else this.setTool('select')}
  /* ce qui se trouve sous le pointeur, avec les mêmes règles qu'un appui */
  sous(e){const f=(s,k)=>e.target.closest?.(s)?.dataset[k],id=f('[data-item]','item')||(this.o.build?f('[data-st]','st')||f('[data-open]','open')||f('[data-wall]','wall')||f('[data-ann]','ann')||f('[data-room]','room'):f('[data-ann]','ann'));return id||this.proche(this.at(e))}
  down(e){if(e.button===2)return;this.doigt=e.pointerType==='touch';if(S.mark){S.mark=null;this.draw()}this.svg.focus({preventScroll:true});try{this.svg.setPointerCapture(e.pointerId)}catch{}this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(this.ptr.size===2){const[a,b]=[...this.ptr.values()];this.pin={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};this.drag=null;this.ghost=null;return}
    const p=this.at(e),l=level(),t=this.tool;this.moved=false;this.fin=p;this.start={x:e.clientX,y:e.clientY};
    if(t==='select'||e.button===1){
      const h=e.target.closest('[data-h]'),it=e.target.closest('[data-item]'),op=e.target.closest('[data-open]'),rm=e.target.closest('[data-room]'),wl=e.target.closest('[data-wall]'),se=e.target.closest('[data-st]'),an=e.target.closest('[data-ann]');
      const any=it?.dataset.item||(this.o.build&&(se?.dataset.st||op?.dataset.open||wl?.dataset.wall||an?.dataset.ann||rm?.dataset.room));
      if(e.shiftKey&&any&&!h){if(this.sel&&!this.multi.size){this.multi.add(this.sel);this.sel=null}this.multi.has(any)?this.multi.delete(any):this.multi.add(any);this.draw();this.o.onSelect?.(null);return}
      if(this.multi.size&&any&&this.multi.has(any)&&!h){this.drag={k:'mm',p,M:multiOf(this)};return}
      if(h){snap();const o=l.rooms.find(x=>x.id===this.sel)||l.walls.find(x=>x.id===this.sel);if(h.dataset.h==='an'){this.drag={k:'an',i:+h.dataset.i,a:anns(l).find(a=>a.id===this.sel)};return}this.drag={k:h.dataset.h,i:+h.dataset.i,p,pin:o&&h.dataset.h!=='rot'?pin(l,o):null};return}
      /* au doigt, on touche d'abord pour choisir, puis on déplace : le plan ne se dérègle pas en naviguant */
      if(this.doigt&&any&&any!==this.sel&&!(rm&&any===rm.dataset.room)&&!h){this.drag={k:'pan',p,tap:any};return}
      if(it){const i=S.p.items.find(x=>x.id===it.dataset.item);this.drag=i.lock?{k:'fixe'}:{k:'item',i,dx:i.x-p.x,dy:i.y-p.y};this.select(i.id);return}
      if(an&&(this.o.build||this.groups.includes('video')&&ANN[anns(l).find(a=>a.id===an.dataset.ann)?.k]?.[3]==='video')){const a=anns(l).find(a=>a.id===an.dataset.ann);this.select(a.id);this.drag={k:'am',a,p};return}
      if(this.o.build){if(se){const x=structs(l).find(x=>x.id===se.dataset.st);if(x){this.drag={k:'st',e:x,dx:x.x-p.x,dy:x.y-p.y};this.select(x.id);return}}if(op){this.drag={k:'open',o:l.openings.find(x=>x.id===op.dataset.open)};this.select(op.dataset.open);return}
        if(wl){const w=l.walls.find(x=>x.id===wl.dataset.wall);this.select(w.id);this.drag={k:'mw',w,p,a:{...w.a},b:{...w.b}};return}
        if(rm&&this.sel===rm.dataset.room){const r=l.rooms.find(x=>x.id===this.sel);this.drag={k:'mv',r,p,o:V(r).map(a=>({...a}))};return}}
      this.drag={k:'pan',p,rm:rm&&rm.dataset.room};return}
    if(t==='room'||t==='wall'){const q=this.snapPt(p);this.drag={k:t,a:q};this.ghost={a:q,b:q}}
    else if(t==='multi'){this.drag={k:'multi',a:p};this.ghost={a:p,b:p}}
    else if(t==='calib'){this.drag={k:'calib',a:p};this.ghost={a:p,b:p}}
    else this.drag={k:'tap'}}
  move(e){if(!this.ptr.has(e.pointerId)){if(this.isPoly&&this.pts.length){this.hov=this.ortho(this.pts[this.pts.length-1],this.snapPt(this.at(e)));this.draw()}return}
    this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(this.ptr.size===2&&this.pin){const[a,b]=[...this.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;this.view.x-=(mx-this.pin.mx)*this.k;this.view.y-=(my-this.pin.my)*this.k;const r=this.svg.getBoundingClientRect();this.zoom(this.pin.d/d,{x:this.view.x+(mx-r.left)*this.k,y:this.view.y+(my-r.top)*this.k});this.pin={d,mx,my};return}
    const g=this.drag;if(!g)return;if(!this.moved){if(Math.hypot(e.clientX-this.start.x,e.clientY-this.start.y)<(this.doigt?9:5))return;this.moved=true;if(['item','open','mv','st','mw','am','mm'].includes(g.k))snap()}
    const p=this.at(e),l=level();this.fin=p;
    if(g.k==='pan'){this.view.x+=g.p.x-p.x;this.view.y+=g.p.y-p.y}
    else if(g.k==='mm'){multiMove(g.M,Math.round(p.x-g.p.x),Math.round(p.y-g.p.y),sync);g.p={x:g.p.x+Math.round(p.x-g.p.x),y:g.p.y+Math.round(p.y-g.p.y)}}
    else if(g.k==='am'){const dx=p.x-g.p.x,dy=p.y-g.p.y;if(g.a.pts)g.a.pts.forEach(q=>{q.x+=dx;q.y+=dy});else if(g.a.k==='mur'){const s=snapWall(l,p.x,p.y,300);if(s){g.a.x=s.x;g.a.y=s.y}}else{g.a.x+=dx;g.a.y+=dy}g.p=p}
    else if(g.k==='an'){const q=this.snapPt(p);g.a.pts[g.i]={x:q.x,y:q.y}}
    else if(g.k==='item'){g.i.x=Math.round(p.x+g.dx);g.i.y=Math.round(p.y+g.dy)}
    else if(g.k==='st'){g.e.x=Math.round(p.x+g.dx);g.e.y=Math.round(p.y+g.dy)}else if(g.k==='mw'){const dx=Math.round(p.x-g.p.x),dy=Math.round(p.y-g.p.y);g.w.a={x:g.a.x+dx,y:g.a.y+dy};g.w.b={x:g.b.x+dx,y:g.b.y+dy}}else if(g.k==='we'){const w=l.walls.find(x=>x.id===this.sel);w[g.i?'b':'a']=this.snapPt(p)}
    else if(g.k==='arc'){const w=l.walls.find(x=>x.id===this.sel),r=l.rooms.find(x=>x.id===this.sel);const f=(a,b)=>{let t=sagitta(a,b,p);return Math.abs(t)<6?0:t};if(w)w.arc=f(w.a,w.b);else if(r){const v=V(r);setArc(l,r,g.i,f(v[g.i],v[(g.i+1)%v.length]))}}
    else if(g.k==='rot'){const i=S.p.items.find(x=>x.id===this.sel)||structs(l).find(x=>x.id===this.sel);i.rot=Math.round(Math.atan2(p.y-i.y,p.x-i.x)*180/Math.PI/5)*5}
    else if(g.k==='open'){const s=snapWall(l,p.x,p.y,400);if(s)Object.assign(g.o,{x:s.x,y:s.y,rot:s.rot})}
    else if(g.k==='mv'){const q=this.snapPt({x:g.o[0].x+p.x-g.p.x,y:g.o[0].y+p.y-g.p.y},g.r.id),dx=q.x-g.o[0].x,dy=q.y-g.o[0].y;const od=g.last||{x:0,y:0};this.carry(l,g.r,dx-od.x,dy-od.y);g.r.vx=g.o.map(a=>({x:a.x+dx,y:a.y+dy}));sync(g.r);g.last={x:dx,y:dy}}
    else if(g.k==='pt'){const r=l.rooms.find(x=>x.id===this.sel);r.vx=V(r);const a=r.vx[g.i],n=r.vx.length,q=this.snapPt(p,r.id),old={...a};const sq=n===4&&r.vx.every((v,i)=>{const w=r.vx[(i+1)%4];return Math.abs(v.x-w.x)<1||Math.abs(v.y-w.y)<1});
      if(sq&&!r.free)for(const b of r.vx){if(b!==a){if(Math.abs(b.x-old.x)<1)b.x=q.x;if(Math.abs(b.y-old.y)<1)b.y=q.y}}a.x=q.x;a.y=q.y;sync(r)}
    else if(this.ghost)this.ghost.b=g.k==='calib'||g.k==='multi'?p:g.k==='wall'?this.ortho(this.ghost.a,this.snapPt(p)):this.snapPt(p);
    g.pin?.();
    this.draw()}
  /* pose de l'outil armé à un endroit du plan */
  poser(p){const l=level();navigator.vibrate?.(8);if(this.tool==='probe'){this.o.onProbe?.(p);return}
      if(this.isPoly){let q=this.snapPt(p);if(this.pts.length>2&&!this.isLine&&dist(q,this.pts[0])<14*this.k)return this.endPoly();if(this.pts.length)q=this.ortho(this.pts[this.pts.length-1],q);this.pts.push(q);this.draw();this.o.onPts?.();return}
      if(this.annK){const k=this.annK;let q=p;if(k==='mur'){const s=snapWall(l,p.x,p.y,120);if(!s)return toast('Touchez un mur.');const W=walls(l),M=murMap(l,W);let old=null;for(const[w,a]of M)if(segDist(s,w.a,w.b).d<2)old=a;if(old){this.setTool('select');this.select(old.id);return}q=s}snap();const a=addAnn(l,k,{x:Math.round(q.x),y:Math.round(q.y)});this.setTool('select');this.select(a.id);changed();return}
      if(this.tool.startsWith('open:')){const ty=this.tool.slice(5),s=snapWall(l,p.x,p.y,120);if(!s)return toast('Touchez un mur pour y poser l’ouverture.');snap();const o={id:uid(),type:ty,x:s.x,y:s.y,rot:s.rot,w:OPEN[ty][1]},[W,H]=(this.taille||'').split('x').map(Number);if(W)o.w=W;if(H){if(ty==='fenetre'&&H<200){o.z1=215;o.z0=215-H}else{o.z0=0;o.z1=H}}l.openings.push(o);if(this.serie===false)this.setTool('select');this.select(o.id);changed();return}
      if(this.tool.startsWith('rm:')){snap();const r=putRoom(l,this.tool.slice(3),this.taille,p);if(!this.serie)this.setTool('select');this.select(r.id);changed();return}
      if(this.tool.startsWith('st:')){snap();const e=putSt(l,this.tool.slice(3),p,this.taille);if(!this.serie)this.setTool('select');this.select(e.id);changed();return}
      if(this.tool.startsWith('put:')){const ty=this.tool.slice(4);snap();const i=placeSmart(l,ty,p);if(this.serie===false)this.setTool('select');this.select(i.id);changed();return}}
  /* élément le plus proche du doigt, à défaut d'un appui exact */
  proche(p){const l=level(),R=24*this.k,L=[...S.p.items.filter(i=>i.lvl===l.id&&((this.o.trades||[]).includes(T[i.type][3])||this.o.also?.includes(i.type))),...(this.o.build?l.openings:[])];let b=null,d=R;for(const i of L){const q=dist(i,p);if(q<d){d=q;b=i.id}}return b}
  carry(l,r,dx,dy){if(!dx&&!dy)return;for(const o of l.openings)if(r.pts.some((a,i)=>segDist(o,a,r.pts[(i+1)%r.pts.length]).d<6)&&!l.rooms.some(q=>q!==r&&!OUT(q.type)&&q.pts.some((a,i)=>segDist(o,a,q.pts[(i+1)%q.pts.length]).d<6))){o.x+=dx;o.y+=dy}
    for(const i of S.p.items)if(i.lvl===l.id&&inPoly(r.pts,i.x,i.y)){i.x+=dx;i.y+=dy}for(const i of[...structs(l),...anns(l).filter(a=>!a.pts)])if(inPoly(r.pts,i.x,i.y)){i.x+=dx;i.y+=dy}}
  up(e){const had=this.ptr.size;this.ptr.delete(e.pointerId);$('.loupe',this.el).setAttribute('hidden','');if(had===2){this.pin=null;this.drag=null;return}
    const g=this.drag;this.drag=null;if(!g||e.type==='pointercancel'){this.ghost=null;this.draw();return}const p=this.at(e),l=level();
    if(this.doigt&&!this.moved&&this.tool==='select'){const t=e.timeStamp,o=this.tape;this.tape={t,x:e.clientX,y:e.clientY};if(o&&t-o.t<320&&Math.hypot(o.x-e.clientX,o.y-e.clientY)<30){this.tape=null;this.zoom(1/1.8,p);return}
      if(g.k==='pan'){const near=g.tap||this.proche(p);if(near){navigator.vibrate?.(8);this.select(near);return}}}
    if(g.k==='room'&&this.ghost){const{a,b}=this.ghost;this.ghost=null;if(Math.abs(a.x-b.x)>40&&Math.abs(a.y-b.y)>40){snap();const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),r={id:uid(),type:this.o.roomType?.()||'sejour',name:'',pts:[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}]};l.rooms.push(r);this.sel=r.id;this.o.onSelect?.(r.id);changed()}else toast('Faites glisser le doigt ou la souris pour tracer la pièce.');this.draw();return}
    if(g.k==='wall'){const{a,b}=this.ghost;this.ghost=null;if(dist(a,b)>20){if(Math.abs(a.x-b.x)<dist(a,b)*.08)b.x=a.x;if(Math.abs(a.y-b.y)<dist(a,b)*.08)b.y=a.y;snap();l.walls.push({id:uid(),a,b});changed()}this.draw();return}
    if(g.k==='multi'){const{a,b}=this.ghost,x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),q=p=>p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1,m=this.multi=new Set();this.ghost=null;const T_=this.o.trades||[];for(const i of S.p.items)if(i.lvl===l.id&&(this.o.build||T_.includes(T[i.type][3]))&&q(i))m.add(i.id);if(this.o.build){for(const r of l.rooms)if(r.pts.every(q))m.add(r.id);for(const w of l.walls)if(q(w.a)&&q(w.b))m.add(w.id);for(const o of[...l.openings,...structs(l)])if(q(o))m.add(o.id);for(const o of anns(l))if(o.pts?o.pts.every(q):q(o))m.add(o.id)}this.sel=null;this.setTool('select');if(!m.size)toast('Rien dans ce cadre : entourez entièrement les éléments.');this.o.onSelect?.(null);return}
    if(g.k==='calib'){const{a,b}=this.ghost;this.ghost=null;this.draw();if(dist(a,b)>5)this.o.onCalib?.(a,b);return}
    if(g.k==='tap')return this.moved?this.draw():this.poser(p);
    if(!this.moved&&g.k==='pan'&&this.multi.size&&!g.rm){this.multi.clear();this.o.onSelect?.(null)}
    if(!this.moved&&g.k==='pan')this.select(this.o.build&&g.rm?g.rm:null);
    else if(this.moved&&g.k!=='pan')changed();
    this.draw()}
  draw(){const l=level(),k=this.k,w=this.el.clientWidth||1,h=this.el.clientHeight||1,v=this.svg;v.setAttribute('viewBox',`${this.view.x} ${this.view.y} ${this.view.w} ${this.vh()}`);
    const g=this.view.w>4000?500:100;let s=`<defs><pattern id="gr" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" fill="none" stroke="#d5dde8" stroke-width="${k}"/></pattern></defs><rect x="${this.view.x}" y="${this.view.y}" width="${this.view.w}" height="${this.vh()}" fill="url(#gr)"/>`;
    const li=S.p.levels.indexOf(l);if(this.o.build&&S.p.vue?.below&&li>0)s+=`<g opacity=".28" pointer-events="none">${drawHouse(S.p.levels[li-1],{names:false,bg:false,k}).replace(/ data-(room|open|st)="[^"]*"/g,'')}</g>`;
    s+=drawHouse(l,{sel:this.sel,k,vus:S.p.items.filter(i=>i.lvl===l.id&&((this.o.trades||[]).includes(T[i.type][3])||this.o.also?.includes(i.type)))})+drawTerrain(k)+drawAnn(l,k,this.groups,{sel:this.sel,edit:true})+(this.o.build&&S.p.vue?.dim?drawDims(l,k):'')+drawNorth(this.view.x+34*k,this.view.y+36*k,k);
    if(this.o.build)for(const x of l.walls)s+=`<path data-wall="${x.id}" d="M${arc(x.a,x.b,x.arc).map(q=>q.x+' '+q.y).join('L')}" fill="none" stroke="${this.sel===x.id?'#2553c9':'transparent'}" stroke-opacity=".6" stroke-width="${Math.max(24,16*k)}"/>`;
    if(this.o.under)s+=this.o.under(l,k,this);
    const list=(this.o.trades||[]).flatMap(t=>items(t,l)).concat(this.o.also?items(null,l).filter(i=>this.o.also.includes(i.type)&&!this.o.trades.includes(T[i.type][3])):[]);
    if(this.show.cable||this.hiLegs)s+=drawRoutes(l,this.show.cable?this.o.trades||[]:[],k,this.hiLegs,this.show.flux);
    for(const i of list)s+=drawItem(i,k,this.sel===i.id);
    if(this.show.ids)for(const i of list)if(i.cn&&wired(i)==='Cat6')s+=`<text x="${i.x}" y="${i.y-17*k}" text-anchor="middle" class="dim" font-size="${11*k}">R${String(i.cn).padStart(3,'0')}</text>`;
    const it=list.find(i=>i.id===this.sel);
    if(it&&!it.lock&&(it.type==='cam'||it.type==='sonnette'||it.type.startsWith('mouvement'))){const a=it.rot*Math.PI/180,r=46*k;s+=`<line x1="${it.x}" y1="${it.y}" x2="${it.x+Math.cos(a)*r}" y2="${it.y+Math.sin(a)*r}" stroke="#2553c9" stroke-width="${1.5*k}"/><circle data-h="rot" cx="${it.x+Math.cos(a)*r}" cy="${it.y+Math.sin(a)*r}" r="${20*k}" fill="transparent"/><circle data-h="rot" cx="${it.x+Math.cos(a)*r}" cy="${it.y+Math.sin(a)*r}" r="${8*k}" fill="#2553c9"/>`}
    const H=(h,i,x,y,c)=>`<circle data-h="${h}" data-i="${i}" cx="${x}" cy="${y}" r="${18*k}" fill="transparent"/>`+(c?`<rect data-h="${h}" data-i="${i}" x="${x-6*k}" y="${y-6*k}" width="${12*k}" height="${12*k}" transform="rotate(45 ${x} ${y})" fill="#f0b429" stroke="#17263c" stroke-width="${1.5*k}"/>`:`<circle data-h="${h}" data-i="${i}" cx="${x}" cy="${y}" r="${7*k}" fill="#fff" stroke="#2553c9" stroke-width="${2*k}"/>`);
    const r=this.o.build&&l.rooms.find(x=>x.id===this.sel);
    if(r){const v=V(r);s+=`<polygon points="${P(r.pts)}" fill="none" stroke="#2553c9" stroke-width="${2.5*k}" pointer-events="none"/>`;v.forEach((a,i)=>{const b=v[(i+1)%v.length],m=mid(a,b,r.arc?.[i]);s+=`<text x="${m.x}" y="${m.y-11*k}" class="dim" font-size="${12*k}" text-anchor="middle">${num(dist(a,b)/100,2)} m${r.arc?.[i]?`, arc ${Math.abs(r.arc[i])}°`:''}</text>`+H('arc',i,m.x,m.y,1)});v.forEach((a,i)=>s+=H('pt',i,a.x,a.y))}
    const w_=this.o.build&&l.walls.find(x=>x.id===this.sel);if(w_){const m=mid(w_.a,w_.b,w_.arc);s+=`<text x="${m.x}" y="${m.y-14*k}" class="dim" font-size="${12*k}" text-anchor="middle">${num(dist(w_.a,w_.b)/100,2)} m</text>`+H('arc',0,m.x,m.y,1)+H('we',0,w_.a.x,w_.a.y)+H('we',1,w_.b.x,w_.b.y)}
    const e_=this.o.build&&structs(l).find(x=>x.id===this.sel);if(e_){const q=turn({x:(e_.bw||e_.w)/2+30*k,y:0},e_),q0=turn({x:(e_.bw||e_.w)/2,y:0},e_);s+=`<path d="M${q0.x} ${q0.y}L${q.x} ${q.y}" stroke="#2553c9" stroke-width="${1.5*k}"/><circle data-h="rot" cx="${q.x}" cy="${q.y}" r="${20*k}" fill="transparent"/><circle data-h="rot" cx="${q.x}" cy="${q.y}" r="${8*k}" fill="#2553c9"/>`}
    if(this.ghost){const{a,b}=this.ghost;s+=this.drag?.k==='room'||this.drag?.k==='multi'?`<rect x="${Math.min(a.x,b.x)}" y="${Math.min(a.y,b.y)}" width="${Math.abs(a.x-b.x)}" height="${Math.abs(a.y-b.y)}" fill="#2553c9" fill-opacity=".12" stroke="#2553c9" stroke-width="${2*k}"/><text class="dim" x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2}" text-anchor="middle" font-size="${14*k}">${num(Math.abs(a.x-b.x)/100,2)} × ${num(Math.abs(a.y-b.y)/100,2)} m</text>`:`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#2553c9" stroke-width="${4*k}"/><text class="dim" x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2-10*k}" text-anchor="middle" font-size="${14*k}">${num(dist(a,b)/100,2)} m</text>`}
    if(this.pts.length){const q=this.hov?[...this.pts,this.hov]:this.pts;s+=`<polyline points="${P(q)}" fill="#2553c9" fill-opacity=".1" stroke="#2553c9" stroke-width="${3*k}"/>`+this.pts.map((a,i)=>`<circle cx="${a.x}" cy="${a.y}" r="${(i?5:9)*k}" fill="${i?'#2553c9':'#fff'}" stroke="#2553c9" stroke-width="${2*k}"/>`).join('')}
    if(this.multi.size){const M=multiOf(this),R=16*k,rc=(x0,y0,x1,y1)=>`<rect x="${x0-4*k}" y="${y0-4*k}" width="${x1-x0+8*k}" height="${y1-y0+8*k}" fill="#2553c9" fill-opacity=".1" stroke="#2553c9" stroke-width="${2*k}" stroke-dasharray="${5*k} ${3*k}" pointer-events="none"/>`;for(const o of[...M.items,...M.open,...M.st,...M.ann.filter(a=>!a.pts)])s+=rc(o.x-R,o.y-R,o.x+R,o.y+R);for(const P_ of[...M.rooms.map(r=>r.pts),...M.walls.map(w=>[w.a,w.b]),...M.ann.filter(a=>a.pts).map(a=>a.pts)]){const b=bbox(P_);s+=rc(b.x0,b.y0,b.x1,b.y1)}}
    const u=[10,20,50,100,200,500,1000,2000].find(x=>x/k>60)||5000;s+=`<g transform="translate(${this.view.x+14*k} ${this.view.y+(h-18)*k})" pointer-events="none"><path d="M0 ${-5*k}V0H${u}V${-5*k}" fill="none" stroke="#17263c" stroke-width="${1.5*k}"/><text x="${u/2}" y="${-7*k}" text-anchor="middle" font-size="${11*k}" class="dim2">${u/100} m</text></g>`;
    for(const m of S.mark||[])if(m.lvl===l.id)s+=`<circle class="mark" cx="${m.x}" cy="${m.y}" r="${30*k}" fill="none" stroke="#d6246e" stroke-width="${5*k}" pointer-events="none"/>`;
    v.innerHTML=`<g id="${this.uid}">${dessus(s)}</g>`;this.loupe()}
  /* loupe : montre ce que le doigt cache pendant un réglage */
  loupe(){const g=this.drag,z=$('.loupe',this.el);if(!this.doigt||!g||!this.moved||g.k==='pan'||g.k==='tap'||g.k==='fixe'||!this.fin){z.setAttribute('hidden','');return}const w=62*this.k,p=this.fin;z.removeAttribute('hidden');z.classList.toggle('dr',(p.x-this.view.x)/this.view.w<.5&&(p.y-this.view.y)/this.vh()<.45);z.setAttribute('viewBox',`${p.x-w/2} ${p.y-w/2} ${w} ${w}`);z.innerHTML=`<use href="#${this.uid}"/><path d="M${p.x-w*.12} ${p.y}h${w*.24}M${p.x} ${p.y-w*.12}v${w*.24}" stroke="#d6246e" stroke-width="${this.k}" fill="none"/>`}
}
/* pose une pièce rectangulaire : elle se colle aux pièces voisines sans les chevaucher */
export function putRoom(l,type,taille,p){const[a,b]=(taille||'4x3').split('x').map(v=>Math.round(+v*100)),w=a||400,h=b||300,B=l.rooms.map(r=>bbox(r.pts)),libre=(x,y)=>!B.some(q=>x<q.x1-1&&x+w>q.x0+1&&y<q.y1-1&&y+h>q.y0+1),x0=Math.round((p.x-w/2)/10)*10,y0=Math.round((p.y-h/2)/10)*10,X=[x0,...B.flatMap(q=>[q.x0,q.x1,q.x0-w,q.x1-w])],Y=[y0,...B.flatMap(q=>[q.y0,q.y1,q.y0-h,q.y1-h])];let best=null;
  const colle=(x,y)=>B.some(q=>((Math.abs(x-q.x1)<1||Math.abs(x+w-q.x0)<1)&&y<q.y1&&y+h>q.y0)||((Math.abs(y-q.y1)<1||Math.abs(y+h-q.y0)<1)&&x<q.x1&&x+w>q.x0));
  for(const x of X)for(const y of Y){if(!libre(x,y))continue;const d=Math.hypot(x-x0,y-y0)-(colle(x,y)?150:0);if(!best||d<best.d)best={d,x,y}}
  const{x,y}=best||{x:x0,y:y0},r={id:uid(),type,name:'',pts:[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}]};l.rooms.push(r);return r}
export function putSt(l,ty,p,taille=''){const d=ST[ty],[W,D]=String(taille||'').split('x').map(Number),e=newSt(ty,l,{id:uid(),x:Math.round(p.x),y:Math.round(p.y),...(W?{w:W}:{}),...(D?{d:D}:{})});if(d[7]){const s=snapWall(l,p.x,p.y,130);if(s){let n={x:p.x-s.x,y:p.y-s.y},q=Math.hypot(n.x,n.y);if(q>1){n.x/=q;n.y/=q;const o=e.d/2+wallT(l,s)/2;e.x=Math.round(s.x+n.x*o);e.y=Math.round(s.y+n.y*o);e.rot=Math.round(Math.atan2(n.y,n.x)*180/Math.PI-90)}}}if(d[1]==='toit')versLaPente(l,e);structs(l).push(e);return e}
/* un élément de toiture regarde vers le bas de la pente */
let pente=null;export const surToit=f=>{pente=f};const versLaPente=(l,e)=>{const q=pente?.(l,e.x,e.y);if(q&&(q.gx||q.gy))e.rot=Math.round(Math.atan2(-q.gy,-q.gx)*180/Math.PI-90)};
/* pose « intelligente » : colle au mur les éléments muraux, oriente les caméras vers l'extérieur */
const WALLED=new Set('cam sonnette centrale clavier ouverture mouvement mouvement_ext sirene_int sirene_ext bris prise prise_spe sortie32 applique inter rj45 volet radiateur f_rad f_ui f_nour f_col f_arr f_ext borne tableau relais volet_co prise_co serrure'.split(' '));
export function placeSmart(l,ty,p){let{x,y}=p,rot=0;
  if(WALLED.has(ty)){const s=snapWall(l,x,y,ty==='cam'?70:90);if(s){let n={x:p.x-s.x,y:p.y-s.y},d=Math.hypot(n.x,n.y);if(d<1){n={x:-Math.sin(s.rot*Math.PI/180),y:Math.cos(s.rot*Math.PI/180)};d=1}n.x/=d;n.y/=d;if((ty==='cam'||ty==='mouvement_ext'||ty==='sirene_ext'||ty==='sonnette')&&isIn(l,p.x,p.y)&&!isIn(l,s.x-n.x*35,s.y-n.y*35)&&ty!=='cam'){n.x*=-1;n.y*=-1}
    x=s.x+n.x*16;y=s.y+n.y*16;rot=Math.round(Math.atan2(n.y,n.x)*180/Math.PI)}}
  return addItem(ty,x,y,{rot},l)}

/* ---------- import d'un plan image / PDF ---------- */
export const setBg=(src,ar,w=1200)=>{snap();level().bg={src,x:0,y:0,w,ar,op:.85};changed()};
export async function importPlan(file){if(/svg/.test(file.type)||/\.svg$/i.test(file.name)){const t=await file.text(),u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(t),im=new Image();await new Promise((k,n)=>{im.onload=k;im.onerror=n;im.src=u});const c=document.createElement('canvas'),w=im.naturalWidth||1000,h=im.naturalHeight||700,k=2000/Math.max(w,h);c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return setBg(c.toDataURL('image/jpeg',.8),h/w)}
  let cv=document.createElement('canvas');const max=1800;
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){const pdf=await import('../vendor/pdf.js');pdf.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.js',import.meta.url).href;
    const d=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise,pg=await d.getPage(1),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:max/Math.max(v1.width,v1.height)});cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise}
  else{const b=await createImageBitmap(file),k=Math.min(1,max/Math.max(b.width,b.height));cv.width=b.width*k;cv.height=b.height*k;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(b,0,0,cv.width,cv.height)}
  snap();level().bg={src:cv.toDataURL('image/jpeg',.72),x:0,y:0,w:1200,ar:cv.height/cv.width,op:.85};changed()}

/* ---------- maison d'exemple ---------- */
export function demo(p){
  const R=(type,name,x,y,w,h)=>({id:uid(),type,name,pts:[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}]}),O=(type,x,y,rot,w,flip)=>({id:uid(),type,x,y,rot,w:w||OPEN[type][1],flip});
  p.name='Maison d’exemple';p.levels=[{id:'rdc',name:'Rez-de-chaussée',height:250,bg:null,walls:[],rooms:[R('sejour','Séjour',0,0,620,480),R('cuisine','Cuisine',620,0,380,330),R('buanderie','Cellier',1000,0,220,330),R('entree','Entrée',620,330,380,150),R('wc','WC',1000,330,220,150),R('garage','Garage',0,480,430,420),R('chambre','Chambre parents',430,480,410,420),R('sdb','Salle de bains',840,480,380,240),R('technique','Local technique',840,720,380,180),R('terrasse','Terrasse',60,-300,700,300)],
   openings:[O('entree',1000-190,330,0,1),O('baie',330,0,0,300),O('fenetre',0,240,90),O('fenetre',800,0,0,140),O('porte',1000,160,90),O('porte',620,410,90),O('porte',1000,410,90),O('porte',620,200,90),O('garage',210,900,0),O('fenetre',640,900,0),O('porte',760,480,0),O('porte',920,480,0),O('fenetre',1220,600,90,80),O('porte',930,720,0),O('porte',65,480,0),O('fenetre',1220,400,90,60)]},
   {id:'et',name:'Étage',height:250,bg:null,walls:[],rooms:[R('chambre','Chambre 1',0,0,410,330),R('chambre','Chambre 2',410,0,400,330),R('bureau','Bureau',810,0,410,330),R('entree','Palier',0,330,900,220),R('sdb','Salle d’eau',900,330,320,220)],openings:[O('fenetre',200,0,0),O('fenetre',610,0,0),O('fenetre',1015,0,0),O('porte',330,330,0),O('porte',740,330,0),O('porte',900,440,90),O('porte',855,330,0,70),O('fenetre',1220,440,90,60),O('fenetre',300,550,0,80)]}];
  // l'entrée donne sur l'extérieur : couloir ouvert à l'est de la cuisine
  const l=p.levels[0];l.openings[0]={id:uid(),type:'entree',x:1220,y:240,rot:90,w:90};l.rooms[2].name='Entrée / cellier';l.rooms[2].type='entree';l.rooms[3].name='Couloir';
  l.openings.push({id:uid(),type:'porte',x:1080,y:330,rot:0,w:80});
  l.openings=l.openings.filter(o=>!(o.x===1000&&o.y===410));l.rooms[4].pts=[{x:1140,y:330},{x:1220,y:330},{x:1220,y:480},{x:1140,y:480}].map(a=>({...a,x:a.x===1140?1090:a.x}));
  l.rooms[3].pts=[{x:620,y:330},{x:1090,y:330},{x:1090,y:480},{x:620,y:480}];l.openings.find(o=>o.x===1080).x=1045;l.openings.push({id:uid(),type:'porte',x:1090,y:410,rot:90,w:70});
  const st=(l,k,x,y,rot=0,o={})=>{const e=newSt(k,p.levels[l],{id:uid(),x,y,rot,...o});if(isStair(k))sizeStair(e);p.levels[l].st.push(e);return e};p.levels.forEach(l=>{l.st=[];l.rooms.forEach(sync)});
  st(0,'sa_canape3',300,415,180);st(0,'sa_tbasse',300,315);st(0,'de_tapis',300,330,0,{w:260,d:190});st(0,'sa_tv55',300,33);st(0,'sa_table6',118,175,90,{w:180});st(0,'de_suspension',118,175,90);st(0,'sa_biblio',595,120,90,{w:150});st(0,'de_plante',45,435);st(0,'poutre',310,240,90,{w:470});st(0,'poteau',310,250);
  st(0,'cu_bas120',700,42);st(0,'cu_evier2',820,42);st(0,'cu_piano',925,42);st(0,'cu_hotte',925,36,0);st(0,'cu_frigo',958,290,180);st(0,'cu_ilot',800,205,0,{w:140,d:75});st(0,'cu_tabouret',765,275,180);st(0,'cu_tabouret',835,275,180);st(0,'esc_colim',478,402,180,{w:145,n:14,tour:300});st(0,'ch_lit160',560,775,180);st(0,'ch_chevet',453+15,860,180);st(0,'ch_chevet',668,860,180);st(0,'ch_armoire4',802,790,90,{w:190});
  st(0,'ba_bain170',1125,670,180);st(0,'ba_douche',912,538);st(0,'ba_vasque90',1030,516);st(0,'ba_seche',1202,540,90);st(0,'ba_wc_s',1180,450,180);st(0,'ra_ll',1186,130,90);st(0,'ra_etabli',45,640,270);st(0,'ra_etagere',385,560,90);st(0,'ve_velo',330,760,90);
  st(0,'an_veranda',930,-135,180,{w:300,d:250});st(0,'an_bioclim',220,-160,0,{w:300,d:260});st(0,'ja_table',220,-160);st(0,'ja_salon',610,-215,0);st(0,'ja_barbecue',480,-45,180);st(0,'ja_piscine',420,-600);st(0,'ja_transat',-95,-690,90);st(0,'ja_transat',-95,-560,90);st(0,'ja_parasol',-110,-440);st(0,'ja_fruitier',-390,-330);st(0,'ja_olivier',1480,420);st(0,'ja_palmier',-300,-700);st(0,'ja_borne',780,-330);st(0,'ja_borne',30,-330);st(0,'ja_erable',-420,240);st(0,'ja_lavande',640,955);st(0,'ja_massif',1100,960);
  st(0,'an_terr_dalle',210,1165,0,{w:320,d:500});st(0,'ve_citadine',210,1160,90,{z:8});st(0,'ja_haie',-150,1000,90);
  st(1,'ch_lit90',85,125);st(1,'ch_armoire2',345,38);st(1,'ch_lit140',650,120);st(1,'ch_commode',470,300,180);st(1,'bu_bureau',1000,48);st(1,'bu_fauteuil',1000,110,180);st(1,'sa_biblio',1195,200,90);st(1,'ba_douche_a',1160,390);st(1,'ba_wc',960,369);st(1,'ba_vasque60',1060,513,180);st(1,'garde_corps',555,402,90,{w:145});st(1,'garde_corps',478,478,0,{w:145});st(1,'an_balcon',200,-70,180);
  st(1,'to_solaire',420,120,180,{w:520,d:175,nx:5,ny:1});st(1,'to_velux',860,430);st(1,'to_velux',860,120,180);st(1,'to_souche',1060,330,0,{h:115});p.roof={...p.roof,t:'2',p:35,d:40,s:0};Object.assign(p.levels[1].openings[0],{type:'baie',w:180});
  p.lvl=0;p.items=[];const a=(type,x,y)=>p.items.push({id:uid(),lvl:'rdc',type,x,y,rot:0,h:T[type][2],pid:null});a('tableau',860,860);a('baie',1190,860);return p}

/* Les fluides sur le plan : réseaux déduits des appareils posés, proposition d'implantation, déperditions par pièce, nomenclature. */
import {S} from './store.js';import {C} from './data/catalog.js';
import {T,OUT,ROOMS,items,addItem,lvlOf,walls,structs,roomAt,outer,isIn} from './plan.js';import {trip} from './routes.js';
import {rooms,rname,roomOf,wallSpots,extOpen,pick,priceK} from './logic.js';
import {area,center,dist,inPoly,segDist,sum,bbox} from './util.js';import * as F from './fluide.js';
/* types d'appareils du plan reliés aux données de calcul */
export const KIND={f_evier:'evier',f_lav:'lav',f_douche:'douche',f_bain:'bain',f_wc:'wc',f_ll:'ll',f_lv:'lv',f_ext:'ext'};
export const SHARED=['chauffe_eau','vmc','pac'];
export const NET={ef:['Eau froide','#1c6fd1'],ec:['Eau chaude','#c42d52'],ev:['Évacuations','#7a4a22'],ch:['Chauffage','#d2601a'],cl:['Climatisation','#6a3fa3'],air:['Ventilation','#16803f']};
export const DEF={p:3,mat:'per',pers:4,iso:'c',te:'-7',reg:'55/45',emi:'rad',pente:2,ts:60,vit:1.5};
export const cfg=()=>{const o={...DEF,...(S.p.tools?.fluide||{})};for(const k of['p','pers','pente','ts','vit'])o[k]=Number.isFinite(+o[k])&&+o[k]>0?+o[k]:DEF[k];if(!F.TUBE[o.mat])o.mat=DEF.mat;if(!F.ISO[o.iso])o.iso=DEF.iso;if(!F.TBASE[o.te])o.te=DEF.te;if(!F.REG[o.reg])o.reg=DEF.reg;if(!['rad','sol','clim','aucun'].includes(o.emi))o.emi=DEF.emi;return o};
export const setCfg=(k,v)=>{S.p.tools=S.p.tools||{};(S.p.tools.fluide=S.p.tools.fluide||{})[k]=v};
const of=(...t)=>S.p.items.filter(i=>t.includes(i.type)),L=()=>S.p.levels;
/* hauteur absolue d'un appareil, en m */
export const alt=i=>{const k=L().indexOf(lvlOf(i));return(sum(L().slice(0,k),l=>l.height+(l.slab||20))+(i.h||0))/100};
/* trajet d'un tuyau : à l'horizontale le long des murs, puis les montées */
export function pipe(o,i){if(o.id===i.id)return{m:0,legs:[]};const t=trip(o,i),h=sum(t.legs,g=>g.pts.reduce((s,p,k)=>k?s+dist(g.pts[k-1],p):0,0))/100;const a=L().indexOf(lvlOf(o)),b=L().indexOf(lvlOf(i));return{m:h+(a===b?(o.h+i.h)/100:Math.abs(alt(o)-alt(i))+.6),legs:t.legs}}
const near=(i,S2)=>{let b=null;for(const s of S2){const p=pipe(s,i);if(!b||p.m<b.p.m)b={s,p}}return b};
/* réseau d'eau : arrivée, nourrices, appareils ; eau chaude depuis le chauffe-eau */
export function water(){const c=cfg(),A=of('f_arr')[0],N=of('f_nour'),H=of('chauffe_eau')[0]||of('pac').find(i=>/Duo/.test(C[i.pid]?.n||'')),pts=of(...Object.keys(KIND)),main=[],out=[];if(!A)return{A,N,H,pts,main,out,missing:pts.length>0};
  const V={vmax:c.vit},src=N.length?N:[A],by=new Map();for(const i of pts){const k=KIND[i.type],a=F.APP[k],n=near(i,src);if(!by.has(n.s))by.set(n.s,[]);const r={i,k,a,s:n.s,L:n.p.m,legs:n.p.legs};by.get(n.s).push(r);out.push(r)}
  const mk=(o,i,Q,t,net)=>{const p=o.id===i.id?{m:0,legs:[]}:pipe(o,i),q=F.flow(Q);return{o,i,q,n:Q.length,L:p.m,legs:p.legs,tb:F.tube(c.mat,q,13,{...V,vmax:2,L:p.m,jmax:3e4,t}),t,net}};
  const all=pts.map(i=>F.APP[KIND[i.type]][1]),hot=out.filter(r=>r.a[3]);
  const feed=N.length?N.filter(n=>by.has(n)).map(n=>mk(A,n,by.get(n).map(r=>r.a[1]),10,'ef')):[];if(H)feed.push(mk(A,H,hot.map(r=>r.a[1]),10,'ef'));
  const hotf=H?(N.length?N:[]).filter(n=>by.get(n)?.some(r=>r.a[3])).map(n=>mk(H,n,by.get(n).filter(r=>r.a[3]).map(r=>r.a[1]),55,'ec')):[];main.push(...feed,...hotf);
  for(const r of out){const f=feed.find(m=>m.i===r.s),dz=alt(r.i)-alt(A);r.tb=F.tube(c.mat,r.a[1],r.a[2],{...V,vmax:2,L:r.L,jmax:4e4});r.v=F.speed(r.a[1],r.tb[1]);const seg=[[r.a[1],r.tb[1],r.L]];if(f)seg.push([f.q,f.tb[1],f.L]);r.p=F.press(c.p,dz,seg);
    if(r.a[3]&&H){const n=N.length?null:pipe(H,r.i),h=hotf.find(m=>m.i===r.s);r.Lh=n?n.m:r.L;r.legsH=n?n.legs:r.legs;r.vol=Math.PI*(r.tb[1]/2)**2*r.Lh/1000+(h?Math.PI*(h.tb[1]/2)**2*h.L/1000:0);r.wait=r.vol/(r.a[1]*60)*60}}
  return{A,N,H,pts,main,out,q:F.flow(all),tb:F.tube(c.mat,F.flow(all),0,{vmax:2,L:5})}}
/* évacuations : chaque appareil vers la chute la plus proche du même étage */
export function drains(){const c=cfg(),K=of('f_chute');return of(...Object.keys(KIND)).filter(i=>F.APP[KIND[i.type]][4]).map(i=>{const k=KIND[i.type],S2=K.filter(x=>x.lvl===i.lvl),below=K.length&&!S2.length;if(!S2.length)return{i,k,no:1,below};const n=near(i,S2),h=Math.max(.1,n.p.m-(n.s.h+i.h)/100);return{i,k,s:n.s,L:h,legs:n.p.legs,...F.evac(k,h,{pente:c.pente})}})}
/* géométrie thermique d'une pièce */
export function geom(r){const l=r.l,W=walls(l),k=L().indexOf(l),h=l.height/100;let mur=0,vit=0,por=0;const vx={},A=area(r.pts);
  for(const w of W){if(!w.ext)continue;const m={x:(w.a.x+w.b.x)/2,y:(w.a.y+w.b.y)/2};if(r.pts.some((a,i)=>segDist(m,a,r.pts[(i+1)%r.pts.length]).d<4))mur+=dist(w.a,w.b)/100*h}
  for(const q of extOpen(l)){if(q.s.room?.id!==r.id)continue;const b=q.o,H=(b.z1!=null&&b.z0!=null?b.z1-b.z0:{fenetre:120,baie:215,porte:204,entree:215,garage:200}[b.type]||120)/100,a=b.w/100*H;if(b.type==='fenetre'||b.type==='baie'){vit+=a;const e=expo(q.s.n);vx[e]=(vx[e]||0)+a}else por+=a}
  const c=center(r.pts),above=L()[k+1],below=L()[k-1],T1=!above||!isIn(above,c.x,c.y),B1=!below||!isIn(below,c.x,c.y);return{A,mur:Math.max(0,mur-vit-por),vit:vit+por,vx,toit:T1?A:0,sol:B1?A:0,vol:A*h}}
const expo=n=>{if(S.p.nord==null)return'x';const a=((Math.atan2(n.x,-n.y)*180/Math.PI-S.p.nord)%360+360)%360;return a<45||a>=315?'n':a<135?'e':a<225?'s':'o'};
export const TI={sdb:22,cinema:20,sejour:20,cuisine:20,bureau:20,chambre:18,entree:18,wc:18,buanderie:16};
export const heated=()=>rooms().filter(r=>!OUT(r.type)&&!['garage','technique'].includes(r.type));
export function heat(){const c=cfg(),u=F.ISO[c.iso][1],[td,tr]=F.REG[c.reg];return heated().map(r=>{const g=geom(r),ti=TI[r.type]||19,x=F.losses(g,u,ti,+c.te),P=x.W*1.1;return{r,g,ti,W:x.W,P,det:x.det,rad:F.rad50(P,td,tr,ti),sol:F.floorHeat(g.A*.85,P,ti,6)}})}
export function cool(){const c=cfg(),u=F.ISO[c.iso][1];return heated().filter(r=>['sejour','chambre','bureau','cinema','cuisine'].includes(r.type)).map(r=>{const g=geom(r),W=F.cooling({A:g.A,vit:g.vx,mur:g.mur,toit:g.toit,pers:r.type==='sejour'?c.pers:2,app:r.type==='cuisine'?500:r.type==='cinema'||r.type==='sejour'?250:100,umur:u[0],utoit:u[2]});return{r,g,W,kw:F.climSize(W)}})}
export const wet=()=>rooms().filter(r=>['cuisine','sdb','wc','buanderie'].includes(r.type)),mainRooms=()=>rooms().filter(r=>['sejour','chambre','bureau','cinema'].includes(r.type));
/* bouches : débit réglementaire de la pièce, gaine jusqu'au caisson */
export function air(){const n=Math.max(1,mainRooms().length),d=F.vmc(n),V=of('vmc')[0],B=of('f_bou'),nw=rooms().filter(r=>r.type==='wc').length;const Q=r=>!r?d.eau:r.type==='cuisine'?d.cuis:r.type==='sdb'?d.sdb:r.type==='wc'?(nw>1?d.wcm:d.wc):d.eau;const L2=B.map(i=>{const r=roomOf(i),q=Q(r),k=r?.type==='cuisine',D=Math.max(k?125:80,F.gaine(q,k?3.2:2.5));let p={m:0,legs:[]};if(V){const a=L().indexOf(lvlOf(V)),b=L().indexOf(lvlOf(i));p=a===b?{m:Math.hypot(V.x-i.x,V.y-i.y)/100*1.15+.5,legs:[{lvl:i.lvl,pts:[V,i]}]}:pipe(V,i)}const v=F.vair(q,D);return{i,r,q,D,v,L:p.m,legs:p.legs,dp:F.lossAir(q,D,p.m),db:F.airNoise(v,D)}});return{n,d,V,B:L2,q:sum(L2,x=>x.q)}}
/* liaisons frigorifiques et condensats */
export function clim(){const U=of('f_ui'),E=of('f_ue')[0]||of('pac').find(i=>/air\/air/i.test((C[i.pid]?.specs||[]).join())),K=of('f_chute');return U.map(i=>{const p=E&&pipe(E,i),dz=E?Math.abs(alt(E)-alt(i)):0,k=near(i,K.filter(x=>x.lvl===i.lvl)),h=k&&k.p.m-(k.s.h+i.h)/100;return{i,E,L:p?.m||0,legs:p?.legs||[],dz,k:k?.s,Lc:h||0,legsC:k?.p.legs||[],grav:h!=null&&h*3<=Math.max(0,i.h-20)}})}
/* collecteur vers radiateurs */
export function hydro(){const K=of('f_col'),H=heat(),c=cfg(),[td,tr]=F.REG[c.reg];return of('f_rad').map(i=>{const r=roomOf(i),n=r?of('f_rad').filter(x=>x.lvl===i.lvl&&inPoly(r.pts,x.x,x.y)).length:1,h=H.find(x=>x.r.id===r?.id),P=(h?.P||0)/n,k=near(i,K),q=F.hflow(P,td-tr);const tb=F.TUBE.multi.L.find(t=>F.speed(q/3600,t[1])<=.5)||F.TUBE.multi.L[3];return{i,r,P,p50:(h?.rad||0)/n,q,tb,L:k?.p.m||0,legs:k?.p.legs||[],k:k?.s}})}

/* ---------- traits à dessiner sur un niveau ---------- */
export function lines(l,show){const o=[],add=(legs,k,w,off=0)=>{for(const g of legs||[])if(g.lvl===l.id)o.push({pts:g.pts,c:NET[k][1],k,w,off})};
  try{if(show.ef||show.ec){const w=water();for(const m of w.main)if(show[m.net])add(m.legs,m.net,2.6,m.net==='ec'?5:0);for(const r of w.out){if(show.ef)add(r.legs,'ef',1.8);if(show.ec&&r.legsH)add(r.legsH,'ec',1.8,5)}}if(show.ev)for(const d of drains())if(d.legs)add(d.legs,'ev',d.d/18,-6);if(show.ch)for(const h of hydro())add(h.legs,'ch',2,9);if(show.cl)for(const u of clim()){add(u.legs,'cl',2.4,-10)}if(show.air)for(const b of air().B)add(b.legs,'air',b.D/22)}catch(e){console.error(e)}return o}
export const drawNet=(l,show,k)=>{const S2=new Set();return'<g fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">'+lines(l,show).map(x=>{const P=x.pts.map(p=>`${(p.x+x.off).toFixed(1)} ${(p.y+x.off).toFixed(1)}`).join('L'),q=x.k+P;if(S2.has(q))return'';S2.add(q);return`<path d="M${P}" stroke="${x.c}" stroke-opacity=".85" stroke-width="${(x.w*k).toFixed(2)}" ${x.k==='ev'?`stroke-dasharray="${9*k} ${4*k}"`:x.k==='air'?`stroke-dasharray="${2*k} ${6*k}"`:''}/>`}).join('')+'</g>'};

/* ---------- proposition ---------- */
export function autoFluide({eau=true,evacu=true,ecs=true,vent=true,emi='rad',ext=true}={}){S.p.items=S.p.items.filter(i=>!(i.auto&&!i.lock&&T[i.type][3]==='fluide'));setCfg('emi',emi);const all=rooms().filter(r=>!OUT(r.type));if(!all.length)return 0;const g=(t,p,l,o={})=>p&&addItem(t,p.x,p.y,{rot:p.rot||0,pid:S.p.sel[t]||pick(t,{tier:2})?.id||null,auto:1,...o},l),find=(...t)=>{for(const x of t){const r=all.find(r=>r.type===x);if(r)return r}return all[0]},has=t=>S.p.items.some(i=>i.type===t);
  const tech=find('technique','buanderie','garage','entree'),at=(r,k,n=7,sk=[])=>wallSpots(r.l,r,n,sk)[k],used=l=>S.p.items.filter(i=>i.lvl===l.id);
  const spot=(r,h=0)=>{const s=wallSpots(r.l,r,9,used(r.l));return s[h%Math.max(1,s.length)]||center(r.pts)};
  if(eau){if(!has('f_arr'))g('f_arr',spot(tech,0),tech.l);
    const map={douche:'f_douche',baignoire:'f_bain',lavabo:'f_lav',wc:'f_wc',evier:'f_evier'};
    for(const l of L())for(const e of structs(l))if(map[e.k])g(map[e.k],{x:e.x,y:e.y,rot:e.rot},l);
    const inR=(r,...t)=>S.p.items.some(i=>t.includes(i.type)&&i.lvl===r.l.id&&inPoly(r.pts,i.x,i.y));
    for(const r of all){if(r.type==='cuisine'){if(!inR(r,'f_evier'))g('f_evier',spot(r,2),r.l);if(!inR(r,'f_lv')){const v=S.p.items.find(i=>i.type==='prise_spe'&&/vaisselle/i.test(i.use||''));g('f_lv',v?{x:v.x+25,y:v.y}:spot(r,4),v?lvlOf(v):r.l)}}if(r.type==='sdb'){if(!inR(r,'f_lav'))g('f_lav',spot(r,1),r.l);if(!inR(r,'f_douche','f_bain'))g('f_douche',spot(r,5),r.l)}if(r.type==='wc'&&!inR(r,'f_wc'))g('f_wc',spot(r,3),r.l)}
    if(!has('f_ll')){const v=S.p.items.find(i=>i.type==='prise_spe'&&/lave-linge/i.test(i.use||'')),w=find('buanderie','sdb','garage','cuisine');g('f_ll',v?{x:v.x+25,y:v.y}:spot(w,4),v?lvlOf(v):w.l)}
    if(ext&&!has('f_ext')){const q=extOpen(L()[0]).find(q=>['baie','garage'].includes(q.o.type));if(q)g('f_ext',{x:q.o.x+q.s.n.x*16-q.s.n.y*(q.o.w/2+60),y:q.o.y+q.s.n.y*16+q.s.n.x*(q.o.w/2+60)},L()[0])}
    for(const l of L()){const P=S.p.items.filter(i=>i.lvl===l.id&&KIND[i.type]);if(P.length<2||S.p.items.some(i=>i.lvl===l.id&&i.type==='f_nour'))continue;const c={x:sum(P,i=>i.x)/P.length,y:sum(P,i=>i.y)/P.length},R=all.filter(r=>r.l===l&&['technique','buanderie','sdb','wc','cuisine','garage'].includes(r.type)).sort((a,b)=>dist(center(a.pts),c)-dist(center(b.pts),c))[0];if(R)g('f_nour',l===tech.l?spot(tech,2):spot(R,6),l)}}
  if(ecs&&!has('chauffe_eau')&&!S.p.items.some(i=>i.type==='pac'))g('chauffe_eau',spot(tech,3),tech.l,{auto:0});
  if(evacu)for(const l of L()){const W=S.p.items.filter(i=>i.lvl===l.id&&KIND[i.type]&&i.type!=='f_ext');const todo=W.slice(),big=todo.sort((a,b)=>(b.type==='f_wc')-(a.type==='f_wc'));for(const i of big){const K=S.p.items.filter(x=>x.type==='f_chute'&&x.lvl===l.id),lim=i.type==='f_wc'?280:500;if(K.some(k=>dist(k,i)<lim))continue;const r=roomOf(i);if(r)g('f_chute',{x:i.x+(center(r.pts).x>i.x?-1:1)*0+28,y:i.y+28},l)}}
  if(vent){if(!has('vmc')){const w=find('buanderie','technique','wc','sdb');const c=center(w.pts);g('vmc',{x:c.x+30,y:c.y-35},w.l,{auto:0})}for(const r of wet()){const c=center(r.pts);g('f_bou',{x:c.x-28,y:c.y-30},r.l)}
    for(const l of L())for(const q of extOpen(l))if(q.s.room&&['sejour','chambre','bureau','cinema'].includes(q.s.room.type)&&['fenetre','baie'].includes(q.o.type))g('f_ea',{x:q.o.x-q.s.n.x*20,y:q.o.y-q.s.n.y*20},l)}
  if(emi==='rad'||emi==='sol'){g('f_col',spot(tech,5),tech.l);if(emi==='rad')for(const r of heated()){if(['wc'].includes(r.type)||area(r.pts)<3)continue;const n=area(r.pts)>25?2:1,win=extOpen(r.l).filter(q=>q.s.room?.id===r.id&&q.o.type==='fenetre');for(let k=0;k<n;k++){const q=win[k];g('f_rad',q?{x:q.o.x-q.s.n.x*18,y:q.o.y-q.s.n.y*18}:spot(r,3+k*3),r.l)}}}
  if(emi==='clim'){const q=extOpen(L()[0]).slice(-1)[0];if(q)g('f_ue',{x:q.o.x+q.s.n.x*70+q.s.n.y*140,y:q.o.y+q.s.n.y*70-q.s.n.x*140},L()[0]);for(const x of cool().filter(x=>x.r.type!=='cuisine')){const beds=structs(x.r.l).filter(e=>/^lit/.test(e.k)&&inPoly(x.r.pts,e.x,e.y)),s=wallSpots(x.r.l,x.r,9,used(x.r.l)).sort((a,b)=>Math.min(...beds.map(e=>dist(e,b)),999)-Math.min(...beds.map(e=>dist(e,a)),999))[0];g('f_ui',s,x.r.l,{w:Math.round(x.kw*1000)})}}
  return items('fluide').length}

/* ---------- contrôles ---------- */
export function checks(){const o=[],w=water(),n=w.pts.length;const a=(k,st,t,s='')=>o.push({k,st,t,s});if(!rooms().some(r=>!OUT(r.type)))return o;
  if(!n)a('eau',0,'Aucun appareil d’eau sur le plan','Lancez la proposition dans l’onglet Fluide.');else{a('eau',w.A?1:0,'Arrivée d’eau posée',w.A?'':'Posez-la : les diamètres et la pression en dépendent.');
    if(w.A){const b=w.out.filter(r=>r.p<1);a('eau',+!b.length,'Au moins 1 bar à chaque robinet',b.map(r=>`${r.a[0]} (${rname(roomOf(r.i))}) : ${r.p.toFixed(1).replace('.',',')} bar`).join(', '));a('eau',cfg().p<=3.01?1:0,'Pression d’arrivée de 3 bars au plus',cfg().p>3?'Ajoutez un réducteur de pression après le compteur.':'');const lg=w.out.filter(r=>r.vol>3);a('eau',lg.length?.5:1,'Moins de 3 litres d’eau stagnante dans chaque départ d’eau chaude',lg.map(r=>r.a[0]+' '+rname(roomOf(r.i))).join(', '))}
    a('eau',of('f_van').length?1:.5,'Vanne d’arrêt accessible',of('f_van').length?'':'Posez une vanne générale juste après l’arrivée, et une par pièce d’eau si possible.');if(w.pts.some(i=>F.APP[KIND[i.type]][3]))a('ecs',w.H?1:0,'Production d’eau chaude',w.H?'':'Posez un chauffe-eau.');
    const D=drains(),bad=D.filter(d=>d.no||d.st===0),mid=D.filter(d=>!d.no&&d.st===.5);a('evac',bad.length?0:mid.length?.5:1,'Évacuations possibles jusqu’à une chute',[...bad,...mid].map(d=>`${F.APP[d.k][0]} (${rname(roomOf(d.i))}) : ${d.no?'pas de chute à cet étage':d.c[0]||''}`).join(' '))}
  const A=air(),miss=wet().filter(r=>!A.B.some(b=>b.r?.id===r.id));a('air',A.V?1:0,'Ventilation mécanique',A.V?'':'Posez un caisson de VMC.');a('air',+!miss.length,'Une bouche d’extraction par pièce d’eau',miss.map(rname).join(', '));{const m=mainRooms().filter(r=>!of('f_ea').some(i=>i.lvl===r.l.id&&inPoly(r.pts,i.x,i.y)));a('air',+!m.length,'Une entrée d’air par pièce principale',m.map(rname).join(', '))}
  const c=cfg();if(c.emi==='rad'){const m=heat().filter(h=>h.r.type!=='wc'&&h.g.A>=3&&!of('f_rad','radiateur').some(i=>i.lvl===h.r.l.id&&inPoly(h.r.pts,i.x,i.y)));a('ch',+!m.length,'Un émetteur dans chaque pièce chauffée',m.map(h=>rname(h.r)).join(', '))}if(c.emi==='sol'){const m=heat().filter(h=>!h.sol.ok);a('ch',m.length?.5:1,'Sol à 28 °C au plus',m.map(h=>`${rname(h.r)} : appoint de ${Math.round(h.sol.app)} W`).join(', '))}
  const U=clim();if(U.length){a('cl',+!!U[0].E,'Unité extérieure posée');const l=U.filter(u=>u.L>20);if(l.length)a('cl',.5,'Liaisons de plus de 20 m','Vérifiez la longueur admise et la charge de fluide dans la notice.');const p=U.filter(u=>!u.grav);if(p.length)a('cl',.5,'Condensats sans pente suffisante',p.map(u=>rname(roomOf(u.i))).join(', ')+' : évacuez vers l’extérieur ou ajoutez une pompe de relevage.')}
  return o}

/* ---------- nomenclature ---------- */
const line=(k,name,qty,unit,pu,grp)=>({k,name,qty,unit,pu:priceK(k,pu),trade:'fluide',grp});
const slugd=s=>String(s).replace(/[^\d,]+/g,'-').replace(/^-|-$/g,'').replace(/,/g,'.');
export function pipesBom(){const o=[],c=cfg(),m=new Map(),add=(k,n,q,u,p,g='Tuyaux')=>{const e=m.get(k);if(e)e.qty+=q;else{const x=line(k,n,q,u,p,g);m.set(k,x);o.push(x)}};const w=water(),tn=(t,mat)=>[`f-${mat}-${slugd(t[0])}`,`Tube ${F.TUBE[mat].n} ${t[0]}`,t[2]];
  for(const x of w.main)if(x.L)add(...tn(x.tb,c.mat).slice(0,2),x.L*1.1,'m',x.tb[2]);for(const r of w.out)if(r.L){add(...tn(r.tb,c.mat).slice(0,2),(r.L+(r.legsH?r.Lh:0))*1.1,'m',r.tb[2]);add('f-raccord','Raccords, colliers et robinets d’arrêt par appareil',1,'lot',22)}
  for(const d of drains())if(d.L)add('f-pvc-'+d.d,`Tube PVC évacuation Ø ${d.d}`,d.L*1.1,'m',{32:2,40:2.4,50:3,63:4,75:5,100:6}[d.d]||6);if(of('f_chute').length)add('f-pvc-100','Tube PVC évacuation Ø 100',of('f_chute').length*3,'m',6);
  for(const h of hydro())if(h.L)add(...tn(h.tb,'multi').slice(0,2),h.L*2.2,'m',h.tb[2]);if(c.emi==='sol'&&of('f_col').length){const H=heat();add('f-sol-tube','Tube de plancher chauffant PER 16',sum(H,h=>h.sol.tot)*1.05,'m',.9);add('f-sol-dalle','Dalles à plots isolantes',sum(H,h=>h.g.A),'m²',14)}
  for(const u of clim())if(u.L)add('f-frigo','Liaison frigorifique 1/4 – 3/8 isolée',u.L*1.1,'m',9);for(const b of air().B)if(b.L)add('f-gaine-'+b.D,`Gaine de ventilation isolée Ø ${b.D}`,b.L*1.1,'m',b.D>100?5.5:3.8);
  for(const x of o)if(x.unit==='m'||x.unit==='m²')x.qty=Math.ceil(x.qty);return o}

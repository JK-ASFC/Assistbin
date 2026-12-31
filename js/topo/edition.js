/* Gestes de l'éditeur de schémas, sans la page : copier, saisir en texte, ranger, aligner, insérer, croquis, blocs. */
import {EQ,LI,a as fl} from './catalogue.js';import {pos,place,voir,ranger,lire,li,eq,nom} from './modele.js';import {type} from './texte.js';
const J=o=>JSON.parse(JSON.stringify(o)),r20=v=>Math.round(v/20)*20,fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* ---------- copier et coller, entre schémas et entre projets ---------- */
export function copier(F,X){const s=new Set(X),n=F.n.filter(x=>s.has(x.id)),z=F.z.filter(x=>s.has(x.id)),i=new Set(n.map(x=>x.id));return J({n,z,l:F.l.filter(l=>i.has(l.a)&&i.has(l.b))})}
export const boite=(P,v='phy')=>{const X=[],Y=[];for(const n of P.n){const p=pos(n,v);X.push(p.x);Y.push(p.y)}for(const z of P.z||[]){X.push(z.x,z.x+z.w);Y.push(z.y,z.y+z.h)}const x=Math.min(...X),y=Math.min(...Y);return{x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y}};
export function coller(F,P,uid,{x,y,vue='phy',ip=true}={}){const b=boite(P,vue),dx=x==null?60:r20(x-b.x-b.w/2),dy=y==null?60:r20(y-b.y-b.h/2),M=new Map(),I=[];for(const n0 of P.n){const n=J(n0);n.id=uid();M.set(n0.id,n.id);n.x+=dx;n.y+=dy;if(n.lx!=null){n.lx+=dx;n.ly+=dy}delete n.sub;if(!ip){delete n.ip;delete n.mac;delete n.ifs}F.n.push(n);I.push(n.id)}for(const z0 of P.z||[]){const z=J(z0);z.id=uid();z.x+=dx;z.y+=dy;F.z.push(z);I.push(z.id)}for(const l0 of P.l){const a=M.get(l0.a),c=M.get(l0.b);if(!a||!c)continue;const l=J(l0);l.id=uid();l.a=a;l.b=c;delete l.lab;if(l.pts)l.pts=l.pts.map(p=>[p[0]+dx,p[1]+dy]);F.l.push(l)}if(P.stp)F.stp=1;return I}
/* ---------- « box > switch > 3 PC, NAS » ---------- */
const MOTS=[[/^c(?:oe|œ)urs?(?: de reseau)?$/,'coeur'],[/^acces$/,'acc'],[/^(?:postes?|pcs?|ordis?|ordinateurs?)$/,'pc'],[/^portables?$/,'lap'],[/^(?:tels?|telephones?)$/,'telip'],[/^minitels?$/,'minitel'],[/^bornes?$/,'ap'],[/^cameras?$/,'cam'],[/^serveurs?$/,'srvr'],[/^imprimantes?$/,'impr'],[/^switch(?:s|es)?$/,'swm'],[/^box$/,'box'],[/^nas$/,'nas'],[/^(?:tv|teles?|televisions?)$/,'tv'],[/^internet$/,'net'],[/^routeurs?$/,'rt'],[/^(?:pare-?feux?|firewalls?)$/,'ngfw'],[/^onduleurs?$/,'ups'],[/^smartphones?$/,'tel_m'],[/^tablettes?$/,'tab']];
const CENTRE=n=>fl(n.k,'b')?0:fl(n.k,'r')||n.k==='box'?1:n.k==='net'?3:2;
export function saisir(t,uid,devine){const F={n:[],l:[],z:[]},rangs=[];for(const g of String(t).slice(0,4000).split(/>|→|\n/).slice(0,20)){const R=[];for(const w of g.split(/[,;+]|\bet\b/).slice(0,40)){const m=/^\s*(?:(\d{1,3})\s*[x×]?\s+)?(.*?)\s*$/.exec(w);if(!m||!m[2])continue;const f=fold(m[2]),k=MOTS.find(([r])=>r.test(f))?.[1]||type(m[2].replace(/s\b/g,'')),nb=Math.min(200,+m[1]||1);for(let i=0;i<nb&&F.n.length<500;i++){const n={id:uid(),k:EQ[k]?k:'srvr',x:0,y:0,name:nb>1?`${EQ[k]?.n||m[2]} ${i+1}`:/^[A-Z]{2,}[\w-]*\d/.test(m[2])?m[2]:''};F.n.push(n);R.push(n)}}if(R.length)rangs.push(R)}
  const lie=(a,b)=>F.l.push({id:uid(),a:a.id,b:b.id,k:devine?.(a.k,b.k)||'rj6'}),chef=R=>[...R].sort((a,b)=>CENTRE(a)-CENTRE(b))[0];if(rangs.length===1){const c=chef(rangs[0]);if(rangs[0].length>1)rangs[0].filter(n=>n!==c).forEach(n=>lie(c,n))}else for(let i=1;i<rangs.length;i++){const c=rangs[i-1].length===1?rangs[i-1][0]:chef(rangs[i-1]);rangs[i].forEach(n=>lie(c,n))}if(F.n.length)ranger(F);return F}
/* ---------- ranger : arbre, étoile, anneau, couches ; tout le schéma ou une partie ---------- */
export const FORMES={arbre:'En arbre',etoile:'En étoile',anneau:'En anneau',couches:'En couches'};
export const rang=n=>{const e=eq(n);if(['net','fai','nuage','mpls'].includes(n.k)||e.fam==='nuage')return 0;if(fl(n.k,'r')||/^(box|ont|modem)$/.test(n.k))return 1;if(['coeur','spine','swl3','chassis'].includes(n.k))return 2;if(['dist','leaf','tor'].includes(n.k))return 3;if(fl(n.k,'b'))return 4;if(['srvr','nas','san','hyp','srv','ipbx','pabx'].includes(n.k))return 5;return 6};
export function disposer(F,vue,forme='arbre',ids=null){const V=voir(F,vue),S=ids?new Set(ids):null,n=V.n.filter(x=>!S||S.has(x.id));if(n.length<2)return 0;const I=new Set(n.map(x=>x.id)),l=V.l.filter(x=>I.has(x.a)&&I.has(x.b)),av=boite({n},vue),T=n.filter(x=>x.k!=='txt'),vo=new Map(T.map(x=>[x.id,[]]));for(const x of l){vo.get(x.a)?.push(x.b);vo.get(x.b)?.push(x.a)}const met=(x,X,Y)=>place(x,vue,r20(X),r20(Y)),dans=(p,z)=>p.x>=z.x&&p.x<=z.x+z.w&&p.y>=z.y&&p.y<=z.y+z.h,ZO=S?[]:F.z.filter(z=>!z.v||z.v===vue).map(z=>[z,new Set(n.filter(x=>dans(pos(x,vue),z)).map(x=>x.id))]).sort((a,b)=>a[1].size-b[1].size);
  if(forme==='arbre')ranger({...F,n:F.n.filter(x=>I.has(x.id)),l:F.l.filter(x=>I.has(x.a)&&I.has(x.b)),z:[]},vue);
  else if(forme==='anneau'){const O=[],reste=new Set(T.map(x=>x.id));let c=[...reste].sort((a,b)=>vo.get(b).length-vo.get(a).length)[0];while(c){O.push(c);reste.delete(c);c=vo.get(c).filter(i=>reste.has(i)).sort((a,b)=>vo.get(a).length-vo.get(b).length)[0]||[...reste][0]}const by=new Map(T.map(x=>[x.id,x])),R=Math.max(200,O.length*150/(2*Math.PI));O.forEach((i,k)=>{const a=-Math.PI/2+k*2*Math.PI/O.length;met(by.get(i),Math.cos(a)*R*1.15,Math.sin(a)*R)})}
  else if(forme==='etoile'){const by=new Map(T.map(x=>[x.id,x])),c=[...T].sort((a,b)=>vo.get(b.id).length-vo.get(a.id).length)[0],D=new Map([[c.id,0]]),pere=new Map(),Q=[c.id];for(let i=0;i<Q.length;i++)for(const j of vo.get(Q[i]))if(!D.has(j)){D.set(j,D.get(Q[i])+1);pere.set(j,Q[i]);Q.push(j)}for(const x of T)if(!D.has(x.id)){D.set(x.id,1);pere.set(x.id,c.id)}const enf=i=>[...pere].filter(([,p])=>p===i).map(([j])=>j),f=new Map(),feu=i=>{const E=enf(i),v=E.length?E.reduce((s,j)=>s+feu(j),0):1;f.set(i,v);return v};feu(c.id);const nb=[];for(const d of D.values())nb[d]=(nb[d]||0)+1;const ray=[0];for(let d=1;d<nb.length;d++)ray[d]=Math.max(ray[d-1]+190,(nb[d]||1)*150/(2*Math.PI));/* chaque branche reçoit un angle selon ses feuilles */const pl=(i,a0,a1)=>{const d=D.get(i),a=(a0+a1)/2,x=by.get(i);met(x,d?Math.cos(a)*ray[d]*1.12:0,d?Math.sin(a)*ray[d]:0);let u=a0;for(const j of enf(i)){const w=(a1-a0)*f.get(j)/Math.max(1,f.get(i));pl(j,u,u+w);u+=w}};pl(c.id,-Math.PI/2,Math.PI*1.5);ecarter(T,vue)}
  else{const L=[];for(const x of T)(L[rang(x)]=L[rang(x)]||[]).push(x);const ix=new Map(),rows=L.filter(Boolean);rows.forEach(r=>r.forEach((x,i)=>ix.set(x.id,(i+.5)/r.length)));for(let t=0;t<6;t++)for(const r of t%2?[...rows].reverse():rows){const m=new Map(r.map(x=>{const w=vo.get(x.id).filter(j=>!r.some(y=>y.id===j));return[x,w.length?w.reduce((s,j)=>s+ix.get(j),0)/w.length:ix.get(x.id)]}));r.sort((a,b)=>m.get(a)-m.get(b));r.forEach((x,i)=>ix.set(x.id,(i+.5)/r.length))}const W=170,M=10,R=rows.flatMap(r=>{const o=[];for(let i=0;i<r.length;i+=M)o.push(r.slice(i,i+M));return o}),mx=Math.max(...R.map(r=>r.length));R.forEach((r,y)=>r.forEach((x,i)=>met(x,((mx-r.length)/2+i)*W,y*190)))}
  /* une partie rangée reste à sa place */
  if(S){const ap=boite({n},vue),dx=r20(av.x+av.w/2-ap.x-ap.w/2),dy=r20(av.y+av.h/2-ap.y-ap.h/2);for(const x of n){const p=pos(x,vue);place(x,vue,p.x+dx,p.y+dy)}}for(const x of l)delete F.l.find(q=>q.id===x.id)?.pts;
  /* une zone suit son contenu ; un étranger tombé dedans est poussé dehors ; à défaut, la zone est posée vide à côté */
  const mg=new Map(),TA=n.length+F.z.length>700?1:0,hors=[];for(const[z,I]of TA?[]:ZO){if(!I.size)continue;const m=Math.max(0,...ZO.filter(([q,J])=>q!==z&&J.size&&J.size<=I.size&&mg.has(q)&&[...J].every(i=>I.has(i))).map(([q])=>mg.get(q)))+1,P=n.filter(x=>I.has(x.id)).map(x=>pos(x,vue)),X=P.map(p=>p.x),Y=P.map(p=>p.y),b={x:Math.min(...X)-60-m*20,y:Math.min(...Y)-50-m*30};b.w=Math.max(...X)+60+m*20-b.x;b.h=Math.max(...Y)+90+m*15-b.y;
    const E={x:b.x-70,y:b.y-100,w:b.w+140,h:b.h+170},depl=[];let bon=true;for(const x of n){if(I.has(x.id)||x.k==='txt'||!dans(pos(x,vue),{x:b.x-30,y:b.y-60,w:b.w+60,h:b.h+90}))continue;if(ZO.some(([q,J])=>mg.has(q)&&J.has(x.id))){bon=false;break}
      const o=pos(x,vue);let best=null,bd=1e9;for(let t=0;t<=1;t+=.05)for(const c of[{x:E.x+E.w*t,y:E.y},{x:E.x+E.w*t,y:E.y+E.h},{x:E.x,y:E.y+E.h*t},{x:E.x+E.w,y:E.y+E.h*t}]){const d=Math.hypot(c.x-o.x,c.y-o.y);if(d<bd&&n.every(q=>{if(q===x)return true;const v=depl.find(e=>e[0]===q)?.[1]||pos(q,vue);return Math.abs(v.x-c.x)>=100||Math.abs(v.y-c.y)>=110})&&ZO.every(([q,J])=>!mg.has(q)||J.has(x.id)||!dans(c,{x:q.x-50,y:q.y-70,w:q.w+100,h:q.h+110}))){bd=d;best=c}}if(!best){bon=false;break}depl.push([x,best])}
    if(!bon){hors.push(z);continue}for(const[x,c]of depl)met(x,c.x,c.y);Object.assign(z,b);mg.set(z,m)}
  for(const[z,I]of ZO)if(!I.size&&n.some(x=>x.k!=='txt'&&dans(pos(x,vue),z)))hors.push(z);if(hors.length){const V=n.map(x=>pos(x,vue)),y=Math.max(...V.map(p=>p.y),...[...mg.keys()].map(z=>z.y+z.h))+140;let x=Math.min(...V.map(p=>p.x));for(const z of hors){Object.assign(z,{x:r20(x),y:r20(y),w:260,h:140});x+=290}}
  return n.length}
function ecarter(T,vue){for(let t=0;t<60;t++){let b=0;for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const p=pos(T[i],vue),q=pos(T[j],vue),dx=q.x-p.x,dy=q.y-p.y;if(Math.abs(dx)<120&&Math.abs(dy)<120){b=1;const s=dx>=0?1:-1,u=dy>=0?1:-1;if(Math.abs(dx)>=Math.abs(dy))place(T[j],vue,q.x+s*20,q.y);else place(T[j],vue,q.x,q.y+u*20)}}if(!b||T.length>400)break}}
/* ---------- repères aimantés : le déplacement se cale sur le centre des voisins ---------- */
export function aimant(T,A,dx,dy,tol){let mx=null,my=null;for(const t of T){const x=t.x+dx,y=t.y+dy;for(const a of A){const ex=a.x-x,ey=a.y-y;if(Math.abs(ex)<=tol&&(!mx||Math.abs(ex)<Math.abs(mx.e)))mx={e:ex,v:a.x};if(Math.abs(ey)<=tol&&(!my||Math.abs(ey)<Math.abs(my.e)))my={e:ey,v:a.y}}}return{dx:dx+(mx?.e||0),dy:dy+(my?.e||0),gx:mx?.v,gy:my?.v}}
/* ---------- insérer un équipement au milieu d'un câble ---------- */
export function inserer(F,l,n,uid,devine){const B=l.b,q={...J(l),id:uid(),a:n.id,b:B};delete q.lab;delete q.pa;delete q.pts;delete q.len;const ka=F.n.find(x=>x.id===l.a),kb=F.n.find(x=>x.id===B);l.b=n.id;delete l.pb;delete l.pts;if(+l.len>1){const m=Math.round(l.len/2*10)/10;q.len=Math.round((l.len-m)*10)/10;l.len=m}const da=devine?.(ka.k,n.k),db=devine?.(n.k,kb.k);if(da&&li(l).fam==='cu'&&LI[da].fam==='cu')l.k=da;if(db&&li(q).fam==='cu'&&LI[db].fam==='cu')q.k=db;F.l.push(q);return q}
export const pretDe=(p,P)=>{let m=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/L));m=Math.min(m,Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy))}return m};
/* ---------- chercher ---------- */
export function trouver(F,q){const w=fold(q).trim().split(/\s+/).filter(Boolean),h=s=>String(s||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(!w.length)return[];const mac=h(q).length>=4&&/[:\-.]/.test(q)?h(q):'';return F.n.filter(n=>{const t=fold([nom(n),eq(n).n,n.ip,n.mac,n.dns,n.model,n.site,n.role,n.vlan&&'vlan '+n.vlan,n.note,n.ifs,n.d?.ser].filter(Boolean).join(' '));return w.every(x=>t.includes(x))||mac&&h(n.mac).includes(mac)}).slice(0,60)}
/* ---------- croquis : des traits à main levée deviennent un schéma ---------- */
export function alleger(P,t=3){if(P.length<3)return P;const a=P[0],b=P[P.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let m=0,k=0;for(let i=1;i<P.length-1;i++){const p=P[i],d=L<4?Math.hypot(p[0]-a[0],p[1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i}}return m<=t?[a,b]:[...alleger(P.slice(0,k+1),t).slice(0,-1),...alleger(P.slice(k),t)]}
/* part de la forme dans son enveloppe convexe : un nuage a des creux, un rond, un rectangle ou un triangle n'en ont pas */
const plein=(P,A)=>{const S=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),d=L=>{const H=[];for(const p of L){while(H.length>1&&x(H[H.length-2],H[H.length-1],p)<=0)H.pop();H.push(p)}H.pop();return H},H=[...d(S),...d([...S].reverse())];let B=0;H.forEach((p,i)=>{const q=H[(i+1)%H.length];B+=p[0]*q[1]-q[0]*p[1]});return A/(Math.abs(B/2)||1)};
const forme=P=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y,d=Math.hypot(w,h)||1,a=P[0],b=P[P.length-1],ferme=Math.hypot(a[0]-b[0],a[1]-b[1])<d*.3&&P.length>3&&d>24;let A=0,per=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];per+=Math.hypot(q[0]-p[0],q[1]-p[1])}A=Math.abs(A/2);return{ferme,x:x+w/2,y:y+h/2,w,h,d,a,b,part:A/(w*h||1),ronde:4*Math.PI*A/(per*per||1),plein:plein(P,A)}};
export function croquis(T,uid,devine){const S=T.map(t=>({...forme(t.p),t})),N=S.filter(s=>s.ferme),F={n:[],l:[],z:[],pris:[]};N.sort((a,b)=>b.d-a.d);const zones=N.filter(s=>N.some(q=>q!==s&&q.d<s.d*.6&&Math.abs(q.x-s.x)<s.w/2&&Math.abs(q.y-s.y)<s.h/2));for(const s of zones){F.z.push({id:uid(),k:'site',v:'',x:r20(s.x-s.w/2),y:r20(s.y-s.h/2),w:Math.max(80,r20(s.w)),h:Math.max(60,r20(s.h)),name:''});F.pris.push(s.t.id)}
  const E=N.filter(s=>!zones.includes(s)).map(s=>{const k=s.plein<.92?'net':s.part<.62?'ap':s.part<.87?'rt':s.w>s.h*1.7?'swm':'srvr',n={id:uid(),k,x:r20(s.x),y:r20(s.y),name:''};F.n.push(n);F.pris.push(s.t.id);return{s,n}}),vers=p=>{let m=null,d=1e9;for(const e of E){const q=Math.max(0,Math.hypot(p[0]-e.s.x,p[1]-e.s.y)-e.s.d/2);if(q<d){d=q;m=e}}return d<90?m:null};for(const s of S.filter(s=>!s.ferme)){const a=vers(s.a),b=vers(s.b);if(!a||!b||a===b)continue;F.l.push({id:uid(),a:a.n.id,b:b.n.id,k:devine?.(a.n.k,b.n.k)||'rj6'});F.pris.push(s.t.id)}
  /* de la place entre les logos : on agrandit le croquis s'il est trop serré */
  let m=1e9;for(let i=0;i<F.n.length;i++)for(let j=i+1;j<F.n.length;j++)m=Math.min(m,Math.max(Math.abs(F.n[i].x-F.n[j].x),Math.abs(F.n[i].y-F.n[j].y)));if(m<140&&m>5){const f=140/m,b=boite(F),X=b.x+b.w/2,Y=b.y+b.h/2;for(const n of F.n){n.x=r20(X+(n.x-X)*f);n.y=r20(Y+(n.y-Y)*f)}for(const z of F.z){z.x=r20(X+(z.x-X)*f);z.y=r20(Y+(z.y-Y)*f);z.w=r20(z.w*f);z.h=r20(z.h*f)}}return F}
/* ---------- blocs prêts à poser ---------- */
export const BLOCS=[['coeur2','Cœur en double','Deux cœurs, quatre accès, aucun point unique de panne',`!stp
a=coeur 1,0 Cœur 1
b=coeur 2.4,0 Cœur 2
c=acc 0,1.5 Accès 1
d=acc 1.15,1.5 Accès 2
e=acc 2.3,1.5 Accès 3
f=acc 3.4,1.5 Accès 4
a-b os2+ 10 100 Gb/s
a-c om4 60 10 Gb/s
b-c om4 60 10 Gb/s
a-d om4 60 10 Gb/s
b-d om4 60 10 Gb/s
a-e om4 60 10 Gb/s
b-e om4 60 10 Gb/s
a-f om4 60 10 Gb/s
b-f om4 60 10 Gb/s`],['dmz','DMZ','Un pare-feu, un proxy inverse et un serveur web à part',`f=ngfw 0,0 Pare-feu
s=swm 1.3,0 Switch DMZ;;50
p=srvr 2.6,-.5 Proxy inverse;;50
w=srvr 2.6,.7 Serveur web;;50
[dmz .75,-1.15 2.6x2.7 DMZ]
f-s rj6a 2 10 Gb/s;;;50
s-p rj6a 2 10 Gb/s;;;50
s-w rj6a 2 10 Gb/s;;;50`],['etage','Étage type','Un switch PoE, deux bornes, postes, téléphones, imprimante',`s=swp 1.5,0 Switch de l’étage;;10, 30, 40
a=ap 0,1.3 Borne 1;;10, 40
b=ap 1,1.3 Borne 2;;10, 40
p=pc 2,1.3 Postes;;10
t=telip 3,1.3 Téléphones;;30
i=impr 4,1.3 Imprimante;;10
[etage -.5,-.75 5x2.95 Étage]
s-a poe 35 2,5 Gb/s
s-b poe 45 2,5 Gb/s
s-p rj6 25 1 Gb/s;;;10
s-t poe 25 1 Gb/s;;;30
s-i rj6 20 1 Gb/s;;;10`],['wan2','Deux accès Internet','Fibre et secours 5G derrière une paire de pare-feu',`i=net .6,0 Fibre
j=rt4g 2.4,0 Secours 5G
a=ngfw .6,1.4 Pare-feu 1
b=ngfw 2.4,1.4 Pare-feu 2
s=swm 1.5,2.7 Switch
i-a os2 1 Gb/s
j-b rj6 5
a-b ha
a-s rj6a 2 10 Gb/s
b-s rj6a 2 10 Gb/s`],['voip','Téléphonie IP','Standard, lien opérateur, postes et fax',`o=net 0,0 Opérateur SIP
s=sbc 1.4,0 SBC
p=ipbx 2.8,0 Standard IP;;30
w=swp 2.8,1.4 Switch PoE;;30
t=telip 1.4,2.7 Accueil;;30
u=telip 2.8,2.7 Bureaux;;30
g=ata 4.2,2.7 Adaptateur;;30
f=fax 5.4,2.7 Fax
o-s sip
s-p rj6 2;;;30
p-w rj6 2;;;30
w-t poe 20;;;30
w-u poe 30;;;30
w-g rj6 15;;;30
g-f paire 2`],['ancien','Lignes analogiques','Un standard, des postes, un Minitel et un fax',`n=nra 0,0 Central
p=pabx 1.5,0 Standard
a=tel 0,1.4 Poste 1
b=tel 1.1,1.4 Poste 2
m=minitel 2.2,1.4 Minitel
f=fax 3.3,1.4 Fax
n-p paire 900
p-a paire 30
p-b paire 40
p-m paire 25
p-f paire 20`],['video','Vidéosurveillance','Enregistreur, switch PoE et quatre caméras',`n=nvr 0,0 Enregistreur;;50
s=swp 1.5,0 Switch vidéo;;50
a=cam 0,1.4 Entrée;;50
b=cam 1,1.4 Parking;;50
c=cam 2,1.4 Couloir;;50
d=cam 3,1.4 Réserve;;50
n-s rj6 2 1 Gb/s;;;50
s-a poe 40;;;50
s-b poe 70;;;50
s-c poe 25;;;50
s-d poe 35;;;50`],['serveurs','Trois serveurs en grappe','Deux switchs, trois hyperviseurs, une baie de disques',`a=tor 1,0 Switch A
b=tor 2.4,0 Switch B
h=hyp 0,1.5 Nœud 1
i=hyp 1.2,1.5 Nœud 2
j=hyp 2.4,1.5 Nœud 3
n=nas 3.7,1.5 Sauvegarde
a-b dac+ 1 100 Gb/s
a-h dac 2 25 Gb/s
b-h dac 2 25 Gb/s
a-i dac 2 25 Gb/s
b-i dac 2 25 Gb/s
a-j dac 2 25 Gb/s
b-j dac 2 25 Gb/s
b-n dac 3 25 Gb/s`],['distant','Site distant','Routeur, switch, borne et tunnel vers le siège',`v=net 0,0 Internet
f=utm 0,1.2 Pare-feu du site
s=swp 0,2.4 Switch
a=ap -1.1,3.6 Borne
p=pc 0,3.6 Postes
t=telip 1.1,3.6 Téléphones
v-f os2 1 Gb/s
f-s rj6 2
s-a poe 25
s-p rj6 20
s-t poe 20`]];
export const bloc=(b,uid)=>lire(b[3],uid,b[1]);

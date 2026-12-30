/* Chemins de câbles : chaque câble longe les murs à hauteur de plafond, descend à la bonne hauteur
   et change d'étage par un passage posé sur le plan (sinon à l'aplomb du tableau ou de la baie). */
import {S} from './store.js';import {C} from './data/catalog.js';
import {T,walls,isIn,lvlOf} from './plan.js';import {dist,segDist} from './util.js';
const SLABH=l=>l.slab||20,FAR=250; // au-delà de 2,5 m d'un mur, dehors : câble enterré
export const wired=i=>{const c=T[i.type][4],p=C[i.pid];return!c||(['cam','sonnette'].includes(i.type)&&p&&!p.poe)?null:c};
/* départ de chaque câble : la baie, le tableau, l'ampli pour les enceintes, la régie pour la lumière de scène */
const DE={Cat6:'baie',HP:'av_ampli',DMX:'av_reg'};
export const srcOf=i=>{const t=DE[T[i.type][4]]||'tableau',L=S.p.items.filter(x=>x.type===t);return L.length<2?L[0]:L.sort((a,b)=>(a.lvl!==i.lvl)-(b.lvl!==i.lvl)||dist(a,i)-dist(b,i))[0]};

/* graphe des murs d'un niveau, avec un nœud au droit de chaque point demandé */
function graph(l,pts){const W=walls(l),N=[],E=[],key=new Map(),node=p=>{const kx=Math.round(p.x/8),ky=Math.round(p.y/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const n=key.get((kx+a)+','+(ky+b));if(n!==undefined&&dist(N[n],p)<9)return n}const n=N.push({x:p.x,y:p.y})-1;E.push([]);key.set(kx+','+ky,n);return n};
  const link=(a,b,k='mur')=>{if(a===b)return;const d=dist(N[a],N[b])*(k==='mur'?1:1.4);E[a].push([b,d,k]);E[b].push([a,d,k])};
  const cut=W.map(()=>[]),at={};for(const p of pts){let b=null;W.forEach((w,i)=>{const h=segDist(p,w.a,w.b);if(!b||h.d<b.d)b={...h,i}});at[p.id]=b;if(b)cut[b.i].push(b.t)}
  W.forEach((w,i)=>{const t=[0,...cut[i],1].sort((a,b)=>a-b);let prev=null;for(const u of t){const n=node({x:w.a.x+(w.b.x-w.a.x)*u,y:w.a.y+(w.b.y-w.a.y)*u});if(prev!==null)link(prev,n);prev=n}});
  // relie par le plafond les murs isolés
  const comp=()=>{const c=N.map(()=>-1);let k=0;N.forEach((_,s)=>{if(c[s]>=0)return;const q=[s];c[s]=k;while(q.length)for(const[m]of E[q.pop()])if(c[m]<0){c[m]=k;q.push(m)}k++});return[c,k]};
  for(let g=0;g<30;g++){const[c,k]=comp();if(k<2)break;let b=null;N.forEach((p,i)=>{if(c[i])return;N.forEach((q,j)=>{if(!c[j])return;const d=dist(p,q);if(!b||d<b[0])b=[d,i,j]})});link(b[1],b[2],'plafond')}
  return{N,E,at:id=>{const b=at[id];return b?{n:node(b),d:b.d}:null}}}
function dijkstra(G,s){const D=G.N.map(()=>Infinity),P=[],done=[];D[s]=0;for(;;){let u=-1;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<Infinity&&(u<0||D[i]<D[u]))u=i;if(u<0)break;done[u]=1;for(const[v,w]of G.E[u])if(D[u]+w<D[v]){D[v]=D[u]+w;P[v]=u}}
  return{D,path:t=>{const o=[];for(let n=t;n!==undefined;n=P[n])o.push(G.N[n]);return o}}}

let memo=null;const keep=()=>{if(!memo){memo={};queueMicrotask(()=>memo=null)}return memo};
export const reset=()=>{memo=null};
/* passage vertical : celui que l'utilisateur a posé, sinon le mur de l'autre étage le plus proche du tableau ou de la baie */
const risers=()=>S.p.items.filter(i=>i.type==='passage');
const auto=()=>{const M=keep();if(M.auto)return M.auto;const o={};for(const t of['baie','tableau']){const s=S.p.items.find(i=>i.type===t);if(!s)continue;for(const l of S.p.levels){let b=null;for(const w of walls(l)){const h=segDist(s,w.a,w.b);if(!b||h.d<b.d)b=h}const p=b&&b.d>30?b:s;o[s.id+l.id]={id:s.id+l.id,x:p.x,y:p.y}}}return M.auto=o};
export function net(){const M=keep();if(M.net)return M.net;const g={};
  for(const l of S.p.levels){const pts=S.p.items.filter(i=>i.lvl===l.id).map(i=>({id:i.id,x:i.x,y:i.y}));for(const r of risers())pts.push({id:'r:'+r.id,x:r.x,y:r.y});for(const r of Object.values(auto()))pts.push({id:'r:'+r.id,x:r.x,y:r.y});g[l.id]=graph(l,pts)}
  return M.net=g}
const from=(l,id)=>{const M=keep(),k='d'+l.id+id;if(M[k]!==undefined)return M[k];const G=net()[l.id],a=G.at(id);return M[k]=a?{a,...dijkstra(G,a.n)}:null};

/* trajet entre deux points posés ; o est le départ (tableau, baie ou point précédent du circuit) */
export function trip(o,i){const M=keep(),k='t'+o.id+'>'+i.id;if(M[k])return M[k];
  const L=S.p.levels,lo=lvlOf(o),li=lvlOf(i),a=L.indexOf(lo),b=L.indexOf(li),legs=[];let m=0,ground=0,riser=null;
  const run=(l,s,e,p,q)=>{const vert=x=>x.startsWith('r:');const F=from(l,s),G=net()[l.id],t=G.at(e);if(!F||!t||!Number.isFinite(F.D[t.n])){const d=Math.abs(p.x-q.x)+Math.abs(p.y-q.y);legs.push({lvl:l.id,pts:[p,{x:q.x,y:p.y},q]});return d}
    const pts=[p,...F.path(t.n).reverse(),q],off=(x,p,k)=>{if(x>FAR&&!vert(k)&&!isIn(l,p.x,p.y))ground+=x;return x};legs.push({lvl:l.id,pts});return F.D[t.n]+off(F.a.d,p,s)+off(t.d,q,e)};
  if(a===b)m=run(lo,o.id,i.id,o,i);
  else{const R=risers(),src=srcOf(i)||o;riser=R.length?R.slice().sort((x,y)=>dist(x,o)-dist(y,o))[0]:auto()[src.id+(lvlOf(src)===lo?li:lo).id]||src;const p={x:riser.x,y:riser.y};m=run(lo,o.id,'r:'+riser.id,o,p)+run(li,'r:'+riser.id,i.id,p,i);
    for(let k=Math.min(a,b);k<Math.max(a,b);k++)m+=L[k].height+SLABH(L[k])}
  const up=(l,h)=>Math.max(0,l.height-Math.min(h,l.height));
  // départ et arrivée : descente depuis le plafond
  m+=up(lo,o.h)+up(li,i.h);if(ground)m+=120;
  return M[k]={m:m/100,legs,riser:riser&&riser.type==='passage'?riser:null,floors:Math.abs(a-b),ground:ground/100}}
export function route(i){const c=wired(i),o=c&&srcOf(i);return!o||o.id===i.id?null:{...trip(o,i),o,kind:c}}

/* longueur d'un circuit : on enchaîne les points au plus court */
export function chain(a){const t=S.p.items.find(i=>i.type==='tableau');let cur=t||a[0],L=0;const o=a.slice(),seq=[];while(o.length){let b=0;o.forEach((x,k)=>{if(trip(cur,x).m<trip(cur,o[b]).m)b=k});const n=o.splice(b,1)[0];if(n.id!==cur.id)L+=trip(cur,n).m;seq.push([cur,n]);cur=n}return{m:Math.ceil(L*1.08+1),seq}}

/* numéros de câbles : attribués une fois, ils ne bougent plus quand on ajoute un appareil */
export function number(){const L=S.p.items.filter(i=>wired(i)==='Cat6'&&srcOf(i)&&srcOf(i).id!==i.id),used=new Set();let ch=false;for(const i of L){if(!(i.cn>0)||used.has(i.cn)){if(i.cn){delete i.cn}continue}used.add(i.cn)}let n=1;for(const i of L.filter(i=>!i.cn).sort((a,b)=>S.p.levels.indexOf(lvlOf(a))-S.p.levels.indexOf(lvlOf(b))||a.x-b.x)){while(used.has(n))n++;i.cn=n;used.add(n);ch=true}return ch}
export const cid=i=>'R'+String(i.cn||0).padStart(3,'0');

/* circuits électriques : fournis par logic.js */
let circ=()=>[];export const setCircuits=f=>circ=f;
export const powerLegs=()=>circ().filter(c=>c.items).flatMap(c=>chain(c.items).seq.map(([a,b])=>trip(a,b).legs));

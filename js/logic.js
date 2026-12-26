import {pipesBom} from './fluplan.js';import {btBom} from './pages/reseau-bt.js';import {S} from './store.js';
import {chain,trip,setCircuits} from './routes.js';import {C,CAT,PANEL,DEVICES,WIRE,byType,PDATE} from './data/catalog.js';
import {T,ROOMS,OUT,OPEN,segs,isIn,roomAt,outer,items,addItem,cable,lvlOf,sees,fovPoly,camSpec,reach} from './plan.js';
import {inPoly,center,area,perim,dist,sum,segDist,slug,bbox,num} from './util.js';
export const price=p=>S.p.prices[p.id??p]??p.price??0;
export const priceK=(k,d)=>S.p.prices[k]??d;
/* prix datés : ceux de l'utilisateur portent leur date, les autres celle du catalogue ; au-delà de six mois, à revérifier */
export const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
export function setPrice(k,v){if(v===''||v==null){delete S.p.prices[k];delete S.p.pdate[k];return}S.p.prices[k]=Math.max(0,+v||0);S.p.pdate[k]=today();const h=((S.p.ph=S.p.ph||{})[k]=S.p.ph[k]||[]),n=[today(),S.p.prices[k]];if(h.length&&h[h.length-1][0]===n[0])h[h.length-1]=n;else h.push(n);if(h.length>60)h.shift()}
export function priceInfo(k){const own=S.p.prices[k]!==undefined,d=own?S.p.pdate[k]:PDATE;return{own,date:d,old:!d||Date.now()-new Date(d)>183*864e5,txt:!d?'sans date':own?new Date(d).toLocaleDateString('fr-FR'):new Date(d).toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}}
export const rooms=()=>S.p.levels.flatMap(l=>l.rooms.map(r=>({...r,l})));
export const rname=r=>r?(r.name||ROOMS[r.type][0]):'Extérieur';
export const roomOf=i=>roomAt(lvlOf(i),i.x,i.y);
export const surface=()=>sum(rooms().filter(r=>!OUT(r.type)&&r.type!=='garage'),r=>area(r.pts));
/* meilleur produit pour un type, une gamme et une marque */
export function pick(type,{tier=2,brand,f=()=>true}={}){let L=byType(type).filter(f);if(brand&&L.some(p=>p.b===brand))L=L.filter(p=>p.b===brand);
  return L.slice().sort((a,b)=>(Math.abs(a.tier-tier)*3-(a.best?1:0))-(Math.abs(b.tier-tier)*3-(b.best?1:0))||a.price-b.price)[0]}
const clearAuto=(trade,types)=>{S.p.items=S.p.items.filter(i=>!(i.auto&&!i.lock&&T[i.type][3]===trade&&(!types||types.includes(i.type))))};
const inward=(r,a,b,x,y,d=16)=>{const L=dist(a,b)||1,n={x:-(b.y-a.y)/L,y:(b.x-a.x)/L};return inPoly(r.pts,x+n.x*d,y+n.y*d)?n:{x:-n.x,y:-n.y}};
const rotOf=n=>Math.round(Math.atan2(n.y,n.x)*180/Math.PI);
/* moins de 60 cm d'une baignoire ou d'une douche */
const wet=(l,p)=>(l.st||[]).some(e=>{if(!/baignoire|douche/.test(e.k))return false;const r=-e.rot*Math.PI/180,x=p.x-e.x,y=p.y-e.y,u=x*Math.cos(r)-y*Math.sin(r),v=x*Math.sin(r)+y*Math.cos(r);return Math.hypot(Math.max(0,Math.abs(u)-e.w/2),Math.max(0,Math.abs(v)-e.d/2))<63});
/* positions libres le long des murs d'une pièce */
export function wallSpots(l,r,n,skip=[]){const c=[];r.pts.forEach((a,i)=>{const b=r.pts[(i+1)%r.pts.length],L=dist(a,b);for(let t=35;t<=L-35;t+=15){const x=a.x+(b.x-a.x)*t/L,y=a.y+(b.y-a.y)*t/L;if(l.openings.some(o=>Math.hypot(o.x-x,o.y-y)<o.w/2+18))continue;const m=inward(r,a,b,x,y);const p={x:x+m.x*16,y:y+m.y*16,rot:rotOf(m)};if(skip.some(s=>dist(s,p)<45)||wet(l,p))continue;c.push(p)}});
  if(!c.length)return[];const o=[];for(let k=0;k<n;k++)o.push(c[Math.floor((k+.5)*c.length/n)%c.length]);return o}
const doorsOf=(l,r,ty=['entree','porte','garage','baie'])=>l.openings.filter(o=>ty.includes(o.type)&&r.pts.some((a,i)=>segDist(o,a,r.pts[(i+1)%r.pts.length]).d<(r.nw?26:10)));
function byDoor(l,r,o,d=24){let best=null;r.pts.forEach((a,i)=>{const b=r.pts[(i+1)%r.pts.length],h=segDist(o,a,b);if(h.d>(r.nw?26:10))return;const L=dist(a,b),u={x:(b.x-a.x)/L,y:(b.y-a.y)/L},n=inward(r,a,b,h.x,h.y);for(const s of[1,-1]){const k=o.w/2+d,x=h.x+u.x*s*k,y=h.y+u.y*s*k,q={x:x+n.x*16,y:y+n.y*16,rot:rotOf(n)};if(inPoly(r.pts,q.x,q.y)&&!best&&!wet(l,q))best=q}});return best}

/* ================= VIDÉO ================= */
export const extOpen=l=>l.openings.map(o=>({o,s:outer(l,o)})).filter(q=>q.s);
const WG={entree:6,porte:5,baie:4,garage:4,fenetre:2};
export function coverage(l){const sg=segs(l),cams=items('video',l);return extOpen(l).map(q=>{const x=q.o.x+q.s.n.x*90,y=q.o.y+q.s.n.y*90;const by=cams.filter(c=>sees(l,c,x,y,125,sg)||(c.type==='sonnette'&&Math.hypot(c.x-x,c.y-y)<260));return{...q,by}})}
export function autoVideo({tier=2,brand,max=6,bell=true,indoor=false,wifi=false}){clearAuto('video');const l=S.p.levels[0],sg=segs(l),ext=extOpen(l);if(!ext.length)return 0;
  brand=brand||(wifi?'Eufy':{1:'Reolink',2:'Ubiquiti UniFi',3:'Ubiquiti UniFi'}[tier]);const f=p=>(wifi?!p.poe:p.poe),main=pick('cam',{tier,brand,f:p=>f(p)&&(p.form==='bullet'||p.form==='dome')})||pick('cam',{tier,f});let n=0;
  const cand=[];const out=(x,y)=>!isIn(l,x,y);
  for(const r of l.rooms){if(OUT(r.type))continue;for(const a of r.pts){const q=[[1,1],[1,-1],[-1,1],[-1,-1]],fr=q.filter(d=>out(a.x+d[0]*30,a.y+d[1]*30));if(fr.length===3){const dx=sum(fr,d=>d[0]),dy=sum(fr,d=>d[1]);cand.push({x:a.x+Math.sign(dx)*18,y:a.y+Math.sign(dy)*18})}else if(fr.length===1)cand.push({x:a.x+fr[0][0]*22,y:a.y+fr[0][1]*22})}}
  for(const q of ext)if(q.o.type!=='fenetre')cand.push({x:q.o.x+q.s.n.x*18,y:q.o.y+q.s.n.y*18});
  const tg=ext.map(q=>({x:q.o.x+q.s.n.x*90,y:q.o.y+q.s.n.y*90,w:WG[q.o.type]}));
  for(const s of sg){if(!s.room)continue;const L=dist(s.a,s.b);for(let t=100;t<L;t+=220){const x=s.a.x+(s.b.x-s.a.x)*t/L,y=s.a.y+(s.b.y-s.a.y)*t/L,m=inward(s.room,s.a,s.b,x,y),p={x:x-m.x*320,y:y-m.y*320};if(out(x-m.x*30,y-m.y*30)&&out(p.x,p.y))tg.push({...p,w:.8})}}
  if(bell){const e=ext.find(q=>q.o.type==='entree')||ext.find(q=>q.o.type==='porte');if(e){const p=pick('sonnette',{tier,brand,f:x=>wifi?!x.poe:x.poe})||pick('sonnette',{tier}),rot=rotOf(e.s.n),u={x:-e.s.n.y,y:e.s.n.x};addItem('sonnette',e.o.x+e.s.n.x*14+u.x*(e.o.w/2+22),e.o.y+e.s.n.y*14+u.y*(e.o.w/2+22),{rot,pid:p.id,auto:1},l);n++}}
  const left=new Set(tg);const opts=[];for(const c of cand)for(let r=0;r<360;r+=15){const i={...c,rot:r,pid:main.id,type:'cam'};const hit=tg.filter(t=>sees(l,i,t.x,t.y,125,sg));if(hit.length)opts.push({i,hit})}
  for(let k=0;k<max;k++){let b=null,bs=0;for(const o of opts){const s=sum(o.hit.filter(t=>left.has(t)),t=>t.w);if(s>bs){bs=s;b=o}}if(!b||bs<1.6)break;addItem('cam',b.i.x,b.i.y,{rot:b.i.rot,pid:main.id,auto:1},l);b.hit.forEach(t=>left.delete(t));n++}
  if(indoor){const r=l.rooms.find(r=>r.type==='entree')||l.rooms.find(r=>r.type==='sejour');if(r){const v=r.pts[0],c=center(r.pts),p=pick('cam',{tier,brand,f:p=>p.form==='int'})||pick('cam',{tier:1,f:p=>p.form==='int'}),a=Math.atan2(c.y-v.y,c.x-v.x);addItem('cam',v.x+Math.cos(a)*30,v.y+Math.sin(a)*30,{rot:Math.round(a*180/Math.PI),pid:p.id,h:220,auto:1},l);n++}}
  autoNvr(brand||C[main.id].b,tier,wifi);return n}
export function autoNvr(brand,tier=2,wifi){for(const k in S.p.extra)if(C[k]?.type==='nvr'||C[k]?.type==='disque')delete S.p.extra[k];const n=items('video').length;if(!n)return;const f=p=>p.ch>=n;const p=pick('nvr',{tier,brand,f:q=>f(q)&&(wifi||q.ports>=n)})||pick('nvr',{tier,brand,f})||pick('nvr',{tier,f});if(p)S.p.extra[p.id]=1}
const MB={2:2.5,3:3,4:4,5:5,8:8,12:12,16:16};
/* disque d'une caméra en To : continu, sur détection (part du temps estimée) ou sans enregistrement */
export const camTo=i=>i.recm==='n'?0:(MB[C[i.pid]?.mp]||4)*10.8*(i.recj||S.p.video.days)/1000*(i.recm==='m'?(S.p.video.part||20)/100:1);
export function videoStats(){const it=items('video').filter(i=>C[i.pid]),mb=sum(it,i=>MB[C[i.pid].mp]||4),to=sum(it,i=>camTo(i)),w=sum(it.filter(i=>C[i.pid].poe),i=>C[i.pid].w);return{n:it.length,mb,to,w,poe:it.filter(i=>C[i.pid].poe).length}}

/* ================= ALARME ================= */
export function autoAlarme({tier=2,brand='Ajax',bris=false,out=false,fire=true,water=true,up=false}){clearAuto('alarme');const g=(t,x,y,l,o={})=>{const p=pick(t,{tier,brand});addItem(t,x,y,{pid:p.id,auto:1,...o},l)};let hall;
  S.p.levels.forEach((l,li)=>{const ext=extOpen(l);
    for(const q of ext)if(li===0||up){g('ouverture',q.o.x-q.s.n.x*16-q.s.n.y*q.o.w*.38,q.o.y-q.s.n.y*16+q.s.n.x*q.o.w*.38,l);if(bris&&q.o.type==='baie')g('bris',q.o.x-q.s.n.x*70,q.o.y-q.s.n.y*70,l)}
    for(const r of l.rooms){if(OUT(r.type))continue;const c=center(r.pts),ex=ext.filter(q=>q.s.room===r);
      const need=li===0?(['sejour','garage','entree'].includes(r.type)||(r.type==='bureau'&&ex.length)):r.type==='entree';
      if(need&&area(r.pts)>5){const v=r.pts.slice().sort((a,b)=>Math.min(...ex.map(q=>dist(b,q.o)),9e9)-Math.min(...ex.map(q=>dist(a,q.o)),9e9))[0],a=Math.atan2(c.y-v.y,c.x-v.x);g('mouvement',v.x+Math.cos(a)*28,v.y+Math.sin(a)*28,l,{rot:Math.round(a*180/Math.PI)})}
      if(fire&&(r.type==='entree'||r.type==='chambre'))g('fumee',c.x+(r.type==='entree'?40:0),c.y+30,l);
      if(water&&['sdb','buanderie','cuisine','technique'].includes(r.type)){const w=wallSpots(l,r,3)[2];if(w)g('eau',w.x,w.y,l)}}});
  const l=S.p.levels[0],ext=extOpen(l);hall=l.rooms.find(r=>r.type==='entree')||l.rooms.find(r=>r.type==='sejour');
  const e=ext.find(q=>q.o.type==='entree')||ext.find(q=>q.o.type==='porte')||ext[0];
  if(e){const p=e.s.room&&byDoor(l,e.s.room,e.o,34);if(p)g('clavier',p.x,p.y,l,{rot:p.rot});const u={x:-e.s.n.y,y:e.s.n.x};g('sirene_ext',e.o.x+e.s.n.x*16-u.x*(e.o.w/2+70),e.o.y+e.s.n.y*16-u.y*(e.o.w/2+70),l)}
  if(hall){const c=center(hall.pts);g('sirene_int',c.x-35,c.y-25,l)}
  const cr=l.rooms.find(r=>r.type==='bureau')||l.rooms.find(r=>r.type==='technique')||l.rooms.find(r=>r.type==='sejour')||hall;if(cr){const s=wallSpots(l,cr,5)[3];if(s)g('centrale',s.x,s.y,l,{rot:s.rot})}
  if(out)for(const q of ext.filter(q=>q.o.type==='baie'||q.o.type==='garage').slice(0,3))g('mouvement_ext',q.o.x+q.s.n.x*20+q.s.n.y*(q.o.w/2+30),q.o.y+q.s.n.y*20-q.s.n.x*(q.o.w/2+30),l,{rot:rotOf(q.s.n)});
  const t=pick('telecommande',{tier,brand});for(const k in S.p.extra)if(C[k]?.type==='telecommande')delete S.p.extra[k];S.p.extra[t.id]=2}
export function alarmScore(){const it=items('alarme'),has=t=>it.some(i=>i.type===t),l=S.p.levels[0],ext=extOpen(l),ok=ext.filter(q=>it.some(i=>(i.type==='ouverture'||i.type==='mouvement_ext')&&i.lvl===l.id&&Math.hypot(i.x-q.o.x,i.y-q.o.y)<q.o.w/2+80));
  const ce=it.find(i=>i.type==='centrale'),cp=ce&&C[ce.pid],bed=rooms().filter(r=>r.type==='chambre'),bedOk=bed.filter(r=>it.some(i=>i.type==='fumee'&&i.lvl===r.l.id&&inPoly(r.pts,i.x,i.y)));
  const L=[['Centrale posée',has('centrale')?1:0,15,'Ajoutez une centrale, au cœur de la maison et loin des accès.'],[`Accès du rez-de-chaussée protégés (${ok.length}/${ext.length})`,ext.length?ok.length/ext.length:0,30,'Posez un contact d’ouverture sur chaque porte et fenêtre accessible.'],
   ['Mouvement dans les lieux de passage',Math.min(1,it.filter(i=>i.type==='mouvement').length/2),15,'Deux détecteurs au moins : séjour et couloir.'],['Sirène intérieure',has('sirene_int')?1:0,10,'La sirène intérieure écourte l’intrusion.'],['Sirène extérieure visible',has('sirene_ext')?1:0,8,'Placez-la en façade, à plus de 3 m du sol.'],
   ['Commande près de l’entrée',has('clavier')||has('sirene_int')&&Object.keys(S.p.extra).some(k=>C[k]?.type==='telecommande')?1:0,5,'Clavier ou badge à l’entrée.'],['Secours mobile de la centrale',cp&&/4G|SIM|GSM/.test(cp.specs.join())?1:0,7,'Choisissez une centrale avec carte SIM : elle prévient même box coupée.'],
   ['Fumée (obligatoire : un par logement au moins)',bed.length?Math.min(1,(bedOk.length+(has('fumee')?1:0))/(bed.length)):has('fumee')?1:0,10,'Couloir des chambres d’abord, puis chaque chambre.']];
  return{score:Math.round(sum(L,x=>x[1]*x[2])),L}}

/* ================= ÉLECTRICITÉ ================= */
export function minima(r){const a=area(r.pts);switch(r.type){case'sejour':return{prise:Math.max(5,Math.min(7,Math.ceil(a/4))),lumiere:1,rj45:2};case'chambre':case'bureau':return{prise:3,lumiere:1,rj45:1};case'cuisine':return{prise:a<=4?3:6,lumiere:1,sortie32:1,prise_spe:2};case'entree':return{prise:a>4?1:0,lumiere:1};case'sdb':return{prise:1,lumiere:1};case'wc':return{prise:1,lumiere:1};case'cinema':return{prise:6,lumiere:1,rj45:2};case'garage':case'buanderie':case'technique':return{prise:a>4?1:0,lumiere:1};default:return{}}}
export function normCheck(){return rooms().filter(r=>!OUT(r.type)).map(r=>{const m=minima(r),it=items('elec').filter(i=>i.lvl===r.l.id&&inPoly(r.pts,i.x,i.y)),miss=[];for(const k in m){const n=it.filter(i=>i.type===k||(k==='lumiere'&&i.type==='applique')).length;if(n<m[k])miss.push({k,need:m[k],n})}return{r,miss}})}
export function autoElec({comfort=1,heat=false,volets=true,ev=true,ecs=true,pac=false,gate=false}){clearAuto('elec');const g=(t,s,l,o={})=>s&&addItem(t,s.x,s.y,{rot:s.rot||0,auto:1,...o},l);const all=rooms().filter(r=>!OUT(r.type));const find=(...t)=>{for(const x of t){const r=all.find(r=>r.type===x);if(r)return r}return all[0]};if(!all.length)return;
  const wash=find('buanderie','technique','garage','sdb','cuisine'),tech=find('technique','garage','buanderie','entree');
  for(const r of all){const l=r.l,m=minima(r),a=area(r.pts);const used=[];const extra=comfort===2?(['sejour','cinema'].includes(r.type)?4:['chambre','bureau','cuisine','garage'].includes(r.type)?2:['entree','technique'].includes(r.type)?1:0):0;
    const dl=doorsOf(l,r,['entree','porte']);if(m.lumiere){g('lumiere',center(r.pts),l);if(a>30)g('lumiere',{x:center(r.pts).x+130,y:center(r.pts).y},l)}
    dl.slice(0,r.type==='entree'||r.type==='sejour'?2:1).forEach(d=>{const s=byDoor(l,r,d);if(s){used.push(s);g('inter',s,l)}});
    const nP=(m.prise||0)+extra,nS=(m.prise_spe||0)+(r===wash?2:0)+(r===wash&&r.type!=='cuisine'?0:0),nJ=(m.rj45||0)+(comfort===2&&m.rj45?1:0),n4=m.sortie32||0,nH=heat&&!['garage','technique','buanderie','wc'].includes(r.type)?Math.max(1,Math.ceil(a*(r.type==='sdb'?110:75)/1000)):0;
    const sp=wallSpots(l,r,nP+nS+nJ+n4+nH,used);let k=0;const seq=[];const pool={prise:nP,prise_spe:nS,rj45:nJ,sortie32:n4,radiateur:nH};const tot=sum(Object.values(pool));for(let i=0;i<tot;i++){const t=Object.keys(pool).filter(t=>pool[t]>0).sort((a,b)=>pool[b]-pool[a])[0];pool[t]--;seq.push(t)}
    const uses=r.type==='cuisine'?['Four','Lave-vaisselle']:[];if(r===wash)uses.push('Lave-linge','Sèche-linge');let u=0,kp=0;
    for(const t of seq){const s=sp[k++];if(!s)break;const o={};if(t==='prise_spe')o.use=uses[u++]||'Spécialisée';if(t==='prise'&&r.type==='cuisine'&&kp++<4)o.h=110;if(t==='radiateur')o.pid=pick('radiateur',{tier:2}).id;g(t,s,l,o)}
    if(volets)for(const q of extOpen(l).filter(q=>q.s.room&&q.s.room.id===r.id&&['fenetre','baie'].includes(q.o.type)))g('volet',{x:q.o.x-q.s.n.x*18,y:q.o.y-q.s.n.y*18},l)}
  const at=(r,k,n=7)=>wallSpots(r.l,r,n)[k];
  g('vmc',{x:center(wash.pts).x+30,y:center(wash.pts).y-35},wash.l,{pid:pick('vmc',{tier:2}).id});if(ecs)g('chauffe_eau',at(tech,1),tech.l,{pid:pick('chauffe_eau',{tier:2}).id});
  if(ev){const r=find('garage','entree');g('borne',at(r,3),r.l,{pid:pick('borne',{tier:2}).id})}
  const l0=S.p.levels[0],ext=extOpen(l0);for(const q of ext.filter(q=>['entree','baie'].includes(q.o.type))){const uu={x:-q.s.n.y,y:q.s.n.x};g('applique',{x:q.o.x+q.s.n.x*16-uu.x*(q.o.w/2+30),y:q.o.y+q.s.n.y*16-uu.y*(q.o.w/2+30),rot:0},l0,{pid:pick('applique',{tier:1}).id})}
  if(pac){const q=ext[0];if(q)g('pac',{x:q.o.x+q.s.n.x*70+q.s.n.y*150,y:q.o.y+q.s.n.y*70+q.s.n.x*150},l0,{pid:pick('pac',{tier:3}).id})}
  if(gate){const q=ext.find(q=>q.o.type==='garage')||ext[0];if(q)g('portail',{x:q.o.x-q.s.n.x*40,y:q.o.y-q.s.n.y*40},l0,{pid:pick('portail',{tier:2}).id})}
  if(!S.p.items.some(i=>i.type==='tableau'))g('tableau',at(tech,5),tech.l,{auto:0});if(!S.p.items.some(i=>i.type==='baie'))g('baie',at(tech,6),tech.l,{auto:0})}
const tab=()=>S.p.items.find(i=>i.type==='tableau');
const runLen=a=>a.length?chain(a).m:0;
export function circuits(){const L=[],el=items('elec'),E=S.p.elec;const order=(a,b)=>S.p.levels.findIndex(l=>l.id===a.lvl)-S.p.levels.findIndex(l=>l.id===b.lvl);
  const group=(arr,max)=>{const by=new Map();for(const i of arr.slice().sort(order)){const r=roomOf(i),k=r?r.id:'ext'+i.lvl;if(!by.has(k))by.set(k,[]);by.get(k).push(i)}const out=[];let cur=[];for(const g of by.values()){let q=g.slice();while(q.length){if(cur.length+q.length<=max){cur.push(...q);q=[]}else if(q.length<=max&&cur.length){out.push(cur);cur=[]}else{cur.push(...q.splice(0,max-cur.length));out.push(cur);cur=[]}}}if(cur.length)out.push(cur);return out};
  const names=a=>[...new Set(a.map(i=>rname(roomOf(i))))].join(', ');const add=(o)=>L.push({id:'c'+L.length,need:'AC',own:false,p:0,...o,len:o.items?runLen(o.items):o.len||0});
  const of=t=>el.filter(i=>i.type===t),kit=i=>roomOf(i)?.type==='cuisine';
  for(const g of group([...of('lumiere'),...of('applique')],8))add({k:'lum',label:'Éclairage '+names(g),cal:10,sec:'1.5',items:g,max:8,p:g.length*15});
  const small=E.p16;for(const g of group(of('prise').filter(i=>!kit(i)),small?8:12))add({k:'pri',label:'Prises '+names(g),cal:small?16:20,sec:small?'1.5':'2.5',items:g,max:small?8:12,p:g.length*120});
  for(const g of group(of('prise').filter(kit),6))add({k:'pri',label:'Prises cuisine',cal:20,sec:'2.5',items:g,max:6,p:900});
  for(const i of of('sortie32'))add({k:'plaque',label:'Plaque de cuisson',cal:32,sec:'6',items:[i],max:1,need:'A',p:7200});
  for(const i of of('prise_spe'))add({k:'spe',label:i.use||'Prise spécialisée',cal:20,sec:'2.5',items:[i],max:1,need:/linge/i.test(i.use||'')?'A':'AC',p:2200});
  for(const g of group(of('volet'),8))add({k:'vol',label:'Volets roulants '+names(g),cal:16,sec:'1.5',items:g,max:8,p:g.length*150});
  for(const i of of('vmc'))add({k:'vmc',label:'VMC',cal:2,sec:'1.5',items:[i],max:1,p:40});
  for(const i of of('chauffe_eau'))add({k:'ecs',label:'Chauffe-eau',cal:20,sec:'2.5',items:[i],max:1,p:2200,ct:true});
  {let c=[],w=0;const fl=()=>{if(c.length)add({k:'cha',label:'Chauffage '+names(c),cal:20,sec:'2.5',items:c,max:4,p:w});c=[];w=0};for(const i of of('radiateur').sort(order)){if(w+(i.w||1000)>4500)fl();c.push(i);w+=i.w||1000}fl()}
  for(const i of of('borne')){const small=/3,7/.test(C[i.pid]?.n||'');add({k:'ve',label:'Recharge véhicule '+(small?'3,7 kW':'7,4 kW'),cal:small?20:40,sec:small?'2.5':'10',items:[i],max:1,own:true,need:'A',p:small?3700:7400})}
  for(const i of of('pac')){const big=(C[i.pid]?.price||0)>5000;add({k:'pac',label:big?'Pompe à chaleur':'Climatisation',cal:big?32:20,sec:big?'6':'2.5',items:[i],max:1,need:'F',p:big?3500:1200})}
  for(const i of of('portail'))add({k:'spe',label:'Portail / porte de garage',cal:16,sec:'1.5',items:[i],max:1,p:300});
  const b=S.p.items.find(i=>i.type==='baie');if(b&&el.length)add({k:'spe',label:'Baie réseau',cal:20,sec:'2.5',items:[b],max:1,p:300});
  for(const x of E.extra)add({k:'spe',label:x.label,cal:x.cal,sec:x.sec,len:x.len,need:x.need||'AC',p:x.p||0,extra:x.id,max:1});
  const t0=tab();for(const c of L){const I=c.k==='lum'?(c.items.length*.5):c.k==='pri'?16:Math.min(c.cal,c.p/230||c.cal);c.far=c.items&&t0?Math.max(...c.items.map(i=>i.id===t0.id?0:trip(t0,i).m*1.05)):c.len;c.du=2*.0225*c.far*I/+c.sec/230*100;c.lim=c.k==='lum'?3:5}
  return L}
export function panel(){const E=S.p.elec,cs=circuits(),own=cs.filter(c=>c.own),rest=cs.filter(c=>!c.own),W=c=>(['cha','ecs','pac'].includes(c.k)?1:.5)*c.cal;let G=[];
  if(rest.length){const nF=rest.some(c=>c.need==='F')?1:0;let n=Math.max(2,Math.ceil(rest.length/8));const mk=()=>{const t=[];for(let i=0;i<n;i++)t.push({type:E.allA!==false||i===0?'A':'AC',c:[],load:0});if(nF)t[t.length-1].type='F';return t};
    G=mk();const ok=(g,c)=>g.c.length<8&&(c.need==='AC'||(c.need==='A'&&g.type!=='AC')||(c.need==='F'&&g.type==='F'));
    const srt=rest.slice().sort((a,b)=>({F:0,A:1,AC:2}[a.need]-{F:0,A:1,AC:2}[b.need])||W(b)-W(a));
    for(const c of srt){let t=G.filter(g=>ok(g,c)).sort((a,b)=>(a.c.filter(x=>x.k===c.k).length-b.c.filter(x=>x.k===c.k).length)||a.load-b.load)[0];if(!t){t={type:c.need==='AC'?(E.allA!==false?'A':'AC'):c.need,c:[],load:0};G.push(t)}t.c.push(c);t.load+=W(c)}
    for(const g of G)g.cal=g.load<=40?40:63}
  const mods=E.mods,rows=[];let row=null;const nr=()=>{row={m:[],u:0};rows.push(row)};const put=(m)=>{if(!row||row.u+m.w>mods)nr();row.m.push(m);row.u+=m.w};
  const ref=PANEL[E.brand].ref;let q=1;
  nr();if(E.spd)put({t:'spd',w:2,l:'Parafoudre'}),put({t:'d',w:1,cal:20,l:'Protection parafoudre',key:'d20'});for(const c of own){const k=c.cal===40?'dd40A':c.cal===16?'dd16A':'dd20A';c.q=q++;put({t:'dd',w:c.cal===40?3:2,cal:c.cal,l:c.label,c,key:k,ty:'A'})}
  if(cs.some(c=>c.ct))put({t:'ct',w:1,l:'Contacteur jour/nuit',key:'ct'});if(E.sonnerie)put({t:'aux',w:2,l:'Transformateur sonnerie',key:'sonnerie'});if(E.conso)put({t:'aux',w:2,l:'Mesure des consommations',key:'cpt'});
  G.forEach((g,i)=>{g.n=i+1;const need=2+g.c.length;if(row.u&&row.u+need>mods)nr();put({t:'id',w:2,cal:g.cal,ty:g.type,l:`Différentiel ${g.n}`,key:`id${g.type}${g.cal}`.replace('idAC63','idA63'),g});g.c.sort((a,b)=>b.cal-a.cal);for(const c of g.c){c.q=q++;put({t:'d',w:1,cal:c.cal,l:c.label,c,key:'d'+c.cal,g})}});
  const used=sum(rows,r=>r.u),reserve=Math.max(6,Math.ceil(used*.2));while(cs.length&&rows.length*mods-sum(rows,r=>r.u)<reserve)rows.push({m:[],u:0});
  return{cs,G,own,rows,used,reserve,free:rows.length*mods-used,ref}}
export function power(cs){const h=sum(cs.filter(c=>c.k==='cha'),c=>c.p)*.75,e=sum(cs.filter(c=>c.k==='ecs'),c=>c.p)*.6,k=sum(cs.filter(c=>c.k==='plaque'),c=>c.p)*.45,v=sum(cs.filter(c=>c.k==='ve'),c=>c.p)*.5,p=sum(cs.filter(c=>c.k==='pac'),c=>c.p)*.8,o=cs.length?1500+Math.min(3500,sum(cs.filter(c=>c.k==='spe'),c=>c.p)*.25):0;const kva=(h+e+k+v+p+o)/1000;return{kva,abo:[3,6,9,12,15,18,24,30,36].find(x=>x>=kva)||36}}
export function enclosure(P){const e=PANEL[S.p.elec.brand].enc,m=S.p.elec.mods,L=e.filter(x=>(x[5]||13)===m).sort((a,b)=>a[4]-b[4]);if(!L.length)return[];const o=[];let r=P.rows.length;const mx=L[L.length-1];while(r>mx[4]){o.push(mx);r-=mx[4]}o.push(L.find(x=>x[4]>=r));return o}

/* ================= HOME ASSISTANT ================= */
export function autoHA({tier=2,light=true,shutter=true,heat=true,energy=true,pres=true,lock=false,voice=false,wifi=true}){clearAuto('ha');const g=(t,s,l,o={})=>s&&addItem(t,s.x,s.y,{pid:pick(t,{tier}).id,auto:1,rot:s.rot||0,...o},l);
  const b=S.p.items.find(i=>i.type==='baie'),all=rooms().filter(r=>!OUT(r.type));if(!all.length)return;const l0=S.p.levels[0],hall=l0.rooms.find(r=>r.type==='entree')||all[0];
  if(b)g('hub',{x:b.x-45,y:b.y},lvlOf(b));else g('hub',wallSpots(l0,hall,3)[1],l0);{const c=center(hall.pts);g('coordinateur',{x:c.x-60,y:c.y+25},l0)}
  for(const r of all){const c=center(r.pts),l=r.l,main=['sejour','cuisine','chambre','bureau','cinema','sdb'].includes(r.type);
    if(light&&r.type!=='garage'&&r.type!=='technique'){const d=doorsOf(l,r,['entree','porte'])[0],s=d&&byDoor(l,r,d,40);g('relais',s||wallSpots(l,r,4)[1],l)}
    if(shutter)for(const q of extOpen(l).filter(q=>q.s.room&&q.s.room.id===r.id&&['fenetre','baie'].includes(q.o.type)))g('volet_co',{x:q.o.x-q.s.n.x*42,y:q.o.y-q.s.n.y*42},l);
    if(heat&&main&&r.type!=='cuisine'){g('temp',{x:c.x+50,y:c.y+45},l);g('vanne',wallSpots(l,r,5)[2],l)}
    if(pres&&['entree','sejour','sdb','wc','garage'].includes(r.type))g('presence',{x:c.x-45,y:c.y-40},l)}
  if(wifi)for(const l of S.p.levels){const rs=l.rooms.filter(r=>!OUT(r.type));if(!rs.length)continue;const A=sum(rs,r=>area(r.pts)),n=Math.max(1,Math.ceil(A/90)),bb=bbox(rs.flatMap(r=>r.pts));for(let k=0;k<n;k++){const tx=bb.x0+(bb.x1-bb.x0)*(k+.5)/n,ty=(bb.y0+bb.y1)/2,r=rs.slice().sort((p,q)=>dist(center(p.pts),{x:tx,y:ty})-dist(center(q.pts),{x:tx,y:ty}))[0],c=center(r.pts);g('wifi',{x:c.x+(k?-60:60),y:c.y-20},l)}}
  if(energy){const t=S.p.items.find(i=>i.type==='tableau');g('compteur',t?{x:t.x+40,y:t.y}:wallSpots(l0,hall,3)[2],t?lvlOf(t):l0)}
  if(lock){const q=extOpen(l0).find(q=>q.o.type==='entree');if(q)g('serrure',{x:q.o.x-q.s.n.x*22,y:q.o.y-q.s.n.y*22},l0)}
  if(voice){const r=l0.rooms.find(r=>r.type==='sejour');if(r)g('voix',wallSpots(l0,r,6)[4],l0)}}

/* ================= NOMENCLATURES ================= */
const line=(k,name,qty,unit,pu,trade,grp)=>({k,name,qty,unit,pu:priceK(k,pu),trade,grp});
export function bom(trade){const L=[],m=new Map();
  if(trade==='elec'&&S.p.bt?.bud&&S.p.bt.nodes.length)return btBom().map(x=>line('bt-'+slug(x.n),x.n,Math.round(x.q*10)/10,x.u,Math.round(x.p*120)/100,trade,x.u==='m'?'Câblage':'Tableau'));
  const push=(p,i)=>{const l=p.lens&&i?.fov&&i.fov!==p.fov&&!i.libre?p.lens.find(x=>x[1]===i.fov):null,k=p.id+(l?'@'+l[1]:''),e=m.get(k);if(e)e.qty++;else m.set(k,line(k,p.b+' '+p.n+(l?', objectif '+l[0]:''),1,'u',price(p),trade,'Équipement'))};
  if(trade!=='elec')for(const i of items(trade))if(C[i.pid])push(C[i.pid],i);
  if(trade==='elec'){const E=S.p.elec,D=DEVICES[E.range],P=panel(),pr=PANEL[E.brand],cnt={};for(const i of items('elec')){if(C[i.pid]){push(C[i.pid]);continue}cnt[i.type]=(cnt[i.type]||0)+1}
    const dv={prise:'Prise 16 A',inter:'Interrupteur',rj45:'Prise RJ45 grade 3',volet:'Commande de volet'};
    if(cnt.prise_spe)cnt.prise=(cnt.prise||0)+cnt.prise_spe;
    for(const t in dv)if(cnt[t])L.push(line(`dev-${E.range}-${t}`,`${D.n} – ${dv[t]}`,cnt[t],'u',D.p[t],trade,'Appareillage'));
    for(const t of['lumiere','applique','sortie32','vmc','chauffe_eau','radiateur','borne','pac','portail'])if(cnt[t]){const p=pick(t,{tier:1});L.push(line(p.id,p.b+' '+p.n,cnt[t],'u',p.price,trade,'Appareillage'))}
    const bk={};for(const r of P.rows)for(const x of r.m){const k=x.key||x.t;bk[k]=(bk[k]||0)+1}for(const k in bk){const q=pr.ref[k];if(q)L.push(line(`pan-${E.brand}-${k}`,`${pr.n} ${PN[k]||k} (${q[0]})`,bk[k],'u',q[1],trade,'Tableau'))}
    if(P.cs.length){enclosure(P).forEach((e,i)=>L.push(line(`enc-${E.brand}-${e[4]}-${e[5]||13}`,`${pr.n} coffret ${e[0]} (${e[2]})`,1,'u',e[3],trade,'Tableau')));L.push(line(`pan-${E.brand}-peigne`,`${pr.n} peigne d’alimentation (${pr.ref.peigne[0]})`,P.rows.filter(r=>r.u).length,'u',pr.ref.peigne[1],trade,'Tableau'));
      const w={};for(const c of P.cs)w[c.sec]=(w[c.sec]||0)+c.len;for(const s in w){L.push(line('fil-'+s,`Fil H07V-U/R ${s.replace('.',',')} mm² (3 conducteurs)`,w[s]*3,'m',WIRE[s],trade,'Câblage'))}L.push(line('gaine','Gaine ICTA Ø 16 à 25',sum(Object.values(w)),'m',.6,trade,'Câblage'));L.push(line('terre','Piquet de terre, barrette et liaisons',1,'lot',90,trade,'Tableau'))}}
  let cat=0;for(const i of items(trade)){const q=cable(i);if(q?.kind==='Cat6')cat+=q.len}
  if(cat)L.push(line('cat6','Câble réseau Cat 6 U/FTP',cat,'m',.9,trade,'Câblage'));
  for(const k in S.p.extra){const p=C[k];if(p&&p.trade===trade){const e=m.get(k);if(e)e.qty+=S.p.extra[k];else m.set(k,line(k,p.b+' '+p.n,S.p.extra[k],'u',p.price,trade,'Accessoires'))}}
  if(trade==='video'&&items('video').length){const v=videoStats(),n=Object.keys(S.p.extra).map(k=>C[k]).find(p=>p?.type==='nvr');const free=(n?.n.match(/\((\d+) To\)/)||[])[1]||0;if(n&&n.id!=='nvr-axis-camera-station-s3008'&&v.to>free&&!Object.keys(S.p.extra).some(k=>C[k]?.type==='disque')){const d=byType('disque').sort((a,b)=>a.to-b.to).find(d=>d.to>=v.to)||byType('disque').sort((a,b)=>b.to-a.to)[0];L.push(line(d.id,`${d.b} ${d.n}`,Math.max(1,Math.ceil(v.to/d.to)),'u',d.price,trade,'Enregistrement'))}
    if(v.poe&&!(n&&n.ports>=v.poe))L.push(line('sw-poe','Switch PoE pour les caméras ('+Math.ceil((v.poe+1)/8)*8+' ports)',1,'u',v.poe>7?230:110,trade,'Enregistrement'))}
  if(trade==='fluide'&&items('fluide').length)L.push(...pipesBom());
  return[...m.values(),...L]}
export const PN={d2:'disjoncteur 2 A',d10:'disjoncteur 10 A',d16:'disjoncteur 16 A',d20:'disjoncteur 20 A',d32:'disjoncteur 32 A',d40:'disjoncteur 40 A',idAC40:'inter. différentiel 40 A type AC',idA40:'inter. différentiel 40 A type A',idA63:'inter. différentiel 63 A type A',idF40:'inter. différentiel 40 A type F',idF63:'inter. différentiel 63 A type F',dd16A:'disjoncteur différentiel 16 A type A',dd20A:'disjoncteur différentiel 20 A type A',dd40A:'protection différentielle dédiée 40 A type A',ct:'contacteur jour/nuit 25 A',tl:'télérupteur',spd:'parafoudre type 2',sonnerie:'transformateur de sonnerie',cpt:'mesure des consommations'};
export const total=L=>sum(L,x=>x.qty*x.pu);

/* ================= AUTOMATISATIONS HOME ASSISTANT ================= */
const eid=s=>slug(s).replace(/-/g,'_');
export const SCEN={
absence:['Tout éteindre au départ','Lumières éteintes, volets fermés et chauffage réduit quand la maison est vide.',R=>`- alias: "Départ : maison vide"
  triggers:
    - trigger: numeric_state
      entity_id: zone.home
      below: 1
      for: "00:05:00"
  actions:
    - action: light.turn_off
      target: { entity_id: all }
    - action: cover.close_cover
      target: { entity_id: all }
${R.clim.length?`    - action: climate.set_temperature
      target:
        entity_id: [${R.clim.map(r=>'climate.'+r).join(', ')}]
      data: { temperature: 16 }
`:''}`],
nuit:['Lumière douce la nuit','Le couloir s’allume à 15 % quand quelqu’un passe la nuit.',R=>`- alias: "Nuit : couloir en lumière douce"
  mode: restart
  triggers:
    - trigger: state
      entity_id: binary_sensor.presence_${R.hall}
      to: "on"
  conditions:
    - condition: time
      after: "22:30:00"
      before: "06:30:00"
  actions:
    - action: light.turn_on
      target: { entity_id: light.${R.hall} }
      data: { brightness_pct: 15 }
    - wait_for_trigger:
        - trigger: state
          entity_id: binary_sensor.presence_${R.hall}
          to: "off"
          for: "00:01:30"
    - action: light.turn_off
      target: { entity_id: light.${R.hall} }
`],
volets:['Volets avec le soleil','Ouverture au lever, fermeture au coucher.',()=>`- alias: "Volets : lever du soleil"
  triggers:
    - trigger: sun
      event: sunrise
      offset: "00:20:00"
  conditions:
    - condition: time
      after: "07:00:00"
  actions:
    - action: cover.open_cover
      target: { entity_id: all }
- alias: "Volets : coucher du soleil"
  triggers:
    - trigger: sun
      event: sunset
      offset: "00:15:00"
  actions:
    - action: cover.close_cover
      target: { entity_id: all }
`],
canicule:['Fraîcheur l’été','Ferme les volets quand il fait plus de 27 °C dehors.',()=>`- alias: "Été : volets contre la chaleur"
  triggers:
    - trigger: numeric_state
      entity_id: sensor.temperature_exterieure
      above: 27
  conditions:
    - condition: sun
      after: sunrise
      before: sunset
  actions:
    - action: cover.set_cover_position
      target: { entity_id: all }
      data: { position: 15 }
`],
fuite:['Alerte fuite d’eau','Notification immédiate sur votre téléphone.',R=>`- alias: "Alerte : fuite d’eau"
  triggers:
    - trigger: state
      entity_id: [${(R.wet.length?R.wet:['cuisine']).map(r=>'binary_sensor.fuite_'+r).join(', ')}]
      to: "on"
  actions:
    - action: notify.notify
      data:
        title: "Fuite d’eau"
        message: "{{ trigger.to_state.name }} : coupez l’arrivée d’eau."
`],
camera:['Personne détectée','Photo envoyée si une caméra voit quelqu’un en votre absence.',R=>`- alias: "Caméra : personne en notre absence"
  mode: single
  max_exceeded: silent
  triggers:
    - trigger: state
      entity_id: binary_sensor.entree_personne
      to: "on"
  conditions:
    - condition: numeric_state
      entity_id: zone.home
      below: 1
  actions:
    - action: camera.snapshot
      target: { entity_id: camera.entree }
      data: { filename: "/config/www/entree.jpg" }
    - action: notify.notify
      data:
        message: "Quelqu’un est devant l’entrée."
        data: { image: "/local/entree.jpg" }
    - delay: "00:02:00"
`],
cinema:['Mode cinéma','Un film démarre : lumières basses et volets fermés.',R=>`- alias: "Cinéma : film en lecture"
  triggers:
    - trigger: state
      entity_id: media_player.${R.cine}
      to: "playing"
  conditions:
    - condition: sun
      after: sunset
  actions:
    - action: light.turn_on
      target: { entity_id: light.${R.cine} }
      data: { brightness_pct: 8, transition: 4 }
    - action: cover.close_cover
      target: { entity_id: cover.${R.cine} }
`],
linky:['Délestage du véhicule','Met la recharge en pause si la puissance dépasse votre abonnement.',()=>`- alias: "Énergie : pause de la recharge"
  triggers:
    - trigger: numeric_state
      entity_id: sensor.linky_puissance_apparente
      above: ${S.p.elec.kva*900}
      for: "00:00:30"
  actions:
    - action: switch.turn_off
      target: { entity_id: switch.recharge_voiture }
    - delay: "00:15:00"
    - action: switch.turn_on
      target: { entity_id: switch.recharge_voiture }
`]};
export function yaml(){const rs=rooms().filter(r=>!OUT(r.type)),R={hall:eid(rname(rs.find(r=>r.type==='entree'))),clim:rs.filter(r=>['sejour','chambre','bureau'].includes(r.type)).map(r=>eid(rname(r))),wet:rs.filter(r=>['sdb','buanderie','cuisine'].includes(r.type)).map(r=>eid(rname(r))),cine:eid(rname(rs.find(r=>r.type==='cinema')||rs.find(r=>r.type==='sejour')))};return Object.keys(SCEN).filter(k=>S.p.ha.scen[k]).map(k=>SCEN[k][2](R)).join('\n')}

setCircuits(circuits);

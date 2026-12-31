/* Couverture Wi-Fi estimée : affaiblissement en espace libre, plus chaque mur et chaque plancher traversé */
import {S} from './store.js';import {murMap,matLoss,anns} from './ann.js';import {walls,OUT,items} from './plan.js';import {bbox,inPoly,rayHit,area,sum} from './util.js';
/* perte à 1 m, puissance émise, cloison, mur épais, plancher (dB) */
const B={5:[47,23,4,12,18],2.4:[40,20,3,8,14]};
export const LEVELS=[[-60,'#16803f','Très bon : vidéo 4K, appels'],[-67,'#8bb51f','Bon : tout usage'],[-75,'#e0a100','Faible : web et messages'],[-999,'#c42d52','Insuffisant']];
let memo={};
/* signal d'une borne en un point (dBm) ; bande 6 GHz comptée comme le 5 GHz avec 2 dB de perte en plus */
export function niveau(l,a,x,y,band=5,W=walls(l),MM=murMap(l,W)){const li=S.p.levels.indexOf(l),[f0,tx,thin,thick,floor]=B[band===6?5:band],df=Math.abs(S.p.levels.findIndex(q=>q.id===a.lvl)-li),dx=a.x-x,dy=a.y-y,d=Math.hypot(dx,dy)||1,D=Math.hypot(d,df*270)/100;let s=tx+(a.tx||0)-(band===6?2:0)-f0-20*Math.log10(Math.max(1,D))-df*floor;if(!df)for(const w of W)if(rayHit(x,y,dx/d,dy/d,w)<d-5)s-=matLoss[MM.get(w)?.m]||(w.t>=15?thick:thin);return s}
export const couleur=s=>LEVELS.find(q=>s>=q[0])[1];
export function heat(l,band=5){const li=S.p.levels.indexOf(l),ap=items('ha').filter(i=>i.type==='wifi'),R=l.rooms.filter(r=>!OUT(r.type));if(!ap.length||!R.length)return null;
  const key=band+l.id+JSON.stringify([ap.map(i=>[i.x,i.y,i.lvl]),R.map(r=>r.pts),l.walls,anns(l).filter(a=>a.k==='mur')]);if(memo[l.id]?.key===key)return memo[l.id];
  const[f0,tx,thin,thick,floor]=B[band],W=walls(l),MM=murMap(l,W),b=bbox(R.flatMap(r=>r.pts)),st=Math.max(40,Math.sqrt((b.x1-b.x0)*(b.y1-b.y0)/1400)),C=[];
  for(let x=b.x0+st/2;x<b.x1;x+=st)for(let y=b.y0+st/2;y<b.y1;y+=st){const r=R.find(r=>inPoly(r.pts,x,y));if(!r)continue;let best=-120;for(const a of ap){const df=Math.abs(S.p.levels.findIndex(q=>q.id===a.lvl)-li),dx=a.x-x,dy=a.y-y,d=Math.hypot(dx,dy)||1,D=Math.hypot(d,df*270)/100;let s=tx-f0-20*Math.log10(Math.max(1,D))-df*floor;if(!df)for(const w of W)if(rayHit(x,y,dx/d,dy/d,w)<d-5)s-=matLoss[MM.get(w)?.m]||(w.t>=15?thick:thin);if(s>best)best=s}C.push({x,y,s:best,r})}
  const ok=C.length?C.filter(c=>c.s>=-67).length/C.length:0,bad=R.filter(r=>{const q=C.filter(c=>c.r===r);return q.length&&q.filter(c=>c.s>=-75).length/q.length<.7});
  return memo[l.id]={key,ok,bad,svg:C.map(c=>`<rect x="${(c.x-st/2).toFixed(0)}" y="${(c.y-st/2).toFixed(0)}" width="${(st+.6).toFixed(1)}" height="${(st+.6).toFixed(1)}" fill="${LEVELS.find(q=>c.s>=q[0])[1]}"/>`).join('')}}

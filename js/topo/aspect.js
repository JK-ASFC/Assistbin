/* Aspect d'un schéma : calques, zones repliées, couleurs par thème, épaisseur, façades. Réglages dans F.af, rien ici ne change le schéma. */
import {a as fl} from './catalogue.js';import {eq,li,nom,pos,voir,zoneDe} from './modele.js';import {teinte,numeros} from './routage.js';
/* débit d'une liaison, en Gb/s */
const debit=s=>{const m=/([\d.,]+)\s*([kmgt])?/i.exec(s||'');return m?parseFloat(m[1].replace(',','.'))*({k:1e-6,m:1e-3,g:1,t:1e3}[(m[2]||'').toLowerCase()]??1e-9):0};
const gbs=l=>debit(l.sp||li(l).v)||0;
export const STYLES={'':'Moderne',cisco:'Classique bleu',nb:'Noir et blanc',sombre:'Sombre'},PAR={'':'Par type de câble',vlan:'Par VLAN',site:'Par site',debit:'Par débit',etat:'Existant et travaux',zone:'Par niveau de confiance'};
export const CALQ={cu:'Câbles cuivre',fo:'Fibres',san:'Stockage',cx:'Coaxial',air:'Sans fil',log:'Liens logiques',en:'Courant',tel:'Téléphonie',term:'Appareils des utilisateurs',iot:'Caméras et objets',zo:'Zones',an:'Dessins à main levée'};
const VOIX=['voix','telh'],mots=s=>new Set(String(s||'').split(' ').filter(Boolean));
/* ce qui se voit vraiment : calques cachés, phase des travaux, zones repliées */
export function apprete(F,vue,V0){const af=F.af||{},H=mots(af.cach);if(V0?.pret)return V0;let V=V0||voir(F,vue);const ph=af.ph,cache=n=>{const f=eq(n).fam;return H.has('tel')&&VOIX.includes(f)||H.has('term')&&f==='term'||H.has('iot')&&f==='iot'||ph==='avant'&&n.et==='neuf'||ph==='apres'&&n.et==='depose'},Zp=vue==='log'?F.z.filter(z=>z.pl&&z.v!=='phy'):F.z.filter(z=>z.pl&&z.v!=='log');if(!H.size&&!ph&&!Zp.length)return{...V,pret:1};
  let n=V.n.filter(x=>!cache(x)),l=V.l.filter(x=>!H.has(li(x).fam)&&!(ph==='avant'&&x.et==='neuf')&&!(ph==='apres'&&x.et==='depose')),z=H.has('zo')?[]:V.z;const B=new Map(),dans=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+(a.w||0)<=b.x+b.w&&a.y+(a.h||0)<=b.y+b.h;
  for(const q of Zp.sort((a,b)=>b.w*b.h-a.w*a.h)){const I=n.filter(x=>!x._z&&dans(pos(x,vue),q));if(!I.length)continue;for(const x of I)B.set(x.id,q.id);const s=new Set(I.map(x=>x.id));n=n.filter(x=>!s.has(x.id));n.push({id:q.id,k:'bat',name:(q.name||'Zone')+' ('+I.filter(x=>x.k!=='txt').length+')',x:q.x+q.w/2,y:q.y+q.h/2,_z:1,...(q.mq?{mq:q.mq}:{})});z=z.filter(o=>o!==q&&!dans(o,q))}
  if(B.size){const M=new Map();l=l.map(x=>({...x,a:B.get(x.a)||x.a,b:B.get(x.b)||x.b,...(B.has(x.a)?{pa:''}:{}),...(B.has(x.b)?{pb:''}:{}),...(B.has(x.a)||B.has(x.b)?{pts:undefined,_r:1}:{})})).filter(x=>x.a!==x.b).filter(x=>{if(!x._r)return true;const k=[x.a,x.b].sort().join('|')+x.k,o=M.get(k);if(o){o.nb=(o.nb||1)+(x.nb||1);o.src=[...(o.src||[o.id]),...(x.src||[x.id])];return false}x.src=x.src||[x.id];M.set(k,x);return true})}
  const s=new Set(n.map(x=>x.id));return{...V,n,l:l.filter(x=>s.has(x.a)&&s.has(x.b)),z,pret:1}}
/* couleurs par thème : {n, l, lg} ; T vient d'un outil de l'atelier pour « confiance » */
const DEB=[[.1,'100 Mb/s et moins','#8a94a3'],[1,'1 Gb/s','#1c6fd1'],[5,'2,5 à 5 Gb/s','#0b8a80'],[10,'10 Gb/s','#16803f'],[40,'25 à 40 Gb/s','#b97a00'],[100,'100 Gb/s','#c0392b'],[1e9,'Plus de 100 Gb/s','#7a3fa8']];
export function teintes(F,mode,T){const n=new Map(),l=new Map(),lg=new Map(),q=(M,id,c,t)=>{if(c){M.set(id,c);if(t)lg.set(t,c)}};if(mode==='vlan'){const nv=new Map((F.vl||[]).map(v=>[v.id,v.name])),nm=v=>'VLAN '+v+(nv.get(v)?' '+nv.get(v):'');for(const x of F.n){const v=numeros(x.vlan);if(v.length===1)q(n,x.id,teinte(v[0]),nm(v[0]))}for(const x of F.l){const v=numeros(x.vl);if(v.length===1)q(l,x.id,teinte(v[0]),nm(v[0]));else if(v.length>1)q(l,x.id,'#17263c','Plusieurs VLAN')}}
  else if(mode==='site'){const M=new Map();for(const x of F.n){const s=(zoneDe(F,x)||x.site||'').split(',')[0].trim();if(s&&x.k!=='txt'){if(!M.has(s))M.set(s,teinte(M.size+1));q(n,x.id,M.get(s),s)}}for(const x of F.l)if(n.get(x.a)&&n.get(x.a)===n.get(x.b))l.set(x.id,n.get(x.a))}
  else if(mode==='debit'){for(const x of F.l){const g=gbs(x);if(g){const d=DEB.find(d=>g<=d[0]*1.001);q(l,x.id,d[2],d[1])}}}
  else if(mode==='etat'){const C={neuf:['#16803f','À poser'],depose:['#c42d52','À retirer']};for(const[L,M]of[[F.n,n],[F.l,l]])for(const x of L)if(x.k!=='txt'){const c=C[x.et]||['#8a94a3','Existant'];q(M,x.id,c[0],c[1])}}
  else if(mode==='zone'&&T)for(const[i,c]of T)n.set(i,c);return{n,l,lg:[...lg]}}
export const epais=l=>{const g=gbs(l);return g?Math.max(1.5,Math.min(9,1.5+Math.max(0,Math.log10(g*10))*1.8)):0};
/* façade d'un switch, d'un panneau ou d'une box : prises réelles, une ou deux rangées */
const DP={box:5,rtsoho:5,sw:8,hub:8,rt:4,rt4g:4,fw:8,ngfw:8,utm:8,patch:24,odf:12,swp:24,swm:24,swl3:24,acc:48,dist:24,coeur:24,spine:32,leaf:48,tor:48,pabx:16,ipbx:4,repart:16};
export const aFacade=n=>!n._z&&eq(n).fam!=='wifi'&&(fl(n.k,'b')||n.k in DP)&&!fl(n.k,'v');
export const nbPrises=n=>{const d=parseInt(n.d?.ports)||+(/\b(5|8|10|12|16|24|28|48|52)\b(?!\s*[VvW])/.exec(n.model||'')?.[1]||0)||DP[n.k]||8;return Math.max(1,Math.min(96,d))};
export function facade(n){const p=nbPrises(n),r=p>8?2:1,c=Math.ceil(p/r),pas=p>52?7:9;return{p,r,c,pas,w:Math.max(76,c*pas+26),h:44}}
/* numéro de prise écrit dans « Gi1/0/12 », « LAN 2 », « port 7 » */
export const numPort=s=>{const m=/(\d+)(?!.*\d)/.exec(String(s||''));return m?+m[1]:0};
export const place=(f,i)=>{const col=f.r===2?Math.floor((i-1)/2):i-1,lig=f.r===2?(i-1)%2:0;return{x:-f.c*f.pas/2+col*f.pas+f.pas/2+4,y:f.r===2?(lig?9:-3):3}};
const lum=h=>{const v=parseInt(h.slice(1),16);return(.3*(v>>16)+.59*(v>>8&255)+.11*(v&255))/255};
export const clair=h=>{if(!/^#[0-9a-f]{6}$/i.test(h)||lum(h)>.5)return h;const v=parseInt(h.slice(1),16),k=lum(h)<.2?.72:.5;return'#'+[v>>16,v>>8&255,v&255].map(x=>Math.round(x+(255-x)*k).toString(16).padStart(2,'0')).join('')};
export const gris=s=>s.replace(/#[0-9a-f]{6}\b/gi,h=>{const v=Math.round(lum(h)*255).toString(16).padStart(2,'0');return'#'+v+v+v});

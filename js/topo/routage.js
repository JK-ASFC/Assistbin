/* Adresses IPv4 et IPv6, VLAN, VRF, tables de routage et trajet d'un paquet. Tout est calculé depuis le schéma, sans la page. */
import {EQ,a as fl} from './catalogue.js';import {nom,eq,li,voir} from './modele.js';
/* ---------- adresses : a est un BigInt, v vaut 4 ou 6 ---------- */
const B=BigInt,larg=v=>v===4?32:128;
export function lit(s){s=String(s??'').trim();const[c,m,...z]=s.split('/');if(z.length||m!==undefined&&!/^\d{1,3}$/.test(m))return null;let v,a=0n;
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(c)){v=4;for(const o of c.split('.')){if(+o>255)return null;a=a*256n+B(o)}}
  else if(/^[0-9a-f:.]{2,45}$/i.test(c)&&c.includes(':')){v=6;let t=c;const q=/^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(c);if(q){const r=lit(q[2]);if(!r)return null;t=q[1]+(r.a>>16n).toString(16)+':'+(r.a&65535n).toString(16)}if(t.includes('.'))return null;const D=t.split('::');if(D.length>2)return null;const g=x=>x?x.split(':'):[],x=g(D[0]),y=D.length>1?g(D[1]):[],n=x.length+y.length;if(D.length>1?n>7:n!==8)return null;const G=[...x,...Array(8-n).fill('0'),...y];if(!G.every(h=>/^[0-9a-f]{1,4}$/i.test(h)))return null;for(const h of G)a=a*65536n+B('0x'+h)}else return null;
  if(m!==undefined&&+m>larg(v))return null;return{v,a,m:m===undefined?null:+m}}
/* écriture IPv6 abrégée (RFC 5952) */
export function ecrit(v,a){if(v===4)return[24n,16n,8n,0n].map(s=>String(a>>s&255n)).join('.');const G=Array.from({length:8},(_,i)=>(a>>B(112-16*i)&65535n).toString(16));let d=-1,n=1;for(let i=0;i<8;i++){let j=i;while(j<8&&G[j]==='0')j++;if(j-i>n){n=j-i;d=i}}return d<0?G.join(':'):G.slice(0,d).join(':')+'::'+G.slice(d+n).join(':')}
export const base=(v,a,m)=>{const h=B(larg(v)-m);return a>>h<<h};
export const pfx=(v,a,m)=>ecrit(v,base(v,a,m))+'/'+m;
export const dans=(p,v,a)=>p.v===v&&base(v,a,p.m)===p.a;
export const reseaux=s=>String(s||'').split(/[\s,;]+/).map(lit).filter(p=>p&&p.m!==null).map(p=>({v:p.v,m:p.m,a:base(p.v,p.a,p.m)}));
const hote=(p,i)=>p.a+B(p.m>=larg(p.v)-1?Math.min(i,2**(larg(p.v)-p.m)-1):i+1);
/* « 10, 20, 30-33 » devient [10,20,30,31,32,33] ; les numéros impossibles sont ignorés */
export function numeros(s,max=4094,lim=256){const R=new Set();for(const t of String(s||'').split(/[\s,;]+/)){const m=/^(\d{1,8})(?:-(\d{1,8}))?$/.exec(t);if(!m)continue;const a=+m[1],b=Math.min(m[2]?+m[2]:a,a+lim);for(let i=a;i<=b&&R.size<lim;i++)if(i>0&&i<=max)R.add(i)}return[...R]}
const mots=s=>[...new Set(String(s||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,64);
export const vrfs=n=>mots(n.vrf),vdoms=n=>mots(n.vdom);
/* couleur stable d'un VLAN, d'une VRF ou d'un VDOM */
const TEINTE=['#1c6fd1','#c0392b','#16803f','#b97a00','#7a3fa8','#0b7a80','#c2417c','#5b7f1f','#a5491a','#3a4fb5','#8a1f3c','#2f7f6f'];
export const teinte=k=>{const n=+k;if(Number.isInteger(n)&&n>0)return TEINTE[(n%10===0?n/10:n)%TEINTE.length];let h=7;for(const c of String(k))h=(h*31+c.codePointAt(0))>>>0;return TEINTE[h%TEINTE.length]};
/* ---------- interfaces écrites à la main ----------
   une par ligne : nom adresse[, adresse] [vlan 10] [vrf CLIENT] [vdom X] */
export function lireIf(s){const O=[],E=[];for(const l of String(s||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,300)){const t=l.replace(/,/g,' ').split(/\s+/),o={nom:t[0],ad:[],vlan:'',vrf:'',vdom:''};let ok=!lit(t[0]);for(let i=1;i<t.length;i++){const k=t[i].toLowerCase();if(['vlan','vrf','vdom'].includes(k)&&t[i+1])o[k]=t[++i];else{const p=lit(t[i]);if(p&&p.m!==null)o.ad.push(p);else ok=false}}ok?O.push(o):E.push(l)}return{L:O,E}}
/* routes fixes : 0.0.0.0/0 via 10.0.0.1 [vrf CLIENT]   ou   10.0.0.0/8 null0 */
export function lireRt(s){const O=[],E=[];for(const l of String(s||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,300)){const m=/^(\S+)\s+(?:(null0?|blackhole|discard)|(?:via\s+)?(\S+))(?:\s+vrf\s+(\S+))?$/i.exec(l),d=/^(default|defaut|défaut)$/i,p=m&&(d.test(m[1])?(lit(m[3]||'')?.v===6?lit('::/0'):lit('0.0.0.0/0')):lit(m[1])),g=m&&m[3]&&lit(m[3]);if(!p||p.m===null||!m[2]&&(!g||g.v!==p.v)){E.push(l);continue}O.push({v:p.v,m:p.m,a:base(p.v,p.a,p.m),g:g?g.a:null,vrf:m[4]||''})}return{L:O,E}}
const NUAGE=['net','fai','nuage','mpls','transit'];
export const routeur=n=>fl(n.k,'r')&&!NUAGE.includes(n.k);
const IGP={ospf:['O',110],isis:['i',115],eigrp:['D',90],rip:['R',120]};export const NIGP={'':'Aucun',ospf:'OSPF',isis:'IS-IS',eigrp:'EIGRP',rip:'RIP'};
const vitesse=s=>{const m=/([\d.,]+)\s*([kmgt])?b/i.exec(s||'');return m?parseFloat(m[1].replace(',','.'))*({k:1e-6,m:1e-3,g:1,t:1e3}[(m[2]||'').toLowerCase()]??1e-9):0};
/* ---------- calcul général ----------
   Chaque interface connaît son segment : deux interfaces sur le même segment sont voisines, chacune dans sa VRF. */
export function calcul(F){const N=new Map(F.n.map(n=>[n.id,n])),I=new Map(F.n.map(n=>[n.id,[]])),SEG=new Map(),V=voir(F,'log').l;
  const add=(id,o)=>{const L=I.get(id);if(L.some(x=>x.v===o.v&&x.a===o.a&&x.vrf===o.vrf&&x.m===o.m))return;L.push(o);if(o.seg){const s=SEG.get(o.seg)||[];s.push([id,o]);SEG.set(o.seg,s)}};
  const l3=n=>n&&(fl(n.k,'r')||NUAGE.includes(n.k)),vus=new Map();for(const l of V)for(const p of reseaux(l.net)){const k=p.v+pfx(p.v,p.a,p.m);vus.set(k,(vus.get(k)||0)+1)}
  /* adresses choisies par la personne, retrouvées quand une liaison porte leur réseau */
  const MAIN=new Map(F.n.map(n=>[n.id,[...lireIf(n.ifs).L.flatMap(i=>i.ad.map(p=>({...p,nom:i.nom,vrf:i.vrf,vlan:i.vlan,vdom:i.vdom}))),...String(n.ip||'').split(/[\s,;]+/).map(lit).filter(p=>p&&p.m!==null).map(p=>({...p,nom:'',vrf:'',vlan:'',vdom:''}))]])),pris=new Set();
  for(const l of V){const A=N.get(l.a),C=N.get(l.b);for(const p of reseaux(l.net)){const k=p.v+pfx(p.v,p.a,p.m),bout=l3(A)&&l3(C)&&vus.get(k)===1;for(const[n,i,port]of[[A,0,l.pa],[C,1,l.pb]]){if(!l3(n)&&!fl(n.k,'t')&&!fl(n.k,'s')&&!MAIN.get(n.id).some(x=>dans(p,x.v,x.a)))continue;if(!bout&&!MAIN.get(n.id).some(x=>dans(p,x.v,x.a))&&!l3(n))continue;const q=MAIN.get(n.id).find(x=>x.m===p.m&&dans(p,x.v,x.a)&&!pris.has(x)),vrf=q?.vrf||(vrfs(n).includes(l.vrf)?l.vrf:'');if(q)pris.add(q);if(!bout&&!q&&I.get(n.id).some(x=>x.v===p.v&&dans(p,x.v,x.a)&&x.vrf===vrf))continue;add(n.id,{nom:q?.nom||port||'vers '+nom(i?A:C),v:p.v,a:q?q.a:hote(p,i),m:p.m,vrf,vlan:q?.vlan||'',vdom:q?.vdom||'',l:l.id,sp:vitesse(l.sp||li(l).v),co:l.co||0,seg:bout?'l'+l.id+k:'r'+k+'|'+vrf})}}}
  for(const n of F.n){for(const p of reseauxLo(n.lo))add(n.id,{nom:'Loopback0',v:p.v,a:p.a,m:larg(p.v),vrf:'',vlan:'',vdom:'',lo:1});
    for(const x of MAIN.get(n.id))if(!pris.has(x))add(n.id,{...x,nom:x.nom||'principale',seg:'r'+x.v+pfx(x.v,x.a,x.m)+'|'+x.vrf})}
  /* VLAN décrits dans le plan : leur passerelle porte la première adresse */
  for(const v of F.vl||[])for(const g of v.gw||[])if(N.has(g))for(const p of reseaux([v.v4,v.v6].filter(Boolean).join(' '))){if(I.get(g).some(x=>x.vrf===(v.vrf||'')&&dans(p,x.v,x.a)))continue;add(g,{nom:'Vlan'+v.id,v:p.v,a:hote(p,0),m:p.m,vrf:v.vrf||'',vlan:String(v.id),vdom:'',seg:'r'+p.v+pfx(p.v,p.a,p.m)+'|'+(v.vrf||'')})}
  const vois=new Map();for(const q of SEG.values())if(q.length>1)for(const[a,x]of q)for(const[c,y]of q)if(a!==c){const k=a+'|'+x.vrf;if(!vois.has(k))vois.set(k,[]);vois.get(k).push({id:c,vrf:y.vrf,moi:x,lui:y})}
  /* sessions BGP internes : même AS, même VRF */
  const AS=new Map();for(const n of F.n)if(+n.as&&fl(n.k,'r')&&n.bgp!==0)for(const v of['',...vrfs(n)]){const k=n.as+'|'+v;if(!AS.has(k))AS.set(k,[]);AS.get(k).push(n.id)}
  return{F,N,I,SEG,vois,AS,cache:new Map()}}
const reseauxLo=s=>String(s||'').split(/[\s,;]+/).map(lit).filter(Boolean);
const ouv=(X,id,vrf)=>X.I.get(id).filter(i=>i.vrf===vrf);
/* plus courts chemins de l'IGP depuis un routeur */
function spf(X,id,vrf){const n=X.N.get(id),pr=n.igp;if(!IGP[pr])return new Map();const D=new Map([[id+'|'+vrf,{c:0,via:[]}]]),Q=[[0,id,vrf]],F=new Set();while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const[c,i,w]=Q.splice(m,1)[0],k=i+'|'+w;if(F.has(k))continue;F.add(k);const moi=D.get(k);for(const e of X.vois.get(k)||[]){const z=X.N.get(e.id);if(z.igp!==pr||!fl(z.k,'r')||e.moi.lo)continue;const s=e.moi.sp||1,cout=pr==='rip'?1:e.moi.co?e.moi.co:pr==='isis'?10:Math.max(1,Math.round(100/s)),t=c+cout,k2=e.id+'|'+e.vrf,d=D.get(k2),via=i===id&&w===vrf?[{id:e.id,vrf:e.vrf,a:e.lui.a,v:e.lui.v,nom:e.moi.nom}]:moi.via;if(!d||t<d.c){D.set(k2,{c:t,via:[...via]});Q.push([t,e.id,e.vrf])}else if(t===d.c)for(const x of via)if(!d.via.some(y=>y.id===x.id&&y.a===x.a))d.via.push(x)}}D.delete(id+'|'+vrf);return D}
/* préfixes annoncés en BGP : ceux choisis, sinon les réseaux d'utilisateurs et les loopbacks */
const annonces=(X,id,vrf)=>{const n=X.N.get(id),A=reseaux(n.ann);if(n.dfo)A.push({v:4,a:0n,m:0},{v:6,a:0n,m:0});if(n.ann&&!vrf)return A;return[...A,...ouv(X,id,vrf).filter(i=>vrf||i.vlan||i.lo).map(i=>({v:i.v,m:i.m,a:base(i.v,i.a,i.m)})),...lireRt(n.rts).L.filter(r=>r.vrf===vrf&&vrf)]};
export function table(X,id,vrf=''){const ck=id+'|'+vrf;if(X.cache.has(ck))return X.cache.get(ck);const n=X.N.get(id),R=new Map(),lo=new Map();X.cache.set(ck,[]);
  const met=(p,o)=>{const k=p.v+pfx(p.v,p.a,p.m),q=R.get(k);if(!q||o.ad<q.ad||o.ad===q.ad&&o.c<q.c)R.set(k,{v:p.v,a:p.a,m:p.m,...o})};
  for(const i of ouv(X,id,vrf))met({v:i.v,m:i.m,a:base(i.v,i.a,i.m)},{t:'C',ad:0,c:0,via:[],nom:i.nom,seg:i.seg});
  const cherche=(v,a,L=R)=>{let m=null;for(const r of L.values())if(r.v===v&&base(v,a,r.m)===r.a&&(!m||r.m>m.m))m=r;return m};
  const voisin=(v,a)=>{const i=ouv(X,id,vrf).find(i=>i.seg&&i.v===v&&base(v,a,i.m)===base(v,i.a,i.m)),s=i&&X.SEG.get(i.seg).find(([q,o])=>q!==id&&o.a===a);return i?{id:s?.[0],vrf:s?.[1].vrf??vrf,a,v,nom:i.nom}:null};
  if(!routeur(n)&&!NUAGE.includes(n.k)){for(const i of ouv(X,id,vrf))if(i.seg){const g=X.SEG.get(i.seg).filter(([q])=>q!==id&&routeur(X.N.get(q))).sort((x,y)=>x[1].a<y[1].a?-1:1)[0];if(g)met({v:i.v,a:0n,m:0},{t:'S',ad:1,c:0,via:[{id:g[0],vrf:g[1].vrf,a:g[1].a,v:i.v,nom:i.nom}]})}}
  if(IGP[n.igp]&&fl(n.k,'r')){const[t,ad]=IGP[n.igp];for(const[k,d]of spf(X,id,vrf)){const j=k.lastIndexOf('|'),q=k.slice(0,j),w=k.slice(j+1),z=X.N.get(q),V4=d.via.filter(x=>x.v===4),V6=d.via.filter(x=>x.v===6);lo.set(q,d);
      for(const i of ouv(X,q,w)){const via=i.v===4?V4:V6;if(via.length)met({v:i.v,m:i.m,a:base(i.v,i.a,i.m)},{t,ad,c:d.c+(i.lo?1:Math.max(1,Math.round(100/(i.sp||1)))),via})}
      if(z.dfo)for(const[v,via]of[[4,V4],[6,V6]])if(via.length)met({v,a:0n,m:0},{t:t+'*',ad,c:d.c+1,via})}}
  for(const r of lireRt(n.rts).L)if(r.vrf===vrf){if(r.g===null){met(r,{t:'S',ad:1,c:0,via:[],nul:1});continue}let g=voisin(r.v,r.g);if(!g){const q=cherche(r.v,r.g);g=q&&q.via[0]?{...q.via[0],loin:r.g}:null}if(g)met(r,{t:'S',ad:1,c:0,via:[{...g,a:g.loin??g.a}]})}
  /* BGP : chemin d'AS le plus court, sans filtre ni préférence locale */
  if(+n.as&&fl(n.k,'r')&&n.bgp!==0&&(!vrf||vrfs(n).includes(vrf))){const D=new Map([[id+'|'+vrf+'|e',{as:[],via:null}]]),Q=[[id,vrf,'e']];for(let h=0;h<Q.length;h++){const[i,w,z]=Q[h],m=D.get(i+'|'+w+'|'+z),y=X.N.get(i),pas=(j,v2,z2,as,via)=>{const k=j+'|'+v2+'|'+z2;if(j===id&&v2===vrf||D.has(k)||as.length>12)return;D.set(k,{as,via:m.via||via});z2==='i'?Q.splice(h+1,0,[j,v2,z2]):Q.push([j,v2,z2])};
      if(z==='e')for(const j of X.AS.get(y.as+'|'+w)||[])if(j!==i)pas(j,w,'i',m.as,{id:j,vrf:w,ib:1});
      for(const e of X.vois.get(i+'|'+w)||[]){const c=X.N.get(e.id);if(!+c.as||!fl(c.k,'r')&&!NUAGE.includes(c.k)||c.bgp===0||c.as===y.as||m.as.includes(+c.as))continue;pas(e.id,e.vrf,'e',[...m.as,+c.as],{id:e.id,vrf:e.vrf,a:e.lui.a,v:e.lui.v,nom:e.moi.nom,deux:(X.vois.get(i+'|'+w)||[]).filter(q=>q.id===e.id&&q.vrf===e.vrf)})}}
    for(const[k,d]of D){if(!d.via)continue;const p=k.split('|'),q=p[0],w=p[1];for(const x of annonces(X,q,w)){let via;if(d.via.ib){const L=(X.I.get(d.via.id)||[]).filter(i=>i.lo&&!i.vrf),l=L.find(i=>i.v===x.v)||(vrf?L[0]:null);const g=l&&(vrf?cherche2(X,id,l.v,l.a):cherche(l.v,l.a));if(!g||!g.via.length&&g.t!=='C'){const s=voisinDirect(X,id,vrf,d.via.id,x.v);if(!s)continue;via=[s]}else via=[{id:d.via.id,vrf:w0(d,vrf),a:l.a,v:l.v,nom:vrf?'par le cœur':g.via[0]?.nom||'',ib:1,par:g.via.map(y=>y.id)}]}else{const e=d.via.deux.find(e=>e.lui.v===x.v);if(!e)continue;via=[{id:e.id,vrf:e.vrf,a:e.lui.a,v:e.lui.v,nom:e.moi.nom}]}met(x,{t:'B',ad:d.via.ib?200:20,c:d.as.length,as:d.as,via})}}}
  const L=[...R.values()].sort((x,y)=>x.v-y.v||(x.a<y.a?-1:x.a>y.a?1:x.m-y.m));X.cache.set(ck,L);return L}
const w0=(d,vrf)=>d.via.vrf??vrf;const lpm=(L,v,a)=>{let m=null;for(const r of L)if(r.v===v&&base(v,a,r.m)===r.a&&(!m||r.m>m.m))m=r;return m};
const cherche2=(X,id,v,a)=>lpm(table(X,id,''),v,a);const voisinDirect=(X,id,vrf,q,v)=>{const e=(X.vois.get(id+'|'+vrf)||[]).find(e=>e.id===q&&e.lui.v===v);return e?{id:q,vrf:e.vrf,a:e.lui.a,v,nom:e.moi.nom}:null};
export const LETTRE={C:'Directement relié',S:'Route fixe',O:'Appris par OSPF','O*':'Route par défaut reçue par OSPF',i:'Appris par IS-IS','i*':'Route par défaut reçue par IS-IS',D:'Appris par EIGRP','D*':'Route par défaut reçue par EIGRP',R:'Appris par RIP','R*':'Route par défaut reçue par RIP',B:'Appris par BGP'};
/* trajet d'un paquet, équipement par équipement */
export function trajetIP(X,id,ip,vrf=''){const d=lit(ip);if(!d)return{ok:false,t:'Adresse impossible.',P:[]};const P=[],vus=new Set();let i=id,w=vrf;for(let h=0;h<64;h++){const n=X.N.get(i);if(!n)return{ok:false,t:'Le routeur suivant n’est pas dans le schéma.',P};const k=i+'|'+w;P.push({id:i,vrf:w});if(vus.has(k))return{ok:false,t:'Boucle de routage : le paquet repasse par '+nom(n)+'.',P};vus.add(k);if(ouv(X,i,w).some(x=>x.v===d.v&&x.a===d.a))return{ok:true,t:'Arrivé sur '+nom(n)+'.',P};if(NUAGE.includes(n.k)&&h)return{ok:true,t:'Le paquet sort vers '+nom(n)+'.',P};
    const r=lpm(table(X,i,w),d.v,d.a);if(!r)return{ok:false,t:nom(n)+' n’a aucune route vers '+ecrit(d.v,d.a)+'.',P};P[P.length-1].r=r;if(r.nul)return{ok:false,t:nom(n)+' jette ce paquet (route vers le vide).',P};if(r.t==='C'){const s=r.seg&&X.SEG.get(r.seg).find(([q,o])=>q!==i&&o.v===d.v&&o.a===d.a);if(!s)return{ok:true,mou:1,t:'Le réseau '+pfx(r.v,r.a,r.m)+' est sur '+nom(n)+', mais aucun appareil du schéma ne porte cette adresse.',P};P.push({id:s[0],vrf:s[1].vrf});return{ok:true,t:'Arrivé sur '+nom(X.N.get(s[0]))+'.',P}}
    if(!r.via[0]?.id)return{ok:false,t:'Le prochain saut de '+nom(n)+' ('+ecrit(r.via[0]?.v||d.v,r.via[0]?.a??0n)+') n’est porté par aucun équipement.',P};i=r.via[0].id;w=r.via[0].vrf??''}return{ok:false,t:'Plus de 64 sauts.',P}}
/* ---------- ce qui circule où ---------- */
export function suivre(F,type,k){const s=new Set(),N=new Map(F.n.map(n=>[n.id,n]));if(type==='vlan'){for(const l of F.l)if(numeros(l.vl).includes(+k))s.add(l.id).add(l.a).add(l.b);for(const n of F.n)if(numeros(n.vlan).includes(+k)||lireIf(n.ifs).L.some(i=>+i.vlan===+k))s.add(n.id);for(const g of(F.vl||[]).find(v=>v.id===+k)?.gw||[])s.add(g)}
  else if(type==='vrf'){for(const n of F.n)if(vrfs(n).includes(k))s.add(n.id);for(const l of F.l)if(l.vrf===k||N.has(l.a)&&N.has(l.b)&&s.has(l.a)&&s.has(l.b)&&li(l).fam==='log')s.add(l.id).add(l.a).add(l.b)}else for(const n of F.n)if(vdoms(n).includes(k))s.add(n.id);return[...s]}
export function inventaire(F){const V=new Map((F.vl||[]).map(v=>[v.id,{...v}])),R=new Map((F.vr||[]).map(r=>[r.name,{...r}])),D=new Set();for(const n of F.n){for(const i of numeros(n.vlan))if(!V.has(i))V.set(i,{id:i,name:''});for(const v of vrfs(n))if(!R.has(v))R.set(v,{name:v});vdoms(n).forEach(d=>D.add(d));for(const i of lireIf(n.ifs).L){const v=numeros(i.vlan)[0];if(v&&!V.has(v))V.set(v,{id:v,name:''});if(i.vrf&&!R.has(i.vrf))R.set(i.vrf,{name:i.vrf})}}for(const l of F.l){for(const i of numeros(l.vl))if(!V.has(i))V.set(i,{id:i,name:''});if(l.vrf&&!R.has(l.vrf))R.set(l.vrf,{name:l.vrf})}return{vlan:[...V.values()].sort((a,b)=>a.id-b.id),vrf:[...R.values()].sort((a,b)=>a.name<b.name?-1:1),vdom:[...D].sort()}}
/* ---------- adressage automatique ----------
   une adresse de boucle par routeur, un /31 et un /127 par liaison entre routeurs, l'IGP partout où il manque */
export function adresser(F,o={}){const b4=reseaux(o.b4||'10.255.0.0/16')[0],b6=reseaux(o.b6||'2001:db8:ffff::/48')[0],N=new Map(F.n.map(n=>[n.id,n])),X=calcul(F),pris=new Set();for(const L of X.I.values())for(const i of L)pris.add(i.v+'|'+(i.v===4?i.a>>1n:i.a>>64n)).add('h'+i.v+'|'+i.a);const res={lo:0,l:0};
  let i=0n,j=0n;const fin4=b4.a+(1n<<B(32-b4.m)),demi=b4.a+(1n<<B(31-b4.m));
  for(const n of F.n)if(routeur(n)&&!['box','rtsoho','rt4g'].includes(n.k)){if(!reseauxLo(n.lo).length){do i++;while(pris.has('h4|'+(b4.a+i)));if(b4.a+i>=demi)break;n.lo=ecrit(4,b4.a+i)+(o.v6===false?'':', '+ecrit(6,b6.a+i));pris.add('4|'+((b4.a+i)>>1n));res.lo++}if(o.igp&&!n.igp)n.igp=o.igp}
  for(const l of F.l){const A=N.get(l.a),C=N.get(l.b);if(!A||!C||li(l).fam==='log'||li(l).fam==='en'||l.net||l.lag)continue;const ra=routeur(A),rc=routeur(C);if(!ra||!rc)continue;let q;do{q=demi+2n*j;j++}while(pris.has('4|'+(q>>1n)));if(q+1n>=fin4)break;l.net=ecrit(4,q)+'/31'+(o.v6===false?'':', '+ecrit(6,b6.a+((j)<<64n))+'/127');res.l++}
  return res}
/* ---------- arbre PON : perte de chaque abonné, d'après les coupleurs et la fibre ---------- */
export const PERTE={2:3.7,4:7.3,8:10.5,16:13.8,32:17.1,64:20.5,128:24};
export const CLASSE={'B+':[13,28],'C+':[17,32],N1:[14,29],N2:[16,31],E1:[18,33]};
export const partage=n=>{const m=/1\s*:\s*(\d+)/.exec(n.sp||n.model||EQ[n.k]?.b||'');return m?+m[1]:0};
export const estOLT=k=>/^olt/.test(k),estONT=k=>/^(ont|onu)/.test(k);
export function pon(F,id){const N=new Map(F.n.map(n=>[n.id,n])),A=new Map();for(const l of F.l)if(N.has(l.a)&&N.has(l.b)&&li(l).fam==='fo'){for(const[x,y]of[[l.a,l.b],[l.b,l.a]]){if(!A.has(x))A.set(x,[]);A.get(x).push([y,l])}}const o=N.get(id),cl=CLASSE[o.cl]?o.cl:o.k==='oltx'?'N1':'B+',[,mx]=CLASSE[cl],R=[];
  for(const[s,l0]of A.get(id)||[]){const vus=new Set([id]),P=[[s,l0,(+l0.len||0),1,0,1]];while(P.length){const[i,l,d,r,db,c]=P.pop();if(vus.has(i))continue;vus.add(i);const n=N.get(i);if(estONT(n.k)||n.k==='box'){const t=db+d/1000*.35+c*.3+.2*Math.ceil(d/2000);R.push({id:i,port:l0.id,d,r,db:t,marge:mx-t});continue}if(!fl(n.k,'p'))continue;const q=partage(n)||(['coupleur'].includes(n.k)?(A.get(i).length-1>1?2**Math.ceil(Math.log2(A.get(i).length-1)):0):0);for(const[j,m]of A.get(i))if(!vus.has(j))P.push([j,m,d+(+m.len||0),r*(q||1),db+(PERTE[q]||0),c+1])}}return{cl,mx,R}}

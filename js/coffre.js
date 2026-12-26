/* Paquets échangés entre appareils : compression, chiffrement par mot de passe, adresses courtes. Sans affichage, donc testable seul.
   Chiffrement : AES-GCM 256 bits, clé tirée du mot de passe par PBKDF2-SHA-256. */
import {deflateSync,Inflate,strToU8,strFromU8} from '../vendor/fflate.js';
export const TOURS=600000,MAXO=6e7;
export const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const url64=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unurl=s=>un64(s.replace(/-/g,'+').replace(/_/g,'/'));
export const serre=o=>deflateSync(strToU8(JSON.stringify(o)),{level:9});
/* refuse un paquet qui se déploierait au-delà d'une taille raisonnable */
export const deplie=(u,max=MAXO)=>{const P=[];let n=0;const f=new Inflate(c=>{n+=c.length;if(n>max)throw Error('taille');P.push(c)});for(let i=0;i<u.length;i+=65536)f.push(u.subarray(i,i+65536),i+65536>=u.length);const r=new Uint8Array(n);let k=0;for(const c of P){r.set(c,k);k+=c.length}return JSON.parse(strFromU8(r))};
const cle=async(mdp,s,n)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:n},await crypto.subtle.importKey('raw',strToU8(mdp.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
export async function ferme(o,mdp,n=TOURS){const s=crypto.getRandomValues(new Uint8Array(16)),i=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:i},await cle(mdp,s,n),serre(o)));return{assistbin:'coffre',v:1,n,s:b64(s),i:b64(i),d:b64(d)}}
export async function ouvre(c,mdp){if(c?.assistbin!=='coffre'||c.v!==1||!(c.n>=1000&&c.n<=5e6))throw Error('format');let u;try{u=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(c.i)},await cle(mdp,un64(c.s),c.n),un64(c.d))}catch{throw Error('mdp')}return deplie(new Uint8Array(u))}
/* force approximative : longueur et variété, un mot de passe trop court est refusé */
export const force=m=>{const n=new Set(m).size;return m.length<8||n<5?0:m.length>=14||m.length>=11&&/\d/.test(m)&&/[A-Z]/.test(m)?2:1};
/* ---------- fiche d'une pièce dans un code QR ---------- */
const R=(v,p=5)=>Math.round(v/p)*p;
export function fiche(l,r,items,li=[],nom=''){const xs=r.pts.map(p=>p.x),ys=r.pts.map(p=>p.y),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys),X=v=>Math.round(v-x0),Y=v=>Math.round(v-y0),near=o=>o.x>x0-25&&o.x<x1+25&&o.y>y0-25&&o.y<y1+25,L=[],vu=new Set();
  for(const q of li)for(let i=1;i<q.pts.length;i++){const s=coupe(q.pts[i-1],q.pts[i],x0-12,y0-12,x1+12,y1+12);if(!s||Math.hypot(s[0]-s[2],s[1]-s[3])<8)continue;const a=[q.k,R(s[0]-x0),R(s[1]-y0),R(s[2]-x0),R(s[3]-y0),R(q.z)],k=a.join();if(!vu.has(k)&&!vu.has([a[0],a[3],a[4],a[1],a[2],a[5]].join())){vu.add(k);L.push(a)}}
  return[1,nom,l.name,Math.round(l.height),r.type,r.name||'',r.pts.flatMap(p=>[X(p.x),Y(p.y)]),l.openings.filter(near).map(o=>[o.type,X(o.x),Y(o.y),Math.round(o.rot||0),Math.round(o.w)]),items.map(i=>[i.type,X(i.x),Y(i.y),Math.round(i.h),i.pid||0,i.label||0].filter((v,k,a)=>a.slice(k).some(Boolean))),L]}
function coupe(a,b,x0,y0,x1,y1){let t0=0,t1=1;const dx=b.x-a.x,dy=b.y-a.y;for(const[p,q]of[[-dx,a.x-x0],[dx,x1-a.x],[-dy,a.y-y0],[dy,y1-a.y]]){if(Math.abs(p)<1e-9){if(q<0)return null;continue}const r=q/p;if(p<0){if(r>t1)return null;if(r>t0)t0=r}else{if(r<t0)return null;if(r<t1)t1=r}}return[a.x+t0*dx,a.y+t0*dy,a.x+t1*dx,a.y+t1*dy]}
/* renvoie un projet minimal, à faire contrôler comme n'importe quel fichier */
export function defiche(q){if(!Array.isArray(q)||q[0]!==1||!Array.isArray(q[6]))throw Error('format');const pts=[];for(let i=0;i+1<q[6].length;i+=2)pts.push({x:q[6][i],y:q[6][i+1]});
  return{p:{name:q[1]||'Pièce',levels:[{id:'n',name:q[2],height:q[3],rooms:[{id:'r',type:q[4],name:q[5],pts}],walls:[],openings:(q[7]||[]).map((o,i)=>({id:'o'+i,type:o[0],x:o[1],y:o[2],rot:o[3],w:o[4]}))}],items:(q[8]||[]).map((i,k)=>({id:'i'+k,lvl:'n',type:i[0],x:i[1],y:i[2],h:i[3],pid:i[4]||null,...(i[5]?{label:i[5]}:{})}))},li:(q[9]||[]).filter(a=>Array.isArray(a)&&a.slice(1,6).every(Number.isFinite)).map(a=>({k:String(a[0]),pts:[{x:a[1],y:a[2]},{x:a[3],y:a[4]}],z:a[5]}))}}
/* le code reste lisible à bout de bras : on retire d'abord les réseaux, puis les modèles */
export function code(q,max=1150){let u=url64(serre(q));if(u.length<=max)return{u,sans:0};const a=[...q];a[9]=[];u=url64(serre(a));if(u.length<=max)return{u,sans:1};a[8]=a[8].map(i=>i.slice(0,4));return{u:url64(serre(a)),sans:2}}

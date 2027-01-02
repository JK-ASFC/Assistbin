/* Projets : IndexedDB pour tous les projets et leurs versions, localStorage comme copie de secours du projet ouvert. */
import {S,blank,merge,changed} from './store.js';import {uid,toast,download} from './util.js';
const LS='assistbin.projet.v1',CUR='assistbin.courant',BK='assistbin.sauvegarde',KEEP=15,EVERY=6e5;
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}},del:k=>{try{localStorage.removeItem(k)}catch{}}};
let db=null,t=0,warned=false,stale=false,dirty=false,lastHist=0;
export const cur={id:ls.get(CUR)||''};
const open=()=>new Promise(r=>{try{const q=indexedDB.open('assistbin',1);q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('proj',{keyPath:'id'});d.createObjectStore('hist',{keyPath:'k',autoIncrement:true}).createIndex('pid','pid')};q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();r(q.result)};q.onerror=()=>r(null);setTimeout(()=>r(null),2500)}catch{r(null)}});
const tx=(s,m,f)=>new Promise((r,n)=>{const x=db.transaction(s,m),q=f(x.objectStore(s));x.oncomplete=()=>r(q?.result);x.onerror=x.onabort=()=>n(x.error||Error('stockage'))});
const ch=typeof BroadcastChannel==='function'?new BroadcastChannel('assistbin'):null,me=uid();
if(ch)ch.onmessage=e=>{if(e.data?.pid===cur.id&&e.data.me!==me&&e.data.pid){if(!stale)toast('Ce projet vient d’être modifié dans un autre onglet. Il sera rechargé ici.');stale=true;if(document.visibilityState==='visible'&&!dirty)again()}};
async function again(){if(!stale||!db||dirty)return;stale=false;const q=await tx('proj','readonly',s=>s.get(cur.id));if(q){S.p=merge(q.p);S.undo=[];S.subs.forEach(f=>f())}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')again();else flush()});
const copy=()=>{const j=JSON.stringify({id:cur.id,date:Date.now(),p:S.p});if(!ls.set(LS,j)){ls.del(LS);return false}return true};
export async function flush(){clearTimeout(t);if(!dirty)return;dirty=false;const ok=copy();if(!db){if(!ok&&!warned){warned=true;toast('Stockage du navigateur plein : exportez votre projet pour ne rien perdre.')}return}
  try{const p=JSON.parse(JSON.stringify(S.p)),id=cur.id,now=Date.now();await tx('proj','readwrite',s=>s.put({id,name:p.name,date:now,p}));ch?.postMessage({pid:id,me});if(now-lastHist>EVERY){lastHist=now;await version(id,p)}}
  catch(e){console.error(e);if(!warned){warned=true;toast('Enregistrement impossible, l’espace est peut-être plein. Exportez votre projet depuis le menu.')}}}
async function version(id,p){await tx('hist','readwrite',s=>s.add({pid:id,date:Date.now(),name:p.name,p}));const L=await versions(id);for(const v of L.slice(KEEP))await tx('hist','readwrite',s=>s.delete(v.k))}
S.save=()=>{if(S.ro)return;dirty=true;clearTimeout(t);t=setTimeout(flush,350)};
addEventListener('pagehide',()=>{if(dirty){copy();flush()}});
const use=(id,p)=>{cur.id=id;ls.set(CUR,id);S.p=p;S.undo=[];lastHist=Date.now()};

export async function start(){db=await open();let j=null;try{j=JSON.parse(ls.get(LS)||'null')}catch{}
  // ancien format : le projet seul, sans identifiant
  if(j&&!j.p&&j.levels)j={id:uid()+uid(),date:Date.now(),p:j,old:1};
  let q=null;if(db){try{if(cur.id)q=await tx('proj','readonly',s=>s.get(cur.id));if(!q&&!j){const L=await list();if(L[0])q=await tx('proj','readonly',s=>s.get(L[0].id))}}catch{}}
  let b=q;if(j?.p&&(!q||j.id===q.id&&j.date>q.date||j.old))b=j;
  try{if(b){use(b.id||uid()+uid(),merge(b.p));if(b!==q){dirty=true;await flush()}return}}catch(e){console.error(e);if(b!==q&&q)try{use(q.id,merge(q.p));return}catch{}}
  use(uid()+uid(),blank())}
export const hasDB=()=>!!db;
export async function list(){if(!db)return[{id:cur.id,name:S.p.name,date:Date.now(),p:S.p}];return(await tx('proj','readonly',s=>s.getAll())).sort((a,b)=>b.date-a.date)}
export async function versions(id=cur.id){if(!db)return[];return(await tx('hist','readonly',s=>s.index('pid').getAll(id))).sort((a,b)=>b.date-a.date)}
/* un projet vide peut être remplacé sans prévenir : il ne doit contenir ni plan, ni schéma, ni baie */
export const vide=p=>!p.items.length&&p.levels.every(l=>!l.rooms.length&&!l.walls.length&&!l.bg)&&!p.topo?.f?.some(f=>f.n.length)&&!p.racks?.some(r=>r.dev.length),empty=vide;
/* ouvre un projet neuf ou importé sans toucher à celui en cours */
export async function openNew(p){await flush();const reuse=empty(S.p);if(!db){use(cur.id||uid(),p)}else use(reuse&&cur.id?cur.id:uid()+uid(),p);dirty=true;await flush();changed();return true}
export async function switchTo(id){if(id===cur.id)return;await flush();const q=await tx('proj','readonly',s=>s.get(id));if(!q)throw Error('absent');use(id,merge(q.p));dirty=true;copy();dirty=false;changed()}
export async function duplicate(id){await flush();const q=await tx('proj','readonly',s=>s.get(id));const p={...q.p,name:(q.p.name+' (copie)').slice(0,120)};await tx('proj','readwrite',s=>s.put({id:uid()+uid(),name:p.name,date:Date.now()-1,p}))}
export async function remove(id){if(db){await tx('proj','readwrite',s=>s.delete(id));for(const v of await versions(id))await tx('hist','readwrite',s=>s.delete(v.k))}
  if(id===cur.id){dirty=false;clearTimeout(t);ls.del(LS);const L=db?await list():[];if(L[0])use(L[0].id,merge(L[0].p));else use(uid()+uid(),blank());changed()}}
export async function restore(k){const v=(await versions()).find(v=>v.k===k);if(!v)return;await version(cur.id,JSON.parse(JSON.stringify(S.p)));S.p=merge(v.p);S.undo=[];changed()}
/* projet venu d'un autre appareil : l'ancien état d'ici reste dans la liste des versions */
export async function recevoir({id,date,p}){if(typeof id!=='string'||!/^[\w-]{4,40}$/.test(id))throw Error('format');const q=merge(p),old=db&&await tx('proj','readonly',s=>s.get(id));date=Math.min(+date||0,Date.now());if(!db){use(id,q);copy();changed();return}if(old)await version(id,old.p);await tx('proj','readwrite',s=>s.put({id,name:q.name,date,p:JSON.parse(JSON.stringify(q))}));if(id===cur.id){use(id,q);copy();dirty=false;S.subs.forEach(f=>f())}}
export const lastBackup=()=>+ls.get(BK)||0;
export async function backup(){await flush();const L=await list(),d=new Date();download(`architor-sauvegarde-${d.toISOString().slice(0,10)}.json`,JSON.stringify({assistbin:'sauvegarde',v:1,date:d.toISOString(),projets:L.map(q=>q.p)}));ls.set(BK,String(Date.now()));return L.length}
/* fichier d'un projet ou sauvegarde complète */
export async function importText(txt){const o=JSON.parse(txt);if(['coffre','remarques'].includes(o?.assistbin)){const m=await import('./pages/partage.js');return m.ouvrirFichier(o)}if(o?.assistbin==='sauvegarde'){if(!Array.isArray(o.projets))throw Error('format');const P=o.projets.slice(0,100).flatMap(p=>{try{return[merge(p)]}catch{return[]}});if(!P.length)throw Error('format');if(!db)return openNew(P[0]).then(()=>1);await flush();const now=Date.now();let i=0;for(const p of P)await tx('proj','readwrite',s=>s.put({id:uid()+uid(),name:p.name,date:now-1-i++,p}));if(empty(S.p)){const old=cur.id,L=(await list()).filter(q=>q.id!==old);await tx('proj','readwrite',s=>s.delete(old));use(L[0].id,merge(L[0].p));changed()}return P.length}
  await openNew(merge(o));return 1}
export const persist=async()=>{try{return await navigator.storage?.persist?.()}catch{return false}};
export const persisted=async()=>{try{return await navigator.storage?.persisted?.()}catch{return false}};
export const usage=async()=>{try{return(await navigator.storage.estimate()).usage}catch{return 0}};

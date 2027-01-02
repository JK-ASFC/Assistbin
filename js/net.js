/* Plan réseau : VLAN, adresses, ports de switch et configurations, déduits de la baie et des appareils posés. */
import {S} from './store.js';import {C} from './data/catalog.js';import {T,lvlOf} from './plan.js';import {roomOf,rname} from './logic.js';import {wired,number,cid} from './routes.js';import {dev} from './baie.js';
/* clé, n°, nom, rôle */
export const DEF=[{id:10,n:'Maison',k:'home',d:'Ordinateurs, téléphones, télévisions de la famille'},{id:20,n:'Objets',k:'iot',d:'Domotique, alarme, appareils connectés'},{id:30,n:'Caméras',k:'cam',d:'Caméras, sonnette et enregistreur'},{id:40,n:'Invités',k:'guest',d:'Wi-Fi des visiteurs'},{id:50,n:'Serveurs',k:'srv',d:'NAS, Home Assistant, services hébergés'},{id:99,n:'Administration',k:'adm',d:'Switchs, bornes Wi-Fi, routeur, onduleur'}];
export const COLV={home:'#2553c9',iot:'#16803f',cam:'#0b7a80',guest:'#b97a00',srv:'#6a3fa3',adm:'#54637a'};
export const colV=v=>COLV[v?.k]||'#8a4b2d';
/* de quel réseau vers quel réseau ; '' interdit, 'ok' tout, sinon explication */
export const FLOW={home:{net:'ok',iot:'ok',cam:'ok',srv:'ok',adm:'ok'},iot:{net:'ok',srv:'Home Assistant seulement'},cam:{},guest:{net:'ok'},srv:{net:'ok',iot:'ok',cam:'ok'},adm:{net:'ok'}};
const wifiProto=/Wi-?Fi/i;
export const ns=()=>S.p.net||(S.p.net={poe:{},base:'192.168',vl:DEF.map(({d,...v})=>({...v})),as:{}});
export const roleOf=i=>T[i.type][3]==='audio'?'home':i.type==='reso_eq'?(/^(srv|nas|san|hyp)/.test(i.eq||'')?'srv':'home'):i.type==='cam'||i.type==='sonnette'?'cam':i.type==='wifi'?'adm':i.type==='hub'?'srv':i.type==='rj45'?'home':'iot';
export function build(){number();const N=ns(),by=k=>N.vl.find(v=>v.k===k)||N.vl[0],as=N.as,E=[],sw=[];
  const add=o=>{const a=as[o.key]||(as[o.key]={}),v=N.vl.find(v=>v.id===a.vl)||by(o.role);E.push({...o,a,v})};
  S.p.racks.forEach((r,ri)=>r.dev.slice().sort((a,b)=>b.u-a.u).forEach(v=>{const d=dev(v.did);if(!d||['patch','accessoire','pdu','autre'].includes(d.k))return;const nm=d.b+' '+d.m;if(d.k==='switch'){const copper=Math.max(0,(d.n||0)-(d.sfp||0));sw.push({id:v.id,d,nm,r,copper:copper||d.n||0,fiber:!copper,poe:d.poe||0,sfp:d.sfp||0,ports:{}})}
    if(d.k==='camera')return;add({key:v.id,nm,at:r.name+', U'+v.u,role:{switch:'adm',firewall:'adm',ups:'adm',nvr:'cam',nas:'srv',server:'srv',mini:'srv',wifi:'adm'}[d.k]||'home',infra:['switch','firewall'].includes(d.k)?d.k:'',rack:1,fix:1,poe:0,k:d.k})}));
  const rj={};for(const i of S.p.items){const p=C[i.pid],c=wired(i)==='Cat6',nmr=rname(roomOf(i));if(c){rj[i.type]=(rj[i.type]||0)+1;add({key:i.id,nm:i.label||T[i.type][0]+(i.type==='rj45'?' '+nmr:''),model:p?p.b+' '+p.n:'',at:nmr+(S.p.levels.length>1?', '+lvlOf(i).name:''),role:roleOf(i),fix:i.type!=='rj45',cable:cid(i),poe:i.type==='av_visio'?12:i.type==='av_mic'?6:i.type==='wifi'||i.type==='cam'||i.type==='sonnette'?(p?.w||(i.type==='wifi'?12:8)):0,k:i.type==='reso_eq'?'eq:'+(i.eq||'capt'):i.type})}
    else if(p&&((['cam','sonnette'].includes(i.type))||T[i.type][3]==='ha'&&wifiProto.test(p.proto||'')))add({key:i.id,nm:i.label||T[i.type][0],model:p.b+' '+p.n,at:nmr,role:roleOf(i)==='adm'?'iot':roleOf(i),fix:['cam','sonnette'].includes(i.type),wifi:1,poe:0,k:i.type})}
  // nettoie les affectations d'appareils disparus
  const live=new Set(E.map(e=>e.key));for(const k in as)if(!live.has(k))delete as[k];
  // adresses fixes : 2 à 99, stables d'une ouverture à l'autre ; .1 est la passerelle
  const gw=E.find(e=>e.infra==='firewall');for(const v of N.vl){const L=E.filter(e=>e.v===v&&e.fix&&e!==gw),u=new Set([1]);for(const e of L)if(e.a.ip>1&&e.a.ip<100&&!u.has(e.a.ip)&&!(e.a.ipv&&e.a.ipv!==v.id))u.add(e.a.ip);else delete e.a.ip;for(const e of L)if(!e.a.ip){let n=e.infra?2:10;while(u.has(n))n++;e.a.ip=n;u.add(n)}}
  const ip=(v,h)=>`${N.base}.${v.id}.${h}`;for(const e of E)e.ip=e===gw?ip(e.v,1):e.fix?ip(e.v,e.a.ip):'automatique';
  // ports : on garde ceux déjà attribués, puis on remplit
  const taken=(s,p)=>s.ports[p],lk=E.filter(e=>!e.wifi&&!e.infra&&!(e.rack&&e.k==='ups'&&!sw.length));
  const S2=sw.filter(s=>!s.fiber);S2.forEach((s,i)=>{s.name='SW'+(i+1);s.nm2=s.nm;s.up=s.sfp?[]:[s.copper];if(!s.sfp&&s.copper)s.ports[s.copper]={up:i?'Vers SW1':'Vers le routeur'}});if(S2[0]&&!S2[0].sfp)S2.slice(1).forEach((s,k)=>{const p=S2[0].copper-1-k;if(p>0)S2[0].ports[p]={up:'Vers '+s.name}});
  for(const e of lk){const s=S2.find(s=>s.id===e.a.sw),p=e.a.po;if(s&&p>=1&&p<=s.copper&&!taken(s,p))s.ports[p]={e};else{delete e.a.sw;delete e.a.po}}
  const miss=[];for(const e of lk.filter(e=>!e.a.sw).sort((a,b)=>(b.poe>0)-(a.poe>0))){let ok=false;const want=e.poe>0;for(const s of want?S2.slice().sort((a,b)=>(b.poe>0)-(a.poe>0)):S2.slice().sort((a,b)=>(a.poe>0)-(b.poe>0))){if(want&&!s.poe)continue;const L=Array.from({length:s.copper},(_,i)=>i+1);if(!want&&s.poe<s.copper)L.reverse().sort((a,b)=>(a<=s.poe)-(b<=s.poe)||a-b);const p=L.find(p=>!taken(s,p)&&(!want||p<=s.poe));if(p){s.ports[p]={e};e.a.sw=s.id;e.a.po=p;ok=true;break}}if(!ok)miss.push(e)}
  for(const e of lk){const s=S2.find(s=>s.id===e.a.sw);e.port=s?`${s.name}, port ${e.a.po}`:''}
  for(const s of S2)s.w=Object.values(s.ports).reduce((t,p)=>t+(p.e?.poe||0),0);
  const ssid=['home','iot','guest'].map(by).filter((v,i,a)=>a.indexOf(v)===i);
  return{N,E,sw:S2,gw,miss,ssid,ip,by}}

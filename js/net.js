/* Plan réseau : VLAN, adresses, ports de switch et configurations, déduits de la baie et des appareils posés. */
import {S} from './store.js';import {C} from './data/catalog.js';import {T,lvlOf} from './plan.js';import {roomOf,rname} from './logic.js';import {wired,number,cid} from './routes.js';import {dev} from './pages/rack.js';import {slug} from './util.js';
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
/* échange de port : si le port visé est pris, les deux appareils permutent */
export function setPort(X,e,sid,p){const s=X.sw.find(s=>s.id===sid);if(!s||p<1||p>s.copper||s.ports[p]?.up)return false;const o=s.ports[p]?.e,old={sw:e.a.sw,po:e.a.po};if(o&&o!==e){if(old.sw){o.a.sw=old.sw;o.a.po=old.po}else{delete o.a.sw;delete o.a.po}}e.a.sw=sid;e.a.po=p;return true}
const nm=v=>slug(v.n).replace(/-/g,'_').slice(0,24)||'vlan'+v.id,asc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]|["\\?$;#]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
const dsc=e=>asc([e.cable,e.nm,e.k==='rj45'?'':e.at].filter(Boolean).join(' ')),trunk=e=>e.k==='wifi';
/* Cisco IOS */
export function ios(X,s){const A=X.by('adm'),n=X.N.vl,me=X.E.find(e=>e.key===s.id),all=n.map(v=>v.id).join(','),o=['! Configuration proposee par ArchiTor pour '+asc(s.nm),'! A relire avant de coller. Les noms d\'interfaces varient selon le modele.','! Definissez vous-meme mots de passe et acces SSH.','hostname '+s.name,'!','spanning-tree mode rapid-pvst','!'];
  for(const v of n)o.push('vlan '+v.id,' name '+nm(v));o.push('!');
  for(let p=1;p<=s.copper;p++){const q=s.ports[p],I='interface GigabitEthernet1/0/'+p;o.push(I);if(!q)o.push(' description Libre',' shutdown');else if(q.up)o.push(' description '+asc(q.up),' switchport mode trunk',' switchport trunk native vlan '+A.id,' switchport trunk allowed vlan '+all);
    else if(trunk(q.e))o.push(' description '+dsc(q.e),' switchport mode trunk',' switchport trunk native vlan '+A.id,' switchport trunk allowed vlan '+[...new Set([A.id,...X.ssid.map(v=>v.id)])].join(','),' spanning-tree portfast trunk');
    else o.push(' description '+dsc(q.e),' switchport mode access',' switchport access vlan '+q.e.v.id,' spanning-tree portfast',' spanning-tree bpduguard enable');o.push('!')}
  if(s.sfp)o.push('! Liaison montante : premier port SFP, nom a adapter au modele','interface GigabitEthernet1/1/1',' description Liaison montante',' switchport mode trunk',' switchport trunk native vlan '+A.id,' switchport trunk allowed vlan '+all,'!');
  o.push('interface Vlan'+A.id,` ip address ${me?.ip||X.ip(A,2)} 255.255.255.0`,' no shutdown','!','ip default-gateway '+X.ip(A,1),'end');return o.join('\n')}
/* MikroTik RouterOS 7, utilisé comme switch */
export function rosSwitch(X,s){const A=X.by('adm'),me=X.E.find(e=>e.key===s.id),U=s.sfp?['sfp-sfpplus1']:s.up.map(p=>'ether'+p),o=['# Switch '+asc(s.nm)+', RouterOS 7, propose par ArchiTor','# A relire avant de coller. Gardez un acces de secours : le filtrage VLAN est active a la fin.','# Verifiez le nom des ports (ether, sfp-sfpplus) sur votre modele.','/system identity set name='+s.name,'/interface bridge add name=bridge vlan-filtering=no'];
  const tag={},un={};for(const v of X.N.vl){tag[v.id]=new Set(U);un[v.id]=[]}tag[A.id]=new Set(['bridge']);un[A.id].push(...U);
  for(const u of U)o.push(`/interface bridge port add bridge=bridge interface=${u} pvid=${A.id} comment="Liaison montante"`);
  for(let p=1;p<=s.copper;p++){const q=s.ports[p],I='ether'+p;if(U.includes(I))continue;if(!q){o.push(`/interface set ${I} disabled=yes`);continue}
    if(q.up||trunk(q.e)){const L=q.up?X.N.vl:X.ssid;for(const v of L)if(v!==A)tag[v.id].add(I);un[A.id].push(I);o.push(`/interface bridge port add bridge=bridge interface=${I} pvid=${A.id} comment="${(q.up?asc(q.up):dsc(q.e))}"`)}
    else{un[q.e.v.id].push(I);o.push(`/interface bridge port add bridge=bridge interface=${I} pvid=${q.e.v.id} frame-types=admit-only-untagged-and-priority-tagged comment="${dsc(q.e)}"`)}}
  for(const v of X.N.vl)o.push(`/interface bridge vlan add bridge=bridge vlan-ids=${v.id}${tag[v.id].size?' tagged='+[...tag[v.id]].join(','):''}${un[v.id].length?' untagged='+un[v.id].join(','):''}`);
  o.push(`/interface vlan add interface=bridge name=vlan${A.id} vlan-id=${A.id}`,`/ip address add address=${me?.ip||X.ip(A,2)}/24 interface=vlan${A.id}`,`/ip route add gateway=${X.ip(A,1)}`,'/interface bridge set bridge vlan-filtering=yes');return o.join('\n')}
/* MikroTik RouterOS 7, utilisé comme routeur : Internet sur ether1, switch sur ether2 */
export function rosRouter(X){const n=X.N.vl,A=X.by('adm'),o=['# Routeur RouterOS 7, propose par ArchiTor','# Internet sur ether1, premier switch sur ether2. A relire avant de coller, sur un routeur remis a zero.','/interface list add name=WAN','/interface list add name=LAN','/interface list member add list=WAN interface=ether1','/ip dhcp-client add interface=ether1','/interface bridge add name=bridge vlan-filtering=no',`/interface bridge port add bridge=bridge interface=ether2 pvid=${A.id}`];
  for(const v of n){const I='vlan'+v.id;o.push(`/interface bridge vlan add bridge=bridge vlan-ids=${v.id} tagged=${v===A?'bridge untagged=ether2':'bridge,ether2'}`,`/interface vlan add interface=bridge name=${I} vlan-id=${v.id} comment="${asc(v.n)}"`,`/ip address add address=${X.ip(v,1)}/24 interface=${I}`,`/interface list member add list=LAN interface=${I}`,`/ip pool add name=pool${v.id} ranges=${X.ip(v,100)}-${X.ip(v,249)}`,`/ip dhcp-server add name=dhcp${v.id} interface=${I} address-pool=pool${v.id} disabled=no`,`/ip dhcp-server network add address=${X.ip(v,0)}/24 gateway=${X.ip(v,1)} dns-server=${X.ip(v,1)}`)}
  const F=s=>o.push('/ip firewall filter add '+s),I=v=>'vlan'+v.id;o.push('/ip dns set allow-remote-requests=yes','/ip firewall nat add chain=srcnat out-interface-list=WAN action=masquerade');
  F('chain=input connection-state=established,related,untracked action=accept');F('chain=input connection-state=invalid action=drop');F('chain=input in-interface-list=LAN protocol=udp dst-port=53,67,123 action=accept comment="DNS, DHCP, heure"');F('chain=input in-interface-list=LAN protocol=tcp dst-port=53 action=accept');F('chain=input in-interface-list=LAN protocol=icmp action=accept');
  for(const v of n)if(['home','adm'].includes(v.k))F(`chain=input in-interface=${I(v)} action=accept comment="Administration depuis ${asc(v.n)}"`);F('chain=input action=drop');
  F('chain=forward connection-state=established,related,untracked action=accept');F('chain=forward connection-state=invalid action=drop');
  for(const v of n){const f=FLOW[v.k]||{net:'ok'};for(const w of n)if(w!==v&&f[w.k]){if(v.k==='iot'&&w.k==='srv'){const h=X.E.find(e=>e.k==='hub'&&e.v===w);if(h)F(`chain=forward in-interface=${I(v)} dst-address=${h.ip} action=accept comment="${asc(v.n)} vers Home Assistant"`)}else F(`chain=forward in-interface=${I(v)} out-interface=${I(w)} action=accept comment="${asc(v.n)} vers ${asc(w.n)}"`)}if(f.net)F(`chain=forward in-interface=${I(v)} out-interface-list=WAN action=accept comment="${asc(v.n)} vers Internet"`)}
  F('chain=forward action=drop comment="Tout le reste est refuse"');
  for(const e of X.E)if(e.fix&&e!==X.gw&&!e.infra)o.push(`# Reservation a completer avec l'adresse MAC : /ip dhcp-server lease add server=dhcp${e.v.id} address=${e.ip} mac-address=00:00:00:00:00:00 comment="${dsc(e)}"`);
  o.push('/interface bridge set bridge vlan-filtering=yes');return o.join('\n')}

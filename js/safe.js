/* Tout ce qui vient d'un fichier ou du stockage passe ici avant d'entrer dans le projet.
   Rien d'inconnu n'est conservé tel quel : clés, nombres, textes, images et types sont vérifiés. */
const NUM=new Set('x y z w d h u n p t max rot height slab tExt tInt ar op fov tour ht g core bw L W H seat seats subs furn diag kva mods days margin rate rk lvlIndex len ang cn tilt'.split(' '));
const TXT=new Set(['name','label','use','b','n','note']);
const SND=/^data:audio\/(webm|mp4|ogg|aac|mpeg);base64,[A-Za-z0-9+/=]+$/;const free=(s,n)=>String(s).replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,n);
/* réponses données aux outils : textes libres, nombres, cases, lignes de tableau. L'affichage échappe tout. */
const val=(v,n=60000)=>typeof v==='number'?(Number.isFinite(v)?Math.max(-1e12,Math.min(1e12,v)):0):typeof v==='boolean'?v:typeof v==='string'?(v.startsWith('data:')?(v.length<4e6&&IMG.test(v)?v:''):free(v,n)):'';
function safeTools(t){const o={};for(const[id,v]of Object.entries(obj(t)?t:{}).slice(0,400)){if(!/^[a-z0-9-]{1,40}$/.test(id)||KEYBAD.test(id)||!obj(v))continue;const r=o[id]={};for(const[k,x]of Object.entries(v).slice(0,80)){if(!/^\w{1,40}$/.test(k)||KEYBAD.test(k))continue;r[k]=Array.isArray(x)?x.slice(0,500).filter(obj).map(q=>Object.fromEntries(Object.entries(q).slice(0,30).filter(([a])=>/^\w{1,20}$/.test(a)&&!KEYBAD.test(a)).map(([a,b])=>[a,val(b,2000)]))):val(x)}}return o}
/* annotations du plan */
const MAT_=new Set(['','placo','brique','parpaing','beton','pierre','bois','vitre']);
function safeAnn(a,id){if(!obj(a)||!has(known.ann||{},a.k))return null;const f=known.ann[a.k][2],r={id:id(a.id),k:a.k};if('la'.includes(f)){r.pts=list(a.pts,p=>{p=pt(p);return p&&{x:p.x,y:p.y}},300);if(r.pts.length<(f==='a'?3:2))return null}else{const p=pt(a);if(!p)return null;r.x=p.x;r.y=p.y}
  if(typeof a.txt==='string')r.txt=free(a.txt,2000);if(nb(a.h)!==null)r.h=nb(a.h,-500,2000);if(a.pl===true)r.pl=true;if(typeof a.cam==='string'&&/^[\w-]{0,40}$/.test(a.cam))r.cam=a.cam;if(MAT_.has(a.m))r.m=a.m;if(['','demo','neuf'].includes(a.s))r.s=a.s;if(['','porteur','cloison','doublage'].includes(a.r))r.r=a.r;if(typeof a.src==='string'&&a.src.length<5e6&&IMG.test(a.src))r.src=a.src;if(typeof a.snd==='string'&&a.snd.length<2e6&&SND.test(a.snd))r.snd=a.snd;return r}
const KEYBAD=/^(__proto__|prototype|constructor|toString|valueOf|hasOwnProperty)$|[<>"&`\u0000-\u001f]/;
const IMG=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const nb=(v,a=-1e6,b=1e6)=>{const n=typeof v==='number'?v:typeof v==='string'&&v.trim()?+v:NaN;return Number.isFinite(n)?Math.max(a,Math.min(b,n)):null};
export const text=(s,n=120)=>String(s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,n);
function clean(v,k,deep){
  if(typeof v==='number')return Number.isFinite(v)?Math.max(-1e9,Math.min(1e9,v)):0;
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='string'){if(k==='src')return v.length<3e7&&IMG.test(v)?v:null;return TXT.has(k)?text(v):/[<>"&`]/.test(v)||KEYBAD.test(v)?'':text(v)}
  if(deep>8||typeof v!=='object')return null;
  if(Array.isArray(v))return v.slice(0,5000).map(x=>clean(x,k,deep+1));
  const o={};let c=0;for(const q of Object.keys(v)){if(KEYBAD.test(q)||q.length>200||++c>5000)continue;o[q]=clean(v[q],q,deep+1)}return o}
/* convertit les champs numériques écrits en texte ; retire ce qui n'est pas un nombre */
const nums=(o,skip='')=>{for(const k in o)if(NUM.has(k)&&!skip.includes(k)&&o[k]!==null&&typeof o[k]!=='boolean'){const n=nb(o[k]);if(n===null)delete o[k];else o[k]=n}return o};
const pt=a=>obj(a)&&nb(a.x)!==null&&nb(a.y)!==null?{...a,x:nb(a.x),y:nb(a.y)}:null;
const list=(a,f,max=5000)=>(Array.isArray(a)?a:[]).slice(0,max).map(f).filter(Boolean);
const scal=o=>{const r={};for(const k in obj(o)?o:{})if(o[k]===null||typeof o[k]!=='object')r[k]=o[k];return r};
/* tables de référence déclarées par les modules : types de pièces, d'ouvertures, d'équipements, marques… */
export const known={};
const is=(t,v)=>!known[t]||typeof v==='string'&&has(known[t],v);
export const MAXMB={json:40,dxf:80,ifc:300,sh3d:200,svg:20,pdf:100,img:60};
export function tooBig(f,k){const m=MAXMB[k]||60;return f.size>m*1048576?`Fichier trop lourd : ${m} Mo au plus pour ce format.`:''}

export function safeRack(v,ids,nid){v=clean(v,'',1);if(!obj(v)||!Array.isArray(v.dev))return null;const u=nb(v.u,1,60);if(!u)return null;
  return{...scal(v),id:ids(v.id),name:String(v.name||'Baie'),b:String(v.b||''),n:String(v.n||''),u:Math.round(u),w:nb(v.w,200,1200)||600,d:nb(v.d,150,1500)||600,max:nb(v.max,1,5000)||60,p:nb(v.p,0,1e5)||0,
    dev:list(v.dev,d=>obj(d)&&typeof d.did==='string'&&nb(d.u,1,60)!==null?{...scal(d),id:nid(d.id),u:Math.round(nb(d.u,1,60)),h:Math.round(nb(d.h,1,60)||1)}:null,200)}}

/* plan réseau : préfixe, VLAN, et affectations par appareil */
function safeNet(n){if(!obj(n))return null;const vl=list(n.vl,v=>obj(v)&&nb(v.id)?{...scal(v),id:Math.round(nb(v.id,2,254)),n:String(v.n||'VLAN'),k:String(v.k||'')}:null,30);const ids=new Set();const V=vl.filter(v=>!ids.has(v.id)&&ids.add(v.id));if(!V.length)return null;
  const as={};for(const[k,a]of Object.entries(obj(n.as)?n.as:{}))if(obj(a))as[k]={...(nb(a.vl)?{vl:Math.round(nb(a.vl,2,254))}:{}),...(nb(a.ip)?{ip:Math.round(nb(a.ip,2,254))}:{}),...(typeof a.sw==='string'?{sw:a.sw}:{}),...(nb(a.po)?{po:Math.round(nb(a.po,1,200))}:{})};
  return{base:/^(10\.\d{1,3}|172\.(1[6-9]|2\d|3[01])|192\.168)$/.test(n.base)&&+n.base.split('.')[1]<256?n.base:'192.168',vl:V,as,poe:Object.fromEntries(Object.entries(scal(n.poe)).map(([k,v])=>[k,nb(v,0,5000)||0]))}}

/* ---------- électricité, schémas, armoires, électronique ----------
   typed : garde les champs connus et du bon type, sinon la valeur par défaut. one : valeur prise dans une liste fermée. */
const txt=(v,n=200)=>typeof v==='string'?free(v,n):typeof v==='number'&&Number.isFinite(v)?String(v):'';
const typed=(o,d)=>{const r={};o=obj(o)?o:{};for(const k in d){const v=has(o,k)?o[k]:undefined;r[k]=typeof d[k]==='number'?(nb(v,-1e7,1e7)??d[k]):typeof d[k]==='string'?(v===undefined||v===null||typeof v==='object'?d[k]:txt(v,k==='prog'||k==='note'?6000:200)):d[k]}return r};
const pick=(v,L,d)=>L.includes(v)?v:d,pos=(v,a,b,d)=>{v=nb(v,a,b);return v===null?d:v};
export function safeBT(b,id){if(!obj(b))return null;const s=obj(b.src)?b.src:{},T=['mono','tri','bt250','hta','ge'],L=['PVC','PR'],M=['Cu','Al'],PO=['A','B','C','D','E','F'];const mp=new Map(),N=(Array.isArray(b.nodes)?b.nodes:[]).slice(0,2000).filter(obj);
  const nodes=N.map(n=>{const nid=id(n.id);if(typeof n.id==='string'&&!mp.has(n.id))mp.set(n.id,nid);return[n,nid]}).map(([n,nid])=>({id:nid,p:n.p,k:n.k==='t'?'t':'c',name:txt(n.name,80),load:is('loads',n.load)?n.load:'',n:Math.round(pos(n.n,1,1000,1)),P:pos(n.P,0,1e5,1),cos:pos(n.cos,.1,1,.9),eta:pos(n.eta,.05,1,1),ph:pick(typeof n.ph==='number'?''+n.ph:n.ph,['1','3','3N'],'1'),phs:pick(n.phs,['L1','L2','L3'],''),ku:pos(n.ku,.01,1,1),ks:pos(n.ks,.01,1,1),st:pos(n.st,1,15,1),dem:pick(n.dem,['direct','ed','prog','var'],'direct'),L:pos(n.L,0,1e4,15),S:pos(n.S,0,300,0),np:Math.round(pos(n.np,0,12,0)),iso:pick(n.iso,L,'PVC'),ame:pick(n.ame,M,'Cu'),pose:pick(n.pose,PO,'B'),temp:pos(n.temp,-20,85,30),grp:Math.round(pos(n.grp,1,60,1)),thd:pos(n.thd,0,100,0),pr:pick(n.pr,n.k==='t'?['dj','gG','id']:['dj','gG'],'dj'),cv:pick(n.cv,['B','C','D','MA'],'C'),In:pos(n.In,0,6300,0),Im:pos(n.Im,0,1e5,0),ddr:pos(n.ddr,0,3000,0),pdc:pos(n.pdc,0,200,0),cat:pick(n.cat,['ecl','ve','mot'],''),off:n.off?1:0,note:txt(n.note)}));
  for(const n of nodes)n.p=typeof n.p==='string'&&mp.has(n.p)?mp.get(n.p):'';for(const n of nodes)if(![0,1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300].includes(n.S))n.S=0;
  const r={mode:pick(Math.round(nb(b.mode)),[1,2,3],1),type:/^[a-z0-9]{0,12}$/.test(b.type)?b.type:'libre',...(b.bud?{bud:1}:{}),src:{t:pick(s.t,T,'mono'),U:pick(nb(s.U),[230,400,690],400),kva:pos(s.kva,1,20000,9),reg:pick(s.reg,['TT','TNS','TNC','IT'],'TT'),ra:pos(s.ra,.1,1e4,50),ik:pos(s.ik,.1,200,3),sk:pos(s.sk,10,1e4,500),ucc:pos(s.ucc,1,20,4),L:pos(s.L,0,5000,15),S:pos(s.S,0,300,0),iso:pick(s.iso,L,'PR'),ame:pick(s.ame,M,'Cu'),pose:pick(s.pose,PO,'B'),temp:pos(s.temp,-20,85,30),du:0,xd:pos(s.xd,2,200,25)},nodes};if(![0,1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300].includes(r.src.S))r.src.S=0;return r}
const symK=/^[A-Za-z0-9_]{1,24}$/,safeIt=(i,id)=>{if(!obj(i)||typeof i.s!=='string'||!symK.test(i.s)||KEYBAD.test(i.s)||nb(i.x)===null||nb(i.y)===null)return null;const r={id:id(i.id),s:i.s,x:nb(i.x,-1e5,1e5),y:nb(i.y,-1e5,1e5),r:((Math.round(nb(i.r)||0)%4)+4)%4,m:i.m?1:0,name:txt(i.name,40),value:txt(i.value,160)};for(const k of['nb','nbq'])if(nb(i[k])!==null)r[k]=Math.round(nb(i[k],1,16));for(const k of['fp','lib','prog','ref','sim'])if(typeof i[k]==='string')r[k]=txt(i[k],k==='prog'?6000:80);return r},safeW=(w,id)=>{const p=Array.isArray(w?.p)?w.p.slice(0,800).map(v=>nb(v,-1e5,1e5)):[];return p.length>=4&&p.length%2===0&&!p.includes(null)?{...(id?{id:id(w.id)}:{}),p}:null};
export function safeSch(d,id){if(!obj(d)||!Array.isArray(d.f))return null;const f=list(d.f,q=>obj(q)?{id:id(q.id),name:txt(q.name,60),it:list(q.it,i=>safeIt(i,id),3000),w:list(q.w,w=>safeW(w,id),6000)}:null,80);if(!f.length)return null;return{f,cur:Math.round(pos(d.cur,0,f.length-1,0)),blk:list(d.blk,b=>obj(b)?{name:txt(b.name,40),it:list(b.it,i=>safeIt(i,x=>typeof x==='string'&&/^[\w-]{1,40}$/.test(x)?x:'b'),500),w:list(b.w,w=>safeW(w),1000)}:null,60).filter(b=>b.it.length)}}
export function safeArm(a,id){if(!obj(a)||!Array.isArray(a.L))return null;const L=list(a.L,x=>obj(x)?{id:id(x.id),name:txt(x.name,60)||'Armoire',node:typeof x.node==='string'&&/^[\w-]{0,40}$/.test(x.node)?x.node:'',w:pos(x.w,100,5000,600),h:pos(x.h,100,5000,800),d:pos(x.d,50,2000,300),amb:pos(x.amb,-40,80,30),tmax:pos(x.tmax,-20,120,40),ip:/^IP\d\d$/.test(x.ip)?x.ip:'IP55',mur:x.mur?1:0,go:list(x.go,v=>nb(v,0,5000),60),ra:list(x.ra,v=>nb(v,0,5000),60),dev:list(x.dev,d=>obj(d)&&is('mods',d.k)?{id:id(d.id),k:d.k,name:txt(d.name,40),note:txt(d.note,120),ref:typeof d.ref==='string'&&/^[\w-]{0,40}$/.test(d.ref)?d.ref:'',w:pos(d.w,1,5000,18),h:pos(d.h,1,5000,85),d:pos(d.d,1,2000,70),p:pos(d.p,0,1e5,0),x:pos(d.x,-5000,5000,0),y:pos(d.y,-5000,5000,0)}:null,600)}:null,40);return{L,cur:Math.round(pos(a.cur,0,Math.max(0,L.length-1),0))}}

const safeF=f=>{if(!obj(f)||!obj(f.b))return null;const pads=list(f.pads,p=>obj(p)&&nb(p.x)!==null&&nb(p.y)!==null?{n:txt(p.n,12),x:nb(p.x,-400,400),y:nb(p.y,-400,400),w:pos(p.w,.05,100,1),h:pos(p.h,.05,100,1),s:pick(p.s,['r','o','c'],'r'),d:pos(p.d,0,50,0)}:null,1200);return pads.length?{pads,b:{w:pos(f.b.w,.1,400,2),h:pos(f.b.h,.1,400,2),z:pos(f.b.z,.05,100,2),k:'ic',ox:pos(f.b.ox,-400,400,0),oy:pos(f.b.oy,-400,400,0)}}:null};
const DS={src:'',titre:'',sous:'',ref:'',rev:'A',date:'',desc:'',feat:'',app:'',abs:'',elec:'',pins:'',courbes:'',notes:'',order:'',hist:'',c3d:1,csch:1,cpcb:1,cbom:1,cmec:1};
export function safeDS(d){d=obj(d)?d:{};const r={};for(const k in DS)r[k]=typeof DS[k]==='number'?(k in d?(d[k]?1:0):1):typeof d[k]==='string'?free(d[k],12000):DS[k];if(!/^\d{4}-\d\d-\d\d$/.test(r.date))r.date='';return r}
export function safeEl(e,id){if(!obj(e))return null;const r={sch:safeSch(e.sch,id)},ids=new Set();if(!r.sch)return null;r.sch.f.forEach(f=>f.it.forEach(i=>ids.add(i.id)));const b=obj(e.pcb)?e.pcb:{},co=(v,m=1000)=>nb(v,-m,m),net=v=>txt(v,60),P2=(o,f)=>obj(o)&&co(o.x)!==null&&co(o.y)!==null?{x:co(o.x),y:co(o.y),...f(o)}:null,ru=obj(b.ru)?b.ru:{},seen=new Set(),lay=pick(nb(b.lay),[1,2,4],2);
  /* les identifiants ont pu changer si un doublon existait : une pièce sans symbole est simplement oubliée */
  r.pcb={w:pos(b.w,2,1000,60),h:pos(b.h,2,1000,40),rc:pos(b.rc,0,200,2),th:pos(b.th,.1,10,1.6),lay,ru:{cl:pos(ru.cl,.02,10,.2),tw:pos(ru.tw,.05,20,.3),pw:pos(ru.pw,.05,20,.8),vd:pos(ru.vd,.1,10,.7),vh:pos(ru.vh,.05,8,.35),ed:pos(ru.ed,0,20,.3)},col:pick(b.col,['vert','bleu','noir','rouge','blanc','violet'],'vert'),pt:list(b.pt,p=>obj(p)&&ids.has(p.id)&&!seen.has(p.id)&&seen.add(p.id)?P2(p,o=>({id:p.id,r:((Math.round(nb(o.r)||0)%4)+4)%4,b:o.b?1:0})):null,3000),
    tr:list(b.tr,t=>{const p=Array.isArray(t?.p)?t.p.slice(0,2000).map(v=>co(v)):[];return p.length>=4&&p.length%2===0&&!p.includes(null)?{l:pick(nb(t.l),[0,1,2,3],0),w:pos(t.w,.02,50,.3),n:net(t.n),p}:null},30000),vi:list(b.vi,v=>P2(v,o=>({d:pos(o.d,.05,20,.7),h:pos(o.h,.02,19,.35),n:net(o.n)})),10000),zo:list(b.zo,z=>obj(z)?{l:pick(nb(z.l),[0,1,2,3],1),n:net(z.n)}:null,8),tx:list(b.tx,t=>P2(t,o=>({s:pos(o.s,.3,50,1.5),name:txt(o.name,60),r:((Math.round(nb(o.r)||0)%4)+4)%4,b:o.b?1:0})),300),ho:list(b.ho,h=>P2(h,o=>({d:pos(o.d,.1,100,3.2)})),500)};
  const nn=new Set();r.lib=list(e.lib,c=>{if(!obj(c))return null;const n=txt(c.name,40).replace(/[<>"&`]/g,'').trim();if(!n||KEYBAD.test(n)||nn.has(n))return null;nn.add(n);const f=c.f?safeF(c.f):null;return{name:n,note:txt(c.note,120),fp:txt(c.fp,60),pins:txt(c.pins,4000),nums:txt(c.nums,2000),...(f?{f}:{})}},500);r.ds=safeDS(e.ds);const s=obj(e.sim)?e.sim:{};r.sim={t:pick(s.t,['op','tran','ac','dc'],'tran'),d:txt(s.d,20),a:txt(s.a??'10',20),b:txt(s.b??'1M',20),a2:txt(s.a2??'0',20),b2:txt(s.b2??'12',20),s:txt(s.s,40),n:txt(s.n,600),ic:s.ic?1:0};return r}

/* schémas réseau : équipements, liaisons, zones. Les clés inconnues du catalogue restent affichables sous forme de texte. */
const topoK=/^[a-z][a-z0-9_]{0,19}$/;
export function safeTopo(t,id){if(!obj(t)||!Array.isArray(t.f))return null;const k=(v,d)=>typeof v==='string'&&topoK.test(v)&&!KEYBAD.test(v)?v:d,X=v=>nb(v,-1e5,1e5),T=(o,r,L)=>{for(const[c,n]of L)if(typeof o[c]==='string'&&o[c]||typeof o[c]==='number')r[c]=txt(o[c],n);return r};
  const f=list(t.f,q=>{if(!obj(q))return null;const mp=new Map(),n=list(q.n,o=>{if(!obj(o)||X(o.x)===null||X(o.y)===null)return null;const i=id(o.id);if(typeof o.id==='string'&&!mp.has(o.id))mp.set(o.id,i);return T(o,{id:i,k:k(o.k,'txt'),x:X(o.x),y:X(o.y),...(X(o.lx)!==null&&X(o.ly)!==null&&o.lx!=null&&o.ly!=null?{lx:X(o.lx),ly:X(o.ly)}:{})},[['name',200],['model',80],['ip',200],['vlan',80],['role',120],['site',80],['note',600]])},1500);
    const l=list(q.l,o=>obj(o)&&mp.has(o.a)&&mp.has(o.b)&&o.a!==o.b?T(o,{id:id(o.id),a:mp.get(o.a),b:mp.get(o.b),k:k(o.k,'rj6'),...(nb(o.len,0,1e8)?{len:nb(o.len,0,1e8)}:{}),...(o.lag?{lag:1}:{})},[['sp',30],['pa',30],['pb',30],['lab',40],['vl',80],['net',60],['proto',60],['note',300]]):null,4000),z=list(q.z,o=>obj(o)&&X(o.x)!==null&&X(o.y)!==null?T(o,{id:id(o.id),k:k(o.k,'site'),v:pick(o.v,['','phy','log'],''),x:X(o.x),y:X(o.y),w:pos(o.w,40,5e4,320),h:pos(o.h,40,5e4,240)},[['name',80]]):null,300);
    return{id:id(q.id),name:txt(q.name,80)||'Schéma',n,l,z,...(q.coude?{coude:1}:{}),...(q.stp?{stp:1}:{})}},40);if(!f.length)return null;return{f,cur:Math.round(pos(t.cur,0,f.length-1,0)),vue:pick(t.vue,['phy','log'],'phy'),niv:pick(t.niv,['deb','tech','exp'],'deb')}}

export function safeProject(raw,blank,uid){
  if(!obj(raw)||!Array.isArray(raw.levels)||!raw.levels.length||!Array.isArray(raw.items))throw Error('format');
  const o=clean(raw,'',0),b=blank(),seen=new Set(),id=v=>{const k=typeof v==='string'&&/^[\w-]{1,40}$/.test(v)&&!seen.has(v)&&!KEYBAD.test(v)?v:uid();seen.add(k);return k};
  const p={...b,name:String(o.name||b.name)};
  p.levels=list(o.levels,(l,li)=>{if(!obj(l))return null;const r={...scal(l),id:id(l.id),name:String(l.name||'Niveau')};nums(r);r.height=nb(l.height,150,1000)||250;
    r.rooms=list(l.rooms,m=>{if(!obj(m)||!is('rooms',m.type))return null;const q={...scal(m),id:id(m.id),pts:list(m.pts,pt)};if(q.pts.length<3)return null;delete q.arc;delete q.vx;const vx=list(m.vx,pt);if(vx.length>2){q.vx=vx;q.arc=vx.map((_,i)=>nb(m.arc?.[i],-355,355)||0)}if('name'in q)q.name=String(q.name??'');return nums(q)},500);
    r.walls=list(l.walls,w=>{if(!obj(w)||!pt(w.a)||!pt(w.b))return null;return nums({...scal(w),id:id(w.id),a:pt(w.a),b:pt(w.b)})},4000);
    r.openings=list(l.openings,e=>pt(e)&&is('open',e.type)?nums({...scal(e),...{x:nb(e.x),y:nb(e.y)},rot:nb(e.rot)||0,w:nb(e.w,10,2000)||80,id:id(e.id)}):null,2000);
    r.st=list(l.st,e=>pt(e)&&is('st',e.k)?nums({...scal(e),x:nb(e.x),y:nb(e.y),w:nb(e.w,1,5000)||50,d:nb(e.d,1,5000)||50,h:nb(e.h,0,2000)||0,z:nb(e.z,-500,2000)||0,rot:nb(e.rot)||0,...('n'in e?{n:Math.round(nb(e.n,1,60)||12)}:{}),...(/^esc_/.test(e.k)?{n:Math.round(nb(e.n,3,60)||14),ht:nb(e.ht,30,1500)||270,g:nb(e.g,0,60)??25,...(e.k==='esc_colim'?{tour:nb(e.tour,30,1440)||330,core:nb(e.core,1,100)||10}:{})}:{}),id:id(e.id)}):null,2000);
    {const R0=obj(raw.levels[li])?raw.levels[li]:{};r.ann=list(R0.ann,a=>safeAnn(a,id),2000)}
    const g=l.bg;r.bg=obj(g)&&g.src?{src:g.src,x:nb(g.x)||0,y:nb(g.y)||0,w:nb(g.w,1,1e5)||1200,ar:nb(g.ar,.01,100)||1,op:nb(g.op,0,1)??.85}:null;
    return r},20);
  if(!p.levels.length)throw Error('format');
  p.lvl=Math.min(p.levels.length-1,Math.max(0,Math.round(nb(o.lvl)||0)));const lv=new Set(p.levels.map(l=>l.id));
  p.items=list(o.items,i=>pt(i)&&is('items',i.type)&&lv.has(i.lvl)?nums({...scal(i),x:nb(i.x),y:nb(i.y),rot:nb(i.rot)||0,id:id(i.id),...(Array.isArray(i.ctl)?{ctl:i.ctl.filter(x=>typeof x==='string').slice(0,60)}:{}),pid:typeof i.pid==='string'&&is('prod',i.pid)?i.pid:null,...(i.fov!=null?{fov:nb(i.fov,2,360)||90}:{}),...(i.recj!=null?{recj:Math.round(nb(i.recj,1,365)||15)}:{}),...(Array.isArray(i.mk)?{mk:list(i.mk,m=>{const q=list(m,p=>Array.isArray(p)&&nb(p[0])!==null&&nb(p[1])!==null?[nb(p[0],0,1),nb(p[1],0,1)]:null,60);return q.length>2?q:null},20)}:{}),...(i.recm!=null&&!['c','m','n'].includes(i.recm)?{recm:'c'}:{})}):null,5000);
  for(const k of['sel','prices','done','extra','state','own','diy'])p[k]=scal(o[k]);
  for(const k in p.prices){const n=nb(p.prices[k],0,1e7);if(n===null)delete p.prices[k];else p.prices[k]=n}
  for(const k of['pdate','plink'])p[k]={};
  for(const[k,v]of Object.entries(obj(o.pdate)?o.pdate:{}))if(k in p.prices&&/^\d{4}-\d\d-\d\d$/.test(v))p.pdate[k]=v;
  for(const[k,v]of Object.entries(obj(raw.plink)?raw.plink:{}).slice(0,5000))if(!KEYBAD.test(k)&&k.length<201&&typeof v==='string'&&/^https:\/\/[^\s<>"'`\\]{4,400}$/.test(v))p.plink[k]=v;
  p.ph={};for(const[k,v]of Object.entries(obj(o.ph)?o.ph:{}))if(Array.isArray(v)){const h=v.filter(x=>Array.isArray(x)&&/^\d{4}-\d\d-\d\d$/.test(x[0])&&nb(x[1])!==null).map(x=>[x[0],nb(x[1],0,1e7)]).slice(-60);if(h.length)p.ph[k]=h}
  p.tools=safeTools(raw.tools);
  p.net=safeNet(o.net);{const q=safeBT(raw.bt,id);if(q)p.bt=q;const s=safeSch(raw.sch,id);if(s)p.sch=s;const a=safeArm(raw.arm,id);if(a)p.arm=a;const e=safeEl(raw.el,id);if(e)p.el=e;const t=safeTopo(raw.topo,id);if(t)p.topo=t}
  for(const k in p.extra)p.extra[k]=nb(p.extra[k],0,999)??1;
  for(const k of['elec','video','budget','roof']){p[k]={...b[k],...scal(o[k])};nums(p[k],k==='roof'?'t':'');for(const q in b[k])if(typeof b[k][q]!==typeof p[k][q]&&typeof b[k][q]!=='object')p[k][q]=b[k][q]}
  p.elec.extra=list(o.elec?.extra,x=>typeof x==='object'?scal(x):x,200);if(!is('brands',p.elec.brand))p.elec.brand=b.elec.brand;if(!is('ranges',p.elec.range))p.elec.range=b.elec.range;
  p.budget.labor=scal(o.budget?.labor);p.ha={...b.ha,...scal(o.ha),scen:scal(o.ha?.scen)};
  p.host=obj(o.host)?{...scal(o.host),...Object.fromEntries(Object.entries(o.host).filter(e=>obj(e[1])).map(e=>[e[0],scal(e[1])]))}:{};
  p.mode=is('modes',o.mode)?o.mode:b.mode;p.racks=list(o.racks,r=>safeRack(r,id,id),40);p.rk=Math.min(Math.max(0,p.racks.length-1),Math.max(0,Math.round(nb(o.rk)||0)));
  {const M=['video','alarme','elec','cinema','rack','ha','fluide','systemd','bati','electro'],q=Array.isArray(o.scope)?M.filter(k=>o.scope.includes(k)):[];p.scope=q.some(k=>M.indexOf(k)<7||k==='electro')&&q.length<M.length?q:null}p.ctx=scal(o.ctx);p.phase={};for(const[k,v]of Object.entries(scal(o.phase)))if(v===2||v===3)p.phase[k]=v;p.vue=scal(o.vue);if(p.budget.cap!=null)p.budget.cap=nb(p.budget.cap,0,1e8);
  p.nord=o.nord==null?null:nb(o.nord,-360,360);{const t=list(o.terrain,pt,200);p.terrain=t.length>2?t.map(a=>({x:a.x,y:a.y})):null}
  const c=o.cinema;p.cinema=obj(c)&&nb(c.L)&&nb(c.W)&&nb(c.H)&&obj(c.mat)&&obj(c.sel)&&typeof c.lay==='string'&&is('lay',c.lay)?{...nums(scal(c)),L:nb(c.L,1,40),W:nb(c.W,1,40),H:nb(c.H,1,12),seat:nb(c.seat,.1,1)??.62,seats:Math.round(nb(c.seats,0,30)??3),subs:Math.round(nb(c.subs,0,4)??1),diag:nb(c.diag,20,300)??110,furn:nb(c.furn,0,3)??1,mat:Object.fromEntries(['sol','plafond','avant','arriere','cotes'].map(k=>[k,typeof c.mat[k]==='string'&&is('mat',c.mat[k])?c.mat[k]:k==='sol'?'parquet':'placo'])),sel:scal(c.sel),...(obj(c.mv)?{mv:Object.fromEntries(Object.entries(c.mv).filter(([k,v])=>/^[A-Za-z]{1,5}$/.test(k)&&Array.isArray(v)&&nb(v[0])!==null&&nb(v[1])!==null).map(([k,v])=>[k,[nb(v[0],0,40),nb(v[1],0,40)]]))}:{}),ac:Object.fromEntries(Object.entries(obj(c.ac)?c.ac:{}).map(([k,v])=>[k,nb(v,0,500)||0]))}:null;
  return p}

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
  p.net=safeNet(o.net);
  for(const k in p.extra)p.extra[k]=nb(p.extra[k],0,999)??1;
  for(const k of['elec','video','budget','roof']){p[k]={...b[k],...scal(o[k])};nums(p[k],k==='roof'?'t':'');for(const q in b[k])if(typeof b[k][q]!==typeof p[k][q]&&typeof b[k][q]!=='object')p[k][q]=b[k][q]}
  p.elec.extra=list(o.elec?.extra,x=>typeof x==='object'?scal(x):x,200);if(!is('brands',p.elec.brand))p.elec.brand=b.elec.brand;if(!is('ranges',p.elec.range))p.elec.range=b.elec.range;
  p.budget.labor=scal(o.budget?.labor);p.ha={...b.ha,...scal(o.ha),scen:scal(o.ha?.scen)};
  p.host=obj(o.host)?{...scal(o.host),...Object.fromEntries(Object.entries(o.host).filter(e=>obj(e[1])).map(e=>[e[0],scal(e[1])]))}:{};
  p.mode=is('modes',o.mode)?o.mode:b.mode;p.racks=list(o.racks,r=>safeRack(r,id,id),40);p.rk=Math.min(Math.max(0,p.racks.length-1),Math.max(0,Math.round(nb(o.rk)||0)));
  {const M=['video','alarme','elec','cinema','rack','ha','systemd','bati'],q=Array.isArray(o.scope)?M.filter(k=>o.scope.includes(k)):[];p.scope=q.some(k=>M.indexOf(k)<6)&&q.length<M.length?q:null}p.ctx=scal(o.ctx);p.phase={};for(const[k,v]of Object.entries(scal(o.phase)))if(v===2||v===3)p.phase[k]=v;p.vue=scal(o.vue);if(p.budget.cap!=null)p.budget.cap=nb(p.budget.cap,0,1e8);
  p.nord=o.nord==null?null:nb(o.nord,-360,360);{const t=list(o.terrain,pt,200);p.terrain=t.length>2?t.map(a=>({x:a.x,y:a.y})):null}
  const c=o.cinema;p.cinema=obj(c)&&nb(c.L)&&nb(c.W)&&nb(c.H)&&obj(c.mat)&&obj(c.sel)&&typeof c.lay==='string'&&is('lay',c.lay)?{...nums(scal(c)),L:nb(c.L,1,40),W:nb(c.W,1,40),H:nb(c.H,1,12),seat:nb(c.seat,.1,1)??.62,seats:Math.round(nb(c.seats,0,30)??3),subs:Math.round(nb(c.subs,0,4)??1),diag:nb(c.diag,20,300)??110,furn:nb(c.furn,0,3)??1,mat:Object.fromEntries(['sol','plafond','avant','arriere','cotes'].map(k=>[k,typeof c.mat[k]==='string'&&is('mat',c.mat[k])?c.mat[k]:k==='sol'?'parquet':'placo'])),sel:scal(c.sel),...(obj(c.mv)?{mv:Object.fromEntries(Object.entries(c.mv).filter(([k,v])=>/^[A-Za-z]{1,5}$/.test(k)&&Array.isArray(v)&&nb(v[0])!==null&&nb(v[1])!==null).map(([k,v])=>[k,[nb(v[0],0,40),nb(v[1],0,40)]]))}:{}),ac:Object.fromEntries(Object.entries(obj(c.ac)?c.ac:{}).map(([k,v])=>[k,nb(v,0,500)||0]))}:null;
  return p}

import {$,$$,esc,uid,clamp,ic,icPath,area,center,bbox,inPoly,segDist,dist,rayHit,toast,modal,num,sum} from './util.js';
import {S,level,snap,changed,save} from './store.js';
import {C} from './data/catalog.js';

export const ROOMS={sejour:['Séjour','#fbf3dd'],cuisine:['Cuisine','#fde9e1'],chambre:['Chambre','#e6eefb'],sdb:['Salle de bains','#def3f3'],wc:['WC','#e3f2ec'],entree:['Entrée / couloir','#f1f1f4'],bureau:['Bureau','#ebe8fa'],cinema:['Salle cinéma','#e6dff3'],garage:['Garage','#e8ebee'],buanderie:['Buanderie / cellier','#e9f0e2'],technique:['Local technique','#e6e9f3'],terrasse:['Terrasse / extérieur','#edf5e6']};
export const OUT=t=>t==='terrasse';
export const OPEN={porte:['Porte intérieure',80,0,204],entree:['Porte d’entrée',90,0,215],fenetre:['Fenêtre',120,95,215],baie:['Baie vitrée',240,0,215],garage:['Porte de garage',240,0,200]};
export const T={ // types d'éléments posables : libellé, icône, hauteur cm, métier, câble
cam:['Caméra','cam',280,'video','Cat6'],sonnette:['Sonnette vidéo','sonnette',140,'video','Cat6'],nvr:['Enregistreur','nvr',60,'video',null],
centrale:['Centrale','centrale',150,'alarme','Cat6'],clavier:['Clavier','clavier',140,'alarme',null],ouverture:['Contact d’ouverture','ouverture',200,'alarme',null],mouvement:['Détecteur de mouvement','mouvement',220,'alarme',null],mouvement_ext:['Détecteur extérieur','mouvement_ext',110,'alarme',null],sirene_int:['Sirène intérieure','sirene_int',220,'alarme',null],sirene_ext:['Sirène extérieure','sirene_ext',300,'alarme',null],fumee:['Détecteur de fumée','fumee',250,'alarme',null],eau:['Détecteur de fuite','eau',2,'alarme',null],bris:['Bris de vitre','bris',220,'alarme',null],
prise:['Prise 16 A','prise',30,'elec','2.5'],prise_spe:['Prise spécialisée','prise_spe',30,'elec','2.5'],sortie32:['Plaque 32 A','sortie32',30,'elec','6'],lumiere:['Point lumineux','lumiere',250,'elec','1.5'],applique:['Applique','applique',200,'elec','1.5'],inter:['Interrupteur','inter',110,'elec','1.5'],rj45:['Prise RJ45','rj45',30,'elec','Cat6'],volet:['Volet roulant','volet',220,'elec','1.5'],vmc:['VMC','vmc',250,'elec','1.5'],chauffe_eau:['Chauffe-eau','chauffe_eau',120,'elec','2.5'],radiateur:['Radiateur électrique','radiateur',30,'elec','2.5'],borne:['Recharge véhicule','borne',120,'elec','10'],pac:['Pompe à chaleur / clim','pac',30,'elec','2.5'],portail:['Portail / garage motorisé','portail',60,'elec','1.5'],
hub:['Serveur Home Assistant','hub',100,'ha','Cat6'],coordinateur:['Antenne Zigbee / Thread','coordinateur',180,'ha',null],wifi:['Borne Wi-Fi','wifi',250,'ha','Cat6'],temp:['Température','temp',150,'ha',null],presence:['Présence','presence',210,'ha',null],relais:['Relais lumière','relais',110,'ha',null],volet_co:['Commande de volet','volet_co',110,'ha',null],ampoule:['Ampoule connectée','ampoule',240,'ha',null],vanne:['Vanne / pilote chauffage','vanne',50,'ha',null],prise_co:['Prise connectée','prise_co',30,'ha',null],compteur:['Suivi d’énergie','compteur',150,'ha',null],serrure:['Serrure connectée','serrure',105,'ha',null],voix:['Assistant vocal','voix',100,'ha',null],
tableau:['Tableau électrique','tableau',140,'commun',null],baie:['Baie / coffret réseau','baie',100,'commun',null]};
const ICO={nvr:'baie',coordinateur:'wifi',volet_co:'volet'};
export const tIcon=t=>ICO[t]||T[t][1];
export const COL={video:'#0b7a80',alarme:'#c42d52',elec:'#b97a00',ha:'#16803f',commun:'#17263c',cinema:'#6a3fa3',rack:'#2553c9'};

/* ---------- lecture du plan ---------- */
export const isIn=(l,x,y)=>l.rooms.some(r=>!OUT(r.type)&&inPoly(r.pts,x,y));
export const roomAt=(l,x,y)=>l.rooms.find(r=>inPoly(r.pts,x,y));
export const lvlOf=i=>S.p.levels.find(l=>l.id===i.lvl)||S.p.levels[0];
export function segs(l){const o=[];for(const r of l.rooms){if(OUT(r.type))continue;r.pts.forEach((a,i)=>o.push({a,b:r.pts[(i+1)%r.pts.length],room:r}))}for(const w of l.walls)o.push({a:w.a,b:w.b,wall:w});return o}
export function sides(l,o,d=35){const n={x:-Math.sin(o.rot*Math.PI/180),y:Math.cos(o.rot*Math.PI/180)};return[[o.x+n.x*d,o.y+n.y*d],[o.x-n.x*d,o.y-n.y*d]]}
/* ouverture extérieure : un seul côté donne dans une pièce. renvoie {n: normale vers l'extérieur, room} */
export function outer(l,o){const s=sides(l,o),i=s.map(p=>isIn(l,...p));if(i[0]===i[1])return null;const k=i[0]?1:0;return{n:{x:(s[k][0]-o.x)/35,y:(s[k][1]-o.y)/35},room:roomAt(l,...s[1-k])}}
export function snapWall(l,x,y,max=60){let b=null;for(const s of segs(l)){const h=segDist({x,y},s.a,s.b);if(h.d<max&&(!b||h.d<b.d))b={...h,s,rot:Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x)*180/Math.PI}}return b}
export const items=(trade,l)=>S.p.items.filter(i=>(!l||i.lvl===l.id)&&(trade?T[i.type][3]===trade:true));
export function addItem(type,x,y,o={},l=level()){const i={id:uid(),lvl:l.id,type,x:Math.round(x),y:Math.round(y),rot:0,h:T[type][2],pid:S.p.sel[type]||null,...o};S.p.items.push(i);return i}

/* ---------- câblage ---------- */
export function origin(i){const c=T[i.type][4],want=c==='Cat6'?'baie':'tableau';return S.p.items.find(x=>x.type===want)}
export function cable(i){const p=C[i.pid];let c=T[i.type][4];if(!c)return null;if((i.type==='cam'||i.type==='sonnette')&&p&&!p.poe)return null;
  const o=origin(i);if(!o||o.id===i.id)return{kind:c,len:0};
  const L=S.p.levels,ai=L.indexOf(lvlOf(i)),ao=L.indexOf(lvlOf(o)),hc=lvlOf(i).height;
  let m=(Math.abs(i.x-o.x)+Math.abs(i.y-o.y)+Math.abs(hc-i.h)+Math.abs(lvlOf(o).height-o.h)+Math.abs(ai-ao)*280)/100;
  return{kind:c,len:Math.ceil(m*1.1+1.5),o}}

/* ---------- vision des caméras ---------- */
export function camSpec(i){const p=C[i.pid]||{res:2560,fov:90,ir:30};return{res:p.res||2560,fov:i.fov||p.fov||90,ir:p.ir||10}}
export function fovPoly(l,i,max,sg=segs(l)){const{fov}=camSpec(i),n=Math.max(12,Math.ceil(fov/3)),pts=[];
  for(let k=0;k<=n;k++){const a=(i.rot-fov/2+fov*k/n)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);let t=max;for(const s of sg){const h=rayHit(i.x,i.y,dx,dy,s);if(h<t)t=h}pts.push({x:i.x+dx*t,y:i.y+dy*t})}return pts}
export const reach=(i,ppm)=>{const{res,fov}=camSpec(i);return res/(ppm*2*Math.tan(Math.min(fov,150)/2*Math.PI/180))*100}; // cm pour ppm pixels/mètre
export function sees(l,i,x,y,ppm=125,sg=segs(l)){const{fov,ir}=camSpec(i),dx=x-i.x,dy=y-i.y,d=Math.hypot(dx,dy);if(d>Math.min(reach(i,ppm),ir*100))return false;
  let a=Math.atan2(dy,dx)*180/Math.PI-i.rot;a=((a+540)%360)-180;if(Math.abs(a)>fov/2)return false;if(d<30)return true;return!sg.some(s=>rayHit(i.x,i.y,dx/d,dy/d,s)<d-14)}

const P=p=>p.map(a=>a.x.toFixed(1)+','+a.y.toFixed(1)).join(' ');
/* ---------- rendu du bâti (réutilisé pour miniature et impression) ---------- */
export function drawHouse(l,{sel,names=true,bg=true,k=1}={}){
  let s='';
  if(bg&&l.bg&&l.bg.src)s+=`<image href="${l.bg.src}" x="${l.bg.x}" y="${l.bg.y}" width="${l.bg.w}" height="${l.bg.w*l.bg.ar}" opacity="${l.bg.op}" preserveAspectRatio="none"/>`;
  const op=l.bg&&l.bg.src&&bg?.55:1;
  for(const r of l.rooms)s+=`<polygon points="${P(r.pts)}" fill="${ROOMS[r.type][1]}" fill-opacity="${op}" data-room="${r.id}" ${OUT(r.type)?'stroke="#8fae77" stroke-width="4" stroke-dasharray="18 12"':''}/>`;
  s+='<g fill="none" stroke="#17263c" stroke-width="13" stroke-linejoin="miter" stroke-linecap="square" pointer-events="none">';
  for(const r of l.rooms)if(!OUT(r.type))s+=`<polygon points="${P(r.pts)}"/>`;
  for(const w of l.walls)s+=`<line x1="${w.a.x}" y1="${w.a.y}" x2="${w.b.x}" y2="${w.b.y}"/>`;
  s+='</g>';
  for(const o of l.openings){const w=o.w/2,f=o.flip?-1:1;let g=`<rect x="${-w}" y="-8" width="${o.w}" height="16" fill="#fff"/>`;
    if(o.type==='porte'||o.type==='entree')g+=`<path d="M${-w} 0V${f*o.w}A${o.w} ${o.w} 0 0 ${f>0?0:1} ${w} 0" fill="none" stroke="#17263c" stroke-width="${o.type==='entree'?4:2.5}"/>`;
    else if(o.type==='garage')g+=`<path d="M${-w} -5H${w}M${-w} 5H${w}" stroke="#17263c" stroke-width="3" stroke-dasharray="12 7"/>`;
    else g+=`<path d="M${-w} -6H${w}M${-w} 6H${w}M${-w} 0H${w}M0 -6V6" stroke="#17263c" stroke-width="2"/>`;
    s+=`<g transform="translate(${o.x} ${o.y}) rotate(${o.rot})" data-open="${o.id}">${g}${sel===o.id?`<rect x="${-w-5}" y="-13" width="${o.w+10}" height="26" fill="none" stroke="#2553c9" stroke-width="${3*k}"/>`:''}</g>`}
  if(names)for(const r of l.rooms){const c=center(r.pts),fs=clamp(11*k,13,40),b=bbox(r.pts),bw=b.x1-b.x0,t=r.name||ROOMS[r.type][0],z=Math.min(fs,bw/(t.length*.58));
    if(z>6)s+=`<text x="${c.x}" y="${c.y}" text-anchor="middle" font-size="${z}" class="rn" pointer-events="none">${esc(t)}<tspan x="${c.x}" dy="1.15em" class="ra">${num(area(r.pts))} m²</tspan></text>`}
  return s}
export function drawItem(i,k,sel,col){const t=T[i.type],r=clamp(11*k,9,34),c=col||COL[t[3]];
  return`<g transform="translate(${i.x} ${i.y})" data-item="${i.id}" class="it"><circle r="${r*1.55}" fill="transparent"/>${sel?`<circle r="${r*1.45}" fill="none" stroke="${c}" stroke-width="${2*k}" stroke-dasharray="${5*k} ${3*k}"/>`:''}<circle r="${r}" fill="#fff" stroke="${c}" stroke-width="${1.7*k}"/><path transform="scale(${r/16}) translate(-12 -12)" d="${icPath(tIcon(i.type))}" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g>`}
export function drawRoute(i,c,k){const q=cable(i);if(!q||!q.o)return'';const o=q.o;if(lvlOf(o)!==lvlOf(i))return'';return`<path d="M${i.x} ${i.y}H${o.x}V${o.y}" fill="none" stroke="${c}" stroke-width="${1.6*k}" stroke-dasharray="${q.kind==='Cat6'?`${7*k} ${4*k}`:'none'}" opacity=".6" pointer-events="none"/>`}

/* ---------- éditeur ---------- */
export class Plan{
  constructor(el,opt){Object.assign(this,{el,o:opt,tool:'select',sel:null,pts:[],show:{cable:false,zone:true,...opt.show}});
    el.innerHTML=`<svg class="plan-svg" tabindex="0" aria-label="Plan de la maison"></svg><div class="zoom"><button data-z="in" aria-label="Agrandir">${ic('plus')}</button><button data-z="out" aria-label="Réduire">${ic('minus')}</button><button data-z="fit" aria-label="Tout afficher">${ic('fit')}</button></div><p class="hint" hidden></p>`;
    this.svg=$('svg.plan-svg',el);this.view={x:-100,y:-100,w:1400};this.ptr=new Map();
    const v=this.svg;v.addEventListener('pointerdown',e=>this.down(e));v.addEventListener('pointermove',e=>this.move(e));for(const n of['pointerup','pointercancel'])v.addEventListener(n,e=>this.up(e));
    v.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY>0?1.12:1/1.12,this.at(e))},{passive:false});
    v.addEventListener('dblclick',()=>{if(this.tool==='poly')this.endPoly()});
    v.addEventListener('keydown',e=>this.key(e));
    $('.zoom',el).onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const c={x:this.view.x+this.view.w/2,y:this.view.y+this.vh()/2};b.dataset.z==='fit'?this.fit():this.zoom(b.dataset.z==='in'?1/1.3:1.3,c)};
    this.ro=new ResizeObserver(()=>{if(!this.did&&el.clientWidth){this.did=1;this.fit()}else this.draw()});this.ro.observe(el)}
  destroy(){this.ro.disconnect()}
  vh(){return this.view.w*(this.el.clientHeight||1)/(this.el.clientWidth||1)}
  get k(){return this.view.w/(this.el.clientWidth||800)}
  at(e){const r=this.svg.getBoundingClientRect();return{x:this.view.x+(e.clientX-r.left)*this.k,y:this.view.y+(e.clientY-r.top)*this.k}}
  zoom(f,c){const w=clamp(this.view.w*f,150,12000);f=w/this.view.w;this.view.x=c.x-(c.x-this.view.x)*f;this.view.y=c.y-(c.y-this.view.y)*f;this.view.w=w;this.draw()}
  fit(){const l=level(),pts=l.rooms.flatMap(r=>r.pts).concat(l.walls.flatMap(w=>[w.a,w.b]),items(null,l));if(l.bg&&l.bg.src)pts.push({x:l.bg.x,y:l.bg.y},{x:l.bg.x+l.bg.w,y:l.bg.y+l.bg.w*l.bg.ar});
    const b=bbox(pts)||{x0:0,y0:0,x1:1000,y1:700},m=this.o.margin||110,W=b.x1-b.x0+2*m,H=b.y1-b.y0+2*m,a=(this.el.clientWidth||1)/(this.el.clientHeight||1);this.view.w=Math.max(W,H*a);this.view.x=(b.x0+b.x1)/2-this.view.w/2;this.view.y=(b.y0+b.y1)/2-this.vh()/2;this.draw()}
  setTool(t,h){this.tool=t;this.pts=[];this.svg.style.cursor=t==='select'?'':'crosshair';const p=$('.hint',this.el);p.hidden=!h;p.textContent=h||'';this.draw();this.o.onTool?.(t)}
  select(id){this.sel=id;this.draw();this.o.onSelect?.(id)}
  snapPt(p,skip){const g=5;let q={x:Math.round(p.x/g)*g,y:Math.round(p.y/g)*g};const th=12*this.k;let bx=th,by=th;
    for(const r of level().rooms){if(r.id===skip)continue;for(const a of r.pts){if(Math.abs(a.x-p.x)<bx){bx=Math.abs(a.x-p.x);q.x=a.x}if(Math.abs(a.y-p.y)<by){by=Math.abs(a.y-p.y);q.y=a.y}}}
    for(const w of level().walls)for(const a of[w.a,w.b]){if(Math.abs(a.x-p.x)<bx){bx=Math.abs(a.x-p.x);q.x=a.x}if(Math.abs(a.y-p.y)<by){by=Math.abs(a.y-p.y);q.y=a.y}}return q}
  key(e){if((e.key==='Delete'||e.key==='Backspace')&&this.sel){e.preventDefault();this.del()}if(e.key==='Escape')this.setTool('select');if(e.key==='Enter'&&this.tool==='poly')this.endPoly();
    const d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key],i=S.p.items.find(x=>x.id===this.sel);if(d&&i){e.preventDefault();i.x+=d[0];i.y+=d[1];changed()}}
  del(){const l=level(),id=this.sel;if(!id)return;snap();S.p.items=S.p.items.filter(i=>i.id!==id);l.rooms=l.rooms.filter(i=>i.id!==id);l.walls=l.walls.filter(i=>i.id!==id);l.openings=l.openings.filter(i=>i.id!==id);this.select(null);changed()}
  endPoly(){if(this.pts.length>2){snap();const r={id:uid(),type:this.o.roomType?.()||'sejour',name:'',pts:this.pts.filter((p,i,a)=>!i||dist(p,a[i-1])>4)};level().rooms.push(r);this.setTool('select');this.select(r.id);changed()}else this.setTool('select')}
  down(e){this.svg.focus({preventScroll:true});try{this.svg.setPointerCapture(e.pointerId)}catch{}this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(this.ptr.size===2){const[a,b]=[...this.ptr.values()];this.pin={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};this.drag=null;this.ghost=null;return}
    const p=this.at(e),l=level(),t=this.tool;this.moved=false;this.start={x:e.clientX,y:e.clientY};
    if(t==='select'||e.button===1){
      const h=e.target.closest('[data-h]'),it=e.target.closest('[data-item]'),op=e.target.closest('[data-open]'),rm=e.target.closest('[data-room]'),wl=e.target.closest('[data-wall]');
      if(h){snap();this.drag={k:h.dataset.h,i:+h.dataset.i,p};return}
      if(it){const i=S.p.items.find(x=>x.id===it.dataset.item);this.drag={k:'item',i,dx:i.x-p.x,dy:i.y-p.y};this.select(i.id);return}
      if(this.o.build){if(op){this.drag={k:'open',o:l.openings.find(x=>x.id===op.dataset.open)};this.select(op.dataset.open);return}
        if(wl){this.select(wl.dataset.wall);this.drag={k:'pan',p};return}
        if(rm&&this.sel===rm.dataset.room){const r=l.rooms.find(x=>x.id===this.sel);this.drag={k:'mv',r,p,o:r.pts.map(a=>({...a}))};return}}
      this.drag={k:'pan',p,rm:rm&&rm.dataset.room};return}
    if(t==='room'||t==='wall'){const q=this.snapPt(p);this.drag={k:t,a:q};this.ghost={a:q,b:q}}
    else if(t==='calib'){this.drag={k:'calib',a:p};this.ghost={a:p,b:p}}
    else this.drag={k:'tap'}}
  move(e){if(!this.ptr.has(e.pointerId)){if(this.tool==='poly'&&this.pts.length){this.hov=this.snapPt(this.at(e));this.draw()}return}
    this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(this.ptr.size===2&&this.pin){const[a,b]=[...this.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;this.view.x-=(mx-this.pin.mx)*this.k;this.view.y-=(my-this.pin.my)*this.k;const r=this.svg.getBoundingClientRect();this.zoom(this.pin.d/d,{x:this.view.x+(mx-r.left)*this.k,y:this.view.y+(my-r.top)*this.k});this.pin={d,mx,my};return}
    const g=this.drag;if(!g)return;if(!this.moved){if(Math.hypot(e.clientX-this.start.x,e.clientY-this.start.y)<5)return;this.moved=true;if(['item','open','mv'].includes(g.k))snap()}
    const p=this.at(e),l=level();
    if(g.k==='pan'){this.view.x+=g.p.x-p.x;this.view.y+=g.p.y-p.y}
    else if(g.k==='item'){g.i.x=Math.round(p.x+g.dx);g.i.y=Math.round(p.y+g.dy)}
    else if(g.k==='rot'){const i=S.p.items.find(x=>x.id===this.sel);i.rot=Math.round(Math.atan2(p.y-i.y,p.x-i.x)*180/Math.PI/5)*5}
    else if(g.k==='open'){const s=snapWall(l,p.x,p.y,400);if(s)Object.assign(g.o,{x:s.x,y:s.y,rot:s.rot})}
    else if(g.k==='mv'){const q=this.snapPt({x:g.o[0].x+p.x-g.p.x,y:g.o[0].y+p.y-g.p.y},g.r.id),dx=q.x-g.o[0].x,dy=q.y-g.o[0].y;const od=g.last||{x:0,y:0};this.carry(l,g.r,dx-od.x,dy-od.y);g.r.pts=g.o.map(a=>({x:a.x+dx,y:a.y+dy}));g.last={x:dx,y:dy}}
    else if(g.k==='pt'){const r=l.rooms.find(x=>x.id===this.sel);const a=r.pts[g.i],n=r.pts.length,q=this.snapPt(p,r.id),old={...a};
      if(r.rect!==false&&n===4)for(const b of r.pts){if(b!==a){if(Math.abs(b.x-old.x)<1)b.x=q.x;if(Math.abs(b.y-old.y)<1)b.y=q.y}}a.x=q.x;a.y=q.y}
    else if(this.ghost)this.ghost.b=g.k==='calib'?p:this.snapPt(p);
    this.draw()}
  carry(l,r,dx,dy){if(!dx&&!dy)return;for(const o of l.openings)if(r.pts.some((a,i)=>segDist(o,a,r.pts[(i+1)%r.pts.length]).d<6)&&!l.rooms.some(q=>q!==r&&!OUT(q.type)&&q.pts.some((a,i)=>segDist(o,a,q.pts[(i+1)%q.pts.length]).d<6))){o.x+=dx;o.y+=dy}
    for(const i of S.p.items)if(i.lvl===l.id&&inPoly(r.pts,i.x,i.y)){i.x+=dx;i.y+=dy}}
  up(e){const had=this.ptr.size;this.ptr.delete(e.pointerId);if(had===2){this.pin=null;this.drag=null;return}
    const g=this.drag;this.drag=null;if(!g||e.type==='pointercancel'){this.ghost=null;this.draw();return}const p=this.at(e),l=level();
    if(g.k==='room'&&this.ghost){const{a,b}=this.ghost;this.ghost=null;if(Math.abs(a.x-b.x)>40&&Math.abs(a.y-b.y)>40){snap();const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),r={id:uid(),type:this.o.roomType?.()||'sejour',name:'',pts:[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}]};l.rooms.push(r);this.sel=r.id;this.o.onSelect?.(r.id);changed()}else toast('Faites glisser le doigt ou la souris pour tracer la pièce.');this.draw();return}
    if(g.k==='wall'){const{a,b}=this.ghost;this.ghost=null;if(dist(a,b)>20){if(Math.abs(a.x-b.x)<dist(a,b)*.08)b.x=a.x;if(Math.abs(a.y-b.y)<dist(a,b)*.08)b.y=a.y;snap();l.walls.push({id:uid(),a,b});changed()}this.draw();return}
    if(g.k==='calib'){const{a,b}=this.ghost;this.ghost=null;this.draw();if(dist(a,b)>5)this.o.onCalib?.(a,b);return}
    if(g.k==='tap'){if(this.moved)return this.draw();
      if(this.tool==='poly'){const q=this.snapPt(p);if(this.pts.length>2&&dist(q,this.pts[0])<14*this.k)return this.endPoly();this.pts.push(q);this.draw();return}
      if(this.tool.startsWith('open:')){const ty=this.tool.slice(5),s=snapWall(l,p.x,p.y,120);if(!s)return toast('Touchez un mur pour y poser l’ouverture.');snap();const o={id:uid(),type:ty,x:s.x,y:s.y,rot:s.rot,w:OPEN[ty][1]};l.openings.push(o);this.select(o.id);changed();return}
      if(this.tool.startsWith('put:')){const ty=this.tool.slice(4);snap();const i=placeSmart(l,ty,p);this.select(i.id);changed();return}}
    if(!this.moved&&g.k==='pan')this.select(this.o.build&&g.rm?g.rm:null);
    else if(this.moved&&g.k!=='pan')changed();
    this.draw()}
  draw(){const l=level(),k=this.k,w=this.el.clientWidth||1,h=this.el.clientHeight||1,v=this.svg;v.setAttribute('viewBox',`${this.view.x} ${this.view.y} ${this.view.w} ${this.vh()}`);
    const g=this.view.w>4000?500:100;let s=`<defs><pattern id="gr" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" fill="none" stroke="#d5dde8" stroke-width="${k}"/></pattern></defs><rect x="${this.view.x}" y="${this.view.y}" width="${this.view.w}" height="${this.vh()}" fill="url(#gr)"/>`;
    s+=drawHouse(l,{sel:this.sel,k});
    if(this.o.build)for(const x of l.walls)s+=`<line data-wall="${x.id}" x1="${x.a.x}" y1="${x.a.y}" x2="${x.b.x}" y2="${x.b.y}" stroke="${this.sel===x.id?'#2553c9':'transparent'}" stroke-opacity=".6" stroke-width="${Math.max(24,16*k)}"/>`;
    if(this.o.under)s+=this.o.under(l,k,this);
    const list=(this.o.trades||[]).flatMap(t=>items(t,l));
    if(this.show.cable)for(const i of list)s+=drawRoute(i,COL[T[i.type][3]],k);
    for(const i of list)s+=drawItem(i,k,this.sel===i.id);
    const it=list.find(i=>i.id===this.sel);
    if(it&&(it.type==='cam'||it.type==='sonnette'||it.type.startsWith('mouvement'))){const a=it.rot*Math.PI/180,r=46*k;s+=`<line x1="${it.x}" y1="${it.y}" x2="${it.x+Math.cos(a)*r}" y2="${it.y+Math.sin(a)*r}" stroke="#2553c9" stroke-width="${1.5*k}"/><circle data-h="rot" cx="${it.x+Math.cos(a)*r}" cy="${it.y+Math.sin(a)*r}" r="${20*k}" fill="transparent"/><circle data-h="rot" cx="${it.x+Math.cos(a)*r}" cy="${it.y+Math.sin(a)*r}" r="${8*k}" fill="#2553c9"/>`}
    const r=this.o.build&&l.rooms.find(x=>x.id===this.sel);
    if(r){s+=`<polygon points="${P(r.pts)}" fill="none" stroke="#2553c9" stroke-width="${2.5*k}" pointer-events="none"/>`;r.pts.forEach((a,i)=>{const b=r.pts[(i+1)%r.pts.length],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};s+=`<text x="${m.x}" y="${m.y-9*k}" class="dim" font-size="${12*k}" text-anchor="middle">${num(dist(a,b)/100,2)} m</text><circle data-h="pt" data-i="${i}" cx="${a.x}" cy="${a.y}" r="${20*k}" fill="transparent"/><circle data-h="pt" data-i="${i}" cx="${a.x}" cy="${a.y}" r="${7*k}" fill="#fff" stroke="#2553c9" stroke-width="${2*k}"/>`})}
    if(this.ghost){const{a,b}=this.ghost;s+=this.drag?.k==='room'?`<rect x="${Math.min(a.x,b.x)}" y="${Math.min(a.y,b.y)}" width="${Math.abs(a.x-b.x)}" height="${Math.abs(a.y-b.y)}" fill="#2553c9" fill-opacity=".12" stroke="#2553c9" stroke-width="${2*k}"/><text class="dim" x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2}" text-anchor="middle" font-size="${14*k}">${num(Math.abs(a.x-b.x)/100,2)} × ${num(Math.abs(a.y-b.y)/100,2)} m</text>`:`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#2553c9" stroke-width="${4*k}"/><text class="dim" x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2-10*k}" text-anchor="middle" font-size="${14*k}">${num(dist(a,b)/100,2)} m</text>`}
    if(this.pts.length){const q=this.hov?[...this.pts,this.hov]:this.pts;s+=`<polyline points="${P(q)}" fill="#2553c9" fill-opacity=".1" stroke="#2553c9" stroke-width="${3*k}"/>`+this.pts.map((a,i)=>`<circle cx="${a.x}" cy="${a.y}" r="${(i?5:9)*k}" fill="${i?'#2553c9':'#fff'}" stroke="#2553c9" stroke-width="${2*k}"/>`).join('')}
    const u=[10,20,50,100,200,500,1000,2000].find(x=>x/k>60)||5000;s+=`<g transform="translate(${this.view.x+14*k} ${this.view.y+(h-18)*k})" pointer-events="none"><path d="M0 ${-5*k}V0H${u}V${-5*k}" fill="none" stroke="#17263c" stroke-width="${1.5*k}"/><text x="${u/2}" y="${-7*k}" text-anchor="middle" font-size="${11*k}" class="dim2">${u/100} m</text></g>`;
    v.innerHTML=s}
}
/* pose « intelligente » : colle au mur les éléments muraux, oriente les caméras vers l'extérieur */
const WALLED=new Set('cam sonnette centrale clavier ouverture mouvement mouvement_ext sirene_int sirene_ext bris prise prise_spe sortie32 applique inter rj45 volet radiateur borne tableau relais volet_co prise_co serrure'.split(' '));
export function placeSmart(l,ty,p){let{x,y}=p,rot=0;
  if(WALLED.has(ty)){const s=snapWall(l,x,y,ty==='cam'?70:90);if(s){let n={x:p.x-s.x,y:p.y-s.y},d=Math.hypot(n.x,n.y);if(d<1){n={x:-Math.sin(s.rot*Math.PI/180),y:Math.cos(s.rot*Math.PI/180)};d=1}n.x/=d;n.y/=d;if((ty==='cam'||ty==='mouvement_ext'||ty==='sirene_ext'||ty==='sonnette')&&isIn(l,p.x,p.y)&&!isIn(l,s.x-n.x*35,s.y-n.y*35)&&ty!=='cam'){n.x*=-1;n.y*=-1}
    x=s.x+n.x*16;y=s.y+n.y*16;rot=Math.round(Math.atan2(n.y,n.x)*180/Math.PI)}}
  return addItem(ty,x,y,{rot},l)}

/* ---------- import d'un plan image / PDF ---------- */
export async function importPlan(file){
  let cv=document.createElement('canvas');const max=1800;
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){const pdf=await import('../vendor/pdf.js');pdf.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.js',import.meta.url).href;
    const d=await pdf.getDocument({data:await file.arrayBuffer()}).promise,pg=await d.getPage(1),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:max/Math.max(v1.width,v1.height)});cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise}
  else{const b=await createImageBitmap(file),k=Math.min(1,max/Math.max(b.width,b.height));cv.width=b.width*k;cv.height=b.height*k;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(b,0,0,cv.width,cv.height)}
  snap();level().bg={src:cv.toDataURL('image/jpeg',.72),x:0,y:0,w:1200,ar:cv.height/cv.width,op:.85};changed()}

/* ---------- maison d'exemple ---------- */
export function demo(p){
  const R=(type,name,x,y,w,h)=>({id:uid(),type,name,pts:[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}]}),O=(type,x,y,rot,w,flip)=>({id:uid(),type,x,y,rot,w:w||OPEN[type][1],flip});
  p.name='Maison d’exemple';p.levels=[{id:'rdc',name:'Rez-de-chaussée',height:250,bg:null,walls:[],rooms:[R('sejour','Séjour',0,0,620,480),R('cuisine','Cuisine',620,0,380,330),R('buanderie','Cellier',1000,0,220,330),R('entree','Entrée',620,330,380,150),R('wc','WC',1000,330,220,150),R('garage','Garage',0,480,430,420),R('chambre','Chambre parents',430,480,410,420),R('sdb','Salle de bains',840,480,380,240),R('technique','Local technique',840,720,380,180),R('terrasse','Terrasse',60,-300,700,300)],
   openings:[O('entree',1000-190,330,0,1),O('baie',330,0,0,300),O('fenetre',0,240,90),O('fenetre',800,0,0,140),O('porte',1000,160,90),O('porte',620,410,90),O('porte',1000,410,90),O('porte',620,200,90),O('garage',210,900,0),O('fenetre',640,900,0),O('porte',760,480,0),O('porte',920,480,0),O('fenetre',1220,600,90,80),O('porte',930,720,0),O('porte',240,480,0),O('fenetre',1220,400,90,60)]},
   {id:'et',name:'Étage',height:250,bg:null,walls:[],rooms:[R('chambre','Chambre 1',0,0,410,400),R('chambre','Chambre 2',410,0,400,400),R('bureau','Bureau',810,0,410,400),R('entree','Palier',0,400,810,150),R('sdb','Salle d’eau',810,400,410,150)],openings:[O('fenetre',200,0,0),O('fenetre',610,0,0),O('fenetre',1015,0,0),O('porte',330,400,0),O('porte',480,400,0),O('porte',810,475,90),O('porte',810,340,90),O('fenetre',1220,475,90,60),O('fenetre',300,550,0,80)]}];
  // l'entrée donne sur l'extérieur : couloir ouvert à l'est de la cuisine
  const l=p.levels[0];l.openings[0]={id:uid(),type:'entree',x:1220,y:240,rot:90,w:90};l.rooms[2].name='Entrée / cellier';l.rooms[2].type='entree';l.rooms[3].name='Couloir';
  l.openings.push({id:uid(),type:'porte',x:1080,y:330,rot:0,w:80});
  l.openings=l.openings.filter(o=>!(o.x===1000&&o.y===410));l.rooms[4].pts=[{x:1140,y:330},{x:1220,y:330},{x:1220,y:480},{x:1140,y:480}].map(a=>({...a,x:a.x===1140?1090:a.x}));
  l.rooms[3].pts=[{x:620,y:330},{x:1090,y:330},{x:1090,y:480},{x:620,y:480}];l.openings.find(o=>o.x===1080).x=1045;l.openings.push({id:uid(),type:'porte',x:1090,y:410,rot:90,w:70});
  p.lvl=0;p.items=[];const a=(type,x,y)=>p.items.push({id:uid(),lvl:'rdc',type,x,y,rot:0,h:T[type][2],pid:null});a('tableau',860,860);a('baie',1190,860);return p}

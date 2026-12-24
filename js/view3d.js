import * as THREE from '../vendor/three.js';import{OrbitControls}from'../vendor/OrbitControls.js';
import{S}from'./store.js';import{segs,OPEN,ROOMS,OUT,T,COL,items,fovPoly,reach,camSpec}from'./plan.js';import{segDist,bbox}from'./util.js';
export function stage(el,bg=0xeef2f8){
  const w=()=>el.clientWidth||300,h=()=>el.clientHeight||300;let R;
  try{R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch{el.innerHTML='<p class="empty">La vue 3D a besoin de WebGL, qui est désactivé dans ce navigateur.</p>';return null}
  R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(w(),h());el.innerHTML='';el.append(R.domElement);const sc=new THREE.Scene();sc.background=new THREE.Color(bg);
  const cam=new THREE.PerspectiveCamera(40,w()/h(),.05,500),oc=new OrbitControls(cam,R.domElement);oc.enableDamping=true;
  sc.add(new THREE.HemisphereLight(0xffffff,0xb8c2d2,2.4));const d=new THREE.DirectionalLight(0xffffff,1.8);d.position.set(6,14,9);sc.add(d);
  let run=true;(function f(){if(!run||!el.isConnected){R.dispose();return}requestAnimationFrame(f);oc.update();R.render(sc,cam)})();
  const ro=new ResizeObserver(()=>{if(!el.clientWidth)return;cam.aspect=w()/h();cam.updateProjectionMatrix();R.setSize(w(),h())});ro.observe(el);
  return{sc,cam,oc,R,stop(){run=false;ro.disconnect()}}}
export function house3d(el,trades){const g=stage(el);if(!g)return null;const{sc,cam,oc}=g,M=c=>new THREE.MeshLambertMaterial({color:c}),wall=new THREE.MeshLambertMaterial({color:0xffffff}),cut=M(0x53627a);
  const all=bbox(S.p.levels.flatMap(l=>l.rooms.flatMap(r=>r.pts)))||{x0:0,y0:0,x1:1000,y1:800},cx=(all.x0+all.x1)/200,cz=(all.y0+all.y1)/200;let base=0;
  S.p.levels.forEach((l,li)=>{const H=l.height/100,G=new THREE.Group();G.position.set(-cx,base,-cz);sc.add(G);
    for(const r of l.rooms){const s=new THREE.Shape(r.pts.map(p=>new THREE.Vector2(p.x/100,p.y/100))),m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshLambertMaterial({color:ROOMS[r.type][1],side:2}));m.rotation.x=Math.PI/2;m.position.y=OUT(r.type)?-.03:.01+Math.random()*.004;G.add(m)}
    const box=(a,b,t0,t1,y0,y1)=>{const L=Math.hypot(b.x-a.x,b.y-a.y)/100,len=(t1-t0);if(len<.01||y1-y0<.01)return;const m=new THREE.Mesh(new THREE.BoxGeometry(len,y1-y0,.13),wall),an=Math.atan2(b.y-a.y,b.x-a.x),mid=(t0+t1)/2;m.position.set(a.x/100+Math.cos(an)*mid,(y0+y1)/2,a.y/100+Math.sin(an)*mid);m.rotation.y=-an;G.add(m);if(y1>H-.01){const c=new THREE.Mesh(new THREE.BoxGeometry(len+.13*(t0<=0||t1>=L?1:0),.02,.135),cut);c.position.copy(m.position);c.position.y=y1+.01;c.rotation.y=-an;G.add(c)}};
    const wh=S.p.levels.length>1&&li<S.p.levels.length-1?H:Math.min(H,1.6);
    for(const s of segs(l)){const L=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y)/100,cuts=l.openings.map(o=>({o,h:segDist(o,s.a,s.b)})).filter(q=>q.h.d<10).map(q=>({t:q.h.t*L,w:q.o.w/200,z:OPEN[q.o.type]})).sort((a,b)=>a.t-b.t);let t=0;
      for(const c of cuts){const a=Math.max(t,c.t-c.w),b=Math.min(L,c.t+c.w);box(s.a,s.b,t,a,0,wh);if(c.z[2])box(s.a,s.b,a,b,0,Math.min(wh,c.z[2]/100));if(c.z[3]/100<wh)box(s.a,s.b,a,b,c.z[3]/100,wh);t=Math.max(t,b)}box(s.a,s.b,t,L,0,wh)}
    for(const t of trades)for(const i of items(t,l)){const c=new THREE.Color(COL[T[i.type][3]]),m=new THREE.Mesh(i.type==='baie'||i.type==='tableau'?new THREE.BoxGeometry(.5,.9,.4):new THREE.SphereGeometry(.09,16,12),new THREE.MeshLambertMaterial({color:c}));m.position.set(i.x/100,Math.max(.1,i.h/100),i.y/100);G.add(m);
      if(i.type==='cam'){const p=fovPoly(l,i,Math.min(reach(i,125),camSpec(i).ir*100,1400)),v=[];for(let k=0;k<p.length-1;k++)v.push(i.x/100,i.h/100,i.y/100,p[k].x/100,.05,p[k].y/100,p[k+1].x/100,.05,p[k+1].y/100);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.computeVertexNormals();G.add(new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,side:2,depthWrite:false})))}}
    base+=H+.35});
  const gr=new THREE.GridHelper(40,40,0xc6d0de,0xdde4ed);gr.position.y=-.06;sc.add(gr);const s=Math.max(all.x1-all.x0,all.y1-all.y0)/100;cam.position.set(s*.75,s*.95+base*.4,s*1.05);oc.target.set(0,base/3,0);return g}

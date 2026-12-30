/* Accueil : objets en 3D qui flottent. Une scène par espace, plus la pile de calques du haut de page.
   Un seul moteur WebGL dessine tour à tour dans chaque toile, seulement si elle est visible.
   Les images img/accueil/*.webp sont tirées de ces scènes (tools/accueil3d.cjs) : même pose de départ, donc aucun saut. */
import * as T from '../vendor/three.js';
const M=new Map(),PI=Math.PI,sin=Math.sin;
const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(!M.has(k))M.set(k,new T.MeshStandardMaterial({color:c,roughness:.42,metalness:0,...o}));return M.get(k)};
const verre=(c,a=.3)=>mat(c,{transparent:true,opacity:a,roughness:.08,metalness:.1,depthWrite:false,side:T.DoubleSide});
const lueur=(c,a=1)=>{const k='l'+c+a;if(!M.has(k))M.set(k,new T.MeshBasicMaterial({color:c,transparent:a<1,opacity:a,toneMapped:false}));return M.get(k)};
const G=(...e)=>{const g=new T.Group();e.flat().forEach(x=>x&&g.add(x));return g};
const at=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
const me=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=!m.transparent;o.receiveShadow=!m.transparent;return o};
const arrondi=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,1.5*PI);return s};
const extr=(s,p,b=.03)=>{const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,p-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:10});g.translate(0,0,-Math.max(.001,p-2*b)/2);return g};
/* boîte aux arêtes douces, centrée */
const bo=(w,h,p,m,r=.06,b=Math.min(.03,w/5,h/5,p/5))=>me(extr(arrondi(w,h,r),p,b),m);
const cy=(r,h,m,r2=r,n=40)=>me(new T.CylinderGeometry(r2,r,h,n),m);
const bal=(r,m)=>me(new T.SphereGeometry(r,32,20),m);
const tube=(p,r,m)=>{const c=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)));const o=me(new T.TubeGeometry(c,48,r,10),m);o.courbe=c;return o};
const anneau=(r,e,m)=>me(new T.TorusGeometry(r,e,10,48),m);
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
/* faisceau : cône ouvert qui s'efface en s'éloignant */
const faisceau=(r,L,c,a=.5)=>{const g=new T.ConeGeometry(r,L,48,1,true);g.translate(0,-L/2,0);const t=toile(4,128,(x,w,h)=>{const d=x.createLinearGradient(0,0,0,h);d.addColorStop(0,`rgba(255,255,255,${a})`);d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,w,h)});const o=new T.Mesh(g,new T.MeshBasicMaterial({color:c,map:t,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));return o};
let OMB;const ombre=(w,p,a=.34)=>{OMB??=toile(128,128,(x)=>{const d=x.createRadialGradient(64,64,4,64,64,63);d.addColorStop(0,'rgba(18,30,52,1)');d.addColorStop(.5,'rgba(18,30,52,.42)');d.addColorStop(1,'rgba(18,30,52,0)');x.fillStyle=d;x.fillRect(0,0,128,128)});const o=new T.Mesh(new T.PlaneGeometry(w,p),new T.MeshBasicMaterial({map:OMB,transparent:true,opacity:a,depthWrite:false,toneMapped:false}));o.rotation.x=-PI/2;o.a=a;return o};
const BC='#f7f9fc',GR='#c4ccd8',DK='#26303f',NO='#121822';

/* mur percé : ouvertures [x,y,l,h] depuis le coin bas gauche */
const mur=(L,H,e,tr,m)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(L,0);s.lineTo(L,H);s.lineTo(0,H);s.lineTo(0,0);for(const[x,y,l,h]of tr){const q=new T.Path();q.moveTo(x,y);q.lineTo(x,y+h);q.lineTo(x+l,y+h);q.lineTo(x+l,y);q.lineTo(x,y);s.holes.push(q)}const g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false});return G(me(g,m),tr.map(([x,y,l,h])=>at(me(new T.BoxGeometry(l,h,.02),y<.05?mat('#8a4a2c'):verre('#8fc9e6',.55)),x+l/2,y+h/2,e/2)))};
const arbre=(s=1)=>{const g=G(at(cy(.06,.5,mat('#7b5236'),.045),0,.25,0),at(bal(.34,mat('#4f9a55',{roughness:.8})),0,.72,0),at(bal(.25,mat('#69b36a',{roughness:.8})),.2,.55,.1),at(bal(.22,mat('#5aa75f',{roughness:.8})),-.2,.58,-.06));g.scale.setScalar(s);return g};

const SC={
batiment(){const W=3.1,P=2,H=1.02,e=.09,b=mat(BC,{roughness:.6}),O=mat('#c1562c',{roughness:.55});
  const sol=G(at(bo(5.3,.22,3.5,mat('#5f9d58',{roughness:.95}),.1,.06),0,-.13,0),at(bo(W+.1,.07,P+.1,mat('#d7a874',{roughness:.6}),.02,.01),-.45,.01,0),at(bo(1.35,.06,P-.1,mat('#b98a5a',{roughness:.7}),.02,.01),1.83,.01,0));
  const murs=G(at(mur(W,H,e,[[.22,.38,.56,.42],[.96,.02,.38,.78],[1.95,.38,.75,.42]],b),-W/2,0,P/2-e),at(mur(W,H,e,[[.5,.38,.6,.4],[1.9,.38,.6,.4]],b),-W/2,0,-P/2),at(mur(P,H,e,[[.65,.38,.7,.42]],b),-W/2,0,P/2,0,PI/2),at(mur(P,H,e,[[.5,.03,1,.82]],b),W/2-e,0,P/2,0,PI/2),at(mur(P,H*.96,.06,[],b),-.1,0,P/2,0,PI/2));murs.position.x=-.45;
  const int=G(at(bo(.8,.2,.95,mat('#e9edf4'),.05),-1.35,.17,-.35),at(bo(.8,.1,.5,mat('#c1562c'),.04),-1.35,.29,-.1),at(bo(1,.22,.42,mat('#3f6fb5'),.08),.35,.17,-.55),at(bo(1,.3,.12,mat('#3f6fb5'),.06),.35,.33,-.74),at(cy(.25,.05,mat('#d9b98a')),.35,.24,.1),at(cy(.04,.2,mat(DK)),.35,.12,.1));
  const p=.62,h=P/2+.2,L=Math.hypot(h,p),a=Math.atan2(p,h),pan=s=>{const g=G(at(bo(W+.44,.09,L+.04,O,.02,.02),0,0,0),...[...Array(7)].map((_,i)=>at(cy(.022,W+.42,mat('#a9461f'),.022,8),0,.05,-L/2+.12+i*(L-.24)/6,0,0,PI/2)));return at(g,0,H+p/2+.05,s*h/2,s*a)};
  const pi=new T.Shape();pi.moveTo(-P/2,0);pi.lineTo(P/2,0);pi.lineTo(0,P/2*p/h);pi.lineTo(-P/2,0);const pig=x=>at(me(new T.ExtrudeGeometry(pi,{depth:e,bevelEnabled:false}),b),x,H,0,0,PI/2);
  const pv=G(...[0,1,2].map(i=>at(G(bo(.55,.04,.72,mat('#17305e',{roughness:.15,metalness:.5}),.02,.01),at(bo(.5,.02,.01,mat('#7f9cd0'),.004,.002),0,.025,0),at(bo(.01,.02,.68,mat('#7f9cd0'),.004,.002),0,.025,0)),-.62+i*.62,0,0)));at(pv,.35,H+p/2+.13,h/2,a);
  const toit=G(pan(1),pan(-1),pig(-W/2),pig(W/2-e),pv,at(bo(.3,.7,.3,mat('#b4694a'),.02),-1.05,H+.72,-.45),at(bo(.38,.07,.38,mat(DK),.02),-1.05,H+1.08,-.45));toit.position.x=-.45;
  const fr=mat(DK),ve=G(...[[0,.95],[0,-.75],[1.12,.95],[1.12,-.75],[1.12,.1]].map(([x,z])=>at(bo(.05,x?.78:.95,.05,fr,.01,.005),x,(x?.78:.95)/2+.03,z)),at(bo(1.17,.05,.05,fr,.01,.005),.57,.89,.95,0,0,-.15),at(bo(1.17,.05,.05,fr,.01,.005),.57,.89,-.75,0,0,-.15),at(bo(.05,.05,1.75,fr,.01,.005),1.12,.8,.1),at(me(new T.BoxGeometry(1.17,.02,1.7),verre('#a5dcf2',.38)),.57,.91,.1,0,0,-.15),at(me(new T.BoxGeometry(1.1,.72,.02),verre('#a5dcf2',.26)),.56,.42,.95),at(me(new T.BoxGeometry(.02,.72,1.7),verre('#a5dcf2',.26)),1.12,.42,.1),at(cy(.18,.04,mat(BC)),.55,.36,.1),at(cy(.03,.32,fr),.55,.2,.1));ve.position.set(1.17,0,0);
  const ar=[at(arbre(1.15),-2.35,-.02,1.05),at(arbre(.85),-2.35,-.02,-1.2),at(arbre(.7),2.35,-.02,1.35)];
  const g=G(sol,murs,int,toit,ve,ar);return{g,y:-.62,ry:-.5,am:.38,o:[6.4,3.6],f(t){toit.position.y=.34+.3*sin(t*.8);ar.forEach((x,i)=>x.rotation.z=.035*sin(t*1.3+i*2))}}},

securite(){const t1='#0f8f96',b=mat(BC,{roughness:.3});
  /* caméra : corps, visière, façade noire, objectif, éclairage infrarouge */
  const tete=G(at(me(new T.CapsuleGeometry(.58,1.35,12,40),b),0,0,-.35,PI/2),at(cy(.6,.5,b),0,0,.5,PI/2),at(cy(.605,.05,mat(t1)),0,0,.18,PI/2),at(cy(.6,.1,mat(NO,{roughness:.2}),.57),0,0,.79,PI/2),at(cy(.3,.1,mat('#2b3444',{metalness:.6,roughness:.25}),.27),0,0,.87,PI/2));
  const oeil=me(new T.SphereGeometry(.25,32,16,0,PI*2,0,PI/2.6),mat('#123f63',{roughness:.03,metalness:.55}));at(oeil,0,0,.76,PI/2);tete.add(oeil,at(bal(.045,lueur('#ffffff',.9)),-.09,.1,.985),at(anneau(.29,.022,mat(t1,{emissive:t1,emissiveIntensity:.7})),0,0,.925));
  for(let i=0;i<10;i++){const a=i*PI/5+.3;tete.add(at(bal(.036,mat('#7a1f2a',{emissive:'#ff4152',emissiveIntensity:.55})),Math.cos(a)*.44,Math.sin(a)*.44,.84))}
  const led=at(bal(.05,lueur('#ff3b4e')),.0,-.5,.85);tete.add(led);
  const vis=me(new T.CylinderGeometry(.7,.7,2,40,1,true,-1.05,2.1),mat(BC,{side:T.DoubleSide,roughness:.3}));at(vis,0,.03,.12,PI/2,PI);vis.rotation.set(-PI/2,PI,0);tete.add(vis);
  const fa=faisceau(.95,1.9,'#16b3bb',.6);at(fa,0,0,.95,-PI/2);tete.add(fa);
  const cou=G(tete);at(cou,0,.1,0,.12,-.6);const cam=G(cou,at(cy(.1,.85,mat(GR,{metalness:.5,roughness:.3})),.12,.98,-.35,0,0,0),at(cy(.46,.13,b),.12,1.43,-.35),at(cy(.5,.05,mat(t1)),.12,1.5,-.35),at(bal(.18,mat(GR,{metalness:.5,roughness:.3})),.12,.62,-.35));
  /* bouclier */
  const bs=k=>{const s=new T.Shape();s.moveTo(0,1*k);s.bezierCurveTo(.3*k,.82*k,.6*k,.72*k,.85*k,.7*k);s.bezierCurveTo(.9*k,-.1*k,.6*k,-.75*k,0,-1.08*k);s.bezierCurveTo(-.6*k,-.75*k,-.9*k,-.1*k,-.85*k,.7*k);s.bezierCurveTo(-.6*k,.72*k,-.3*k,.82*k,0,1*k);return s};
  const ck=new T.Shape();[[-.42,.02],[-.27,.17],[-.08,-.03],[.33,.4],[.48,.25],[-.08,-.33]].forEach((q,i)=>i?ck.lineTo(...q):ck.moveTo(...q));
  const bou=G(me(extr(bs(1),.26,.07),b),at(me(extr(bs(.83),.16,.04),mat(t1,{roughness:.22,metalness:.15})),0,0,.09),at(me(extr(ck,.14,.03),b),0,.02,.2));
  /* clavier d'alarme et détecteur de fumée */
  const ecr=toile(256,128,(x,w,h)=>{x.fillStyle='#0c2b33';x.fillRect(0,0,w,h);x.fillStyle='#7ff0d8';x.font='700 44px sans-serif';x.textAlign='center';x.fillText('ACTIVÉE',w/2,80)});
  const cla=G(bo(1.05,1.55,.18,b,.16,.05),at(me(new T.PlaneGeometry(.8,.38),new T.MeshBasicMaterial({map:ecr,toneMapped:false})),0,.46,.096),...[...Array(12)].map((_,i)=>at(bo(.2,.16,.06,mat(i===11?'#2fb67c':i===9?'#d6495a':'#dfe5ee'),.05,.015),-.27+(i%3)*.27,.12-Math.floor(i/3)*.215,.1)));
  const fum=G(cy(.5,.16,b,.44),at(cy(.36,.12,mat('#e3e9f1'),.24),0,-.0,0),at(cy(.4,.05,mat(DK),.4),0,-.1,0),at(cy(.36,.12,b,.42),0,-.18,0),at(anneau(.22,.018,mat(GR)),0,-.24,0,PI/2),at(cy(.07,.03,mat('#0f8f96')),0,-.245,0)),fl=at(bal(.045,lueur('#ff3b4e')),.2,-.23,.15);fum.add(fl);
  const A=G(at(bou,-2.55,.05,.1,0,.32,0)),B=G(at(cla,2.5,-.42,.35,0,-.38,0)),D=G(at(fum,2.35,1.2,-.5,-1.15,0,-.12)),E=G(at(cam,.15,-.1,0));
  return{g:G(A,B,D,E),y:-.1,ry:0,am:.16,o:[6.6,1.9],f(t){A.position.y=.13*sin(t*1.1);bou.rotation.y=.32+.3*sin(t*.7);B.position.y=.11*sin(t*1.25+2);D.position.y=.09*sin(t*1.4+4);E.position.y=.07*sin(t*.9+1);cou.rotation.y=-.34+.42*sin(t*.55-.35);cou.rotation.x=.12+.05*sin(t*.8);led.visible=t%1.4<1;fl.visible=t%2.6<.25||t<.1}}},

reseau(){const bl='#2553c9',fr=mat(DK,{metalness:.4,roughness:.35}),R=G(),L=[];
  R.add(at(bo(1.9,.12,1.25,fr,.04),0,-1.5,0),at(bo(1.9,.12,1.25,fr,.04),0,1.5,0),...[[-.88,.55],[.88,.55],[-.88,-.55],[.88,-.55]].map(([x,z])=>at(bo(.1,3,.1,fr,.02),x,0,z)));
  const U=[...Array(8)].map((_,i)=>{const srv=i>5,h=srv?.44:.27,y=srv?-.72-(i-6)*.49:1.27-i*.32,m=i%3===1?mat('#e9eef6',{roughness:.35}):mat(i%3?'#1b3f9f':bl,{roughness:.3,metalness:.15}),u=G(bo(1.62,h,1.05,m,.03,.015));u.position.set(0,y,.02);
    if(srv)for(let k=0;k<4;k++)u.add(at(bo(.27,.32,.04,mat(NO,{roughness:.3}),.02,.008),-.6+k*.31,0,.53),at(bo(.2,.025,.02,mat('#7f9be0'),.008,.004),-.6+k*.31,-.1,.555));else for(let k=0;k<10;k++)u.add(at(bo(.085,.09,.03,mat(NO),.012,.006),-.68+k*.115,-.02,.53));
    for(let k=0;k<(srv?2:3);k++){const l=at(bal(.026,lueur(k===1?'#ffc44d':'#46e69a')),.55+k*.08,srv?.1-k*.12:.04,.555);if(srv)l.position.x=.68;L.push(l);u.add(l)}R.add(u);return u});
  const cb=['#f0a330','#2fb6a3','#d6495a','#8fb0ff'];cb.forEach((c,i)=>R.add(tube([[-.56+i*.23,1.25,.55],[-.6+i*.24,1.12,.86],[-.55+i*.25,.8,.9],[-.44+i*.23,.6,.55]],.022,mat(c))));
  /* appareils autour de la baie */
  const glo=G(bal(.52,mat('#2f6bea',{roughness:.25,metalness:.1})),...[0,1,2].map(i=>at(anneau(.53,.014,mat('#cfe0ff')),0,0,0,0,i*PI/3)),at(anneau(.53,.014,mat('#cfe0ff')),0,0,0,PI/2),at(anneau(.46,.014,mat('#cfe0ff')),0,.27,0,PI/2),at(anneau(.46,.014,mat('#cfe0ff')),0,-.27,0,PI/2));
  const eq=toile(256,160,(x,w,h)=>{x.fillStyle='#0f1f45';x.fillRect(0,0,w,h);x.strokeStyle='#6fa0ff';x.lineWidth=6;x.beginPath();x.moveTo(128,40);x.lineTo(128,80);x.moveTo(60,118);x.lineTo(60,80);x.lineTo(196,80);x.lineTo(196,118);x.stroke();for(const[a,b,c]of[[128,38,'#fff'],[60,120,'#46e69a'],[128,84,'#6fa0ff'],[196,120,'#ffc44d']]){x.fillStyle=c;x.fillRect(a-20,b-14,40,28)}});
  const ord=G(at(bo(1.35,.07,.9,mat('#d5dce7',{metalness:.35,roughness:.3}),.06,.02),0,0,0),at(bo(1.15,.015,.42,mat('#39445a'),.03,.004),0,.042,-.1),at(G(bo(1.35,.88,.06,mat('#d5dce7',{metalness:.35,roughness:.3}),.06,.02),at(me(new T.PlaneGeometry(1.24,.77),new T.MeshBasicMaterial({map:eq,toneMapped:false})),0,0,.034)),0,.44,-.52,-.24));
  const bw=mat(BC,{roughness:.3}),bor=G(cy(.52,.13,bw,.46),at(anneau(.2,.018,lueur('#3d7bff')),0,.075,0,PI/2)),on=[1,2,3].map(i=>{const o=at(new T.Mesh(new T.TorusGeometry(.3+i*.2,.022,8,40,PI*.6),new T.MeshBasicMaterial({color:bl,transparent:true,toneMapped:false})),0,.12,0,0,0,PI*.2);bor.add(o);return o});
  const A=G(glo),B=G(bor),C=G(ord);at(A,-2.65,.55,.1);at(B,2.5,.7,-.1,.3,0,-.12);at(C,2.45,-1,.5,.08,-.45);
  const sw=G(bo(1.3,.26,.7,mat(bl,{roughness:.3}),.05),...[...Array(6)].map((_,k)=>at(bo(.11,.1,.03,mat(NO),.012,.006),-.45+k*.15,0,.35)),at(bal(.03,lueur('#46e69a')),.52,.03,.355));const D=at(G(sw),-2.5,-1.05,.45,.12,.4);
  const li=[tube([[-2.15,.5,.1],[-1.5,.75,.2],[-.9,.8,.1]],.028,mat('#7f9be0')),tube([[.9,.8,0],[1.5,1,.1],[2.1,.7,0]],.028,mat('#7f9be0')),tube([[.9,-.4,.2],[1.4,-.6,.5],[1.85,-1,.5]],.028,mat('#7f9be0')),tube([[-1.9,-1.05,.45],[-1.4,-.9,.4],[-.9,-.5,.2]],.028,mat('#7f9be0'))],pu=li.map(l=>{const o=bal(.075,lueur('#ffb020'));l.add(o);return o});
  return{g:G(R,A,B,C,D,li),y:0,ry:-.12,am:.3,o:[6.4,2.2],f(t){U[2].position.z=.02+.32*Math.max(0,sin(t*.7));U[6].position.z=.02+.4*Math.max(0,sin(t*.7+PI));glo.rotation.y=t*.5;glo.position.y=.1*sin(t*1.1);bor.position.y=.1*sin(t*1.3+1);ord.position.y=.07*sin(t+3);sw.position.y=.08*sin(t*1.2+5);on.forEach((o,i)=>o.material.opacity=.25+.75*Math.max(0,sin(t*2.4-i*.8+1.6)));pu.forEach((o,i)=>o.position.copy(li[i].courbe.getPoint(((t*.35+i*.27)%1+(i%2?0:0)))));L.forEach((l,i)=>l.visible=sin(t*(3+i%5)+i*1.7)>-.55)}}},

audiovisuel(){const v='#6a3fa3',cof=mat('#2a2336',{roughness:.35}),b=mat(BC,{roughness:.3});
  const im=toile(512,288,(x,w,h)=>{const d=x.createLinearGradient(0,0,w,h);d.addColorStop(0,'#2b1457');d.addColorStop(.5,'#8b3fc0');d.addColorStop(1,'#ff8a5c');x.fillStyle=d;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,224,170,.95)';x.beginPath();x.arc(370,120,46,0,7);x.fill();x.fillStyle='#3a1a6b';x.beginPath();x.moveTo(0,230);x.lineTo(130,130);x.lineTo(230,215);x.lineTo(330,150);x.lineTo(512,250);x.lineTo(512,288);x.lineTo(0,288);x.fill();x.fillStyle='#220d47';x.beginPath();x.moveTo(0,262);x.quadraticCurveTo(200,205,512,275);x.lineTo(512,288);x.lineTo(0,288);x.fill()});
  const tv=G(bo(3.5,2.02,.12,mat(NO,{roughness:.25}),.07,.03),at(me(new T.PlaneGeometry(3.36,1.88),new T.MeshBasicMaterial({map:im,toneMapped:false})),0,0,.066),at(bo(.5,.3,.1,mat(DK),.03),0,-1.1,-.04),at(bo(1.5,.06,.55,mat(DK,{metalness:.4}),.04,.02),0,-1.26,0));
  const barres=[...Array(9)].map((_,i)=>{const o=at(bo(.16,1,.16,mat(['#ffb36b','#ff8f7a','#e77bd0'][i%3],{roughness:.25}),.05,.03),-.96+i*.24,0,.34);tv.add(o);return o});
  /* colonne : trois haut-parleurs, membranes qui bougent */
  const hp=(r)=>{const m=G(at(me(new T.ConeGeometry(r*.8,r*.35,40,1,true),mat('#d9cdec',{side:T.DoubleSide,roughness:.5})),0,0,.035+r*.175,-PI/2),at(bal(r*.27,mat(v,{roughness:.25})),0,0,.06));return{m,g:G(at(cy(r*1.02,.03,mat(NO)),0,0,-.005,PI/2),at(anneau(r*.93,r*.1,mat('#8d6bc0',{metalness:.3,roughness:.3})),0,0,.02),m)}};
  const MB=[],col=()=>{const g=G(bo(.86,2.7,.72,cof,.1,.05));[[.78,.17],[.16,.3],[-.66,.34]].forEach(([y,r])=>{const h=hp(r);at(h.g,0,y,.375);MB.push(h.m);g.add(h.g)});g.add(at(bo(1,.09,.86,mat(v),.05,.02),0,-1.4,0));return g};
  const c1=col(),c2=col(),A=at(G(c1),-2.6,-.05,.45,0,.36),B=at(G(c2),2.6,-.05,.45,0,-.36);
  /* projecteur au plafond et son faisceau */
  const pr=G(bo(1,.34,.8,b,.09,.04),at(cy(.17,.12,mat(NO)),.22,0,.42,PI/2),at(cy(.12,.13,mat('#7fc3ff',{emissive:'#5aa0ff',emissiveIntensity:.6})),.22,0,.425,PI/2),at(cy(.05,.3,mat(GR)),0,.3,0));
  const on=[A,B].flatMap((q,k)=>[0,1,2].map(i=>{const o=new T.Mesh(new T.TorusGeometry(.5,.016,8,48),new T.MeshBasicMaterial({color:v,transparent:true,toneMapped:false}));o.i=i;q.add(at(o,0,-.1,.5));return o}));
  const E=at(G(tv),0,.12,-.45);
  return{g:G(E,A,B),y:0,ry:0,am:.3,o:[6.6,2.2],f(t){E.position.y=.12+.08*sin(t*.9);c1.position.y=.09*sin(t*1.1+1);c2.position.y=.09*sin(t*1.1+3.2);barres.forEach((o,i)=>{const h=.22+.75*Math.abs(sin(t*(1.3+i%4*.35)+i*.9+.6))*(1-Math.abs(i-4)*.1);o.scale.y=h;o.position.y=-.78+h/2});MB.forEach((m,i)=>m.position.z=.014*sin(t*9+i));on.forEach(o=>{const q=(t*.4+o.i/3)%1;o.scale.setScalar(.5+q*1.5);o.position.z=.45+q*.9;o.material.opacity=.55*(1-q)*Math.min(1,q*6)})}}},

/* haut de page : la maison et un calque par espace, en vraies plaques superposées */
pile(){const W=3.3,P=2.4,K=[['batiment','#b04a24'],['securite','#0b7a80'],['reseau','#2553c9'],['audiovisuel','#6a3fa3']],b=mat(BC,{roughness:.55}),
  murs=(h,m,e)=>{const g=G(),w=(x,z,l,q)=>g.add(at(me(new T.BoxGeometry(q?e:l,h,q?l:e),m),x,h/2,z));w(0,-P/2,W+e);w(0,P/2,W+e);w(-W/2,0,P,1);w(W/2,0,P,1);w(.1,-.72,.96,1);w(.9,.2,1.5);w(-1.3,.2,.7);w(-.25,.2,.6);w(.1,.85,.7,1);return g};
  const base=G(at(bo(W+.5,.16,P+.5,mat('#cfd9e8'),.08,.04),0,-.1,0),at(bo(W,.04,P,mat('#e8cfae'),.01,.004),0,0,0),murs(.5,b,.08),at(bo(.7,.16,.5,mat('#3f6fb5'),.05),-.9,.1,-.7),at(bo(.62,.14,.7,mat('#e9edf4'),.05),1,.1,-.7),at(cy(.22,.05,mat('#d9b98a')),-.8,.2,.75),at(cy(.04,.18,mat(DK)),-.8,.1,.75));
  const cal=K.map(([k,c])=>{const m=mat(c,{roughness:.3}),g=G(at(me(extr(arrondi(W+.16,P+.16,.08),.045,.012),verre('#ffffff',.5)),0,0,0,PI/2),murs(.05,mat('#b9c5d6'),.035));const bd=(x,z,l,q)=>g.add(at(me(new T.BoxGeometry(q?.045:l,.06,q?l:.045),m),x,0,z));bd(0,-P/2-.08,W+.2);bd(0,P/2+.08,W+.2);bd(-W/2-.08,0,P+.2,1);bd(W/2+.08,0,P+.2,1);
    const fil=(...p)=>{for(let i=1;i<p.length;i++){const[a,q]=[p[i-1],p[i]],l=Math.hypot(q[0]-a[0],q[1]-a[1]);g.add(at(cy(.03,l,m,.03,10),(a[0]+q[0])/2,.08,(a[1]+q[1])/2,PI/2,0,a[0]===q[0]?0:PI/2))}for(const q of p)g.add(at(bal(.03,m),q[0],.08,q[1]))};
    if(k==='batiment'){fil([1.4,.95],[-1.4,.95],[-1.4,-1],[-.2,-1]);fil([.45,.95],[.45,-.9],[1.4,-.9]);g.add(at(bo(.3,.42,.12,m,.03),1.42,.23,.95),...[[-1.4,-1],[-.2,-1],[1.4,-.9],[-1.4,.3]].map(([x,z])=>at(cy(.085,.1,m),x,.08,z)),at(cy(.16,.42,b),-.55,.24,-.45),at(cy(.165,.04,m),-.55,.3,-.45))}
    if(k==='securite')for(const[x,z,r]of[[-1.5,-1.05,-.72],[1.5,-1.05,.72],[1.5,1.05,2.3]]){const f=faisceau(.42,1.35,'#12a4ac',.75);f.scale.z=.35;const q=G(at(cy(.13,.1,b),0,.06,0),at(me(new T.SphereGeometry(.105,24,12,0,PI*2,0,PI/2),m),0,.11,0));const fg=at(G(at(f,0,.12,0,-PI/2-.02,0,0)),x,0,z,0,-r*1);fg.rotation.y=Math.atan2(-x,-z);g.add(at(q,x,0,z),fg)}
    if(k==='reseau'){fil([1,.75],[-1.3,.75],[-1.3,-.8]);fil([1,.75],[1,-.85],[-.5,-.85]);g.add(at(bo(.46,.62,.42,mat(DK),.03),1.1,.33,.75),...[0,1,2,3].map(i=>at(bo(.38,.08,.03,m,.01,.005),1.1,.14+i*.13,.965)),...[[-1.3,-.8],[-.5,-.85],[-.4,.75]].map(([x,z])=>at(G(cy(.17,.07,b,.15),at(cy(.07,.03,m),0,.05,0)),x,.09,z)))}
    if(k==='audiovisuel'){const h=(x,z,s=1)=>g.add(at(G(at(bo(.2,.5*s,.2,mat('#2a2336'),.03),0,.25*s,0),at(cy(.07,.02,mat('#bfa3e6')),0,.17*s,.105,PI/2),at(cy(.045,.02,mat('#bfa3e6')),0,.36*s,.105,PI/2)),x,.03,z));h(-1.5,-1);h(-.2,-1);h(-1.5,0,.7);h(-.2,0,.7);g.add(at(bo(.95,.55,.05,mat(NO,{roughness:.2}),.03,.015),-.85,.36,-1.08),at(bo(.88,.48,.01,mat('#9a63e0',{emissive:'#7b3fd0',emissiveIntensity:.5}),.02,.003),-.85,.36,-1.05),at(bo(.75,.2,.3,m,.07),-.85,.12,.02),at(bo(.75,.34,.1,m,.05),-.85,.2,.17))}
    g.k=k;return g});
  const E=.98;return{g:G(base,cal),y:-2.05,x:-.42,ry:-.62,am:.2,o:[5.6,4.4],oy:-.35,cal,f(t,vis,ouv=1){cal.forEach((g,i)=>{g.leve=(g.leve||0)+((vis===g.k?.2:0)-(g.leve||0))*.15;g.position.y=.3+((i+1)*E-.28)*ouv+.055*sin(t*1.1-i*.8)+g.leve})}}}
};
/* cadrage : [largeur/hauteur, champ, position de la caméra, hauteur visée] */
const CAD={batiment:[2,24,[0,4.4,11.2],0],securite:[2,24,[0,.9,9.6],0],reseau:[2,24,[0,1.5,10.2],0],audiovisuel:[2,24,[0,1.1,10.2],-.05],pile:[1.12,24,[0,5.6,14.6],0]};
export const FORMAT=k=>CAD[k][0];
export function scene(k,env,fin){const c=CAD[k],d=SC[k](),sc=new T.Scene(),cam=new T.PerspectiveCamera(c[1],c[0],.5,60);cam.position.set(...c[2]);cam.lookAt(0,c[3],0);sc.environment=env;sc.environmentIntensity=.75;
  const s=new T.DirectionalLight('#fff4e6',2.3);s.position.set(-4,8,6);s.castShadow=true;s.shadow.mapSize.setScalar(fin?1024:512);const q=4.6;Object.assign(s.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:22});s.shadow.bias=-.0006;s.shadow.normalBias=.025;s.shadow.radius=4;sc.add(s);
  const pv=G(d.g);const om=at(ombre(d.o[0],d.o[1]),0,k==='pile'?-2.35:k==='batiment'?-1.05:-1.95,0);om.position.x=d.x||0;om.rotation.x=-PI/2;sc.add(pv,om);let px=0,py=0;
  return{sc,cam,cal:d.cal,pose(t,p={},vis,ouv){px+=((p.x||0)-px)*.08;py+=((p.y||0)-py)*.08;d.f(t,vis,ouv);const b=sin(t*.9);pv.position.set(d.x||0,d.y+.07*b,0);pv.rotation.set(.03*sin(t*.6)+py*.16,d.ry+d.am*sin(t*.42)+px*.4,.018*sin(t*.75));om.material.opacity=om.a*(1-.16*b);om.scale.setScalar(1+.04*b)}}}
export function moteur(strict=false){const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:strict});R.setClearColor(0,0);R.toneMapping=T.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  /* studio photo : quelques panneaux clairs, pour les reflets */
  const e=new T.Scene();e.background=new T.Color('#aeb9c9');const p=(x,y,z,w,h,l,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshBasicMaterial({color:new T.Color(i,i,i)}));m.position.set(x,y,z);e.add(m)};p(0,9,0,12,.2,12,3.2);p(-9,3,4,.2,6,8,2.4);p(9,2,3,.2,7,5,1.6);p(0,2,10,8,4,.2,1.5);p(0,-8,0,20,.2,20,.45);
  const g=new T.PMREMGenerator(R),env=g.fromScene(e,.04).texture;g.dispose();return{R,env}}
/* Anime les cadres [data-vol] d'une page. Rend une fonction d'arrêt. */
export function animer(root,place){const EL=[...root.querySelectorAll('[data-vol]')];if(!EL.length)return()=>{};/* sans carte graphique, le processeur calculerait chaque image et la page ramerait : on garde les images fixes */
  let m,force=false;try{force=sessionStorage.getItem('architor.3d')==='oui'}catch{}if(!force){const g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});if(!g)return()=>{};const i=g.getExtension('WEBGL_debug_renderer_info'),nom=g.getParameter(i?i.UNMASKED_RENDERER_WEBGL:g.RENDERER);if(/swiftshader|llvmpipe|softpipe|basic render|software/i.test(nom)){g.getExtension('WEBGL_lose_context')?.loseContext();return()=>{}}g.getExtension('WEBGL_lose_context')?.loseContext()}try{m=moteur(!force)}catch{return()=>{}}
  const{R,env}=m,fin=matchMedia('(hover:hover) and (min-width:821px)').matches,pas=fin?15:30;let dpr=Math.min(fin?2:1.75,devicePixelRatio||1),vivant=true,der=0,lent=0,dur=0,n=0,W=0,H=0,vis=null;
  const V=EL.map(el=>({el,k:el.dataset.vol,on:false,p:{},t:0}));
  const io=new IntersectionObserver(a=>a.forEach(x=>{V.find(v=>v.el===x.target).on=x.isIntersecting}),{rootMargin:'60px'});EL.forEach(e=>io.observe(e));
  const bouge=x=>{if(x.pointerType!=='mouse')return;for(const v of V){const r=v.el.getBoundingClientRect(),d=(v.el.closest('.espc,.band,.hero')||v.el).getBoundingClientRect(),i=x.clientX>=d.left&&x.clientX<=d.right&&x.clientY>=d.top&&x.clientY<=d.bottom;v.p=i?{x:Math.max(-1,Math.min(1,(x.clientX-r.left-r.width/2)/r.width*2)),y:Math.max(-1,Math.min(1,(x.clientY-r.top-r.height/2)/r.height*2))}:{}}};
  root.addEventListener('pointermove',bouge,{passive:true});const sur=x=>{vis=x.target.closest?.('[data-cal]')?.dataset.cal||null};root.addEventListener('pointerover',sur,{passive:true});root.addEventListener('focusin',sur);
  const stop=()=>{if(!vivant)return;vivant=false;io.disconnect();root.removeEventListener('pointermove',bouge);root.removeEventListener('pointerover',sur);root.removeEventListener('focusin',sur);env.dispose();R.dispose();R.forceContextLoss()};
  const fige=()=>{EL.forEach(e=>e.classList.remove('vif'));stop()};R.domElement.addEventListener('webglcontextlost',()=>vivant&&fige());
  const P=new T.Vector3();
  function trame(now){if(!vivant)return;if(!root.isConnected||!EL[0].isConnected){stop();return}requestAnimationFrame(trame);if(document.hidden||now-der<pas)return;const ecart=now-der,dt=Math.min(.05,ecart/1000);der=now;const deb=performance.now();let fait=0,neuf=0;
    for(const v of V){if(!v.on)continue;if(!v.s){if(neuf)continue;neuf=1;v.s=scene(v.k,env,fin);v.c=v.el.querySelector('canvas');v.x=v.c.getContext('2d')}
      const w=Math.round(v.el.clientWidth*dpr),h=Math.round(w/FORMAT(v.k));if(!w)continue;if(v.c.width!==w||v.c.height!==h){v.c.width=w;v.c.height=h}if(w>W||h>H){W=Math.max(W,w);H=Math.max(H,h);R.setSize(W,H,false)}
      v.s.pose(v.t,v.p,vis);v.t+=dt;R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.render(v.s.sc,v.s.cam);v.x.clearRect(0,0,w,h);v.x.drawImage(R.domElement,0,H-h,w,h,0,0,w,h);v.el.classList.add('vif');fait++;
      if(v.s.cal)for(const g of v.s.cal){P.set(1.73,0,-1.28).applyMatrix4(g.matrixWorld).project(v.s.cam);const a=v.el.querySelector(`[data-cal="${g.k}"]`);place(a,P.x*50+50,50-P.y*50)}}
    /* appareil trop lent : moins de points, puis retour à l'image fixe */
    if(fait&&!neuf){const d=performance.now()-deb;lent+=((d>22||ecart>90&&ecart<1500?1:0)-lent)*.12;dur=d>150||ecart>220&&ecart<1500?dur+1:0;if(dur>3&&!force)fige();else if(++n>14&&lent>.75&&!force){if(dpr>1){dpr=1;lent=0;n=0;W=H=0}else fige()}}}
  requestAnimationFrame(trame);return stop}

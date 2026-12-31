/* La salle de cinéma comme pièce : forme, murs, plafond, portes, fenêtres et meubles. Aucun équipement ici.
   Repère, en mètres : u = en travers, depuis la gauche quand on regarde l'écran ; v = distance au mur de l'écran. */
import {inPoly,clamp,uid,bbox,segDist} from './util.js';import {ST,newSt} from './struct.js';
export const FORMES={rect:'Rectangle',L:'En L',T:'En T',niche:'Avec une alcôve',pan:'Un angle coupé',avant:'Deux angles coupés',trap:'En éventail',rond:'Fond arrondi',libre:'Forme libre'};
/* réglages propres à chaque forme : [libellé, minimum, maximum, dimension de référence] */
export const REGL={L:[['Largeur du décroché',.1,.7,'W'],['Profondeur du décroché',.1,.7,'L']],T:[['Rétrécissement au fond',.1,.7,'W'],['Profondeur du fond',.1,.7,'L']],niche:[['Profondeur de l’alcôve',.1,.5,'W'],['Largeur de l’alcôve',.15,.8,'L']],pan:[['Coupe en largeur',.1,.6,'W'],['Coupe en longueur',.1,.6,'L']],avant:[['Coupe en largeur',.05,.35,'W'],['Coupe en longueur',.05,.4,'L']],trap:[['Resserrement côté écran',.05,.6,'W']],rond:[['Profondeur de l’arrondi',.08,.45,'L']]};
export const OUV={'o:porte':['Porte',.8],'o:entree':['Porte d’entrée',.9],'o:fenetre':['Fenêtre',1.2],'o:baie':['Baie vitrée',2.4],'o:garage':['Porte de garage',2.4]};
export const estOuv=o=>o.k.startsWith('o:');
const R3=v=>Math.round(v*1000)/1000;
export function gabarit(f,W,L,a=.35,b=.35){const w=W*a,l=L*b;switch(f){case'L':return[[0,0],[W,0],[W,L-l],[W-w,L-l],[W-w,L],[0,L]];case'T':return[[0,0],[W,0],[W,L-l],[W-w/2,L-l],[W-w/2,L],[w/2,L],[w/2,L-l],[0,L-l]];case'niche':return[[0,0],[W-w,0],[W-w,(L-l)/2],[W,(L-l)/2],[W,(L+l)/2],[W-w,(L+l)/2],[W-w,L],[0,L]];case'pan':return[[0,0],[W,0],[W,L-l],[W-w,L],[0,L]];case'avant':return[[w,0],[W-w,0],[W,l],[W,L],[0,L],[0,l]];case'trap':return[[w/2,0],[W-w/2,0],[W,L],[0,L]];
  case'rond':{const o=[[0,0],[W,0]];for(let i=0;i<=12;i++){const t=i*Math.PI/12;o.push([W/2+W/2*Math.cos(t),L-l+l*Math.sin(t)])}return o}}return[[0,0],[W,0],[W,L],[0,L]]}
/* contour de la pièce, dans le sens du dessin, en mètres */
export function poly(z){const f=z.forme||'rect';let p=(f==='libre'||f==='plan')&&z.pts?.length>2?z.pts:gabarit(f,z.W,z.L,z.f1,z.f2);if(z.fs&&f!=='libre'&&f!=='plan')p=p.map(([u,v])=>[z.W-u,v]).reverse();return p.map(([u,v])=>[R3(u),R3(v)])}
const O=p=>p.map(([x,y])=>({x,y}));
export const dedans=(p,u,v)=>inPoly(O(p),u,v);
export const bords=p=>p.map((a,i)=>{const b=p[(i+1)%p.length];return{a,b,l:Math.hypot(b[0]-a[0],b[1]-a[1])}}).filter(e=>e.l>.01);
export const surface=z=>{const p=poly(z);return Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)};
/* plafond en pente : z.Hb est la hauteur du côté bas, z.pente le côté bas */
export function hauteur(z,u,v){if(!z.pente||!z.Hb)return z.H;const t={arriere:1-v/z.L,avant:v/z.L,gauche:u/z.W,droite:1-u/z.W}[z.pente]??1;return z.Hb+(z.H-z.Hb)*clamp(t,0,1)}
export function hmoy(z){if(!z.pente||!z.Hb)return z.H;const p=poly(z),o=O(p);let s=0,n=0;for(let i=.5;i<16;i++)for(let j=.5;j<16;j++){const u=z.W*i/16,v=z.L*j/16;if(inPoly(o,u,v)){s+=hauteur(z,u,v);n++}}return n?s/n:z.H}
export const volume=z=>surface(z)*hmoy(z);
/* rectangle de même surface et de même longueur : sert au calcul des basses, qui n'a de formule simple que pour lui */
export const equiv=z=>(z.forme||'rect')==='rect'&&!z.pente?z:{...z,W:surface(z)/z.L,H:hmoy(z)};
/* mur de l'écran : partie plate collée à v = 0 */
export function face(z,p=poly(z)){let u0=1e9,u1=-1e9;for(const e of bords(p))if(e.a[1]<.03&&e.b[1]<.03){u0=Math.min(u0,e.a[0],e.b[0]);u1=Math.max(u1,e.a[0],e.b[0])}if(u1-u0<.3){const x=bords(p).filter(e=>(e.a[1]>.3)!==(e.b[1]>.3)).map(e=>e.a[0]+(e.b[0]-e.a[0])*(.3-e.a[1])/(e.b[1]-e.a[1])).sort((a,b)=>a-b);u0=x[0]??0;u1=x[1]??z.W}return[u0,u1]}
export const axe=z=>{const[a,b]=face(z);return clamp((a+b)/2+(z.ax||0),a+.2,b-.2)};
/* distance jusqu'au premier mur dans une direction */
export function rayon(p,u,v,du,dv){let m=1e9;for(const{a,b}of bords(p)){const ex=b[0]-a[0],ey=b[1]-a[1],d=du*ey-dv*ex;if(Math.abs(d)<1e-9)continue;const t=((a[0]-u)*ey-(a[1]-v)*ex)/d,s=((a[0]-u)*dv-(a[1]-v)*du)/d;if(t>1e-6&&s>=-1e-6&&s<=1+1e-6)m=Math.min(m,t)}return m>1e8?0:m}
/* recul possible dans l'axe de l'écran, et place d'écoute */
export const fond=z=>rayon(poly(z),axe(z),.02,0,1)+.02;
/* espace libre à gauche et à droite d'une place */
export const cotes=(z,v)=>{const p=poly(z),u=axe(z);return Math.min(rayon(p,u,v,-1,0),rayon(p,u,v,1,0))};
export const place=z=>clamp(z.seat*z.L,.6,Math.max(.7,fond(z)-.25));
/* un point ramené dans la pièce, à m mètres des murs */
export function rentre(z,u,v,m=.1){const p=poly(z),o=O(p);let q=[clamp(u,0,z.W),clamp(v,0,z.L)];for(let k=0;k<4;k++){const w=mur(p,...q),in_=inPoly(o,...q);if(in_&&w.d>=m-1e-6)break;const[nx,ny]=w.n;q=[w.x+nx*m*1.01,w.y+ny*m*1.01]}return q}
/* mur le plus proche, avec sa normale vers l'intérieur */
export function mur(p,u,v){let b=null;const o=O(p);for(const e of bords(p)){const h=segDist({x:u,y:v},{x:e.a[0],y:e.a[1]},{x:e.b[0],y:e.b[1]});if(!b||h.d<b.d-1e-6){let n=[-(e.b[1]-e.a[1])/e.l,(e.b[0]-e.a[0])/e.l];const mx=(e.a[0]+e.b[0])/2,my=(e.a[1]+e.b[1])/2,s=Math.min(.03,e.l/4);if(!inPoly(o,mx+n[0]*s,my+n[1]*s))n=[-n[0],-n[1]];b={...h,n,e,r:Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0])*180/Math.PI}}}return b}
/* après un changement de forme, chaque chose retrouve un mur ou l'intérieur de la pièce */
export function range(z){const p=poly(z);for(const o of z.obj||[])pose(z,o,o.x,o.y,p);return z}
export function pose(z,o,u,v,p=poly(z)){if(estOuv(o)){const m=mur(p,u,v),L=m.e.l,w=o.w=Math.min(o.w,Math.max(.4,R3(L-.1))),t=clamp(m.t,w/2/L,1-w/2/L);o.x=R3(m.e.a[0]+(m.e.b[0]-m.e.a[0])*t);o.y=R3(m.e.a[1]+(m.e.b[1]-m.e.a[1])*t);o.r=Math.round(m.r);return o}
  const q=rentre(z,u,v,.05),m=mur(p,...q),d=ST[o.k];/* un meuble fait pour être adossé se colle au mur voisin */if(d?.[7]&&m.d<o.d/2+.3){const k=o.d/2+.05,L=m.e.l,t=L>o.w?clamp(m.t,(o.w/2+.05)/L,1-(o.w/2+.05)/L):.5,X=m.e.a[0]+(m.e.b[0]-m.e.a[0])*t,Y=m.e.a[1]+(m.e.b[1]-m.e.a[1])*t;o.x=R3(X+m.n[0]*k);o.y=R3(Y+m.n[1]*k);o.r=Math.round(Math.atan2(m.n[1],m.n[0])*180/Math.PI-90)}else{o.x=R3(q[0]);o.y=R3(q[1])}return o}
export function ajoute(z,k){z.obj=z.obj||[];const d=ST[k],o={id:uid(),k,x:z.W/2,y:z.L/2,r:0,w:estOuv({k})?OUV[k][1]:d[3]/100,d:estOuv({k})?.2:d[4]/100},p=poly(z);
  /* première place libre le long des murs, en partant du fond ; au milieu pour ce qui n'est pas adossé */
  const T=[];if(estOuv(o)||d[7])for(const e of bords(p).filter((e,_,A)=>e.l>o.w+.1||!A.some(q=>q.l>o.w+.1)).sort((a,b)=>(b.a[1]+b.b[1])-(a.a[1]+a.b[1])))for(const t of[.5,.25,.75])T.push([e.a[0]+(e.b[0]-e.a[0])*t,e.a[1]+(e.b[1]-e.a[1])*t]);else T.push([z.W/2,z.L*.6],[z.W*.3,z.L*.6],[z.W*.7,z.L*.6],[z.W/2,z.L*.35]);
  const pris=(x,y)=>z.obj.some(q=>Math.hypot(q.x-x,q.y-y)<(Math.max(q.w,.4)+Math.max(o.w,.4))/2.2),t=T.find(t=>!pris(...t))||T[0];pose(z,o,...t,p);z.obj.push(o);return o}
/* quart de tour : le mur de gauche devient celui de l'écran */
export function tourne(z){const L=z.L,f=([u,v])=>[R3(L-v),R3(u)];if((z.forme||'rect')!=='rect'){z.pts=poly(z).map(f);if(z.forme!=='plan')z.forme='libre';delete z.fs}for(const o of z.obj||[]){[o.x,o.y]=f([o.x,o.y]);o.r=norm(o.r+90)}[z.W,z.L]=[z.L,z.W];if(z.mur)z.mur={y0:'x0',x0:'y1',y1:'x1',x1:'y0'}[z.mur];if(z.pente)z.pente={arriere:'gauche',gauche:'avant',avant:'droite',droite:'arriere'}[z.pente];delete z.mv;delete z.ax;return z}
const norm=a=>((Math.round(a)%360)+540)%360-180;
/* le contour libre reste collé à zéro : tout se décale avec lui */
export function recadre(z){const U=z.pts.map(p=>p[0]),V=z.pts.map(p=>p[1]),u=Math.min(...U),v=Math.min(...V);z.pts=z.pts.map(p=>[R3(p[0]-u),R3(p[1]-v)]);for(const o of z.obj||[]){o.x=R3(o.x-u);o.y=R3(o.y-v)}z.W=R3(Math.max(...U)-u);z.L=R3(Math.max(...V)-v);return z}
export const echelle=(z,k,n)=>{if((z.forme==='libre'||z.forme==='plan')&&z.pts){const i=k==='W'?0:1,r=n/z[k];z.pts=z.pts.map(p=>i?[p[0],R3(p[1]*r)]:[R3(p[0]*r),p[1]])}z[k]=n};
/* un contour qui se croise n'est pas une pièce */
export function simple(p){const s=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),n=p.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const a=p[i],b=p[i+1],c=p[j],d=p[(j+1)%n];if(s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0)return false}return true}

/* ---------- lien avec le plan de la maison (centimètres) ---------- */
const versS={y0:(b,p)=>[p.x-b.x0,p.y-b.y0],y1:(b,p)=>[b.x1-p.x,b.y1-p.y],x0:(b,p)=>[b.y1-p.y,p.x-b.x0],x1:(b,p)=>[p.y-b.y0,b.x1-p.x]},versP={y0:(b,u,v)=>({x:b.x0+u,y:b.y0+v}),y1:(b,u,v)=>({x:b.x1-u,y:b.y1-v}),x0:(b,u,v)=>({x:b.x0+v,y:b.y1-u}),x1:(b,u,v)=>({x:b.x1-v,y:b.y0+u})},ROT={y0:0,y1:180,x0:-90,x1:90};
export const MURS={y0:'En haut du plan',x1:'À droite du plan',y1:'En bas du plan',x0:'À gauche du plan'};
const surBord=(r,o)=>r.pts.some((a,i)=>segDist(o,a,r.pts[(i+1)%r.pts.length]).d<16);
/* reprend une pièce dessinée, vue depuis le mur choisi. vide : la pièce est neuve, seules les ouvertures sont gardées */
export function depuisPlan(z,r,m,vide){const b=bbox(r.pts),f=versS[m],c=p=>f(b,p).map(v=>R3(v/100)),h=m[0]==='x';Object.assign(z,{room:r.id,forme:'plan',mur:m,pts:r.pts.map(c),W:R3((h?b.y1-b.y0:b.x1-b.x0)/100),L:R3((h?b.x1-b.x0:b.y1-b.y0)/100),H:r.l.height/100});for(const k of['fs','mv','ax','pente','Hb'])delete z[k];
  z.obj=[...r.l.openings.filter(o=>surBord(r,o)).map(o=>{const[x,y]=c(o);return{id:uid(),k:'o:'+o.type,x,y,r:norm((o.rot||0)-ROT[m]),w:o.w/100,d:.2,s:o.id}}).filter(o=>OUV[o.k]),...(vide?[]:(r.l.st||[]).filter(e=>ST[e.k]&&!e.k.startsWith('to_')&&inPoly(r.pts,e.x,e.y)).map(e=>{const[x,y]=c(e);return{id:uid(),k:e.k,x,y,r:norm((e.rot||0)-ROT[m]),w:e.w/100,d:e.d/100,s:e.id}}))];z.src=z.obj.map(o=>o.s);return z}
/* mur conseillé pour l'écran : plat, sans porte ni fenêtre, face à la plus grande longueur */
export function murConseille(r){let best=null;for(const m of Object.keys(versS)){const z=depuisPlan({},r,m,false),[a,b]=face(z),o=z.obj.filter(o=>estOuv(o)&&o.y<.1),tv=z.obj.some(o=>/_tv|meuble_tv/.test(o.k)&&o.y<.8),n=o.reduce((s,o)=>s+o.w*2,0)+(b-a<2?4:0)+Math.max(0,(b-a)-fond(z))*.8+(fond(z)<2.8?3:0)-(tv?2.5:0);if(!best||n<best.n-1e-6)best={m,n,o:o.length}}return best.m}
/* écrit la salle dans un niveau de plan : nouvelle pièce, ou mise à jour de celle dont elle vient */
export function versPlan(z,l,r,at={x:0,y:0}){const m=r?z.mur||'y0':'y0',b=r?bbox(r.pts):{x0:at.x,y0:at.y},P=(u,v)=>{const p=versP[m](b,u*100,v*100);return{x:Math.round(p.x),y:Math.round(p.y)}};if(!r){r={id:uid(),type:'cinema',name:'',pts:poly(z).map(p=>P(...p))};l.rooms.push(r);z.src=[]}
  const S=l.st||(l.st=[]),V=new Set(z.src||[]),G=new Set((z.obj||[]).map(o=>o.s));/* retiré ici : retiré du plan */l.openings=l.openings.filter(o=>!V.has(o.id)||G.has(o.id));l.st=S.filter(e=>!V.has(e.id)||G.has(e.id));
  for(const o of z.obj||[]){const p=P(o.x,o.y),rot=norm(o.r+ROT[m]);if(estOuv(o)){let q=l.openings.find(q=>q.id===o.s);if(!q){q={id:uid(),type:o.k.slice(2)};l.openings.push(q);o.s=q.id}Object.assign(q,p,{rot,w:Math.round(o.w*100)})}else{let e=l.st.find(e=>e.id===o.s);if(!e){e=neuf(o.k,l);l.st.push(e);o.s=e.id}Object.assign(e,p,{rot,w:Math.round(o.w*100),d:Math.round(o.d*100)})}}
  z.src=(z.obj||[]).map(o=>o.s);return r}
const neuf=(k,l)=>({id:uid(),...newSt(k,l)});

/* ---------- ce qui gêne ---------- */
const haut=o=>(o.h||ST[o.k]?.[5]||0)/100+(ST[o.k]?.[6]>0?ST[o.k][6]/100:0),coins=o=>{const c=Math.cos(o.r*Math.PI/180),s=Math.sin(o.r*Math.PI/180);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>({x:o.x+a*o.w/2*c-b*o.d/2*s,y:o.y+a*o.w/2*s+b*o.d/2*c}))};
export const siege=o=>/canape|fauteuil|sofa|angle|ottoman|pouf/.test(o.k)&&!estOuv(o);
export const nomObj=o=>estOuv(o)?OUV[o.k][0]:ST[o.k]?.[0]||'Objet';
const bas=s=>s[0].toLowerCase()+s.slice(1);
export function genes(z,g){const o=[],F=z.obj||[];if(!g)return o;for(const s of g.sp)if(s[3]==='s'&&Math.abs(s[2]-g.sy)<.55&&Math.abs(s[1]-g.cx)<z.seats*.35+.2)o.push([`Enceinte ${s[0]} contre une place`,'Avancez les places ou retirez-en une : une enceinte à moins de 30 cm couvre les autres.']);for(const q of F){const n=bas(nomObj(q));if(estOuv(q)){if(g.sw&&q.y<.12&&Math.abs(q.x-g.cx)<(q.w+g.sw)/2-.02)o.push([/fenetre|baie/.test(q.k)?`Fenêtre derrière l’écran`:`Porte derrière l’écran`,/fenetre|baie/.test(q.k)?'Prévoyez une toile qui descend devant et un rideau occultant, ou un autre mur.':'Elle ne s’ouvrira plus : choisissez un autre mur ou décalez l’écran.']);
      if(!/fenetre/.test(q.k))for(const s of g.sp)if(s[3]!=='h'&&Math.hypot(s[1]-q.x,s[2]-q.y)<q.w/2+.15)o.push([`Enceinte ${s[0]} devant : ${n}`,'Faites-la glisser à côté du passage, ou choisissez-la encastrée au plafond.']);if(!/fenetre/.test(q.k))for(const s of g.subs)if(Math.hypot(s[0]-q.x,s[1]-q.y)<q.w/2+.2)o.push([`Caisson devant : ${n}`,'Déplacez la porte ou le caisson.']);continue}
    if(siege(q)||/tapis/.test(q.k))continue;const h=haut(q),c=coins(q);if(g.sw&&h>1&&q.y<g.sy-.2){const t=q.y/g.sy;if(Math.abs(q.x-g.cx)<g.sw/2*(1-t)+Math.min(q.w,q.d)/2)o.push([`Écran caché par : ${n}`,'Ce meuble est plus haut que le regard : déplacez-le hors du champ de vision.'])}
    if(h>.9)for(const s of g.sp)if(s[3]!=='h'&&inPoly(c,s[1],s[2]))o.push([`Enceinte ${s[0]} dans : ${n}`,'Déplacez le meuble ou faites glisser l’enceinte.'])}
  return o}

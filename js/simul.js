/* Simulations de l'onglet Architecte : modèles simples, contrôlés par tests/simul.test.mjs. Aucune ne remplace une étude de structure ou d'incendie. */
import {S} from './store.js';import {area,dist,sum,center} from './util.js';import {rooms} from './logic.js';import {OUT,sides,roomAt,structs} from './plan.js';import {isStair} from './struct.js';
/* section rectangulaire b × h en cm, ou profilé {I cm4, W cm3, A cm2} */
export const rect=(b,h)=>({I:b*h**3/12,W:b*h*h/6,A:b*h});
export const IPE={'IPE 80':[80.1,20,7.64],'IPE 100':[171,34.2,10.3],'IPE 120':[318,53,13.2],'IPE 140':[541,77.3,16.4],'IPE 160':[869,109,20.1],'IPE 180':[1317,146,23.9],'IPE 200':[1943,194,28.5],'IPE 220':[2772,252,33.4],'IPE 240':[3892,324,39.1],'IPE 270':[5790,429,45.9],'IPE 300':[8356,557,53.8],'IPE 330':[11770,713,62.6],'IPE 360':[16270,904,72.7],'IPE 400':[23130,1160,84.5],'IPE 450':[33740,1500,98.8],'IPE 500':[48200,1930,116]};
/* poutre sur deux appuis : L m, q kN/m, P kN à a mètres du premier appui, E GPa. M en kN.m, sigma MPa, flèche mm */
export function poutre({L,q,P=0,a=L/2,E,I,W}){const EI=E*1e6*I*1e-8,b=L-a,Mx=x=>q*x*(L-x)/2+(x<=a?P*b*x/L:P*a*(L-x)/L),fx=x=>{const u=q*x*(L**3-2*L*x*x+x**3)/(24*EI),v=x<=a?P*b*x*(L*L-b*b-x*x)/(6*L*EI):P*a*(L-x)*(L*L-a*a-(L-x)**2)/(6*L*EI);return(u+v)*1000};let M=0,f=0;for(let i=0;i<=200;i++){const x=L*i/200;M=Math.max(M,Mx(x));f=Math.max(f,fx(x))}M=Math.max(M,Mx(a));return{M,f,s:M*1000/W,Ra:q*L/2+P*b/L,Rb:q*L/2+P*a/L,Mx,fx}}
/* charge ponctuelle au milieu qui atteint la contrainte ou la flèche limite */
export function charges({L,q,E,I,W,f,lim}){const Mr=f*W/1000,Ps=Math.max(0,(Mr-q*L*L/8)*4/L),EI=E*1e6*I*1e-8,f0=5*q*L**4/(384*EI),Pf=Math.max(0,(L/lim-f0)*48*EI/L**3);return{Ps,Pf,P:Math.min(Ps,Pf)}}
export const euler=(E,I,L,k=1)=>Math.PI**2*E*1e6*I*1e-8/(k*L)**2;
/* ---------- pièces reliées par les portes et les escaliers ---------- */
export function graphe(){const N=rooms(),id=new Map(N.map((r,i)=>[r.id,i])),E=N.map(()=>[]),out=[];const lien=(a,b,m,t)=>{E[a].push({v:b,m,t});E[b].push({v:a,m,t})};
  for(const l of S.p.levels)for(const o of l.openings){if(o.type==='fenetre')continue;const[a,b]=sides(l,o).map(p=>roomAt(l,...p)),A=a&&!OUT(a.type)?id.get(a.id):null,B=b&&!OUT(b.type)?id.get(b.id):null;if(A!=null&&B!=null){if(A!==B)lien(A,B,(dist(center(a.pts),o)+dist(center(b.pts),o))/100,'porte')}else{const x=A??B;if(x!=null&&l===S.p.levels[0])out.push({i:x,m:dist(center(N[x].pts),o)/100,o})}}
  S.p.levels.forEach((l,k)=>{const u=S.p.levels[k+1];if(u)for(const e of structs(l).filter(e=>isStair(e.k))){const a=roomAt(l,e.x,e.y),b=roomAt(u,e.x,e.y)||u.rooms.find(r=>r.type==='palier'||r.type==='entree');if(a&&b)lien(id.get(a.id),id.get(b.id),(e.ht||270)/100*2+4,'escalier')}});return{N,E,out}}
export function plusCourt(E,src,cout){const D=E.map(()=>Infinity),V=new Set();for(const[i,d]of src)D[i]=Math.min(D[i],d);for(;;){let u=-1;D.forEach((d,i)=>{if(!V.has(i)&&d<Infinity&&(u<0||d<D[u]))u=i});if(u<0)return D;V.add(u);for(const e of E[u]){const d=D[u]+cout(e,u);if(d<D[e.v])D[e.v]=d}}}
/* feu : minutes avant que la fumée gagne chaque pièce ; sortie : secondes, sans traverser une pièce déjà enfumée */
export function feu({i,porte,alerte,vit,ferme}){const g=graphe(),F=plusCourt(g.E,[[i,0]],e=>e.t==='escalier'?porte*.5:ferme?porte*4:porte),sec=(m,t)=>m/(t==='escalier'?vit*.6:vit);const R=g.N.map((r,k)=>{/* on part de la pièce k après l'alerte, chaque pièce doit être libre au passage */const T=g.E.map(()=>Infinity),V=new Set();T[k]=alerte;if(alerte/60>=F[k]&&k!==i)T[k]=Infinity;for(;;){let u=-1;T.forEach((d,j)=>{if(!V.has(j)&&d<Infinity&&(u<0||d<T[u]))u=j});if(u<0)break;V.add(u);for(const e of g.E[u]){const d=T[u]+sec(e.m,e.t);if(d/60<F[e.v]&&d<T[e.v])T[e.v]=d}}let s=Infinity;for(const o of g.out)s=Math.min(s,T[o.i]+o.m/vit);return{r,fumee:F[k],sortie:s}});return{R,g}}
/* mur de soutènement en L : H hauteur retenue m, B semelle m, e épaisseur m, phi angle du sol °, g masse volumique kN/m³, s surcharge kN/m² */
export function soutien({H,B,e,phi,g,s=0,eau=false}){const Ka=Math.tan((45-phi/2)*Math.PI/180)**2,P1=.5*Ka*(eau?g-10:g)*H*H,P2=Ka*s*H,P3=eau?.5*10*H*H:0,Mr=(P1+P3)*H/3+P2*H/2,Wm=25*e*H,Ws=25*e*B,b=Math.max(0,B*.7-e),Wt=g*b*H,V=Wm+Ws+Wt,Ms=Wm*(B*.3+e/2)+Ws*B/2+Wt*(B-b/2),P=P1+P2+P3,x=(Ms-Mr)/V,ex=Math.abs(B/2-x),q=x<=0?Infinity:ex<=B/6?V/B*(1+6*ex/B):2*V/(3*Math.max(.001,B/2-ex));return{P,Mr,Ms,V,ren:Ms/Mr,gli:V*Math.tan(phi*2/3*Math.PI/180)/P,q}}
/* console encastrée : L m, q kN/m, P kN au bout */
export const porteAFaux=({L,q,P=0,E,I,W})=>{const EI=E*1e6*I*1e-8,M=q*L*L/2+P*L;return{M,s:M*1000/W,f:(q*L**4/8+P*L**3/3)/EI*1000}};
/* vent : pression dynamique en N/m² */
export const vent=(kmh)=>.5*1.225*(kmh/3.6)**2;
/* refroidissement sans chauffage : heures pour passer sous une température. H W/K, C Wh/K */
export const refroidir=(T0,Te,H,C,h)=>Te+(T0-Te)*Math.exp(-h*H/C);
export const attente=(T0,Te,T1,H,C)=>T1<=Te?Infinity:T1>=T0?0:C/H*Math.log((T0-Te)/(T1-Te));
/* séisme : effort horizontal à la base, kN, et part de chaque niveau */
export function seisme({ag,sol,q,poids}){const m=sum(poids,x=>x.p),V=ag*sol*2.5/q*m/9.81*(poids.length>2?.85:1),d=sum(poids,x=>x.p*x.z)||1;return{V,F:poids.map(x=>({...x,F:V*x.p*x.z/d}))}}

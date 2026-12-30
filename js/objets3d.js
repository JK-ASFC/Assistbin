/* Volumes des équipements techniques : caméras, détecteurs, prises, tableau, clim, tuyauterie…
   Repère : y=0 contre le mur et y positif vers la pièce, z=0 à la hauteur de pose, x en largeur, en cm. */
import {F3} from './modeles.js';import {C} from './data/catalog.js';import {camSpec} from './plan.js';
const{B,D,EL,Q,TR,BOULE,TU,PN}=F3,BL='#f4f6f9',GR='#8d99ab',GC='#c3cad5',DK='#394559',IN='#20242b',NO='#10151f',CU='#b8733a',CR='#ffffff',LED='#4dd28a',RG='#c0392b',VE='#8fc3dd',IX='#cfd5dc';
const plaque=(n,in_)=>[Q(-4-(n-1)*3.6,0,4+(n-1)*3.6,1.1,1,-4,4,CR),...Array.from({length:n},(_,i)=>in_((i-(n-1)/2)*7.1)).flat()];
const socle=x=>[TU([x,.9,0],[x,1.5,0],2.1,'#e3e8ef',16),TU([x-.95,1.4,0],[x-.95,1.7,0],.35,IN,6),TU([x+.95,1.4,0],[x+.95,1.7,0],.35,IN,6),TU([x,1.4,.9],[x,2.2,.9],.3,IX,6)];
const boite=(w,h,p,c=CR,r=2)=>[Q(-w/2,0,w/2,p,r,-h/2,h/2,c)];
const dome=(r,c=CR)=>[TR(0,0,[[r,-1.5],[r,2]],c,20),TR(0,0,[[r*.2,-r*.6],[r*.62,-r*.42],[r*.8,-1.5]],c,20)];
const rob=z=>[TU([0,0,z],[0,7,z],1.2,IX),TU([0,6,z],[0,6,z-4],.9,IX),D(0,4,2.4,z+1,z+2.4,RG)];
const ventilo=(x,y,z,r)=>[TU([x,y,z],[x,y+1.2,z],r,DK,24),TU([x,y+1.2,z],[x,y+1.8,z],r*.22,GC,12),...[0,60,120].map(a=>TU([x-Math.cos(a*Math.PI/180)*r*.9,y+1.5,z-Math.sin(a*Math.PI/180)*r*.9],[x+Math.cos(a*Math.PI/180)*r*.9,y+1.5,z+Math.sin(a*Math.PI/180)*r*.9],.6,GR,5))];
const OB={
cam(i){const p=C[i.pid],f=p?.form||'',t=((i.tilt??15)*Math.PI/180),a=[Math.cos(t),-Math.sin(t)];if(/dome|tourelle|turret|ptz|pano|fish/i.test(f))return[TR(0,6,[[6.5,-1],[6.5,5]],CR,20),BOULE(0,6,-2,5,IN),TU([0,6+3*a[0],-2+3*a[1]],[0,6+5.4*a[0],-2+5.4*a[1]],1.7,'#2f5d8a',14)];const L=17,o=[0,7,0],q=[0,7+L*a[0],L*a[1]];return[TU([0,0,-3],[0,2,-3],4,CR,16),TU([0,2,-3],[0,8,0],1.3,GC),TU(o,q,3.6,CR,18),TU(q,[0,q[1]+1.2*a[0],q[2]+1.2*a[1]],3.4,IN,18),TU([0,q[1]+1.2*a[0],q[2]+1.2*a[1]],[0,q[1]+1.6*a[0],q[2]+1.6*a[1]],1.6,'#2f5d8a',14),PN(-4,4,4,L+7,4.2,4.2+(L+3)*a[1],.6,CR)]},
sonnette:()=>[...boite(5,13,2.4,IN,1),TU([0,2.3,3.5],[0,2.9,3.5],1.5,'#2f5d8a',14),TU([0,2.3,-3],[0,3,-3],1.6,LED,16)],
nvr:()=>[Q(-20,0,20,26,1,-3,3,IN),B(-16,26,-4,26.4,-1,1,DK),TU([12,26,0],[12,26.6,0],.8,LED,8)],
centrale:()=>[...boite(20,26,5,CR,2),B(-6,5,6,5.2,4,8,NO),TU([0,5,-6],[0,5.4,-6],1.2,LED,10)],
clavier:()=>[...boite(12,16,2,CR,1.5),B(-5,2,5,2.2,2.5,6.5,NO),...[0,1,2].flatMap(c=>[0,1,2,3].map(r=>B(-4+c*3,2,-2+c*3,2.3,-1-r*1.7,.2-r*1.7,GC)))],
ouverture:()=>[B(-4,0,-.4,1.4,-1,1,CR),B(.4,0,2.4,1.4,-1,1,CR)],
mouvement:()=>[Q(-3.2,0,3.2,4.5,1.6,-5.5,5.5,CR),Q(-2.3,3.6,2.3,5,1.4,-1,3.6,'#dfe5ed')],
mouvement_ext:()=>[Q(-4,0,4,7,2,-9,9,CR),Q(-3,6,3,8,1.4,-3,6,DK)],
sirene_int:()=>[...boite(12,12,4,CR,3),...[-2.4,-.8,.8,2.4].map(z=>B(-3.4,4,3.4,4.2,z-.3,z+.3,DK))],
sirene_ext:()=>[...boite(22,30,8,CR,3),B(-9,8,9,8.6,-13,-7,RG),...[2,4,6,8].map(z=>B(-6,8,6,8.3,z-.4,z+.4,DK))],
fumee:()=>[TR(0,0,[[4,-4.5],[5.6,-3],[6,0]],CR,22),D(2,0,.5,-4.8,-4.4,RG,0,8)],
eau:()=>[TR(0,0,[[4,0],[4,1.6],[3,2.4]],CR,20),D(0,0,.8,2.4,2.7,'#2f5d8a')],
bris:()=>[...boite(5,8,2,CR,1.5),TU([0,2,1],[0,2.3,1],1,DK,10)],
prise:i=>plaque(Math.min(4,Math.max(1,i.n||1)),socle),prise_spe:()=>plaque(1,socle),prise_co:()=>[...plaque(1,socle),TU([0,1.4,0],[0,6,0],2.7,CR,18),TU([0,6,1.6],[0,6.3,1.6],.4,LED,8)],
sortie32:()=>[...boite(9,9,1.6,CR,1),TU([0,1.6,0],[0,3,0],1.6,GR,12)],
lumiere:()=>[D(0,0,5,-1,0,CR),TU([0,0,-1],[0,0,-32],.35,IN,6),TR(0,0,[[15,-50],[4,-32]],'#efe6d2',22),BOULE(0,0,-45,4.4,'#fff1c4')],
applique:()=>[TU([0,0,0],[0,5,0],3,GC,14),TR(0,9,[[4,-9],[6,9]],'#fff1c4',18)],
inter:i=>plaque(Math.min(4,Math.max(1,i.n||1)),x=>[Q(x-2.2,1,x+2.2,1.7,.5,-2.2,2.2,'#eef2f7')]),
rj45:i=>plaque(Math.min(4,Math.max(1,i.n||1)),x=>[Q(x-2.2,1,x+2.2,1.5,.5,-2.2,2.2,'#eef2f7'),B(x-.9,1.4,x+.9,1.7,-.8,.7,IN)]),
volet:()=>[Q(-60,0,60,16,2,0,18,CR)],
vmc:()=>[Q(-19,-15,19,15,4,-20,0,GC),TU([19,0,-10],[34,0,-10],6,IX,16),TU([-19,0,-10],[-34,0,-10],6,IX,16),TU([0,15,-10],[0,26,-10],6,IX,16)],
chauffe_eau:()=>[TR(0,27,[[14,-78],[25,-74],[27,-66],[27,66],[24,74],[8,79]],CR,28),B(-7,52,7,55,-44,-30,GC),TU([-7,27,-88],[-7,27,-74],1.2,'#2f5d8a'),TU([7,27,-88],[7,27,-74],1.2,RG)],
radiateur:()=>[Q(-42,3,42,10,2,8,64,CR),B(-38,3.5,38,9.5,64,64.6,GC),B(26,10,38,10.4,54,61,NO),B(-30,0,-26,3,14,58,GC),B(26,0,30,3,14,58,GC)],
f_rad:()=>[...Array.from({length:14},(_,k)=>Q(-45+k*6.4,3,-45+k*6.4+5.6,12,2,0,60,CR)),TU([-45,7.5,3],[45,7.5,3],1.6,CR),TU([-45,7.5,56],[45,7.5,56],1.6,CR),TU([47,7.5,56],[53,7.5,56],2.6,CR,14),TU([-47,7.5,3],[-47,7.5,-15],.8,CU),TU([47,7.5,3],[47,7.5,-15],.8,CU)],
borne:()=>[...boite(26,40,13,CR,5),TU([0,13,8],[0,13.6,8],4,LED,20),TU([0,13,-8],[0,17,-8],3.4,IN,16),TU([0,16,-9],[0,18,-40],1.3,IN,8),TU([0,18,-40],[8,14,-70],1.3,IN,8)],
pac:()=>OB.f_ue(),f_ue:()=>[Q(-45,2,45,36,2,-24,46,BL),...ventilo(-12,36,11,27),B(24,36,43,36.4,-18,40,GC),B(-40,0,-32,38,-30,-24,DK),B(32,0,40,38,-30,-24,DK)],
f_ui:()=>[Q(-42,0,42,21,5,-14,15,CR),B(-38,19,38,21.6,-13,-9,GC),B(26,21,34,21.3,0,3,LED)],
portail:()=>[Q(-9,-9,9,9,3,-60,-34,DK),B(-7,9,7,9.4,-46,-40,OR_)],
machine:()=>[Q(-30,0,30,55,2,-90,10,'#4a7a8c'),B(-20,55,20,56,-20,0,NO),TU([22,55,-40],[22,57,-40],3,RG,14),B(-28,52,28,56,-86,-60,GC)],
hub:()=>[Q(-6,0,6,12,2,-2,2,IN),TU([0,12,0],[0,12.3,0],.6,LED,8)],
coordinateur:()=>[Q(-3,0,3,6,1.5,-1,1,CR),TU([2,3,1],[2,3,11],.5,IN,7)],
wifi:()=>[TR(0,0,[[9,-3.4],[10,-2],[10,0]],CR,28),TR(0,0,[[2,-3.8],[2.4,-3.4]],LED,14)],
temp:()=>[...boite(5,5,1.8,CR,1.4),B(-1.8,1.8,1.8,2,-1,1.4,'#cfe0d8')],presence:()=>[Q(-3.4,0,3.4,3.4,1.6,-3.4,3.4,CR),TU([0,3.4,0],[0,3.8,0],1.6,IN,14)],
relais:()=>[...boite(4.2,4.2,1.8,'#2f5d8a',.6)],volet_co:()=>plaque(1,x=>[Q(x-2.2,1,x+2.2,1.7,.4,.2,2.2,'#eef2f7'),Q(x-2.2,1,x+2.2,1.7,.4,-2.2,-.2,'#eef2f7')]),
ampoule:()=>[TU([0,0,10],[0,0,3],1.3,GC,12),BOULE(0,0,-1,3.4,'#fff1c4',4)],
vanne:()=>[TU([0,3,0],[0,10,0],2.6,CR,18),TU([0,10,0],[0,10.3,0],1.8,NO,14)],
compteur:()=>[...boite(7,9,6.5,CR,.6),B(-2.6,6.5,2.6,6.8,1,3,'#cfe0d8')],
serrure:()=>[...boite(5,12,3.4,IN,2),TU([0,3.4,0],[0,5,0],1.9,GC,18)],voix:()=>[TR(0,0,[[5,0],[6,4],[4.6,9]],'#7f8896',22),D(0,0,3.4,9,9.3,LED)],
f_arr:()=>[TU([0,5,-40],[0,5,0],1.4,CU),TR(0,5,[[4,0],[4,7]],'#2f5d8a',18),TU([0,5,7],[0,5,30],1.4,CU),B(-4,3.4,4,6.6,13,14.4,RG)],
f_van:()=>[TU([-10,4,0],[10,4,0],1.3,CU),TU([-2.6,4,0],[2.6,4,0],2.4,'#c9a24b',12),B(-.8,3,8,5,3,4.2,RG)],
f_nour:()=>[TU([-16,5,4],[16,5,4],1.8,'#c9a24b',12),TU([-16,5,-8],[16,5,-8],1.8,'#c9a24b',12),...[-12,-6,0,6,12].flatMap(x=>[TU([x,5,4],[x,5,-2],.9,RG),TU([x,5,-8],[x,5,-22],.8,'#2f5d8a'),TU([x,5,4],[x,9,4],1.2,RG,10)])],
f_col:()=>[Q(-36,0,36,11,1,-22,38,GC),...OB.f_nour().map(q=>q.v?{...q,v:q.v.map(p=>[p[0]*1.6,p[1]+6,p[2]+8])}:q)],
f_evier:()=>rob(2),f_lav:()=>rob(2),f_douche:()=>[TU([0,0,0],[0,5,0],2,IX),TU([-8,5,0],[8,5,0],2,IX,14),TU([0,5,0],[0,5,95],1,IX),TU([0,5,95],[0,30,97],1,IX),D(0,30,9,94,95.5,IX)],f_bain:()=>[TU([-8,5,0],[8,5,0],2.2,IX,14),TU([0,5,0],[0,15,-2],1.4,IX)],
f_wc:()=>[TU([0,0,0],[0,5,0],1,IX),TU([0,5,0],[0,5,12],.8,IX),D(0,5,1.6,-1,1,GC)],f_ll:()=>rob(2),f_lv:()=>rob(2),
f_ext:()=>[TU([0,0,0],[0,9,0],1.4,'#c9a24b'),TU([0,8,0],[0,10,-6],1.2,'#c9a24b'),TU([-3,6,3],[3,6,3],.8,RG)],
f_chute:()=>[TU([0,0,0],[0,0,250],5.5,GR,18),TR(0,0,[[7,118],[7,130]],GR,18)],
f_bou:()=>[TR(0,0,[[8,-2.5],[8.6,0]],CR,24),TR(0,0,[[5,-3.6],[5,-2.4]],GC,20)],f_ea:()=>[Q(-18,0,18,4,1,-2.5,2.5,CR),B(-15,4,15,4.3,-1.4,.6,DK)],
f_cuve:()=>[TR(0,0,[[70,-160],[90,-140],[90,-40],[70,-16],[24,-14],[24,2]],'#3f6b4f',26),D(0,0,27,2,6,DK)],
tableau:()=>{const S=[Q(-26,0,26,10,1.5,-42,42,CR)];for(let r=0;r<4;r++)for(let k=0;k<13;k++)S.push(B(-22+k*3.4,10,-19+k*3.4,11.4,27-r*18,36-r*18,k%6===0?'#dfe5ed':BL),B(-21+k*3.4,11.4,-20+k*3.4,12.6,30.5-r*18,33.5-r*18,k%6===0?'#2f5d8a':GC));return S},
baie:()=>{const S=[B(-30,0,-28,55,-50,50,IN),B(28,0,30,55,-50,50,IN),B(-30,0,30,55,48,50,IN),B(-30,0,30,55,-50,-48,IN),B(-30,0,30,2,-50,50,DK)];for(let u=0;u<9;u++){const z=38-u*9.5,c=['#e3e7ed','#2553c9',DK,IN,'#cfd5dc'][u%5];if(u===5)continue;S.push(B(-26,8,26,50,z,z+7,c));for(let k=0;k<12;k++)S.push(B(-22+k*3.2,50,-20+k*3.2,50.4,z+2,z+4.6,NO));S.push(TU([22,50,z+4],[22,50.6,z+4],.6,LED,7))}return S},
passage:()=>[TU([0,0,-100],[0,0,150],5,GR,16)]};
const OR_='#d9822b';
export const aModele=t=>t in OB;
/* éléments fixés au mur : leur dos doit toucher le parement */
export const MURAL=new Set('cam sonnette centrale clavier ouverture mouvement mouvement_ext sirene_int sirene_ext bris prise prise_spe sortie32 applique inter rj45 volet radiateur f_rad f_ui f_nour f_col f_arr f_ext borne tableau relais volet_co prise_co serrure chauffe_eau temp presence compteur f_ea f_lav f_evier f_douche f_bain f_wc f_ll f_lv f_van pac f_ue'.split(' '));
export function objet(i,H){const f=OB[i.type];if(!f)return null;const plafond=['lumiere','fumee','wifi','vmc','f_bou','ampoule'].includes(i.type),h=plafond?Math.min(H,Math.max(i.h||H,H>300?i.h||H:H)):Math.max(0,Math.min(i.h??0,H+60));let z=h;if(i.type==='f_ue'||i.type==='pac')z=Math.max(30,h);if(i.type==='chauffe_eau')z=Math.max(90,h);if(i.type==='radiateur'||i.type==='f_rad')z=Math.min(h,Math.max(8,h));if(i.type==='baie')z=Math.max(51,h);if(i.type==='portail'||i.type==='machine')z=Math.max(i.type==='machine'?90:60,h);if(i.type==='f_chute'||i.type==='passage')z=i.type==='passage'?100:0;if(i.type==='f_cuve')z=0;
  return f(i).map(q=>q.v?{...q,v:q.v.map(p=>[p[0],p[1],p[2]+z])}:{...q,z0:q.z0+z,z1:q.z1+z})}

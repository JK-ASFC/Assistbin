/* Calculs des fluides : eau, évacuations, eau chaude, chauffage, climatisation, ventilation, pluie.
   Fonctions pures, sans accès au plan ni à la page : elles sont contrôlées par tests/fluide.test.mjs. */
export const SRC={dtu:['NF DTU 60.11, valeurs reprises par le calepin Plomberie de la CAPEB','https://www.capeb.fr/www/capeb/media//herault/document/Calepin%20-%20plomberie.pdf'],
  ecs:['Arrêté du 23 juin 1978 modifié, article 36','https://aida.ineris.fr/reglementation/arrete-230678-relatif-installations-fixes-destinees-chauffage-a-lalimentation-eau'],
  sol:['Arrêté du 23 juin 1978 modifié, article 35-2','https://aida.ineris.fr/reglementation/arrete-230678-relatif-installations-fixes-destinees-chauffage-a-lalimentation-eau'],
  air:['Arrêté du 24 mars 1982 modifié','https://conseils.xpair.com/consulter_savoir_faire/ventilation-habitat-qualite-air/arrete-mars-1982-octobre-1983.htm'],
  pluie:['Arrêté du 12 juillet 2024','https://aida.ineris.fr/reglementation/arrete-120724-relatif-conditions-sanitaires-dutilisation-deaux-impropres-a'],
  phys:['Formule physique usuelle',''],exp:['Ordre de grandeur du métier, à confirmer','']};

/* ---------- eau ---------- */
/* appareil : nom, débit l/s, diamètre intérieur mini mm, eau chaude, évacuation (PVC extérieur mm ; 0 : aucune), hauteur de l'alimentation cm */
export const APP={evier:['Évier',.2,12,1,40,60],lav:['Lavabo',.2,10,1,40,60],douche:['Douche',.2,12,1,50,110],bain:['Baignoire',.33,13,1,50,70],wc:['WC',.12,10,0,100,20],ll:['Lave-linge',.2,10,0,40,75],lv:['Lave-vaisselle',.1,10,0,40,60],ext:['Robinet extérieur',.33,13,0,0,60]};
/* tubes : nom affiché, diamètre intérieur mm, prix du mètre */
export const TUBE={per:{n:'PER',L:[['12 × 1,1',9.8,.7],['16 × 1,5',13,.95],['20 × 1,9',16.2,1.5],['25 × 2,3',20.4,2.4],['32 × 2,9',26.2,4]]},multi:{n:'Multicouche',L:[['16 × 2',12,1.6],['20 × 2',16,2.4],['26 × 3',20,4],['32 × 3',26,6]]},cuivre:{n:'Cuivre',L:[['12 × 1',10,6],['14 × 1',12,7],['16 × 1',14,8],['18 × 1',16,9.5],['22 × 1',20,12],['28 × 1',26,16]]}};
export const RHO=1000,G=9.81;
export const visc=t=>1.79e-6/(1+.03368*t+.000221*t*t); // viscosité cinématique de l'eau, formule de Poiseuille
export const speed=(q,d)=>q/1000/(Math.PI*(d/1000)**2/4);
/* perte de charge en Pa par mètre : Darcy-Weisbach et Haaland */
export function loss(q,d,t=10,eps=.007){if(!(q>0))return 0;const v=speed(q,d),D=d/1000,Re=v*D/visc(t);const f=Re<2300?64/Re:(-1.8*Math.log10((eps/d/3.7)**1.11+6.9/Re))**-2;return f/D*RHO*v*v/2}
/* simultanéité : aucun abattement jusqu'à deux appareils, puis 0,8 / √(x − 1) */
export const simul=n=>n<3?1:Math.min(1,.8/Math.sqrt(n-1));
/* débit probable d'un tronçon, jamais sous le plus gros appareil */
export const flow=Q=>Q.length?Math.max(Math.max(...Q),Q.reduce((a,b)=>a+b,0)*simul(Q.length)):0;
/* plus petit tube qui respecte le diamètre mini, la vitesse et la perte admise */
export function tube(mat,q,dmin=0,{vmax=2,L=0,jmax=Infinity,t=10}={}){const T=TUBE[mat].L;for(const x of T)if(x[1]>=dmin-.25&&speed(q,x[1])<=vmax&&loss(q,x[1],t)*L*1.2<=jmax)return x;return T[T.length-1]}
/* pression restante en bar : p0 à l'arrivée, dz dénivelé en m, tronçons [[débit, diamètre, longueur]], 20 % de pertes singulières, Kv de l'appareil exclu */
export const press=(p0,dz,S,t=10)=>p0-RHO*G*dz/1e5-S.reduce((a,[q,d,l])=>a+loss(q,d,t)*l*1.2,0)/1e5;

/* ---------- évacuations ---------- */
export function evac(k,L,{pente=2,coudes=2}={}){const D=[32,40,50,63,75,90,100,110];let d=APP[k][4];if(k==='bain'&&L<=1)d=40;const base=d;let c=[];
  if(k!=='wc'&&L>5){const i=D.indexOf(d);d=D[Math.min(i+1,4)];c.push('Longue évacuation : un diamètre de plus et un té de dégorgement.')}
  const r={d,base,chute:L*pente,st:1,c};if(pente<1){r.st=0;c.push('Pente trop faible : 1 cm par mètre au minimum.')}if(pente>3&&k!=='wc')c.push('Pente forte : au-delà de 3 cm par mètre, l’eau file et laisse les dépôts.');if(L>10){r.st=0;c.push('Plus de 10 m : rapprochez l’appareil ou créez une autre chute.')}if(coudes>3){r.st=0;c.push('Trois coudes à 90° au plus : utilisez des coudes à 45°.')}if(k==='wc'&&L>3){r.st=Math.min(r.st,.5);c.push('WC à plus de 3 m de la chute : risque de bouchon.')}if(r.st===1&&L>5)r.st=.5;return r}

/* ---------- eau chaude ---------- */
export const ECS={douche:45,bain:120,vais:12,divers:8}; // litres à 40 °C par usage
export const need40=({pers=4,douches=1,bains=0,main=true})=>pers*(douches*ECS.douche+ECS.divers)+bains/7*ECS.bain+(main?ECS.vais*1.5:0);
/* volume utile d'un ballon stocké à ts, eau froide à tf ; 10 % du ballon n'est pas utilisable */
export const tank=(l40,ts=60,tf=12)=>l40*(40-tf)/(ts-tf)/.9;
export const TANKS=[30,50,80,100,150,200,250,300];
export const heatTime=(v,p,ts=60,tf=12)=>v*(ts-tf)*1.163/1000/p;
export const instant=(q,ts=40,tf=12)=>q*3.6*(ts-tf)*1.163; // kW pour q l/s

/* ---------- déperditions ---------- */
/* U en W/m².K : murs, fenêtres, toiture, sol, renouvellement d'air par heure */
export const ISO={a:['Avant 1974, rien d’isolé',[2.3,4.5,2.5,1.6,1]],b:['1974 à 1988',[1,3,.6,.9,.8]],c:['1989 à 2005',[.55,2.4,.3,.6,.7]],d:['2006 à 2012',[.36,1.8,.2,.35,.6]],e:['Depuis 2013',[.2,1.3,.12,.2,.5]],r:['Rénovée récemment',[.27,1.3,.15,.33,.5]]};
export const TBASE={'-5':'Littoral, −5 °C','-7':'Ouest et Sud, −7 °C','-10':'Centre et Nord, −10 °C','-15':'Est et montagne, −15 °C'};
/* g : {mur, vit, toit, sol en m², vol en m³} ; renvoie W et détail */
export function losses(g,u,ti,te){const dt=ti-te,H={mur:g.mur*u[0],vit:g.vit*u[1],toit:g.toit*u[2],sol:g.sol*u[3]*.6};const pont=.1*(H.mur+H.toit+H.sol),air=.34*u[4]*g.vol,h=H.mur+H.vit+H.toit+H.sol+pont+air;return{W:Math.max(0,h*dt),H:h,det:{...H,pont,air}}}
/* radiateur : puissance catalogue à ΔT 50 pour fournir P avec départ/retour donnés */
export const radCorr=(td,tr,ti,n=1.3)=>{const dt=(td+tr)/2-ti;return dt>0?(dt/50)**n:0};
export const rad50=(P,td,tr,ti)=>{const k=radCorr(td,tr,ti);return k?P/k:Infinity};
export const REG={'75/65':[75,65,'Ancienne chaudière'],'65/55':[65,55,'Chaudière à condensation'],'55/45':[55,45,'Pompe à chaleur, radiateurs'],'45/40':[45,40,'Pompe à chaleur, idéal'],'35/30':[35,30,'Plancher chauffant']};
/* débit d'eau de chauffage en l/h */
export const hflow=(P,dt)=>P/(1.163*dt);
/* plancher chauffant : émission q = 8,92 (Tsol − Tint)^1,1 */
export const floorQ=(ts,ti)=>ts>ti?8.92*(ts-ti)**1.1:0;
export const floorT=(q,ti)=>ti+(q/8.92)**(1/1.1);
export function floorHeat(A,P,ti,d=5,{max=100,tmax=28}={}){const q=A?P/A:0,ts=floorT(q,ti),qm=floorQ(tmax,ti),pas=q>70?10:q>45?15:20,tot=A*100/pas;let n=1;while(tot/n+2*d>max)n++;return{q,ts,ok:ts<=tmax,qm,pas,n,L:tot/n+2*d,tot:tot+2*d*n,app:Math.max(0,P-qm*A)}}

/* ---------- climatisation ---------- */
export const CLIM=[2,2.5,3.5,5,7.1];
/* g : surface, vitrage m² par exposition, murs m², toit m² ; W */
export const SUN={n:60,e:280,s:220,o:320,x:240};
export function cooling({A,vit={},store=true,mur=0,toit=0,pers=2,app=0,umur=.5,utoit=.3,dt=8}){const sol=Object.entries(vit).reduce((a,[k,v])=>a+v*(SUN[k]||SUN.x),0)*(store?.35:1),vitA=Object.values(vit).reduce((a,b)=>a+b,0);return sol+vitA*2*dt+mur*umur*dt+toit*utoit*(dt+12)+pers*110+A*5+app+A*2.5*.34*.5*dt}
export const climSize=W=>CLIM.find(x=>x*1000>=W)||Math.ceil(W/500)/2;

/* ---------- ventilation ---------- */
export function vmc(n){const i=Math.min(Math.max(1,n),7)-1;return{cuis:[75,90,105,120,135,135,135][i],cmin:[20,30,45,45,45,45,45][i],sdb:[15,15,30,30,30,30,30][i],eau:15,wc:[15,15,15,30,30,30,30][i],wcm:15,tot:[35,60,75,90,105,120,135][i],hyg:[10,10,15,20,25,30,35][i]}}
export const vair=(q,d)=>q/3600/(Math.PI*(d/1000)**2/4);
export const GAINE=[80,125,150,160,200];
export const gaine=(q,vmax=3)=>GAINE.find(d=>vair(q,d)<=vmax)||250;
/* perte en Pa : gaine souple (rugosité 1 mm si tendue), rigide 0,15 ; coude 90° ζ = 0,9 */
export function lossAir(q,d,L,{souple=true,coudes=2}={}){if(!(q>0))return 0;const v=vair(q,d),D=d/1000,Re=v*D/1.5e-5,e=souple?1.5:.15,f=(-1.8*Math.log10((e/d/3.7)**1.11+6.9/Re))**-2,dyn=.6*v*v;return(f*L/D+coudes*.9)*dyn}
/* bruit d'air à la bouche, estimation grossière en dB(A) */
export const airNoise=(v,d)=>Math.max(15,10+50*Math.log10(Math.max(.5,v))+10*Math.log10(d/80));

/* ---------- pluie ---------- */
export const TOIT={tuile:['Tuile ou ardoise',.9],metal:['Bac acier, zinc',.9],plat:['Toit plat gravillonné',.6],vert:['Toit végétalisé',.4]};
export const PUSE={wc:['WC',.024*365,'pers',1],ll:['Lave-linge',.012*365,'pers',1],sol:['Lavage des sols',.8,'fixe',1],jardin:['Arrosage du jardin',.06,'m2',0],voiture:['Lavage de voiture',2,'fixe',0]}; // m³ par an
export function rain({S=100,pl=750,toit='tuile',pers=4,jardin=100,use=['wc','jardin'],jours=21}){const rec=S*pl/1000*TOIT[toit][1]*.9,det=use.map(k=>[PUSE[k][0],PUSE[k][1]*(PUSE[k][2]==='pers'?pers:PUSE[k][2]==='m2'?jardin:1)]),bes=det.reduce((a,x)=>a+x[1],0),cuve=Math.min(rec,bes)*jours/365*1000;return{rec,bes,det,util:Math.min(rec,bes),cuve,taille:[300,500,1000,1500,2000,3000,4000,5000,7500,10000].find(x=>x>=cuve)||Math.ceil(cuve/5000)*5000}}
/* simulation au jour le jour avec un profil mensuel de pluie */
export const PLUIE=[70,58,55,55,63,52,50,50,58,75,78,80];
export function rainSim(V,o){const r=rain(o),tot=PLUIE.reduce((a,b)=>a+b,0),fix=o.use.filter(k=>k!=='jardin').reduce((a,k)=>a+PUSE[k][1]*(PUSE[k][2]==='pers'?o.pers:1),0)/365,jar=o.use.includes('jardin')?PUSE.jardin[1]*o.jardin/150:0;let v=V/2000,ok=0,bes=0,vide=0,perdu=0;const mois=[];
  for(let m=0;m<12;m++){let s=0;for(let d=0;d<30;d++){if(d%3===0){const a=r.rec*PLUIE[m]/tot/10;v+=a;if(v>V/1000){perdu+=v-V/1000;v=V/1000}}const b=fix+(m>3&&m<9?jar:0);bes+=b;const u=Math.min(v,b);ok+=u;if(u<b-1e-9)vide++;v-=u;s+=v}mois.push(s/30*1000)}return{couv:bes?ok/bes:0,vide,perdu,mois,util:ok}}

/* ---------- parois : isolation et humidité ---------- */
/* matériau : nom, λ, μ, prix m² pour 1 cm */
export const MATI={ba13:['Plaque de plâtre',.25,8,2.5],pare:['Pare-vapeur (Sd 18 m)',.4,18000,150],frein:['Frein-vapeur (Sd 5 m)',.4,5000,200],lv:['Laine de verre',.035,1,.8],lr:['Laine de roche',.036,1,1],bois:['Fibre de bois',.038,5,1.7],oua:['Ouate de cellulose',.039,2,.9],pse:['Polystyrène expansé',.032,40,.9],xps:['Polystyrène extrudé',.033,120,1.6],pu:['Polyuréthane',.022,60,2.2],air:['Lame d’air',.11,1,0],parp:['Parpaing creux',.95,10,0],briq:['Brique creuse',.35,10,0],bmono:['Brique monomur',.12,8,0],pier:['Pierre',1.7,50,0],beton:['Béton',2,100,0],osb:['OSB',.13,60,1.2],bmass:['Bois massif',.13,50,3],end:['Enduit ciment',1,25,0],chaux:['Enduit chaux',.7,12,0]};
export const psat=t=>t>=0?610.5*Math.exp(17.269*t/(237.3+t)):610.5*Math.exp(21.875*t/(265.5+t));
/* L : [[matériau, épaisseur cm]] de l'intérieur vers l'extérieur ; méthode de Glaser en régime permanent */
export function wall(L,{ti=20,te=-5,hi=50,he=85,rsi=.13,rse=.04}={}){const R=L.map(([m,e])=>e/100/MATI[m][1]),sd=L.map(([m,e])=>Math.max(.001,MATI[m][2]*(/^(pare|frein)$/.test(m)?.001:e/100))),Rt=rsi+rse+R.reduce((a,b)=>a+b,0),St=sd.reduce((a,b)=>a+b,0),pi=psat(ti)*hi/100,pe=psat(te)*he/100;let r=rsi,s=0;const P=[{T:ti-(ti-te)*r/Rt,p:pi}];L.forEach((_,i)=>{const n=4;for(let k=1;k<=n;k++){P.push({T:ti-(ti-te)*(r+R[i]*k/n)/Rt,p:pi-(pi-pe)*(s+sd[i]*k/n)/St,i})}r+=R[i];s+=sd[i]});P.forEach(x=>x.s=psat(x.T));const w=P.map((x,i)=>({...x,k:i})).filter(x=>x.p>x.s*1.001);return{R:Rt,U:1/Rt,P,cond:w.length>0,ou:w.length?w.sort((a,b)=>(b.p-b.s)-(a.p-a.s))[0]:null,Ts:P[0].T,moisi:P[0].T<ti-(ti-te)*.25||pi>psat(P[0].T)*.8}}

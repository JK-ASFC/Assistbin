/* Moteur de calcul basse tension : arborescence source > tableaux > départs.
   Méthode des impédances et tableaux de courants admissibles de la série NF C 15-100 / IEC 60364-5-52, valeurs simplifiées.
   Tout est en V, A, kW, kVA, m, mm², mΩ, kA. Aucun accès au projet ici sauf par blankBT(). */
const R3=Math.sqrt(3);
export const INS=[2,4,6,10,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3200,4000,5000,6300];
export const SEC=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300];
const PDC=[3,4.5,6,10,15,25,36,50,70,100,150];
/* courants admissibles cuivre à 30 °C (enterré 20 °C), colonnes de 1,5 à 300 mm² */
const c=s=>s.split(' ').map(Number);
const IZ={
A:{PVC3:c('13.5 18 24 31 42 56 73 89 108 136 164 188 216 245 286 328'),PVC2:c('14.5 19.5 26 34 46 61 80 99 119 151 182 210 240 273 321 367'),PR3:c('17 23 31 40 54 73 95 117 141 179 216 249 285 324 380 435'),PR2:c('19 26 35 45 61 81 106 131 158 200 241 278 318 362 424 486')},
B:{PVC3:c('15.5 21 28 36 50 68 89 110 134 171 207 239 262 296 346 394'),PVC2:c('17.5 24 32 41 57 76 101 125 151 192 232 269 300 341 400 458'),PR3:c('19.5 27 36 48 63 85 112 138 168 213 258 299 344 392 461 530'),PR2:c('23 31 42 54 75 100 133 164 198 253 306 354 393 449 528 603')},
C:{PVC3:c('17.5 24 32 41 57 76 96 119 144 184 223 259 299 341 403 464'),PVC2:c('19.5 27 36 48 63 85 112 138 168 213 258 299 344 392 461 530'),PR3:c('22 30 40 51 70 94 119 147 179 229 278 322 371 424 500 576'),PR2:c('24 33 45 58 80 107 138 171 209 269 328 382 441 506 599 693')},
E:{PVC3:c('18.5 25 34 43 60 80 101 126 153 196 238 276 319 364 430 497'),PVC2:c('22 30 40 51 70 94 119 147 179 229 278 322 371 424 500 576'),PR3:c('23 31 42 54 75 100 127 158 192 246 298 346 395 450 538 621'),PR2:c('26 36 49 63 86 115 149 185 225 289 352 410 473 542 641 741')},
F:{PVC3:c('18.5 25 34 43 60 80 112 138 168 213 258 299 344 392 461 530'),PVC2:c('22 30 40 51 70 94 127 158 192 246 298 346 395 450 538 621'),PR3:c('23 31 42 54 75 100 138 171 207 268 328 382 441 506 599 693'),PR2:c('26 36 49 63 86 115 161 200 242 310 377 437 504 575 679 783')},
D:{PVC3:c('18 24 30 38 50 64 82 98 116 143 169 192 217 243 280 316'),PVC2:c('22 29 38 47 63 81 104 125 148 183 216 246 278 312 361 408'),PR3:c('21 28 36 44 58 75 96 115 135 167 197 223 251 281 324 365'),PR2:c('25 33 43 53 71 91 116 139 164 203 239 271 306 343 395 446')}};
export const POSE={B:'Sous conduit, en apparent ou dans un mur maçonné',A:'Sous conduit dans une paroi isolante',C:'Câble fixé au mur ou au plafond',E:'Câble sur chemin de câbles perforé',F:'Câbles unipolaires sur chemin de câbles',D:'Enterré sous fourreau'};
const GRP_={bunch:[1,1,.8,.7,.65,.6,.57,.54,.52,.5],tray:[1,1,.88,.82,.77,.75,.73,.73,.72,.72],ground:[1,1,.85,.75,.7,.65,.6,.57,.54,.52]};
export const kTemp=(t,iso,pose)=>{const m=iso==='PR'?90:70,r=pose==='D'?20:30;return t>=m?.05:Math.sqrt((m-t)/(m-r))};
export const kGrp=(n,pose)=>{const L=GRP_['EF'.includes(pose)||pose==='C'?'tray':pose==='D'?'ground':'bunch'];n=Math.round(n)||1;return n<=9?L[n]:Math.max(.38,L[9]-.012*(n-9))};
export function izOf(S,{pose='B',iso='PVC',ame='Cu',ch=3,temp=30,grp=1,thd=0}){const i=SEC.indexOf(S);if(i<0)return 0;const t=(IZ[pose]||IZ.B)[(iso==='PR'?'PR':'PVC')+(ch===2?2:3)][i];return t*(ame==='Al'?.78:1)*kTemp(temp,iso,pose)*kGrp(grp,pose)*(thd>15&&ch===3?.84:1)}
export const RHO={Cu:18.51,Al:29.41},KC={Cu:{PVC:115,PR:143},Al:{PVC:76,PR:94}},LAM=.08;
/* courbes : seuils magnétiques haut et bas en multiples de In */
export const CURVE={B:[3,5],C:[5,10],D:[10,20],MA:[12,14.4]};
export const CEE=[16,32,63,125];
/* appareils et machines : [nom, groupe, P utile kW, cos phi, rendement, phases, ku, démarrage Id/In, protection conseillée] */
export const LOADS={
ecl:['Éclairage LED','Bâtiment',.2,.95,1,'1',1,1,'C'],pc:['Prises 16 A','Bâtiment',2,.9,1,'1',.4,1,'C'],four:['Four domestique','Bâtiment',3,1,1,'1',.8,1,'C'],plaque:['Plaque de cuisson','Bâtiment',7.2,1,1,'1',.6,1,'C'],plaque3:['Plaque de cuisson triphasée','Bâtiment',7.4,1,1,'3N',.6,1,'C'],ll:['Lave-linge ou lave-vaisselle','Bâtiment',2.2,.95,1,'1',.7,1,'C'],ce:['Chauffe-eau','Bâtiment',2.2,1,1,'1',1,1,'C'],rad:['Radiateur électrique','Bâtiment',1.5,1,1,'1',1,1,'C'],pac:['Pompe à chaleur','Bâtiment',3.5,.9,1,'1',.9,3,'C'],pac3:['Pompe à chaleur triphasée','Bâtiment',9,.9,1,'3N',.9,3,'C'],clim:['Climatisation','Bâtiment',2.5,.9,1,'1',.9,3,'C'],vmc:['VMC','Bâtiment',.1,.8,1,'1',1,3,'C'],
ve7:['Borne de recharge 7,4 kW','Recharge',7.4,1,1,'1',1,1,'C'],ve11:['Borne de recharge 11 kW','Recharge',11,1,1,'3N',1,1,'C'],ve22:['Borne de recharge 22 kW','Recharge',22,1,1,'3N',1,1,'C'],ve50:['Borne rapide 50 kW','Recharge',50,.98,.95,'3N',1,1,'C'],
info:['Baie informatique','Bureau',2,.95,1,'1',.8,1,'C'],copieur:['Copieur','Bureau',1.5,.9,1,'1',.5,1,'C'],asc:['Ascenseur','Bureau',7.5,.8,.88,'3',.5,2,'C'],
frigo:['Vitrine réfrigérée','Commerce',1.2,.75,1,'1',.8,4,'C'],cf:['Chambre froide','Commerce',4,.8,.85,'3',.8,6,'D'],four3:['Four professionnel','Commerce',18,1,1,'3N',.8,1,'C'],petrin:['Pétrin','Commerce',2.2,.8,.8,'3',.6,6,'D'],hotte:['Hotte aspirante','Commerce',1.5,.8,.78,'3',.8,6,'D'],lavepro:['Lave-vaisselle professionnel','Commerce',9,.95,1,'3N',.7,2,'C'],
tour:['Tour','Atelier',7.5,.83,.88,'3',.7,6,'D'],fraise:['Fraiseuse','Atelier',5.5,.83,.87,'3',.7,6,'D'],perceuse:['Perceuse à colonne','Atelier',1.5,.8,.78,'3',.5,6,'D'],scie:['Scie à ruban','Atelier',3,.82,.83,'3',.6,6,'D'],comp:['Compresseur','Atelier',11,.85,.9,'3',.8,6.5,'D'],pont:['Pont élévateur','Atelier',3,.8,.83,'3',.3,6,'D'],soud:['Poste à souder','Atelier',7,.7,.85,'3',.4,1.5,'C'],cnc:['Centre d’usinage','Atelier',22,.85,.9,'3N',.7,1.5,'C'],
mot:['Moteur','Industrie',15,.86,.91,'3',.8,7,'D'],pompe:['Pompe','Industrie',30,.86,.93,'3',.85,7,'D'],conv:['Convoyeur','Industrie',4,.82,.86,'3',.8,6,'D'],presse:['Presse','Industrie',37,.85,.93,'3',.7,7,'D'],pontr:['Pont roulant','Industrie',18.5,.84,.92,'3',.4,3,'D'],fourind:['Four industriel','Industrie',90,1,1,'3',.8,1,'C'],broyeur:['Broyeur','Industrie',110,.87,.95,'3',.8,6,'D'],vent:['Ventilateur industriel','Industrie',45,.87,.94,'3',.9,6.5,'D'],
libre:['Autre appareil','Autre',1,.9,1,'1',1,1,'C']};
export const START={direct:['Direct',1],ed:['Étoile-triangle',1/3],prog:['Démarreur progressif',.5],var:['Variateur de vitesse',.2]};
export const REG={TT:'TT, le réseau public',TNS:'TN-S, neutre et terre séparés',TNC:'TN-C, neutre et terre confondus',IT:'IT, neutre isolé'};
export const TARIF={mono:['Branchement jusqu’à 36 kVA, monophasé',12,1],tri:['Branchement jusqu’à 36 kVA, triphasé',36,3],bt250:['Branchement de 36 à 250 kVA',120,3],hta:['Poste de transformation privé',400,3],ge:['Groupe électrogène',100,3]};
export const blankBT=()=>({mode:1,type:'',src:{t:'mono',U:400,kva:9,reg:'TT',ra:50,ik:3,sk:500,ucc:4,L:15,S:0,iso:'PR',ame:'Cu',pose:'B',temp:30,du:0,xd:25},nodes:[]});
export const newNode=(id,p,k,o={})=>({id,p,k,name:'',load:'',n:1,P:1,cos:.9,eta:1,ph:k==='t'?'3N':'1',phs:'',ku:1,ks:k==='t'?.8:1,st:1,dem:'direct',L:15,S:0,np:0,iso:k==='t'?'PR':'PVC',ame:'Cu',pose:'B',temp:30,grp:1,thd:0,pr:'dj',cv:'C',In:0,Im:0,ddr:k==='t'?0:30,pdc:0,cat:'',off:0,note:'',...o});
export const fromLoad=(id,p,key,o={})=>{const l=LOADS[key]||LOADS.libre;return newNode(id,p,'c',{load:key,name:l[0],P:l[2],cos:l[3],eta:l[4],ph:l[5],ku:l[6],st:l[7],cv:l[8],ddr:l[7]>4||l[2]>15?300:30,cat:key==='ecl'?'ecl':/^ve\d/.test(key)?'ve':l[7]>2&&l[1]!=='Bâtiment'?'mot':'',...o})};
/* ---------- impédances ---------- */
export function source(s){const tri=s.t!=='mono',U=tri?(+s.U||400):400,V=tri?U/R3:230;let R=0,X=0,kva=s.kva;
  if(s.t==='hta'){const Zq=1.05*1.05*U*U/(s.sk*1000)/1,Zt=s.ucc/100*U*U/kva,Rt=Zt*(kva>=630?.2:.3);R=.1*Zq/1+Rt;X=.995*Zq+Math.sqrt(Math.max(0,Zt*Zt-Rt*Rt));}
  else if(s.t==='ge'){X=s.xd/100*U*U/kva;R=.1*X}
  else{const Z=1.05*V/Math.max(.2,s.ik);R=Z*.8;X=Z*.6}
  return{tri,U,V,R,X,kva,In:tri?kva*1000/(R3*U):kva*1000/V}}
const Rl=(S,L,am,np,hot)=>RHO[am]*(hot||1)*L/S/np,Xl=(L,np)=>LAM*L/np;
export const ik3=(e,src)=>1.05*src.V/Math.hypot(e.R,e.X);
/* ---------- calcul complet ---------- */
export function solve(bt){const src=source(bt.src),reg=bt.src.reg,N=bt.nodes.slice(0,2000),by=new Map(N.map(n=>[n.id,n])),kids=new Map([['',[]]]),R=new Map(),bad=[];
  for(const n of N){const p=n.p&&by.get(n.p)?.k==='t'&&n.p!==n.id?n.p:'';if(!kids.has(p))kids.set(p,[]);kids.get(p).push(n)}
  // une boucle dans l'arbre est ramenée à la racine
  const seen=new Set(),order=[];const walk=(id,d)=>{for(const n of kids.get(id)||[]){if(seen.has(n.id)||d>30)continue;seen.add(n.id);order.push([n,id,d]);walk(n.id,d+1)}};walk('',0);
  for(const n of N)if(!seen.has(n.id)){seen.add(n.id);order.push([n,'',0]);walk(n.id,1)}
  const ch=id=>order.filter(o=>o[1]===id).map(o=>o[0]),phOf=n=>src.tri?n.ph:'1';
  /* puissances, du bas vers le haut, phase par phase */
  const tot=[0,0,0];const pw=n=>{const r={P:[0,0,0],Q:[0,0,0],inst:0};R.set(n.id,r);if(n.off)return r;
    if(n.k==='c'){const p=n.P*n.n*n.ku/Math.max(.05,n.eta),t=Math.tan(Math.acos(Math.min(1,Math.max(.1,n.cos))));r.inst=n.P*n.n/Math.max(.05,n.eta);if(phOf(n)==='1'){let i=['L1','L2','L3'].indexOf(n.phs);if(!src.tri)i=0;r.i=i;r.p1=p;r.q1=p*t}else for(let k=0;k<3;k++){r.P[k]=p/3;r.Q[k]=p*t/3}}
    return r};
  order.forEach(([n])=>pw(n));
  /* phases automatiques : la plus grosse charge d'abord, sur la phase la moins chargée du tableau puis du projet */
  const up=n=>{const o=[];let q=order.find(x=>x[0]===n)?.[1],g=0;while(q&&g++<40){o.push(q);q=order.find(x=>x[0].id===q)?.[1]}return o},load={};const ld=k=>load[k]=load[k]||[0,0,0];
  const put=(n,r,i)=>{r.i=i;r.P[i]=r.p1;r.Q[i]=r.q1;for(const k of['',...up(n)])ld(k)[i]+=r.p1};
  for(const[n]of order)if(n.k==='c'){const r=R.get(n.id);if(r.p1===undefined)for(const k of['',...up(n)])for(let j=0;j<3;j++)ld(k)[j]+=r.P[j]}
  const mono=order.map(o=>o[0]).filter(n=>R.get(n.id).p1!==undefined);for(const n of mono)if(R.get(n.id).i>=0)put(n,R.get(n.id),R.get(n.id).i);
  /* un tableau alimenté en monophasé impose sa phase à ses départs */
  const mt=n=>up(n).map(id=>by.get(id)).filter(t=>t&&phOf(t)==='1').pop();
  for(const n of mono.filter(n=>!(R.get(n.id).i>=0)).sort((a,b)=>R.get(b.id).p1-R.get(a.id).p1)){const r=R.get(n.id),t=mt(n);let i;if(t){const f=['L1','L2','L3'].indexOf(t.phs);i=f>=0?f:R.get(t.id).i??ld('').indexOf(Math.min(...ld('')));R.get(t.id).i=i}else{const p=up(n)[0]||'',a=ld(p),b=ld('');i=[0,1,2].sort((x,y)=>a[x]-a[y]||b[x]-b[y])[0]}put(n,r,i)}
  const sumUp=id=>{const r={P:[0,0,0],Q:[0,0,0],inst:0};for(const n of ch(id)){const q=n.k==='t'?agg(n):R.get(n.id);for(let k=0;k<3;k++){r.P[k]+=q.P[k];r.Q[k]+=q.Q[k]}r.inst+=q.inst}return r};
  const agg=n=>{const s=sumUp(n.id),r=R.get(n.id);if(n.off){Object.assign(r,{P:[0,0,0],Q:[0,0,0],inst:0});return r}r.P=s.P.map(x=>x*n.ks);r.Q=s.Q.map(x=>x*n.ks);r.inst=s.inst;r.brut=s;return r};
  const root=sumUp(''),kg=bt.src.ks??1;root.P=root.P.map(x=>x*kg);root.Q=root.Q.map(x=>x*kg);
  const cur=(P,Q)=>P.map((p,k)=>Math.hypot(p,Q[k])*1000/src.V);
  /* calibre d'un départ, puis d'un tableau : au moins 1,6 fois son plus gros départ pour rester sélectif */
  const inOf=n=>{const r=R.get(n.id),Ib=Math.max(...cur(r.P,r.Q));if(n.In)return n.In;if(n.k==='c'){const need=Math.max(Ib,n.load==='pc'?0:Ib/Math.max(.01,n.ku)),m=n.load==='pc'?16:n.load==='ecl'?10:0;return Math.max(m,INS.find(x=>x>=need*.9999)||6300)}
    if(n.pr==='id')return[25,40,63,80,100,125].find(x=>x>=Math.max(40,Ib))||125;const first=(kids.get('')||[]).includes(n),dom=['mono','tri'].includes(bt.src.t),k=Math.max(0,...ch(n.id).filter(q=>!q.off).flatMap(q=>q.k==='t'&&q.pr==='id'?ch(q.id):[q]).map(inOf));if(first&&dom)return INS.find(x=>x>=src.In*.99)||63;
    const a=INS.find(x=>x>=Ib*.9999)||6300,b=INS.find(x=>x>=Math.max(Ib,k*1.6)*.9999)||6300,cap=INS.find(x=>x>=src.In)||6300;return Math.max(a,Math.min(b,cap))};
  /* descente : calibre, section, chute de tension, courts-circuits */
  const dw=['','maison','maison3','appart'].includes(bt.type);const lim=bt.src.t==='hta'||bt.src.t==='ge'?{ecl:6,fm:8}:{ecl:3,fm:5};
  const sp=Math.hypot(root.P.reduce((a,b)=>a+b),root.Q.reduce((a,b)=>a+b)),RI=cur(root.P,root.Q);
  const S0=bt.src.S||SEC.find(S=>izOf(S,{...bt.src,ch:src.tri?3:2})>=Math.min(src.In,izOf(300,{...bt.src,ch:3})))||300,np0=Math.max(1,Math.ceil(src.In/Math.max(1,izOf(S0,{...bt.src,ch:src.tri?3:2}))));
  const base={R:src.R+Rl(S0,bt.src.L,bt.src.ame,np0),X:src.X+Xl(bt.src.L,np0),Rh:src.R+Rl(S0,bt.src.L,bt.src.ame,np0,1.25),Xh:src.X+Xl(bt.src.L,np0),Rn:src.R*(src.tri?1:0)+Rl(S0,bt.src.L,bt.src.ame,np0,1.25),Xn:Xl(bt.src.L,np0),Rpe:Rl(S0,bt.src.L,bt.src.ame,np0,1.25),du:0,In:src.In,S:S0,np:np0};
  if(bt.src.t==='mono')Object.assign(base,{R:src.R,X:src.X,Rn:0});
  {const Ib=Math.max(...RI),co=root.P.reduce((a,b)=>a+b)/(sp||1),si=Math.sqrt(1-co*co);base.du=(src.tri?1:2)*(RHO[bt.src.ame]*1.25*bt.src.L/S0/np0*co+LAM*bt.src.L/np0*si)*Ib/1000/src.V*100}
  base.ik=src.tri?ik3(base,src):1.05*src.V/Math.hypot(base.R,base.X);
  const down=(id,E)=>{for(const n of ch(id)){const r=R.get(n.id),W=r.w=[],ph=phOf(n),tri=ph!=='1',co=(a=>a?r.P.reduce((x,y)=>x+y)/a:1)(Math.hypot(r.P.reduce((x,y)=>x+y),r.Q.reduce((x,y)=>x+y))),si=Math.sqrt(Math.max(0,1-co*co));r.co=co;r.tri=tri;r.id=n.id;
    const I=cur(r.P,r.Q);r.I=I;r.Ib=Math.max(...I);r.phN=tri?'L1 L2 L3':'L'+((r.i??0)+1);if(!src.tri)r.phN='L';r.up=E;
    r.Id=n.k==='c'?r.Ib/Math.max(.01,n.ku)*Math.max(1,n.st*(START[n.dem]||START.direct)[1]):0;r.Inom=n.k==='c'?r.Ib/Math.max(.01,n.ku):r.Ib;
    /* calibre */
    r.In=inOf(n);const id=n.pr==='id',Ip=id?E.In:r.In;if(r.In<r.Ib*.999)W.push([0,`Le calibre ${r.In} A est plus petit que le courant à fournir (${r.Ib.toFixed(1)} A).`,'In']);
    r.pr=id?E.pr:n.pr==='gG'?'gG':r.In>125?'mccb':'dj';const thdN=n.thd>33&&tri&&ph==='3N';
    const k3=r.pr==='gG'?(r.In<=10?1.31:r.In<=16?1.21:1.1):1,o={pose:n.pose,iso:n.iso,ame:n.ame,ch:tri?3:2,temp:n.temp,grp:n.grp,thd:ph==='3N'?n.thd:0};
    const minS=n.k==='t'?(['mono','tri'].includes(bt.src.t)?10:6):n.ame==='Al'?16:n.load==='ecl'||n.load==='vmc'?1.5:r.In<=16&&n.load!=='pc'?1.5:2.5,max=n.dmax||(n.load==='ecl'||n.cat==='ecl'?lim.ecl:lim.fm),cv=n.k==='t'&&n.cv==='C'&&!id&&ch(n.id).some(q=>q.cv==='D')&&E.ik*250>r.In*20?'D':n.cv,imM=r.pr==='dj'?CURVE[cv]?.[1]||10:0;r.cv=cv;r.lim=max;r.minS=minS;
    const at=(S,np)=>{const q={S,np,iz:izOf(S,o)*np};const rz=Rl(S,n.L,n.ame,np),xz=Xl(n.L,np),rh=rz*1.25;q.duS=(tri?1:2)*(rh*co+xz*si)*r.Ib/1000/src.V*100;q.du=E.du+q.duS;const Idd=Math.max(r.Ib,r.Id);q.duD=E.du+(tri?1:2)*(rh*.35+xz*.94)*Idd/1000/src.V*100;
      const Sn=q.Sn=ph==='3'?0:tri&&S>16&&n.thd<=15?SEC.find(x=>x>=Math.max(16,S/2))||S:S,Sp=q.Sp=S<=16?S:S<=35?16:SEC.find(x=>x>=S/2)||S;q.Snr=thdN?SEC[Math.min(SEC.length-1,SEC.indexOf(S)+2)]:Sn;
      q.e={R:E.R+rz,X:E.X+xz,Rh:E.Rh+rh,Xh:E.Xh+xz,Rn:E.Rn+(Sn?Rl(Sn,n.L,n.ame,np,1.25):1e6),Xn:E.Xn+xz,Rpe:E.Rpe+Rl(Sp,n.L,n.ame,np,1.25),du:q.du};
      q.ik=tri||src.tri&&E.tri3?1.05*src.V/Math.hypot(q.e.R,q.e.X):1.05*src.V/Math.hypot(q.e.R,q.e.X);if(!tri)q.ik=1.05*src.V/Math.hypot(q.e.R+(E.Rn+(Sn?Rl(Sn,n.L,n.ame,np):0))*.8,q.e.X+q.e.Xn);
      q.ikmin=ph==='3'?.95*src.V*R3/2/Math.hypot(q.e.Rh,q.e.Xh):.95*src.V/Math.hypot(q.e.Rh+q.e.Rn,q.e.Xh+q.e.Xn);q.if=.95*src.V/Math.hypot(q.e.Rh+q.e.Rpe,q.e.Xh+Xl(n.L,np)+E.Xn);if(reg==='IT')q.if=.95*src.V*(ph==='3'?R3:1)/(2*Math.hypot(q.e.Rh+q.e.Rpe,q.e.Xh+xz));
      return q};
    const im=id?E.Im:n.Im||(r.pr==='dj'?r.In*imM:r.pr==='mccb'?r.In*(n.k==='t'?5:n.st>4?12:8)*1.2:r.In*(r.In<=63?5.5:7));r.Im=im;
    r.t=r.pr==='mccb'?.05:.01;r.i2t=(E.ik*1000)**2*r.t;if(r.pr==='dj')r.i2t=Math.min(r.i2t,(Ip<=16?18e3:Ip<=32?32e3:Ip<=63?7e4:25e4)*Math.max(1,E.ik/3)**.6);if(r.pr==='gG')r.i2t=Math.min(r.i2t,Ip*Ip*110);const kk=(KC[n.ame]||KC.Cu)[n.iso]||115;
    const ok=q=>r.i2t<=(kk*q.S*q.np)**2&&q.iz>=k3*Ip*.9999&&q.du<=(n.k==='t'?Math.min(max,E.du+(max-E.du)*.5):max)+.001&&q.ikmin*1000>=im&&(!/TN|IT/.test(reg)||n.ddr>0||q.if*1000>=im);
    let q;if(n.S)q=at(n.S,n.np||1);else{outer:for(let np=n.np||1;np<=(n.np||6);np++)for(const S of SEC){if(S<minS||np>1&&S<95)continue;const t=at(S,np);if(ok(t)){q=t;break outer}}if(!q)q=at(300,n.np||6)}
    Object.assign(r,q);r.k3=k3;
    if(r.iz<k3*Ip*.9999)W.push([0,`Le câble de ${fs(r)} supporte ${r.iz.toFixed(0)} A, moins que la protection de ${Ip} A : il peut chauffer.`,'S']);
    if(r.du>max+.05)W.push([0,`Chute de tension de ${r.du.toFixed(1)} % : la limite est de ${max} %.`,'S']);
    if(n.st>1&&r.duD>15)W.push([2,`Au démarrage, la tension baisse de ${r.duD.toFixed(0)} % : utilisez un démarreur progressif ou un variateur.`,'dem']);
    if(r.ikmin*1000<im)W.push([0,`Un court-circuit au bout de la ligne (${(r.ikmin*1000).toFixed(0)} A) ne ferait pas déclencher tout de suite : seuil ${im.toFixed(0)} A.`,'S']);
    if(n.k==='c'&&n.In&&r.In>Math.max(20,r.Inom*2.5))W.push([2,`Calibre de ${r.In} A pour un appareil de ${r.Inom.toFixed(0)} A : la protection est trop grosse et le câble grossit pour rien.`,'gros']);
    /* longueur maximale protégée */
    r.Lmax=.8*src.V*(ph==='3'?R3/2:1)*r.S*r.np/(RHO[n.ame]*1.25*2*im)*1000;
    /* contrainte thermique */
    r.k2s2=(kk*r.S*r.np)**2;
    if(r.i2t>r.k2s2)W.push([0,`Le câble ne supporte pas l’échauffement d’un court-circuit (${E.ik.toFixed(1)} kA).`,'S']);
    r.pdcMin=PDC.find(x=>x>=E.ik)||150;r.pdc=id?E.pdc:n.pdc||r.pdcMin;if(r.pdc<E.ik)W.push([E.pdc>=E.ik?2:0,`Pouvoir de coupure de ${r.pdc} kA pour ${E.ik.toFixed(1)} kA présumés${E.pdc>=E.ik?' : possible seulement si le fabricant confirme la filiation avec l’appareil amont.':'.'}`,'pdc']);
    /* personnes */
    r.tmax=r.In<=32?(reg==='TT'?.2:.4):(reg==='TT'?1:5);
    if(reg==='TT'){const dd=n.ddr||E.ddr;if(!dd)W.push([0,'Régime TT : il faut un différentiel sur ce départ ou en amont.','ddr']);else if(bt.src.ra*dd/1000>50)W.push([0,`Terre de ${bt.src.ra} Ω trop élevée pour un différentiel de ${dd} mA : ${Math.floor(50000/dd)} Ω au plus.`,'ddr'])}
    else if(!n.ddr&&r.if*1000<im)W.push([0,`Défaut à la terre de ${(r.if*1000).toFixed(0)} A : la protection ne coupe pas à temps. Ajoutez un différentiel ou grossissez le câble.`,'ddr']);
    if(reg==='TNC'&&n.k==='c'&&r.S<10&&ph!=='3')W.push([2,'En TN-C, le conducteur commun fait 10 mm² au moins : passez en TN-S ici.','S']);
    const minD=n.ddr&&E.ddr&&E.ddr<=n.ddr;if(n.load&&(dw?['pc','ll','four','ecl','plaque','plaque3','ce','rad','vmc']:['pc']).includes(n.load)&&!(n.ddr&&n.ddr<=30)&&!(E.ddr&&E.ddr<=30))W.push([0,'Un différentiel de 30 mA est obligatoire pour ce circuit.','ddr']);
    if(/^ve\d/.test(n.load)&&!(n.ddr&&n.ddr<=30))W.push([0,'Chaque borne de recharge a son propre différentiel de 30 mA.','ddr']);
    if(n.load==='pc'&&(r.In>20||r.In>16&&r.S<2.5))W.push([0,'Prises 16 A : 20 A au plus, avec 2,5 mm².','In']);
    /* sélectivité avec l'amont */
    const u=id?null:E.n;if(u){const g=E.pr==='gG'&&r.pr==='gG';r.sel=g?(E.In/r.In>=1.6?1:0):E.In/r.In<1.25?0:E.Im>=1.2*im?(E.Im/1000>=E.ik?1:2):0;r.selI=E.Im/1000;if(r.sel===0)W.push([2,`Pas de sélectivité avec « ${u.name||'le tableau amont'} » : un défaut ici peut tout couper.`,'In']);if(minD&&n.ddr>=E.ddr)W.push([2,`Le différentiel amont (${E.ddr} mA) déclenchera en même temps que celui-ci : prévoyez un amont de ${n.ddr*3} mA temporisé.`,'ddr'])}else r.sel=1;
    if(n.thd>15&&ph==='3N')W.push([2,thdN?`Harmoniques : le neutre porte plus que les phases. Prévoyez ${String(r.Snr).replace('.',',')} mm² pour le neutre.`:'Harmoniques : le neutre a la même section que les phases.','thd']);
    if(ph!=='1'&&!src.tri)W.push([0,'Cet appareil demande du triphasé, votre arrivée est en monophasé.','ph']);
    if(n.off)r.w=[];
    if(n.k==='t'){if(!ch(n.id).length)W.push([2,'Ce tableau n’a aucun départ.','']);const m=Math.max(...I),a=I.reduce((x,y)=>x+y)/3;r.des=tri&&a>1?(m-a)/a*100:0;if(r.des>15&&m>25)W.push([2,`Phases déséquilibrées de ${r.des.toFixed(0)} %.`,'eq']);down(n.id,{...r.e,ik:r.ik,In:Ip,Im:im,pr:r.pr,pdc:r.pdc,ddr:n.ddr&&E.ddr?Math.min(n.ddr,E.ddr):n.ddr||E.ddr,n:id?E.n:n,tri3:tri})}
    r.loss=(tri?3:2)*Rl(r.S,n.L,n.ame,r.np,1.2)/1000*r.Ib*r.Ib}};
  down('',{...base,ik:base.ik,In:src.In,Im:src.In*8,pr:'mccb',pdc:bt.src.t==='mono'||bt.src.t==='tri'?Math.max(6,base.ik):PDC.find(x=>x>=base.ik)||150,ddr:reg==='TT'&&(bt.src.t==='mono'||bt.src.t==='tri')?500:0,n:null,tri3:src.tri});
  const w=[];if(sp>src.kva*1.001)w.push([0,`Il faut ${sp.toFixed(1)} kVA, votre source fournit ${src.kva} kVA.`,'kva']);if(!src.tri&&src.kva>12)w.push([2,'Au-dessus de 12 kVA, le distributeur impose en général le triphasé.','src']);const mi=RI.reduce((a,b)=>a+b)/3,des=src.tri&&mi>1?(Math.max(...RI)-mi)/mi*100:0;if(des>15)w.push([2,`Phases déséquilibrées de ${des.toFixed(0)} % à l’arrivée.`,'eq']);if(src.tri&&Math.max(...RI)>src.In*1.001&&sp<=src.kva)w.push([0,`La phase la plus chargée demande ${Math.max(...RI).toFixed(0)} A, la source en fournit ${src.In.toFixed(0)}.`,'eq']);
  const Pt=root.P.reduce((a,b)=>a+b),Qt=root.Q.reduce((a,b)=>a+b);
  return{src,R,order,ch,by,base,root:{P:Pt,Q:Qt,S:sp,cos:sp?Pt/sp:1,I:RI,inst:root.inst,des},w,lim}}
export const fs=r=>(r.np>1?r.np+' × ':'')+String(r.S).replace('.',',')+' mm²';
export const cableName=(n,r)=>{const a=n.ame==='Al'?'Al':'Cu',g=n.ph==='1'?3:n.ph==='3'?4:5,s=String(r.S).replace('.',',');return`${r.np>1?r.np+' × ':''}${n.iso==='PR'?'U-1000 '+(a==='Al'?'AR2V':'R2V'):'H07V-U/R'} ${r.S>=50&&n.iso==='PR'?`${n.ph==='1'?2:n.ph==='3'?3:4} × 1 × ${s} + PE ${String(r.Sp).replace('.',',')}`:`${g}G${s}`} mm²`};
/* temps de déclenchement en secondes pour un courant I : [rapide, lent] */
export function trip(r,I){const m=I/r.In;if(r.pr==='gG'){if(m<1.3)return[1e9,1e9];const t=Math.min(1e4,3600*Math.pow(1.6/m,8.2)+.004);return[t*.5,t*1.6]}const Im=r.Im/r.In,lo=r.pr==='dj'?Im*.5:Im/1.2*.8;if(m>=Im)return[.008,r.pr==='mccb'?.05:.02];const th=m<=1.13?1e9:Math.min(3600,42/(m*m-1.25));if(m>=lo)return[.008,Math.max(.02,th)];return[th*.35,th*1.3]}
/* prix estimés hors pose, HT */
export const pPrice=(n,r)=>{const p=n.ph==='1'?1:n.ph==='3'?2.4:3,I=r.In;let v=I<=32?9*p:I<=63?28*p:I<=125?70*p:I<=250?260*p/2:I<=630?650*p/2:2300*p/2;if(r.pdc>10&&I<=125)v*=1.8;if(n.ddr)v+=I<=40?45*(p>1?2:1):I<=125?160:420;return v};
export const cPrice=(n,r)=>{const g=n.ph==='1'?3:n.ph==='3'?4:5;return r.S*g*r.np*(n.ame==='Al'?.05:.16)+.6};
/* valeurs forcées qui créent une erreur : on les rend au calcul */
export function repair(bt){const L=[];for(let k=0;k<4;k++){const X=solve(bt);let ch=0;for(const[n]of X.order)for(const w of X.R.get(n.id).w){if(w[0]!==0&&!['eq','dem','gros'].includes(w[2]))continue;const f=w[2];if(f==='gros'&&n.In){n.In=0;ch++;L.push([n.name,'calibre rendu au calcul'])}else if(['S','In','pdc'].includes(f)&&(n[f]||f==='S'&&n.np)){L.push([n.name,{S:'section',In:'calibre',pdc:'pouvoir de coupure'}[f]+' rendu au calcul']);n[f]=0;if(f==='S')n.np=0;ch++}else if(f==='S'&&n.Im){n.Im=0;L.push([n.name,'seuil de déclenchement rendu au calcul']);ch++}else if(f==='ddr'&&(!n.ddr||n.ddr>30)&&/30 mA/.test(w[1])&&!/tempor/.test(w[1])){n.ddr=30;L.push([n.name,'différentiel de 30 mA ajouté']);ch++}else if(f==='ddr'&&!n.ddr){n.ddr=300;L.push([n.name,'différentiel de 300 mA ajouté']);ch++}else if(f==='ddr'&&/trop élevée/.test(w[1])&&n.ddr>30){n.ddr=n.ddr>100?100:30;L.push([n.name,`différentiel ramené à ${n.ddr} mA`]);ch++}else if(f==='dem'&&n.dem==='direct'){n.dem='prog';L.push([n.name,'démarreur progressif']);ch++}else if(f==='ph'){n.ph='1';L.push([n.name,'passé en monophasé']);ch++}else if(f==='S'&&n.cv==='D'&&n.st<5){n.cv='C';L.push([n.name,'courbe C au lieu de D']);ch++}else if(f==='eq'){for(const m of bt.nodes)if(m.phs&&m.ph==='1'){m.phs='';ch++}if(ch)L.push(['Toutes les phases','répartition automatique'])}}
    for(const w of X.w)if(w[2]==='eq'){let z=0;for(const m of bt.nodes)if(m.phs&&m.ph==='1'){m.phs='';z++}if(z){ch++;L.push(['Toutes les phases','répartition automatique'])}}else if(w[2]==='kva'){const s=bt.src,v=(s.t==='mono'?[3,6,9,12]:s.t==='tri'?[6,9,12,15,18,24,30,36]:s.t==='bt250'?[42,60,84,108,144,180,216,250]:[50,100,160,250,400,630,800,1000,1250,1600,2000,2500]).find(x=>x>=X.root.S*1.1);if(v&&v>s.kva){L.push(['Arrivée',`puissance portée de ${s.kva} à ${v} kVA`]);s.kva=v;ch++}else if(!v&&s.t!=='hta'&&s.t!=='ge'){const nx={mono:'tri',tri:'bt250',bt250:'hta'}[s.t];L.push(['Arrivée','passage à : '+TARIF[nx][0]]);s.t=nx;s.kva=TARIF[nx][1];if(nx==='tri')s.ik=Math.max(s.ik,4.5);if(nx==='bt250')s.ik=Math.max(s.ik,15);ch++}}
    if(!ch)break}return L}
/* modèles de départ */
export const TYPES={maison:['Maison','mono',9],maison3:['Grande maison en triphasé','tri',18],appart:['Appartement','mono',6],bureau:['Bureaux','tri',36],commerce:['Commerce ou restaurant','bt250',60],atelier:['Atelier ou garage','bt250',84],usine:['Usine','hta',630],chantier:['Chantier','bt250',42]};
export function build(type,uid){const T=TYPES[type],bt=blankBT();bt.type=type;Object.assign(bt.src,{t:T[1],kva:T[2]});if(T[1]==='tri')bt.src.ik=4.5;if(T[1]==='bt250'){bt.src.ik=15;bt.src.L=25}if(T[1]==='hta'){bt.src.reg='TNS';bt.src.L=10;bt.src.ucc=4}const N=bt.nodes,tri=T[1]!=='mono';
  const t=(p,name,o={})=>{const n=newNode(uid(),p,'t',{name,ph:tri?'3N':'1',...o});N.push(n);return n.id},c=(p,k,o)=>N.push(fromLoad(uid(),p,k,{L:12,...(/^ve\d/.test(k)?{ddr:30}:{}),...o})),c0=c,gen=T[1]==='bt250'?{ddr:1000}:{};
  const home=(p,big)=>{const c=(p,k,o)=>c0(p,k,{ddr:0,...o}),d=n=>t(p,'Différentiel '+n,{ddr:30,L:1,pr:'id',ks:.6,pose:'C'});const a=d(1),b=d(2);c(a,'ecl',{name:'Éclairage jour',P:.3});c(b,'ecl',{name:'Éclairage nuit',P:.2});c(a,'pc',{name:'Prises séjour'});c(b,'pc',{name:'Prises chambres'});c(a,'pc',{name:'Prises cuisine',P:3});c(b,tri&&big?'plaque3':'plaque');c(a,'four');c(b,'ll',{name:'Lave-linge'});c(a,'ll',{name:'Lave-vaisselle'});if(big){const e=d(3);c(e,'ce');c(e,'vmc');for(const r of['Séjour','Chambre 1','Chambre 2'])c(e,'rad',{name:'Radiateur '+r});c0(p,tri?'ve11':'ve7',{L:20})}};
  if(type==='maison'||type==='maison3'){bt.src.kva=type==='maison'?12:18;const m=t('','Tableau principal',{L:3,ks:.55});home(m,true);if(type==='maison3')c(m,'pac3',{L:18})}
  if(type==='appart'){const m=t('','Tableau principal',{L:3,ks:.6});home(m,false)}
  if(type==='bureau'){const m=t('','Tableau général',{ks:.7,...gen}),a=t(m,'Bureaux',{ddr:0,L:20,ks:.6}),b=t(m,'Local technique',{L:15});for(let i=1;i<4;i++){c(a,'ecl',{name:'Éclairage zone '+i,P:.8,L:25,ddr:300});c(a,'pc',{name:'Prises zone '+i,P:3,L:30})}c(b,'info');c(b,'clim',{P:5,ph:'3N',name:'Climatisation'});c(b,'vmc');c(m,'ve22',{L:35});c(m,'ce')}
  if(type==='commerce'){const m=t('','Tableau général',{ks:.7,...gen}),a=t(m,'Salle',{L:18,ks:.8}),b=t(m,'Cuisine et froid',{L:25,ks:.75});c(a,'ecl',{P:1.2,name:'Éclairage salle',ddr:300});c(a,'pc',{name:'Prises salle',P:3});c(a,'info',{name:'Caisse et réseau',P:1});c(a,'clim',{P:7,ph:'3N'});c(b,'four3');c(b,'lavepro');c(b,'hotte');c(b,'cf');c(b,'frigo',{n:2});c(b,'pc',{name:'Prises cuisine',P:3})}
  if(type==='atelier'){const m=t('','Tableau général',{ks:.65,...gen}),a=t(m,'Machines',{L:30,ks:.6,pose:'E'}),b=t(m,'Bureau et éclairage',{L:20});c(a,'comp',{L:25,pose:'E',iso:'PR'});c(a,'tour',{L:20,pose:'E',iso:'PR'});c(a,'fraise',{L:22,pose:'E',iso:'PR'});c(a,'pont',{n:1,L:18,pose:'E',iso:'PR'});c(a,'soud',{L:25,pose:'E',iso:'PR'});c(b,'ecl',{P:1.8,name:'Éclairage atelier',L:40,ddr:300});c(b,'pc',{P:3});c(b,'ce');c(m,'ve22',{L:30})}
  if(type==='usine'){const m=t('','Tableau général basse tension',{ks:.75,L:8,iso:'PR',pose:'F'}),a=t(m,'Atelier 1',{L:60,ks:.7,pose:'E'}),b=t(m,'Atelier 2',{L:85,ks:.7,pose:'E'}),d=t(m,'Services et bureaux',{L:45,ks:.7,pose:'E'}),o={pose:'E',iso:'PR',L:35};c(a,'presse',{...o,dem:'ed'});c(a,'pompe',o);c(a,'conv',{...o,n:3});c(a,'cnc',o);c(b,'broyeur',{...o,dem:'prog'});c(b,'vent',{...o,dem:'var'});c(b,'pontr',o);c(b,'fourind',{...o});c(d,'ecl',{P:6,ph:'3N',name:'Éclairage halls',L:70,pose:'E',iso:'PR',ddr:300});c(d,'pc',{P:3,n:2});c(d,'comp',{P:37,...o});c(d,'info',{P:3});c(d,'asc',o)}
  if(type==='chantier'){const m=t('','Armoire de chantier',{L:5,ks:.6,...gen}),o={pose:'C',iso:'PR',L:40};c(m,'libre',{name:'Grue',P:22,ph:'3',st:3,cos:.8,cv:'D',ddr:300,...o});c(m,'libre',{name:'Bétonnière',P:3,ph:'3',st:6,cos:.8,cv:'D',ddr:30,...o});c(m,'pc',{name:'Prises outillage',P:3,...o});c(m,'pc',{name:'Prises outillage 2',P:3,...o});c(m,'libre',{name:'Base vie',P:9,ph:'3N',cos:.95,...o})}
  return bt}

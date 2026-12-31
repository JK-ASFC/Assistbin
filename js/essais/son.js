/* Sons d'essai fabriqués par calcul, puis répartis entre les enceintes d'après leur vraie place dans la pièce.
   Tout est pur (ni page ni carte son) : le même mélange sert à l'écoute et au fichier WAV. */
export const SR=48000;
export const SONS={tour:['Tour des enceintes','Chaque enceinte à son tour, puis le caisson.'],film:['Scène de film','Pluie, voiture qui traverse, hélicoptère, explosion.'],helico:['Hélicoptère','Il tourne autour de vous, au-dessus si vous avez des enceintes hautes.'],voiture:['Voiture qui passe','De l’avant gauche à l’arrière droite.'],orage:['Pluie et orage','La pluie tombe de partout, le tonnerre roule vers l’arrière.'],voix:['Voix au centre','Une voix de synthèse et une ambiance : elle doit sortir de l’écran.'],boum:['Explosion','Le caisson, puis les débris qui passent au-dessus.']};
/* ordre et masque des canaux d'un fichier WAV (WAVE_FORMAT_EXTENSIBLE) */
const BIT={G:1,D:2,C:4,LFE:8,AG:0x10,AD:0x20,SG:0x200,SD:0x400,HAvG:0x1000,HAvD:0x4000,HArG:0x8000,HArD:0x20000,HG:0x1000,HD:0x4000};
export const canaux=noms=>[...noms,'LFE'].sort((a,b)=>BIT[a]-BIT[b]);
export const masque=ch=>ch.reduce((m,c)=>m|BIT[c],0);
/* générateurs, tous reproductibles */
const alea=s=>()=>{s=s*1664525+1013904223|0;return(s>>>0)/2147483648-1};
const vide=t=>new Float32Array(Math.round(t*SR));
const bruit=(t,g,f)=>{const o=vide(t),r=alea(g);let a=0,b=0;const k=1-Math.exp(-2*Math.PI*f[1]/SR),h=1-Math.exp(-2*Math.PI*f[0]/SR);for(let i=0;i<o.length;i++){a+=k*(r()-a);b+=h*(a-b);o[i]=a-b}return norme(o)};
const norme=(o,m=.9)=>{let p=1e-9;for(const v of o)p=Math.max(p,Math.abs(v));for(let i=0;i<o.length;i++)o[i]*=m/p;return o};
const env=(o,f)=>{for(let i=0;i<o.length;i++)o[i]*=f(i/SR);return o},bord=(t,T,a=.03)=>Math.max(0,Math.min(1,t/a,(T-t)/a));
const mele=(...L)=>{const o=new Float32Array(Math.max(...L.map(x=>x[0].length)));for(const[x,g]of L)for(let i=0;i<x.length;i++)o[i]+=x[i]*g;return o};
const moteur=(T,f)=>{const o=vide(T);let p=0;const r=alea(9);let n=0;for(let i=0;i<o.length;i++){p+=f(i/SR)/SR;n+=.25*(r()-n);let v=0;for(let h=1;h<9;h++)v+=Math.sin(2*Math.PI*p*h+h*h)/h**.8;o[i]=v*.3+n*.5}return norme(o)};
const pales=T=>{const n=bruit(T,3,[60,900]),b=vide(T);for(let i=0;i<b.length;i++){const u=i/SR*11%1;b[i]=n[i]*(.18+Math.exp(-u*7))+Math.sin(2*Math.PI*55*i/SR)*Math.exp(-u*9)*.5+Math.sin(2*Math.PI*620*i/SR)*.03}return norme(b)};
const parole=T=>{const o=vide(T),V=[[730,1090],[270,2290],[570,840],[530,1840],[300,870],[660,1720]],r=alea(5);let p=0,n=0;const y=[[0,0],[0,0]];for(let i=0;i<o.length;i++){const t=i/SR,s=Math.floor(t/.21),u=t/.21%1,mot=s%7!==6,f=112+18*Math.sin(t*2.1)-10*(t/1.47%1);p+=f/SR;n=r();const src=(p%1<.12?1:-.12)+(u<.16&&s%2?n*.5:0),[a,b]=V[s*5%6];let v=0;[a,b].forEach((F,k)=>{const R=Math.exp(-Math.PI*(70+k*40)/SR),c=2*R*Math.cos(2*Math.PI*F/SR),q=src*(1-R)+c*y[k][0]-R*R*y[k][1];y[k][1]=y[k][0];y[k][0]=q;v+=q*(k?.7:1)});o[i]=mot?v*Math.sin(Math.PI*Math.min(1,u*1.05))**.6:0}return norme(o)};
const choc=T=>env(mele([bruit(T,21,[20,300]),1],[bruit(T,22,[200,5000]),.5]),t=>Math.exp(-t*2.6)*Math.min(1,t*200));
const grave=(T,f0,d)=>{const o=vide(T);let p=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=(f0*Math.exp(-t*1.1)+24)/SR;o[i]=Math.sin(2*Math.PI*p)*Math.exp(-t*d)*Math.min(1,t*60)}return o};
const tonnerre=T=>env(bruit(T,31,[20,220]),t=>Math.min(1,t*6)*Math.exp(-t*.7)*(.6+.4*Math.sin(t*9)));
/* une source : signal, début, trajet(0 à 1) → direction [droite, avant, haut], volume, part envoyée au caisson */
const sc={
  helico:()=>[{s:env(pales(9),t=>bord(t,9,.8)),t:0,d:u=>[Math.sin(u*4*Math.PI),Math.cos(u*4*Math.PI),.9],g:.8,lfe:.35}],
  voiture:()=>[{s:env(moteur(6,t=>95*(1+.14*Math.tanh((3-t)*1.6))),t=>.08+Math.exp(-(((t-3)/1.3)**2))),t:0,d:u=>[-1+2*u,1.4-2.8*u,0],g:1,lfe:.25}],
  orage:()=>[{s:env(bruit(10,41,[900,9000]),t=>bord(t,10,.6)*.35),t:0,partout:1,g:.5},{s:tonnerre(5),t:1.2,d:u=>[-.6+u,1.2-2.6*u,.6],g:1,lfe:.9},{s:tonnerre(3.6),t:6.2,d:u=>[.8-u,-1+u*.6,.7],g:.8,lfe:.8}],
  voix:()=>[{s:parole(7.4),t:.4,d:()=>[0,1,0],g:.95},{s:env(bruit(8,43,[200,2500]),t=>bord(t,8,.6)*.2),t:0,partout:1,g:.22}],
  boum:()=>[{s:choc(2.6),t:.4,d:()=>[0,1,0],g:1,lfe:0},{s:grave(3,70,1.3),t:.4,lfe:1,g:0,d:()=>[0,1,0]},...[0,1,2,3,4,5,6].map(i=>({s:env(bruit(.35,50+i,[1500,8000]),t=>Math.exp(-t*14)),t:1.1+i*.34,d:()=>[Math.sin(i*2.3),1-i*.33,.8-i*.05],g:.55}))]};
sc.film=()=>[{s:env(bruit(13,41,[900,9000]),t=>bord(t,13,.8)*.35),t:0,partout:1,g:.35},...dec(sc.voiture(),.6),...dec(sc.helico(),4).map(x=>({...x,g:.7})),...dec(sc.boum(),10)];
const dec=(L,t)=>L.map(x=>({...x,t:x.t+t}));
/* part de chaque enceinte pour une direction : d'autant plus forte qu'elle est proche, à énergie constante */
export function gains(dir,V){const n=Math.hypot(...dir)||1,w=V.map(v=>((1+(v[0]*dir[0]+v[1]*dir[1]+v[2]*dir[2])/n)/2)**14),s=Math.sqrt(w.reduce((a,b)=>a+b*b,0))||1;return w.map(x=>x/s)}
/* E : [nom, direction vue de la place d'écoute] */
export function direction(g,q){const x=q[1]-g.cx,y=g.sy-q[2],z=q[3]==='h'?1.3:0,n=Math.hypot(x,y,z)||1;return[x/n,y/n,z/n]}
export function melange(nom,E){const ch=canaux(E.map(e=>e[0])),I=E.map(e=>ch.indexOf(e[0])),V=E.map(e=>e[1]),lf=ch.indexOf('LFE');let S;if(nom==='tour'){const o=['G','C','D','SD','AD','AG','SG','HAvG','HAvD','HArD','HArG','HG','HD'],L=[...E].sort((a,b)=>o.indexOf(a[0])-o.indexOf(b[0]));S=L.map((e,i)=>({s:env(bruit(.85,7,[250,4000]),t=>bord(t,.85,.04)*.8),t:i,seul:ch.indexOf(e[0]),nom:e[0],g:.7,d:()=>e[1]}));S.push({s:env(grave(1.4,45,.4),t=>bord(t,1.4,.1)),t:L.length,seul:lf,nom:'LFE',g:.9,d:()=>[0,1,0]})}else S=sc[nom]();
  const T=Math.max(...S.map(x=>x.t+x.s.length/SR))+.2,N=Math.round(T*SR),o=ch.map(()=>new Float32Array(N));
  for(const x of S){const a=Math.round(x.t*SR),n=x.s.length;if(x.seul!=null){for(let i=0;i<n;i++)o[x.seul][a+i]+=x.s[i]*x.g;continue}
    if(x.partout){/* la même pluie, décalée pour chaque enceinte : elle entoure au lieu de venir du milieu */I.forEach((c,j)=>{const dl=j*7919%n,k=x.g*(E[j][0]==='C'?.3:E[j][0][0]==='H'?1.3:.9);for(let i=0;i<n;i++){const t=i/SR;o[c][a+i]+=x.s[(i+dl)%n]*k*bord(t,n/SR,.3)}});continue}
    let G=gains(x.d(0),V);for(let b=0;b<n;b+=512){const H=gains(x.d(Math.min(1,(b+512)/n)),V),m=Math.min(512,n-b);for(let j=0;j<I.length;j++){if(G[j]<.002&&H[j]<.002)continue;const q=o[I[j]];for(let i=0;i<m;i++)q[a+b+i]+=x.s[b+i]*(G[j]+(H[j]-G[j])*i/512)*x.g}G=H}
    if(x.lfe){let y=0,q=0;const k=1-Math.exp(-2*Math.PI*110/SR);for(let i=0;i<n;i++){y+=k*(x.s[i]-y);q+=k*(y-q);o[lf][a+i]+=q*x.lfe*1.6}}}
  let p=0;for(const c of o)for(let i=0;i<N;i+=1)p=Math.max(p,Math.abs(c[i]));const k=p>.89?.89/p:1;if(k<1)for(const c of o)for(let i=0;i<N;i++)c[i]*=k;
  return{ch,o,T,S}}
/* niveau de chaque canal, vingt fois par seconde, pour l'animation */
export function niveaux(m){const P=SR/20;return m.o.map(c=>{const L=[];for(let i=0;i<c.length;i+=P){let s=0;for(let k=i;k<Math.min(c.length,i+P);k+=8)s+=c[k]*c[k];L.push(Math.sqrt(s*8/P))}return L})}
export function wav(m){const n=m.ch.length,N=m.o[0].length,b=new ArrayBuffer(68+N*n*2),v=new DataView(b),t=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};t(0,'RIFF');v.setUint32(4,60+N*n*2,true);t(8,'WAVEfmt ');v.setUint32(16,40,true);v.setUint16(20,0xfffe,true);v.setUint16(22,n,true);v.setUint32(24,SR,true);v.setUint32(28,SR*n*2,true);v.setUint16(32,n*2,true);v.setUint16(34,16,true);v.setUint16(36,22,true);v.setUint16(38,16,true);v.setUint32(40,masque(m.ch),true);[1,0,0,0,0,0,16,0,128,0,0,170,0,56,155,113].forEach((x,i)=>v.setUint8(44+i,x));t(60,'data');v.setUint32(64,N*n*2,true);const d=new Int16Array(b,68);for(let i=0,p=0;i<N;i++)for(let c=0;c<n;c++)d[p++]=Math.max(-1,Math.min(1,m.o[c][i]))*32767;return new Blob([b],{type:'audio/wav'})}

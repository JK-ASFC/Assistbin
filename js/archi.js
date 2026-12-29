/* Calculs de l'onglet Architecte, sans lien avec l'écran, contrôlés par tests/archi.test.mjs.
   Une règle n'est ici que si sa source a été lue ; le reste est une valeur saisie par l'utilisateur. */
import {area,segDist,inPoly,bbox,sum} from './util.js';
/* ---------- dégagements ---------- */
/* Code du travail, art. R4216-8 : bâtiments neufs, lieux de travail */
export function sortiesTravail(n){n=Math.max(0,Math.ceil(n));if(!n)return{s:0,up:0,t:'Aucun effectif'};if(n<20)return{s:1,up:1,t:'1 dégagement'};if(n<=50)return{s:1,acc:1,up:2,t:'1 dégagement et 1 accessoire, ou 1 seul de 2 unités si l’extérieur est à moins de 25 m et hors sous-sol'};if(n<=100)return{s:2,up:2,t:'2 dégagements, ou 1 et 1 accessoire'};if(n<=200)return{s:2,up:3,t:'2 dégagements'};const s=n<=500?2:2+Math.ceil((n-500)/500);return{s,up:Math.ceil(n/100)+1,t:s+' dégagements'}}
/* Règlement ERP, art. CO 38 */
export function sortiesERP(n){n=Math.max(0,Math.ceil(n));if(!n)return{s:0,up:0,t:'Aucun effectif'};if(n<20)return{s:1,up:1,t:'1 sortie de 0,90 m'};if(n<=50)return{s:1,up:2,t:'1 sortie de 1,40 m si l’extérieur est à 25 m au plus, sinon 2 sorties dont une de 0,90 m'};if(n<=100)return{s:2,up:2,t:'2 sorties de 0,90 m, ou 1 de 1,40 m et 1 accessoire'};if(n<=200)return{s:2,up:3,t:'1 sortie de 1,40 m et 1 de 0,90 m'};if(n<=300)return{s:2,up:4,t:'2 sorties de 1,40 m'};if(n<=500)return{s:2,up:Math.ceil(n/100)+1,t:'2 sorties'};const s=2+Math.ceil((n-500)/500);return{s,up:Math.ceil(n/100),t:s+' sorties'}}
/* largeur d'un dégagement selon ses unités de passage : 0,90 m, 1,40 m, puis 0,60 m par unité */
export const largeur=u=>u<=0?0:u===1?.9:u===2?1.4:u*.6;
export const unites=m=>m>=1.8?Math.floor(m/.6+1e-9):m>=1.4?2:m>=.9?1:0;
export const categorie=(pub,pers,seuil)=>pub<seuil?5:pub+pers>1500?1:pub+pers>700?2:pub+pers>300?3:4;
/* Code du travail, art. R4228-10 */
export const sanitaires=(h,f)=>({wcH:h?Math.ceil(h/20):0,ur:h?Math.ceil(h/20):0,wcF:f?Math.ceil(f/20)*2:0});
/* ---------- habitation ---------- */
/* arrêté du 31 janvier 1986, art. 3. et : étages au-dessus du rez-de-chaussée ; pb : plancher bas du logement le plus haut (m) ; d : distance porte palière, escalier (m) */
export function famille({col,et,pb,d,ech,bande,indep}){if(!col)return et<=0||et===1&&(!bande||indep)?'1':'2';if(pb>50)return'IGH';if(pb>28)return'4';if(et<=3)return'2';return et<=7&&d<=10&&ech?'3A':'3B'}
export const velos=L=>sum(L,x=>(+x.n||0)*((+x.p||0)<=2?1:2));
/* ---------- terrain : partie constructible, par quadrillage ---------- */
export function constructible(T,r){const b=bbox(T);if(!b)return{S:0,C:0};const S=area(T);if(r<=0)return{S,C:S};const k=Math.max(5,Math.sqrt(S*1e4/9000));let n=0;for(let x=b.x0+k/2;x<b.x1;x+=k)for(let y=b.y0+k/2;y<b.y1;y+=k)if(inPoly(T,x,y)&&bord(T,{x,y})>=r*100)n++;return{S,C:n*k*k/1e4}}
export const bord=(T,p)=>Math.min(...T.map((a,i)=>segDist(p,a,T[(i+1)%T.length]).d));
/* ---------- mission ---------- */
export const PHASES=[['esq','Esquisse',8,4],['aps','Avant-projet sommaire',9,4],['apd','Avant-projet définitif',14,6],['pc','Dossier de permis',9,3],['pro','Projet et cahier des charges',18,6],['act','Consultation des entreprises',8,5],['det','Suivi du chantier',28,40],['aor','Réception',6,4]];
export function dates(d0,L){let t=+new Date(d0+'T12:00:00Z');return L.map(([k,n,w])=>{const a=new Date(t);t+=Math.max(0,+w||0)*7*864e5;return{k,n,w,a:a.toISOString().slice(0,10),b:new Date(t).toISOString().slice(0,10)}})}
export const plusAns=(d,n)=>{const x=new Date(d+'T12:00:00Z');if(isNaN(x))return'';const m=x.getUTCMonth();x.setUTCFullYear(x.getUTCFullYear()+n);if(x.getUTCMonth()!==m)x.setUTCDate(0);return x.toISOString().slice(0,10)};
/* situation de travaux : montants hors taxes, avancement cumulé, retenue sur le TTC */
export function situation(L,{tva,ret}){return L.map(x=>{const m=(+x.m||0)+(+x.a||0),f=m*Math.min(100,Math.max(0,+x.p||0))/100,ttc=f*(1+tva/100),g=ttc*Math.min(5,Math.max(0,ret))/100;return{n:x.n,m,f,ttc,g,net:ttc-g-(+x.v||0)}})}
/* largeur d'une pièce : plus grand cercle qui y tient, en m */
export function cercle(P){const b=bbox(P),k=Math.max(6,Math.max(b.x1-b.x0,b.y1-b.y0)/70);let m=0;for(let x=b.x0+k/2;x<b.x1;x+=k)for(let y=b.y0+k/2;y<b.y1;y+=k)if(inPoly(P,x,y)){const d=bord(P,{x,y});if(d>m)m=d}return m*2/100}

/* Caméras saisies par l'utilisateur : ajoutées au catalogue, jamais retirées pendant la visite */
import {S} from './store.js';import {C,CAT} from './data/catalog.js';import {slug,clamp} from './util.js';
const n=(v,d,a,b)=>clamp(Number.isFinite(+v)&&v!==''&&v!=null?+v:d,a,b),t=(s,d)=>(String(s??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,60)||d);
S.custom=p=>{const L=p?.tools?.perso?.l;if(!Array.isArray(L))return;for(const x of L.slice(0,60)){if(!x||typeof x!=='object'||!x.b&&!x.n)continue;const b=t(x.b,'Sans marque'),m=t(x.n,'Modèle'),id='cam-perso-'+slug(b+' '+m).slice(0,60);if(id==='cam-perso-')continue;
  const mp=n(x.mp,4,.3,60),res=Math.round(n(x.res,Math.sqrt(mp*1e6*16/9),320,16000)),fov=Math.round(n(x.fov,90,5,360)),ir=n(x.ir,20,0,300),w=n(x.w,6,0,100),o={trade:'video',type:'cam',id,b,n:m,price:n(x.price,0,0,1e5),tier:2,form:['bullet','dome','ptz','int'].includes(x.form)?x.form:'bullet',res,mp,fov,ir,w,poe:x.poe?1:0,pow:x.poe?'PoE':'Secteur',ip:'à vérifier',perso:1,specs:[`${mp} Mpx`,`Champ ${fov}°`,`Nuit ${ir} m`,x.poe?'PoE':'Secteur']};
  if(C[id])Object.assign(C[id],o);else{C[id]=o;CAT.push(o)}}};

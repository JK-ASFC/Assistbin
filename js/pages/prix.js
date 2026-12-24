/* Prix datés : d'où vient chaque prix, de quand il date, et où le vérifier. */
import {$,esc,eur,modal,toast,ic} from '../util.js';import {S,changed} from '../store.js';import {setPrice,priceInfo} from '../logic.js';
const Q=encodeURIComponent;
export const SHOPS=[['Google Shopping',n=>`https://www.google.com/search?tbm=shop&hl=fr&gl=fr&q=${Q(n)}`],['idealo',n=>`https://www.idealo.fr/prechcat.html?q=${Q(n)}`],['leDénicheur',n=>`https://ledenicheur.fr/search?search=${Q(n)}`],['Amazon',n=>`https://www.amazon.fr/s?k=${Q(n)}`]];
export const LINK=/^https:\/\/[^\s<>"'`\\]{4,400}$/;
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return'lien'}};
export const stamp=k=>{const i=priceInfo(k),l=S.p.plink[k];return`<small class="pst ${i.old?'old':''}">${i.own?'Votre prix, '+i.txt:'Indicatif, '+i.txt}${i.old?', à revérifier':''}${l&&LINK.test(l)?`, <a href="${esc(l)}" target="_blank" rel="noopener noreferrer">${esc(host(l))}</a>`:''}</small>`};
/* L : lignes {k,name,pn} ; ouvre la ligne i et permet d'enchaîner */
export function priceDialog(L,i=0,done=()=>{}){const d=modal('<div class="pd"></div>','sm'),el=$('.pd',d);
  const draw=()=>{const x=L[i],p=priceInfo(x.k),n=x.name.replace(/\(.*?\)/g,'').trim();el.innerHTML=`<h2>${esc(x.name)}</h2><p class="mut">${x.nop?'Aucun prix pour l’instant.':(p.own?'Votre prix du ':'Prix indicatif de ')+p.txt+' : '+eur(x.pn??x.pu)+'.'}</p><h3>Voir le prix du jour</h3><div class="row shops">${SHOPS.map(s=>`<a class="btn sm" href="${s[1](n)}" target="_blank" rel="noopener noreferrer">${s[0]}</a>`).join('')}</div>
    <form><label class="fld">Prix trouvé, TTC (€) <input name="p" type="number" min="0" step="0.01" value="${x.nop?'':+(x.pn??x.pu).toFixed(2)}"></label><label class="fld">Lien du marchand <input name="l" type="url" placeholder="https://…" value="${esc(S.p.plink[x.k]||'')}" maxlength="400"></label><div class="row end">${p.own?'<button type="button" class="btn" data-z>Reprendre le prix indicatif</button>':''}<button class="btn pri">${i<L.length-1?'Enregistrer et passer au suivant':'Enregistrer'}</button></div></form><p class="mut">${L.length>1?`Ligne ${i+1} sur ${L.length}. La date du jour est notée avec le prix.`:'La date du jour est notée avec le prix.'}</p>`;
    $('form',el).onsubmit=e=>{e.preventDefault();const f=e.target.elements,l=f.l.value.trim();if(l&&!LINK.test(l))return toast('Le lien doit commencer par https://');if(f.p.value==='')return toast('Saisissez un prix.');setPrice(x.k,f.p.value);if(l)S.p.plink[x.k]=l;else delete S.p.plink[x.k];next()};
    const z=$('[data-z]',el);if(z)z.onclick=()=>{setPrice(x.k,'');delete S.p.plink[x.k];next()}};
  const next=()=>{changed();done();if(++i<L.length)draw();else{d.close();toast('Prix enregistrés.')}};draw()}

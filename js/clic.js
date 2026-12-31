/* Menu du clic droit sur les plans, à la place de celui du navigateur. Au doigt : appui long.
   clic(surface, e => ({t:titre, L:[{n:nom, i:icône, f:action, dan, on, L:sous-menu}|null (trait)]})) */
import {$,$$,esc,ic} from './util.js';
let ouvert=null;
export const fermer=()=>{const f=ouvert;ouvert=null;f?.()};
/* enlève les vides, les traits en double et ceux des bords */
const propre=L=>{const T=L.filter(q=>q!==undefined&&q!==false&&q!=='').filter((q,i,A)=>q||i&&A[i-1]);while(T.length&&!T[T.length-1])T.pop();return T};
export function menu(x,y,{t='',L}){fermer();
  const avant=document.activeElement,d=document.createElement('div'),pile=[{t,L:propre(L)}];d.className='cmenu';d.setAttribute('role','menu');
  const place=()=>{const r=d.getBoundingClientRect();d.style.left=Math.max(6,Math.min(x,innerWidth-r.width-6))+'px';d.style.top=Math.max(6,Math.min(y,innerHeight-r.height-6))+'px'};
  const ligne=(q,i)=>{if(!q)return'<hr>';const im=q.on?ic('check',17):q.svg||(q.i?ic(q.i,17):'<i></i>');return`<button role="${q.on==null?'menuitem':'menuitemcheckbox'}"${q.on==null?'':` aria-checked="${!!q.on}"`} class="${q.dan?'dan':''}" data-i="${i}">${im}<span>${esc(q.n)}</span>${q.L?'<em aria-hidden="true">›</em>':''}</button>`};
  const draw=()=>{const m=pile[pile.length-1];d.setAttribute('aria-label',m.t||'Options');d.innerHTML=(pile.length>1?`<button role="menuitem" class="ret" data-r><i>‹</i><span>${esc(m.t)}</span></button>`:m.t?`<b class="ct">${esc(m.t)}</b>`:'')+m.L.map(ligne).join('');place();$('button:not(.ret)',d)?.focus({preventScroll:true})};
  /* après un appui long, le doigt qui se lève ne choisit rien : il faut un nouvel appui dans le menu */
  let appui=false;d.addEventListener('pointerdown',()=>{appui=true});
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||e.detail&&!appui)return;if(b.dataset.r!=null){pile.pop();return draw()}const q=pile[pile.length-1].L[+b.dataset.i];if(q.L){pile.push({t:q.n,L:propre(q.L)});return draw()}fermer();q.f?.()});
  d.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
  d.addEventListener('keydown',e=>{const B=$$('button',d),i=B.indexOf(document.activeElement),k=e.key;e.stopPropagation();
    if(k==='Escape'||k==='Tab'){e.preventDefault();fermer();avant?.focus?.({preventScroll:true})}
    else if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();B[(i+(k==='ArrowDown'?1:-1)+B.length)%B.length].focus()}
    else if(k==='ArrowRight'&&B[i]?.querySelector('em')){e.preventDefault();B[i].click()}
    else if(k==='ArrowLeft'&&pile.length>1){pile.pop();draw()}});
  const hors=e=>{if(!d.contains(e.target))fermer()};
  ($$('dialog[open]').pop()||document.body).append(d);draw();
  addEventListener('pointerdown',hors,true);addEventListener('wheel',hors,true);addEventListener('resize',fermer);addEventListener('hashchange',fermer);
  ouvert=()=>{removeEventListener('pointerdown',hors,true);removeEventListener('wheel',hors,true);removeEventListener('resize',fermer);removeEventListener('hashchange',fermer);d.remove()};return d}
export function clic(el,fait){let t=0,x0=0,y0=0,der=0,pid=null;
  const va=e=>{const m=fait(e);if(!m?.L?.length)return false;
    /* le geste en cours s'arrête : sans cela le plan croirait à un déplacement */
    if(pid!=null)try{el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:pid}))}catch{}
    menu(e.clientX,e.clientY,m);return true};
  el.addEventListener('contextmenu',e=>{if(e.target.closest?.('input,textarea,select,a[href]'))return;clearTimeout(t);const dejaVu=Date.now()-der<700;if(!dejaVu&&!va(e)&&!e.target.closest?.('svg,canvas,.cvs,.cv'))return;e.preventDefault();e.stopPropagation()});
  /* certains téléphones n'envoient pas l'évènement : on compte l'appui long */
  el.addEventListener('pointerdown',e=>{clearTimeout(t);pid=e.pointerId;if(e.pointerType!=='touch'||!e.isPrimary)return;x0=e.clientX;y0=e.clientY;const q={target:e.target,clientX:x0,clientY:y0};t=setTimeout(()=>{der=Date.now();if(va(q))navigator.vibrate?.(12)},620)});
  el.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)>9)clearTimeout(t)});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{clearTimeout(t);pid=null})}
/* reprend les boutons déjà affichés à l'écran : le menu propose ainsi ce que propose l'onglet */
export function boutons(racine,sel,sauf=null){const vus=new Set(),nom=b=>(b.textContent.trim()||b.getAttribute('aria-label')||'').replace(/\s+/g,' ');
  return $$(sel,racine).filter(b=>!b.disabled&&!b.hidden).map(b=>{const n=nom(b);if(!n||n.length>60||sauf?.test(n)||vus.has(n))return null;vus.add(n);const p=b.getAttribute('aria-pressed'),s=$('svg.ic',b);
    return{n,svg:s?s.outerHTML:'',dan:b.classList.contains('dan'),...(p!=null?{on:p==='true'}:{}),f:()=>(b.isConnected?b:$$(sel,racine).find(q=>nom(q)===n))?.click()}}).filter(Boolean)}

export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uid=()=>Math.random().toString(36).slice(2,9);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const eur=n=>(Math.abs(n)<10&&n%1?(+n).toFixed(2).replace('.',','):(Math.round(n)||0).toLocaleString('fr-FR'))+' €';
export const num=(n,d=1)=>(+n||0).toLocaleString('fr-FR',{maximumFractionDigits:d});
export const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const plural=(n,s,p)=>n+' '+(n>1?(p||s+'s'):s);
export const sum=(a,f=x=>x)=>a.reduce((t,x)=>t+(+f(x)||0),0);
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)}
export function modal(html,cls=''){
  const d=document.createElement('dialog');d.className='dlg '+cls;
  d.innerHTML=`<button class="x" aria-label="Fermer" data-close>${ic('close')}</button>${html}`;
  document.body.append(d);d.showModal();
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()});
  d.addEventListener('close',()=>d.remove());return d}
export function ask(title,text,ok='Confirmer'){return new Promise(r=>{
  const d=modal(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row end"><button class="btn" data-close>Annuler</button><button class="btn pri" data-ok>${esc(ok)}</button></div>`,'sm');
  let v=false;$('[data-ok]',d).onclick=()=>{v=true;d.close()};d.addEventListener('close',()=>r(v))})}
export function download(name,data,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}

/* ---------- géométrie (cm) ---------- */
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
export const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.y-b.x*a.y},0)/2)/1e4;
export const perim=p=>p.reduce((s,a,i)=>s+dist(a,p[(i+1)%p.length]),0)/100;
export const center=p=>{const xs=p.map(a=>a.x),ys=p.map(a=>a.y);const c={x:sum(xs)/p.length,y:sum(ys)/p.length};if(inPoly(p,c.x,c.y))return c;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+2)%p.length],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(inPoly(p,m.x,m.y))return m}return c};
export const bbox=pts=>pts.length?{x0:Math.min(...pts.map(p=>p.x)),y0:Math.min(...pts.map(p=>p.y)),x1:Math.max(...pts.map(p=>p.x)),y1:Math.max(...pts.map(p=>p.y))}:null;
export function segDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1),x=a.x+t*dx,y=a.y+t*dy;return{d:Math.hypot(p.x-x,p.y-y),x,y,t}}
export function rayHit(ox,oy,dx,dy,s){const ex=s.b.x-s.a.x,ey=s.b.y-s.a.y,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return Infinity;const t=((s.a.x-ox)*ey-(s.a.y-oy)*ex)/den,u=((s.a.x-ox)*dy-(s.a.y-oy)*dx)/den;return t>1&&u>=-.001&&u<=1.001?t:Infinity}

/* ---------- pictogrammes 24×24, trait ---------- */
const I={
close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',minus:'M5 12h14',undo:'M9 7L4 12l5 5M4 12h10a6 6 0 010 12',trash:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',copy:'M9 9h11v11H9zM5 15H4V4h11v1',
rot:'M20 12a8 8 0 11-3-6.2M20 3v5h-5',fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',cursor:'M6 3l12 9-6 1-3 6z',room:'M4 4h16v16H4z',poly:'M4 9l8-5 8 6-3 10H6z',wall:'M3 17L21 7M3 13L21 3',
door:'M5 20h14M7 20V4a13 13 0 0112 13',window:'M3 9h18v6H3zM12 9v6',img:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01',ruler:'M3 15L15 3l6 6L9 21zM8 10l2 2M11 7l2 2M5 13l2 2',cube:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.500',
wand:'M4 20L15 9M14 4v3M19 9h-3M18 5l-2 2M20 14h-2',print:'M7 8V3h10v5M5 8h14v9h-3M8 14h8v7H8zM8 17H5V8',menu:'M4 7h16M4 12h16M4 17h16',down:'M12 4v12M7 11l5 5 5-5M5 20h14',up:'M12 16V4M7 9l5-5 5 5M5 20h14',check:'M5 13l4 4L19 7',search:'M10.500 4a6.500 6.500 0 110 13 6.500 6.500 0 010-13zM15.500 15.500L20 20',link:'M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5',info:'M12 11v6M12 7.500h.01M12 3a9 9 0 110 18 9 9 0 010-18z',play:'M8 5l11 7-11 7z',stop:'M7 7h10v10H7z',warn:'M12 4l9 16H3zM12 10v4M12 17h.01',
cam:'M4 7l12-2 1 6-12 2zM17 7l4 1-1 4-3-1M8 13v6H4',sonnette:'M8 3h8v18H8zM12 7a2 2 0 110 4 2 2 0 010-4zM12 16h.01',
centrale:'M4 6h16v12H4zM8 12h4M16 12h.01',clavier:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',ouverture:'M6 4h6v16H6zM15 8h3v8h-3z',mouvement:'M12 20a3 3 0 010-6 3 3 0 010 6zM7 13a7 7 0 0110 0M4 9.500a11 11 0 0116 0',mouvement_ext:'M12 21a3 3 0 010-6 3 3 0 010 6zM7 14a7 7 0 0110 0M4 10.500a11 11 0 0116 0M12 3v4',sirene_int:'M4 10v4h4l5 5V5L8 10zM17 9a4 4 0 010 6',sirene_ext:'M4 10v4h4l5 5V5L8 10zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',fumee:'M12 4a8 8 0 110 16 8 8 0 010-16zM12 9a3 3 0 110 6 3 3 0 010-6z',eau:'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z',bris:'M4 4h16v16H4zM12 4l-2 6 4 3-3 7M10 10L4 12M14 13l6-2',telecommande:'M9 3h6v18H9zM12 7h.01M12 11h.01M12 15h.01',
prise:'M4 15a8 8 0 0116 0M12 7V2M4 15h16',prise_spe:'M4 15a8 8 0 0116 0zM12 7V2M9 20h6',sortie32:'M12 3a9 9 0 110 18 9 9 0 010-18zM8 12h8M8 9h8M8 15h8',lumiere:'M12 3a9 9 0 110 18 9 9 0 010-18zM5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400',applique:'M4 20h16M12 20v-5M12 5a5 5 0 110 10 5 5 0 010-10zM8.500 6.500l7 7M15.500 6.500l-7 7',inter:'M9 13a3 3 0 110 6 3 3 0 010-6zM11 14l8-10M19 4l3 3',rj45:'M4 5h16v14H4zM8 19v-6h2V9h4v4h2v6',volet:'M4 4h16v16H4zM4 8h16M4 12h16M4 16h16',vmc:'M12 3a9 9 0 110 18 9 9 0 010-18zM12 12c0-6 5-5 4-2-1 2-4 2-4 2zM12 12c6 0 5 5 2 4-2-1-2-4-2-4zM12 12c0 6-5 5-4 2 1-2 4-2 4-2zM12 12c-6 0-5-5-2-4 2 1 2 4 2 4z',chauffe_eau:'M7 3h10v15a3 3 0 01-3 3h-4a3 3 0 01-3-3zM10 21v2M14 21v2M10 9h4',radiateur:'M4 6v12M8 6v12M12 6v12M16 6v12M20 6v12M4 8h16M4 16h16',borne:'M5 21V4h9v17M4 21h11M14 10h3v6a2 2 0 004 0V9l-3-3M10 7l-2 4h3l-2 4',pac:'M3 6h18v12H3zM10 8a4 4 0 110 8 4 4 0 010-8zM17 9v6',portail:'M3 20V8c4-3 7-3 9-3s5 0 9 3v12M12 5v15M7 7v13M17 7v13',
tableau:'M4 3h16v18H4zM7 7h10M7 12h10M7 17h10M9 7v2M12 7v2M15 7v2M9 12v2M12 12v2',baie:'M5 3h14v18H5zM8 7h8M8 11h8M8 15h8M8 18h.01',
hub:'M12 3l9 8v10H3V11zM12 12v5M9 14l3-2 3 2',wifi:'M4 10a12 12 0 0116 0M7 13.500a7 7 0 0110 0M12 18h.01',temp:'M10 4a2 2 0 014 0v9a4 4 0 11-4 0zM12 9v8',presence:'M12 4a3 3 0 110 6 3 3 0 010-6zM6 20c0-5 3-7 6-7s6 2 6 7M3 8a10 10 0 000 8M21 8a10 10 0 010 8',relais:'M5 5h14v14H5zM9 9v6M15 9v6M9 12h6',ampoule:'M9 18h6M10 21h4M12 3a6 6 0 013 11v2H9v-2a6 6 0 013-11z',vanne:'M8 8h8v8H8zM3 12h5M16 12h5M12 8V4M9 4h6',compteur:'M5 3h14v18H5zM8 7h8v4H8zM12 14l-2 3h4l-2 3',serrure:'M6 11h12v10H6zM9 11V7a3 3 0 016 0v4M12 15v2',voix:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4',prise_co:'M4 15a8 8 0 0116 0zM12 7V3M9 19a4 4 0 016 0',
video:'M4 7l12-2 1 6-12 2zM17 7l4 1-1 4-3-1M8 13v6H4',alarme:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',elec:'M13 3L5 14h6l-1 7 8-11h-6z',cinema:'M3 5h18v11H3zM8 20h8M12 16v4',rack:'M5 3h14v18H5zM8 7h8M8 11h8M8 15h8',ha:'M12 3l9 8v10H3V11zM12 13v5M9 15l3-2 3 2',plan:'M4 4h16v16H4zM4 12h8M12 4v10M12 18v2',budget:'M17 6a7 7 0 100 12M4 10.500h9M4 13.500h9',home:'M4 11l8-7 8 7v9H4z',normes:'M12 3v18M7 21h10M4 7h16M4 7l-2 7h5zM20 7l-3 7h5z',dtool:'M14 6a4 4 0 015-1l-3 3 2 2 3-3a4 4 0 01-5 5l-8 8-3-3 8-8a4 4 0 011-3z',share:'M8 12l8-5M8 12l8 5M6 14a2 2 0 110-4 2 2 0 010 4zM18 8a2 2 0 110-4 2 2 0 010 4zM18 20a2 2 0 110-4 2 2 0 010 4z',poteau:'M8 8h8v8H8zM8 8l8 8',poteau_rond:'M12 7a5 5 0 110 10 5 5 0 010-10z',poutre:'M3 10h18v5H3zM6 10v5M18 10v5',garde:'M3 7h18M3 18h18M5 7v11M9 7v11M13 7v11M17 7v11',cheminee:'M4 21V9h16v12M8 21v-7h8v7M9 9V3h6v6',rampant:'M3 20V13L21 4v16z',tremie:'M4 6h16v12H4zM4 6l16 12M20 6L4 18',esc_droit:'M3 20h4v-4h4v-4h4V8h4V4h2',esc_quart:'M3 14h10V4h7v17H13v-7M6 14v7h7M9 14v7M13 9h7M13 14l7 7',esc_demi:'M3 4h17v16H3M3 9h10v6H3M7 4v5M11 4v5M7 15v5M11 15v5M13 9l7-5M13 15l7 5',esc_colim:'M12 3a9 9 0 110 18 9 9 0 010-18zM12 12V3M12 12l8-4M12 12l8 5M12 12v9M12 12l-8 5M12 12L4 8',table:'M3 8h18M6 8v11M18 8v11',canape:'M4 12V7h16v5M2 12h4v3h12v-3h4v7H2z',lit:'M3 19V7M3 15h18v4M21 15v-3l-10-2v5M7 11h.01',bain:'M3 12h18v3a4 4 0 01-4 4H7a4 4 0 01-4-4zM6 12V6a2 2 0 014 0',douche:'M6 21V6a3 3 0 016 0M8 9h8M10 12v1M14 12v1M12 15v1M10 18v1M14 18v1',wc:'M7 3h10v6H7zM6 9h12c0 5-3 6-3 6v6H9v-6s-3-1-3-6z',voiture:'M3 16v-4l3-1 2-4h8l3 4 2 1v4zM7 18a2 2 0 110-4 2 2 0 010 4zM17 18a2 2 0 110-4 2 2 0 010 4z',arbre:'M12 21v-8M12 3a5 5 0 015 6 4 4 0 01-2 6H9a4 4 0 01-2-6 5 5 0 015-6z',curve:'M4 19C4 10 10 4 20 4',layers:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',walk:'M13 4h.01M9 21l3-6 3 2v4M12 15l-1-5 4 1 2 3M11 10l-3 3'};
export const icPath=n=>I[n]||I.info;
export const ic=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icPath(n)}"/></svg>`;

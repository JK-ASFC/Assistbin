/* Atelier du schéma réseau : chaque outil lit le schéma ouvert et peut le modifier. Aucun accès à la page ici.
   at(groupe, clé, titre, phrase, champs, calcul). Champs et blocs : voir outils.js. Un champ peut dépendre du schéma : champs = F => [...].
   Blocs en plus : ['voir', identifiants, texte] montre sur le schéma ; ['btn', texte, api => ...] agit (api.mod, api.neuf, api.put, api.fichier, api.dit). */
import {a as fl,EQ} from '../catalogue.js';import {nom,eq,li,ip4,reseau,enIp,voir,metres} from '../modele.js';
export const GR=[['tel','Téléphonie','telip'],['adr','Adresses et VLAN','net'],['rou','Routage','link'],['sec','Sécurité','warn'],['phy','Baie et câblage','ruler'],['rad','Wi-Fi et radio','wifi'],['srv','Serveurs et cloud','machine'],['sui','Découverte et suivi','search'],['pan','Pannes et débit','play'],['dos','Dossier client','print'],['fic','Fichiers','down'],['app','Apprendre','info']];
export const AT=[];export const at=(g,id,t,d,f,r,x)=>{AT.push({tab:'at',g,id,t,d,f,r,x})};
export const champs=(T,F)=>typeof T.f==='function'?T.f(F):T.f;
const MODS={tel:()=>import('./tel.js'),adr:()=>import('./adresses.js'),rou:()=>import('./routes.js'),sec:()=>import('./securite.js'),phy:()=>import('./physique.js'),rad:()=>import('./radio.js'),srv:()=>import('./serveurs.js'),sui:()=>import('./suivi.js'),pan:()=>import('./pannes.js'),dos:()=>import('./dossier.js'),fic:()=>import('./fichiers.js'),app:()=>import('./apprendre.js')};
let prets;export const charger=()=>prets=prets||Promise.all(Object.values(MODS).map(f=>f())).then(()=>AT);
/* ---------- petites aides communes ---------- */
export const N=F=>new Map(F.n.map(n=>[n.id,n]));export const log=l=>li(l).fam==='log',en=l=>li(l).fam==='en';
export const reels=F=>F.n.filter(n=>n.k!=='txt');
export const voisins=(F,f=l=>!log(l)&&!en(l))=>{const A=new Map(F.n.map(n=>[n.id,[]]));for(const l of F.l)if(f(l)&&A.has(l.a)&&A.has(l.b)){A.get(l.a).push([l.b,l]);A.get(l.b).push([l.a,l])}return A};
export const debit=s=>{const m=/([\d.,]+)\s*([kmgt])?/i.exec(s||'');return m?parseFloat(m[1].replace(',','.'))*({k:1e-6,m:1e-3,g:1,t:1e3}[(m[2]||'').toLowerCase()]??1e-9):0};
export const gbs=l=>debit(l.sp||li(l).v)||0;export const enClair=g=>g>=1000?r2(g/1000)+' Tb/s':g>=1?r2(g)+' Gb/s':g>=.001?r2(g*1000)+' Mb/s':r2(g*1e6)+' kb/s';
export const r2=v=>Number(v).toLocaleString('fr-FR',{maximumFractionDigits:2}),r0=v=>Math.round(v).toLocaleString('fr-FR');
export const pl=(n,s,p)=>n+' '+(n>1?p||s+'s':s);
/* nom écrit dans un fichier de réglage : ni espace, ni accent, ni retour à la ligne */
export const net=(s,d='X')=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||d;
export const uneLigne=s=>String(s??'').replace(/[\r\n\u0085\u2028\u2029]+/g,' ').trim();
/* choix d'un équipement dans un champ */
export const choixEq=(F,f=()=>true,vide='')=>{const o={};if(vide)o['']=vide;for(const n of reels(F).filter(f).slice(0,1500))o[n.id]=nom(n)+(n.ip?' ('+String(n.ip).split(/[\s,;]/)[0]+')':'');if(!Object.keys(o).length)o['']='Aucun équipement de ce type';return o};
export const premier=(F,f)=>reels(F).find(f)?.id||'';
/* adresses IPv4 posées sur le schéma */
export const adresses=F=>reels(F).flatMap(n=>[...String(n.ip||'').split(/[\s,;]+/),...String(n.ifs||'').split(/\s+/)].map(s=>[n,s.replace(/,$/,''),ip4(s.replace(/,$/,''))]).filter(x=>x[2]));
export const reseauxDe=F=>{const M=new Map(),add=(s,o)=>{const r=reseau(s);if(!r||r.m>30||r.m<8)return;const k=enIp(r.d)+'/'+r.m;M.set(k,{...r,k,...M.get(k),...o})};for(const v of F.vl||[])for(const s of String(v.v4||'').split(/[\s,;]+/))add(s,{vlan:v.id,nomv:v.name});for(const l of F.l)for(const s of String(l.net||'').split(/[\s,;]+/))add(s,{});for(const[,s]of adresses(F))add(s,{});return[...M.values()].sort((a,b)=>a.d-b.d)};
/* petit dessin : colonnes d'étapes reliées par des flèches, du haut vers le bas */
export const echelle=(noms,msgs,o={})=>{const W=Math.max(560,noms.length*170),x=i=>W*(i+.5)/noms.length,H=70+msgs.length*38,e=s=>uneLigne(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));return`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${e(o.t||'Échange de messages')}" font-family="Archivo, Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${noms.map((n,i)=>`<line x1="${x(i)}" x2="${x(i)}" y1="44" y2="${H-8}" stroke="#c9d3e2" stroke-width="2"/><rect x="${x(i)-76}" y="8" width="152" height="32" rx="9" fill="#17263c"/><text x="${x(i)}" y="29" text-anchor="middle" font-size="13" font-weight="650" fill="#fff">${e(n).slice(0,24)}</text>`).join('')}${msgs.map(([a,b,t,c='#2553c9'],i)=>{const y=70+i*38,X=x(a),Y=x(b),s=Y>X?1:-1;return a===b?`<text x="${X+8}" y="${y+4}" font-size="12" fill="#3b4a63">${e(t)}</text>`:`<path d="M${X} ${y}H${Y-s*8}" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M${Y} ${y}l${-s*10} -5v10z" fill="${c}"/><text x="${(X+Y)/2}" y="${y-7}" text-anchor="middle" font-size="12" font-weight="600" fill="#17263c" paint-order="stroke" stroke="#fff" stroke-width="4">${e(t)}</text>`}).join('')}</svg>`};
export {fl,EQ,nom,eq,li,ip4,reseau,enIp,voir,metres};
/* ordres de grandeur par type : watts en service, hauteur en U, poids en kg. La fiche de l'équipement (d.w, d.u, d.kg) passe toujours avant. */
const PH={sw:[8,1,1],swm:[15,1,2],swp:[40,1,4],swl3:[60,1,4],acc:[60,1,5],dist:[90,1,6],coeur:[220,2,12],spine:[300,1,10],leaf:[250,1,9],tor:[180,1,8],pile:[150,3,15],chassis:[900,8,60],box:[15,1,1],rtsoho:[12,1,1],rt:[40,1,4],rt4g:[12,1,1],pe:[250,2,12],ngfw:[40,1,4],fw:[40,1,4],utm:[40,1,4],fwha:[120,2,12],nas:[45,2,8],san:[400,2,30],flash:[500,2,28],jbod:[200,2,30],srv:[120,2,15],srvr:[220,1,16],lames:[2500,10,150],hci:[600,2,30],hyp:[250,2,20],pve:[200,2,20],esxi:[250,2,20],gpu:[1500,4,45],bck:[150,2,18],nvr:[35,1,4],ups:[15,2,25],pdu:[0,1,2],kvm:[10,1,3],console:[15,1,3],ipbx:[30,1,4],pabx:[80,4,15],sbc:[60,1,5],ont:[6,1,1],modem:[10,1,1],odf:[0,1,3],patch:[0,1,1],gwvoix:[25,1,3],ap:[13,0,1],apo:[18,0,1],apm:[12,0,1],cam:[7,0,1],dome:[8,0,1],telip:[5,0,1],pieuvre:[8,0,1],telvideo:[12,0,1],hpsip:[10,0,1],badgeuse:[5,0,1],interph:[10,0,1],visio:[25,0,1],dectb:[5,0,1],lora:[5,0,1],small:[20,0,1],ptp:[9,0,1],ptmp:[12,0,1],pc:[80,0,8],station:[200,0,12],impr:[30,0,12],copieur:[80,0,60],lap:[45,0,2],tv:[90,0,15],tvpro:[90,0,15],gwiot:[5,0,1],alarme:[10,0,2]};
const ph=(n,i,k)=>{const v=parseFloat(String(n.d?.[k]||'').replace(',','.'));if(v>=0)return v;const x=PH[n.k];if(x)return x[i];return fl(n.k,'v')||fl(n.k,'p')||fl(n.k,'c')?0:[20,fl(n.k,'t')?0:1,fl(n.k,'t')?1:4][i]};
export const watts=n=>ph(n,0,'w'),hauteurU=n=>ph(n,1,'u'),kilos=n=>ph(n,2,'kg');
export const poeW=n=>{const v=parseFloat(String(n.d?.poe||'').replace(',','.'));return v>0?v:{swp:240,acc:370,pile:740,injpoe:30}[n.k]||0};
export const zoneA=(F,n,k)=>F.z.filter(z=>(!k||k.includes(z.k))&&n.x>=z.x&&n.x<=z.x+z.w&&n.y>=z.y&&n.y<=z.y+z.h).sort((a,b)=>a.w*a.h-b.w*b.h)[0]||null;
export const nz=s=>parseFloat(String(s??'').replace(',','.'))||0;

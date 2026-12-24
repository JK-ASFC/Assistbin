/* Contrôles automatiques du projet. Chaque fonction renvoie [état, message] : 1 conforme, 0 à corriger, null à vérifier soi-même */
import {S} from './store.js';import {T,OUT,ROOMS,items,structs,OPEN,lvlOf,cable,outside} from './plan.js';import {isStair,stair,stairChecks,turn} from './struct.js';import {rooms,rname,normCheck,panel,surface,videoStats,roomOf} from './logic.js';import {area,num,sum,inPoly,plural} from './util.js';import {C} from './data/catalog.js';import {checks} from './pages/cinema.js';
const all=()=>S.p.levels.flatMap((l,i)=>structs(l).map(e=>({e,l,i}))),drawn=()=>rooms().some(r=>!OUT(r.type));
/* distance d'un point au rectangle d'un objet */
const gap=(e,x,y)=>{const r=-e.rot*Math.PI/180,dx=x-e.x,dy=y-e.y,u=dx*Math.cos(r)-dy*Math.sin(r),v=dx*Math.sin(r)+dy*Math.cos(r);return Math.hypot(Math.max(0,Math.abs(u)-e.w/2),Math.max(0,Math.abs(v)-e.d/2))};
export function bathIssues(){const o=[];for(const{e,l}of all().filter(q=>q.e.k==='baignoire'||q.e.k==='douche'))for(const i of S.p.items.filter(i=>i.lvl===l.id&&['prise','prise_spe','inter','sortie32','rj45','radiateur','relais','prise_co','applique','chauffe_eau'].includes(i.type))){if(i.h>225)continue;const g=gap(e,i.x,i.y);if(g<60&&roomOf(i)&&roomOf(i)===roomOf({x:e.x,y:e.y,lvl:l.id}))o.push({i,e,v:g<1?1:2})}return o}
export const AUTO={
decent(){if(!drawn())return[null];const ok=rooms().some(r=>['sejour','chambre','bureau'].includes(r.type)&&((area(r.pts)>=9&&r.l.height>=220)||area(r.pts)*r.l.height/100>=20));return[+ok,ok?'':'Aucune pièce principale n’atteint 9 m² et 2,20 m.']},
gc(){const s=all().filter(q=>isStair(q.e.k)||q.e.k==='tremie');if(!s.length)return[null,'Aucun vide dessiné.'];const g=all().filter(q=>q.e.k==='garde_corps'),low=g.filter(q=>q.e.h<100);if(low.length)return[0,`${plural(low.length,'garde-corps','garde-corps')} de moins de 1 m.`];return S.p.levels.length>1&&!g.length?[0,'Ajoutez un garde-corps autour de la trémie à l’étage.']:[g.length?1:null,g.length?'':'Vérifiez la rampe de l’escalier.']},
allege(){const w=S.p.levels.slice(1).flatMap(l=>l.openings.filter(o=>/fenetre|baie/.test(o.type)&&(o.z0??OPEN[o.type][2])<90));if(S.p.levels.length<2)return[null,'Pas d’étage dessiné.'];return[+!w.length,w.length?`${plural(w.length,'ouverture')} à moins de 90 cm du sol en étage : prévoyez une protection à 1 m.`:'']},
stairs(){const s=all().filter(q=>isStair(q.e.k));if(!s.length)return[null,'Aucun escalier dessiné.'];const b=s.flatMap(q=>stairChecks(q.e).filter(c=>!c[0]).map(c=>c[1]));return[+!b.length,b.join('. ')]},
vmc(){const R=rooms(),n=Math.max(1,R.filter(r=>['sejour','chambre','bureau'].includes(r.type)).length),t=Math.min(n,7);const k=[75,90,105,120,135,135,135][t-1],tot=[35,60,75,90,105,120,135][t-1],bt=t<3?15:30;const v=items('elec').some(i=>i.type==='vmc');return[v?1:drawn()?0:null,`${plural(n,'pièce')} principale${n>1?'s':''} : cuisine ${k} m³/h en pointe, salle de bains ${bt}, WC ${t>3?'15 à 30':15}, débit permanent total ${tot} m³/h au moins.${v?'':' Aucune VMC sur le plan.'}`]},
pool(){return[null,'Choisissez et notez le dispositif retenu.']},
beam(){return all().some(q=>q.e.k==='poutre'||q.e.k==='poteau')?[null,'Vous avez dessiné une poutre ou un poteau : ne les déplacez pas sans étude.']:[null]},
min(){const b=normCheck().filter(x=>x.miss.length);return drawn()?[+!b.length,b.map(x=>`${rname(x.r)} : ${x.miss.map(m=>`${T[m.k][0].toLowerCase()} ${m.n}/${m.need}`).join(', ')}`).join('. ')]:[null]},
pts(){const p=panel();if(!p.cs.length)return[null];const b=p.cs.filter(c=>c.items&&c.items.length>c.max);return[+!b.length,b.map(c=>c.label).join(', ')]},
sect(){const p=panel();if(!p.cs.length)return[null];const M={'1.5':16,'2.5':20,'4':25,'6':32,'10':40,'16':63},b=p.cs.filter(c=>c.cal>M[c.sec]);return[+!b.length,b.map(c=>c.label).join(', ')]},
lum2(){const p=panel();if(!p.cs.length)return[null];const n=p.cs.filter(c=>c.k==='lum').length;return[+(surface()<=35||n>=2),`${plural(n,'circuit')} d’éclairage.`]},
diff(){const p=panel();if(!p.cs.length)return[null];return[+(p.G.length>=2&&p.G.some(g=>g.type==='A')&&p.G.every(g=>g.c.length<=8)),`${p.G.length} différentiels, ${Math.max(...p.G.map(g=>g.c.length))} circuits au plus.`]},
typeF(){const p=panel();if(!p.cs.some(c=>c.k==='pac'))return[null,'Ni pompe à chaleur ni climatisation sur le plan.'];return[+p.G.some(g=>g.type==='F')]},
spec(){const p=panel();return p.cs.length?[+(p.cs.some(c=>c.k==='plaque')||!rooms().some(r=>r.type==='cuisine')),'']:[null]},
res(){const p=panel();return p.cs.length?[+(p.free>=p.reserve),`${p.free} modules libres.`]:[null]},
du(){const p=panel();if(!p.cs.length)return[null];const b=p.cs.filter(c=>c.du>c.lim);return[+!b.length,b.map(c=>`${c.label} : ${num(c.du)} %`).join(', ')]},
bain(){if(!all().some(q=>/baignoire|douche/.test(q.e.k)))return[null,'Placez votre baignoire et votre douche sur le plan : les volumes seront contrôlés.'];const b=bathIssues();return[+!b.length,b.map(x=>`${T[x.i.type][0]} dans le volume ${x.v} (${rname(roomOf(x.i))})`).join(', ')]},
haut(){const e=items('elec'),b=e.filter(i=>(i.type==='inter'&&(i.h<90||i.h>130))||(i.type==='prise'&&(i.h<5||i.h>130))||(i.type==='sortie32'&&i.h<12));return e.length?[+!b.length,b.length?plural(b.length,'appareil')+' hors limites.':'']:[null]},
gtl(){return[null,S.p.items.some(i=>i.type==='tableau')?'Réservez cet emplacement autour du tableau.':'Placez le tableau sur le plan.']},
rj(){const b=normCheck().filter(x=>x.miss.some(m=>m.k==='rj45'));return items('elec').length?[+!b.length,b.map(x=>rname(x.r)).join(', ')]:[null]},
spd(){return[S.p.elec.spd?1:null,S.p.elec.spd?'':'Vérifiez votre zone, puis cochez Parafoudre dans l’onglet Tableau.']},
irve(){const b=items('elec').filter(i=>i.type==='borne'&&!/3,7/.test(C[i.pid]?.n||''));return b.length?[null,'Votre borne de 7,4 kW doit être posée par un installateur IRVE.']:[null,'Pas de borne de plus de 3,7 kW.']},
rue(){const L=items('video').filter(i=>i.type==='cam'),n=L.length;if(n&&S.p.terrain){const b=L.filter(i=>outside(i)>1);return[+!b.length,b.length?`${plural(b.length,'caméra')} ${b.length>1?'filment':'filme'} hors de votre terrain.`:'Aucune caméra ne reconnaît quelqu’un hors de votre terrain.']}return[null,n?'Contrôlez l’image de chaque caméra et masquez la rue et les voisins.':'']},
jours(){const d=S.p.video.days;return items('video').length?[+(d<=30),`${d} jours réglés.`]:[null]},
fumee(){return drawn()?[+items('alarme').some(i=>i.type==='fumee'),items('alarme').some(i=>i.type==='fumee')?'':'Aucun détecteur sur le plan.']:[null]},
fumee2(){const b=S.p.levels.filter(l=>l.rooms.length&&!items('alarme',l).some(i=>i.type==='fumee'));return drawn()?[+!b.length,b.map(l=>l.name).join(', ')]:[null]},
sirene(){return[null,items('alarme').some(i=>i.type==='sirene_ext')?'Une sirène extérieure est prévue : réglez sa durée.':'']},
bruit(){return[null]},
cat(){const L=S.p.items.map(i=>cable(i)).filter(c=>c?.kind==='Cat6');if(!L.length)return[null];const m=Math.max(...L.map(c=>c.len));return[+(m<=90),`Liaison la plus longue : ${m} m.`]},
baie(){return[null]},relais(){return items('ha').some(i=>i.type==='relais')?[null,'Vérifiez la présence du neutre dans chaque boîte.']:[null]},portail(){return items('elec').some(i=>i.type==='portail')?[null,'Motorisation prévue : exigez la déclaration de conformité.']:[null]},lock(){return[null]},
archi(){const s=surface()+sum(rooms().filter(r=>r.type==='garage'),r=>0);return drawn()?[s<=150?1:null,`${num(s)} m² dessinés.`]:[null]}};

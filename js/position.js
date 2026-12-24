/* Schéma de position : quel interrupteur commande quelles lampes */
import {S} from './store.js';import {items,lvlOf} from './plan.js';import {roomOf} from './logic.js';import {dist} from './util.js';
const lamp=i=>i.type==='lumiere'||i.type==='applique';
export const lampsOf=i=>{const L=items('elec').filter(lamp);if(Array.isArray(i.ctl))return L.filter(x=>i.ctl.includes(x.id));const r=roomOf(i);return r?L.filter(x=>x.lvl===i.lvl&&roomOf(x)===r):[]};
/* chaque groupe : lampes commandées ensemble et leurs interrupteurs */
export function groups(){const m=new Map();for(const i of items('elec').filter(i=>i.type==='inter')){const L=lampsOf(i);if(!L.length){m.set('0'+i.id,{sw:[i],lamps:[]});continue}const k=L.map(x=>x.id).sort().join();if(!m.has(k))m.set(k,{sw:[],lamps:L});m.get(k).sw.push(i)}
  return[...m.values()].map(g=>({...g,kind:!g.lamps.length?'sans lampe':g.sw.length===1?'interrupteur simple':g.sw.length===2?'va-et-vient':'poussoirs et télérupteur'}))}
export const orphans=()=>{const on=new Set(items('elec').filter(i=>i.type==='inter').flatMap(i=>lampsOf(i).map(x=>x.id)));return items('elec').filter(i=>lamp(i)&&!on.has(i.id))};
const CO=['#a4490e','#1b3f9e','#16803f','#8a1f6b','#5b4a00','#0b7a80'];
export function drawCmd(l,k){return groups().map((g,n)=>g.sw.filter(i=>i.lvl===l.id).flatMap(i=>g.lamps.filter(x=>x.lvl===l.id).map(x=>{const d=dist(i,x),mx=(i.x+x.x)/2-(x.y-i.y)*.18,my=(i.y+x.y)/2+(x.x-i.x)*.18;return`<path d="M${i.x} ${i.y}Q${mx.toFixed(0)} ${my.toFixed(0)} ${x.x} ${x.y}" fill="none" stroke="${CO[n%CO.length]}" stroke-width="${2.2*k}" stroke-dasharray="${9*k} ${5*k}" pointer-events="none"/>`})).join('')).join('')}

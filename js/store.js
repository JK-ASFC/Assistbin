import {uid,toast} from './util.js';import {safeProject} from './safe.js';
export const blank=()=>({v:1,name:'Ma maison',levels:[{id:uid(),name:'Rez-de-chaussée',height:250,bg:null,rooms:[],walls:[],openings:[]}],lvl:0,items:[],sel:{},prices:{},pdate:{},plink:{},net:null,ctx:{},phase:{},vue:{},nord:null,terrain:null,done:{},scope:null,tools:{},ph:{},
  extra:{},state:{},own:{},diy:{},host:{},mode:'neuf',roof:{t:'0',p:35,d:40,s:0,m:'',b:'plat',c:''},fac:{m:'enduit',c:'',b:'0',h:60,mc:'#eef1f5',v:'0',vc:'#3f5870'},racks:[],cinema:null,elec:{brand:'legrand',range:'dooxie',supply:'mono',kva:9,mods:13,extra:[],spd:false},video:{days:15},ha:{scen:{}},budget:{labor:{},margin:10}});
export const S={p:blank(),undo:[],subs:new Set()};
export const level=()=>S.p.levels[S.p.lvl]||S.p.levels[0];
/* l'enregistrement est fait par projects.js */
export const save=()=>S.save?.();
/* S.custom ajoute au catalogue les caméras saisies par l'utilisateur, avant le contrôle des identifiants */
export const merge=o=>{try{S.custom?.(o)}catch(e){console.error(e)}return safeProject(o,blank,uid)};
/* les images et les sons sont rangés à part : une étape d'annulation reste légère */
const big=new Map(),ref=new Map(),put=(k,v)=>{if(typeof v!=='string'||v.length<2000||!v.startsWith('data:'))return v;let n=ref.get(v);if(!n){n='\u0001'+(ref.size+1);ref.set(v,n);big.set(n,v)}return n},get=(k,v)=>typeof v==='string'&&v[0]==='\u0001'&&big.get(v)||v;
export function snap(){S.undo.push(JSON.stringify(S.p,put));if(S.undo.length>60)S.undo.shift()}
export function undo(){const j=S.undo.pop();if(!j){toast('Rien à annuler.');return false}S.p=JSON.parse(j,get);changed();return true}
export function changed(){save();S.subs.forEach(f=>f())}
export const sub=f=>{S.subs.add(f);return()=>S.subs.delete(f)};

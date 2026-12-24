import {uid,toast} from './util.js';import {safeProject} from './safe.js';
export const blank=()=>({v:1,name:'Ma maison',levels:[{id:uid(),name:'Rez-de-chaussée',height:250,bg:null,rooms:[],walls:[],openings:[]}],lvl:0,items:[],sel:{},prices:{},pdate:{},plink:{},net:null,ctx:{},phase:{},vue:{},nord:null,terrain:null,done:{},
  extra:{},state:{},own:{},diy:{},host:{},mode:'neuf',roof:{t:'0',p:35,d:40,s:0},racks:[],cinema:null,elec:{brand:'legrand',range:'dooxie',supply:'mono',kva:9,mods:13,extra:[],spd:false},video:{days:15},ha:{scen:{}},budget:{labor:{},margin:10}});
export const S={p:blank(),undo:[],subs:new Set()};
export const level=()=>S.p.levels[S.p.lvl]||S.p.levels[0];
/* l'enregistrement est fait par projects.js */
export const save=()=>S.save?.();
export const merge=o=>safeProject(o,blank,uid);
export function snap(){S.undo.push(JSON.stringify({...S.p,levels:S.p.levels.map(l=>({...l,bg:l.bg?{...l.bg,src:null}:null}))}));if(S.undo.length>60)S.undo.shift()}
export function undo(){const j=S.undo.pop();if(!j){toast('Rien à annuler.');return false}
  const src={};S.p.levels.forEach(l=>{if(l.bg)src[l.id]=l.bg.src});const o=JSON.parse(j);
  o.levels.forEach(l=>{if(l.bg){if(src[l.id])l.bg.src=src[l.id];else l.bg=null}});S.p=o;changed();return true}
export function changed(){save();S.subs.forEach(f=>f())}
export const sub=f=>{S.subs.add(f);return()=>S.subs.delete(f)};

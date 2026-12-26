/* juste assez de navigateur pour charger les outils dans Node */
const el=()=>new Proxy(function(){},{get:(t,k)=>k==='dataset'||k==='style'?(t[k]??={}):k==='classList'?{add(){},remove(){},toggle(){},contains:()=>false}:k===Symbol.toPrimitive?()=>'':k in t?t[k]:k==='querySelector'?()=>null:k==='querySelectorAll'?()=>[]:()=>el(),set:(t,k,v)=>(t[k]=v,true)});
const def=(k,v)=>{if(!(k in globalThis))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true})};
def('document',{body:el(),documentElement:el(),createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},getElementById:()=>null});def('window',globalThis);def('localStorage',{getItem:()=>null,setItem(){},removeItem(){}});def('location',{hash:'',href:'http://localhost/',origin:'http://localhost'});def('addEventListener',()=>{});def('removeEventListener',()=>{});def('dispatchEvent',()=>true);def('matchMedia',()=>({matches:false,addEventListener(){}}));def('innerWidth',1280);def('requestAnimationFrame',f=>setTimeout(f,0));
def('indexedDB',{open:()=>({})});
/* les données du site sont lues sur le disque */
import {readFile} from 'node:fs/promises';const vrai=globalThis.fetch;globalThis.fetch=async(u,o)=>/^https?:/.test(u)?vrai(u,o):new Response(await readFile(new URL('../'+u,import.meta.url)));

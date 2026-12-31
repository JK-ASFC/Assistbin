/* PNG écrit bande par bande : une image 16K (133 millions de points) sans dépasser la mémoire d'un téléphone. */
import {Zlib} from '../../vendor/fflate.js';
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=(...A)=>{let c=~0;for(const a of A)for(let i=0;i<a.length;i++)c=T[(c^a[i])&255]^c>>>8;return~c>>>0};
const bloc=(t,d)=>{const n=new TextEncoder().encode(t),r=new Uint8Array(12+d.length),v=new DataView(r.buffer);v.setUint32(0,d.length);r.set(n,4);r.set(d,8);v.setUint32(8+d.length,crc(n,d));return r};
/* bande(y,h) rend les points RGBA des lignes y à y+h */
export async function png(w,h,bande,{pas=128,dit=()=>{},stop=()=>false}={}){const o=[new Uint8Array([137,80,78,71,13,10,26,10])],e=new Uint8Array(13),v=new DataView(e.buffer);v.setUint32(0,w);v.setUint32(4,h);e.set([8,2,0,0,0],8);o.push(bloc('IHDR',e),bloc('sRGB',new Uint8Array([0])));const z=new Zlib({level:3},d=>{if(d.length)o.push(bloc('IDAT',d))});
  for(let y=0;y<h;y+=pas){if(stop())throw Error('arrêt');const n=Math.min(pas,h-y),p=await bande(y,n),r=new Uint8Array(n*(w*3+1));let q=0,i=0;for(let l=0;l<n;l++){r[q++]=1;let a=0,b=0,c=0;for(let x=0;x<w;x++,i+=4){r[q++]=p[i]-a;r[q++]=p[i+1]-b;r[q++]=p[i+2]-c;a=p[i];b=p[i+1];c=p[i+2]}}z.push(r,y+n>=h);dit(Math.min(1,(y+n)/h));await new Promise(f=>setTimeout(f))}
  o.push(bloc('IEND',new Uint8Array(0)));return new Blob(o,{type:'image/png'})}

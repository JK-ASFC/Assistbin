/* Dans l'application Android : les fichiers créés passent par le téléphone, morceau par morceau */
export const natif=()=>window.AssistbinNatif||null;
const b64=b=>new Promise((r,n)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=()=>n(f.error);f.readAsDataURL(b)});
let file=Promise.resolve();
export const envoyer=(nom,blob,partage=false)=>file=file.then(async()=>{const N=natif();if(!N.debut(nom,blob.type||''))throw Error('écriture');for(let i=0;i<blob.size;i+=600000)if(!N.morceau(await b64(blob.slice(i,i+600000))))throw Error('écriture');N.fin(partage)}).catch(async e=>{console.error(e);(await import('./util.js')).toast('Le fichier n’a pas pu être enregistré.')});
/* fichier reçu d'une autre application */
export function accueillir(ouvrir){window.assistbinOuvre=async s=>{try{const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0));await ouvrir(new TextDecoder().decode(u))}catch(e){console.warn(e);(await import('./util.js')).toast('Ce fichier n’est pas un projet Assistbin.')}};natif().pret()}

/* Consommations prévues d'un logement et comparaison avec les relevés de compteur. Calcul seul, testé. */
/* part du chauffage dans chaque mois, de janvier à décembre, pour un climat français moyen */
export const MOIS=[.185,.155,.13,.085,.035,0,0,0,.01,.075,.135,.19],REND={elec:1,pac:3.2,gaz:.9,autre:0},RE={elec:1,thermo:2.6,gaz:.8,autre:0};
/* H déperditions en W/K, W appareils permanents en W, p personnes, c et e énergies du chauffage et de l'eau chaude */
export function consos({H,W=0,p=3,c='elec',e='elec',dju=2300}){const ch=H*24*dju*.85/1000,ecs=p*32*(55-13)*1.163/1000*1.1*365,use=900+450*p+W*8.76,q=(r,k)=>r>0?k/r:0,o={ch,ecs,use,w:p*.148*365,cE:0,cG:0,fE:use,fG:0};if(c==='gaz')o.cG=q(REND.gaz,ch);else if(c!=='autre')o.cE=q(REND[c],ch);if(e==='gaz')o.fG+=q(RE.gaz,ecs);else if(e!=='autre')o.fE+=q(RE[e],ecs);o.e=o.cE+o.fE;o.g=o.cG+o.fG;return o}
/* part du chauffage annuel entre deux dates, jour par jour */
export function part(a,b){let s=0;for(let d=new Date(a+'T12:00Z'),z=new Date(b+'T12:00Z');d<z;d.setUTCDate(d.getUTCDate()+1)){const n=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();s+=MOIS[d.getUTCMonth()]/n}return s}
export function entre(L,an){const R=L.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.d)).sort((a,b)=>a.d<b.d?-1:1),o=[];for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],j=Math.round((new Date(b.d)-new Date(a.d))/864e5);if(j<1)continue;const s=part(a.d,b.d),df=k=>+a[k]>0&&+b[k]>=+a[k]?+b[k]-+a[k]:null;o.push({a:a.d,b:b.d,j,e:df('e'),g:df('g'),w:df('w'),pe:an.cE*s+an.fE*j/365,pg:an.cG*s+an.fG*j/365,pw:an.w*j/365})}return o}

/* Flux animés sur les câbles : des points qui avancent le long du tracé. L'animation est dans le dessin lui-même (SMIL),
   elle reste donc en place quand le plan se redessine, et elle suit dans un fichier SVG exporté. */
const calme=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
export const reduit=calme;
/* d tracé, c couleur, w taille des points, pas entre deux points, s durée d'un pas ; inv : dans l'autre sens */
export function points(d,c,w,pas=26,s=.9,inv=false,fixe=calme()){return`<path class="flx" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0.01 ${pas}" pointer-events="none">${fixe?'':`<animate attributeName="stroke-dashoffset" from="${inv?0:pas}" to="${inv?pas:0}" dur="${s}s" repeatCount="indefinite"/>`}</path>`}

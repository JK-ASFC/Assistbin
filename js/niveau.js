/* Mode Simple ou Expert : ne change que ce qui est affiché, jamais le projet. Le choix reste dans ce navigateur. */
const K='assistbin-niveau';const read=()=>{try{return localStorage.getItem(K)}catch{return null}};
let v=read()==='simple'?'simple':'expert';
export const simple=()=>v==='simple';
export function setNiveau(x){v=x==='simple'?'simple':'expert';try{localStorage.setItem(K,v)}catch{}document.body.dataset.affichage=v;dispatchEvent(new Event('niveau'))}
/* outils gardés en mode Simple, onglet par onglet */
export const BASE={topo:'rx-adresse rx-cable rx-satellite rx-poe rx-ports rx-coax rx-transfert',plan:'surfaces passages soleil travaux',video:'lieu-pro kits objectifs note affiche budgetmax mots etapes depannage',alarme:'acces intrusion zones urgence animaux piles tests',elec:'tgbt brancher defaut mots kits eclairage hauteurs achats recharge',cinema:'salon vue projecteur hdmi reglages',rack:'onduleur bruit cout qr',ha:'createur simulateur piles chauffage boutons',systemd:'inventaire telephone interdits fin-de-vie',normes:'location urbanisme aides escaliers courriers repertoire',budget:'devis depenses planning aides possession conso',electro:'couleurs ohm led pile allumage',fluide:'ballon radiateurs clim vmc fuite pluie entretien-fluides',bati:'beton escalier calepinage peinture cloison cuisine sdb avant-apres',isol:'is-epaisseur is-choisir is-dangers is-quantites is-catalogue',archi:'ar-programme ar-faisabilite ar-qualite ar-permis ar-dpgf ar-reunion ar-reserves ar-dangers ar-clarte ar-materiaux sm-epreuve sm-inondation sm-incendie'};
export const keep=(tab,id)=>!simple()||BASE[tab]?.split(' ').includes(id);
/* onglets et pages masqués en mode Simple */
export const HIDE=['electro','systemd'],SUB=['res','sch','arm','cab','bilan','compat','net','heberger','simu','carte','fab','bib','fiche','prog'];
document.body.dataset.affichage=v;

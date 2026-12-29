/* Onglet Bâti : isolation, cloisons, revêtements, cuisine et salle de bains */
import {$} from '../util.js';import {toolsPage} from '../outils.js';
export function batiPage(root){root.innerHTML='<div class="phead"><h1>Bâti et finitions</h1><p>Cloisons, carrelage, peinture, cuisine et salle de bains, d’après les vraies dimensions de votre plan. L’isolation a son <a href="#/isol">onglet</a>.</p></div><div class="body"></div>';return toolsPage($('.body',root),'bati')}

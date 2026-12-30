/* Fabrique tout ce qui est donné aux IA, à partir des catalogues du site : node tools/connecteur.mjs
   ia/architor-mcp.mjs, ia/architor.mcpb, ia/architor-skill.zip, ia/consignes.md, ia/schema.json, ia/openapi.json, llms.txt */
import '../tests/_dom.mjs';import {readFile,writeFile,mkdir} from 'node:fs/promises';import {zipSync,strToU8} from '../vendor/fflate.js';
import * as F from '../js/ia/format.js';import {catalogue} from '../js/ia/catalogue.js';
const R=new URL('../',import.meta.url),lit=p=>readFile(new URL(p,R),'utf8'),VERSION='1.0.0',SITE='https://jk-asfc.github.io/Assistbin/',c=catalogue();
export async function fabrique(){const O={},fmt=(await lit('js/ia/format.js')).replace(/^export /gm,''),srv=await lit('tools/ia/serveur.mjs');
  const mcp=`#!/usr/bin/env node\n/* Connecteur ArchiTor ${VERSION}. Fichier fabriqué par tools/connecteur.mjs : ne pas modifier à la main. */\nconst VERSION=${JSON.stringify(VERSION)};\n${fmt}\nconst CATALOGUE=${JSON.stringify(c)};\n${srv}`;O['ia/architor-mcp.mjs']=mcp;
  O['ia/consignes.md']=F.consignes(c);O['ia/schema.json']=JSON.stringify(F.schema(c),null,1)+'\n';
  O['llms.txt']=`# ArchiTor

> Outil gratuit de plans de bâtiment, de sécurité, de réseau et d’audiovisuel, en 2D et en 3D, dans le navigateur et sur Android. Sans compte : les plans restent sur l’appareil. Une IA peut écrire un plan, ArchiTor l’ouvre.

Pour créer un plan, une IA écrit un bloc JSON au format « plan ArchiTor ». La personne le colle dans la page « Créer avec une IA ».

## Écrire un plan
- [Consignes, règles et catalogue complet](${SITE}ia/consignes.md): à lire avant d’écrire un plan
- [Schéma JSON du format](${SITE}ia/schema.json): pour les sorties structurées
- [Page où coller le plan](${SITE}#/ia): importe, contrôle et ouvre le plan

## Connecteurs
- [Serveur MCP en un fichier](${SITE}ia/architor-mcp.mjs): Node 20 ou plus, sans dépendance
- [Extension pour Claude Desktop](${SITE}ia/architor.mcpb)
- [Compétence pour Claude](${SITE}ia/architor-skill.zip)

## Autres pages
- [Logiciels compatibles](${SITE}#/formats): DXF, IFC, SH3D, glTF, GNS3, EVE-NG, NetBox et d’autres
- [Code source](https://github.com/JK-ASFC/Assistbin)
`;
  const man={manifest_version:'0.3',name:'architor',display_name:'ArchiTor',version:VERSION,description:'Crée des plans de maison, d’immeuble et de réseau qui s’ouvrent en 2D et en 3D dans ArchiTor.',author:{name:'JK',url:'https://github.com/JK-ASFC'},homepage:SITE,icon:'icon.png',server:{type:'node',entry_point:'server/architor-mcp.mjs',mcp_config:{command:'node',args:['${__dirname}/server/architor-mcp.mjs'],env:{}}},tools:[{name:'guide_architor',description:'Lire le format des plans'},{name:'chercher_modeles',description:'Chercher un modèle 3D ou un équipement'},{name:'creer_plan',description:'Contrôler un plan et créer son lien'}],compatibility:{platforms:['darwin','win32','linux'],runtimes:{node:'>=20.0.0'}}};
  const z=f=>zipSync(f,{level:9,mtime:new Date(1980,0,2)}),png=new Uint8Array(await readFile(new URL('img/icon-512.png',R)));
  O['ia/architor.mcpb']=z({'manifest.json':strToU8(JSON.stringify(man,null,1)),'icon.png':png,'server/architor-mcp.mjs':strToU8(mcp)});
  const skill=`---\nname: architor-plans\ndescription: Écrit des plans de maison, d’immeuble, de bureaux ou des schémas réseau qui s’ouvrent en 2D et en 3D dans ArchiTor. À utiliser quand la personne demande un plan, un agencement, un schéma réseau ou une implantation de caméras.\n---\n\n${F.consignes(c,{court:0}).split('\n## Modèles 3D')[0]}\n\n## Modèles 3D\nLa liste complète des modèles, avec leurs dimensions, est dans \`modeles.md\`. Lisez-la avant de meubler un plan.\n`;
  O['ia/architor-skill.zip']=z({'architor-plans/SKILL.md':strToU8(skill),'architor-plans/modeles.md':strToU8('# Modèles 3D'+F.consignes(c).split('\n## Modèles 3D')[1])});
  const T={};const m=await import('data:text/javascript;base64,'+Buffer.from(mcp.replace(/^#!.*\n/,'')).toString('base64'));O['ia/openapi.json']=JSON.stringify(m.openapi('https://VOTRE-SERVEUR'),null,1)+'\n';return O}
if(process.argv[1]?.endsWith('connecteur.mjs')){await mkdir(new URL('ia/',R),{recursive:true});const O=await fabrique();for(const[k,v]of Object.entries(O)){await writeFile(new URL(k,R),v);console.log(k,Math.ceil(v.length/1024)+' Ko')}process.exit(0)}

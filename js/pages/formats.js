/* Logiciels compatibles : ce qui entre, ce qui sort, et ce qui a vraiment été vérifié */
import {pied} from './accueil.js';
const T=(titre,intro,L,lien)=>`<h2>${titre}</h2><p>${intro}</p><div class="fmtw"><table class="fmtab"><thead><tr><th scope="col">Logiciels</th><th scope="col">Ouvrir dans ArchiTor</th><th scope="col">Exporter d’ArchiTor</th></tr></thead><tbody>${L.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]||'Non'}</td><td>${r[2]||'Non'}</td></tr>`).join('')}</tbody></table></div>${lien}`,B=(h,t)=>`<p><a class="btn" href="#/${h}">${t}</a></p>`;
export function formatsPage(root){root.innerHTML=`<div class="body fmp"><h1>Logiciels compatibles</h1><p class="chapo">ArchiTor échange par des formats ouverts ou très répandus. Aucun logiciel n’est à installer pour exporter.</p>
${T('Architecture','Les exports se trouvent dans le bouton « Exporter » du plan.',[
['AutoCAD, DraftSight, BricsCAD, LibreCAD, QCAD, SolidWorks','DXF','DXF en millimètres, un calque par métier'],
['Revit, ArchiCAD, Allplan, Vectorworks, FreeCAD, BlenderBIM, BIMvision','IFC','IFC4 : murs, ouvertures, pièces, escaliers, toiture, mobilier et appareils'],
['Sweet Home 3D','SH3D','SH3D'],
['SketchUp, 3ds Max, Cinema 4D, Rhino','DXF ou IFC','OBJ, STL, IFC'],
['Blender, Twinmotion, Unreal, Unity, visionneuses 3D','Non','GLB avec les couleurs, OBJ'],
['Impression 3D','Non','STL'],
['Plan papier, photo, PDF','Image, SVG ou PDF en fond, à redessiner','PDF à l’échelle, SVG, PNG'],
['Fichiers DWG, RVT, SKP','Passez par DXF ou IFC : ces formats fermés ne se lisent pas ici','Non']],B('plan','Ouvrir le plan'))}
${T('Réseau et gestion des adresses (IPAM)','Les imports et exports se trouvent dans le plan réseau.',[
['Packet Tracer','PKT','Non : le logiciel ne lit aucun autre format'],['GNS3','GNS3 et projet exporté','Projet .gns3'],['EVE-NG, PNETLab','UNL ou ZIP','Labo .zip'],
['NetBox, Nautobot','CSV exporté (préfixes, adresses, VLAN)','11 fichiers CSV prêts pour l’import de NetBox : modèles, équipements, interfaces, VLAN, préfixes, adresses, câbles'],
['phpIPAM, GestióIP, SolarWinds IPAM, Infoblox, EfficientIP','CSV avec une colonne réseau, adresse ou VLAN','CSV des réseaux et des adresses. Les colonnes s’associent dans l’assistant d’import du logiciel'],
['Équipements Cisco, Juniper, Fortinet, Linux (FRR)','Configurations Cisco IOS','Configurations à relire pour chaque système'],['Ansible','Non','Inventaire YAML'],
['Visio, Lucidchart, diagrams.net','Non','draw.io, que diagrams.net ouvre directement, et SVG']],B('topo','Ouvrir le plan réseau'))}
${T('Audiovisuel, vidéosurveillance et éclairage','Les appareils sortent avec leur position exacte, leur hauteur et leur câble.',[
['Vectorworks Spotlight, AutoCAD, WireCAD','DXF ou IFC du lieu','DXF avec calques audiovisuel et câbles, IFC'],
['EASE, CATT-Acoustic, Odeon, SketchUp','DXF ou IFC du lieu','OBJ ou DXF de la salle, à simplifier avant un calcul acoustique'],
['D-Tools, Stardraw, tableurs','Non','CSV des appareils et carnet de câbles'],['Capture, grandMA3, QLC+','Non','GLB du décor et CSV des positions. Pas encore de fichier MVR'],
['Milestone, Genetec, IP Video System Design Tool, JVSG','Image du plan','PNG ou DXF en fond, CSV des caméras']],B('audio','Ouvrir l’implantation audiovisuelle'))}
${T('Domotique, électronique et énergie','',[['Home Assistant, Frigate','Non','Configuration YAML et tableau de bord'],['KiCad, fabricants de cartes','Non','Netliste et carte KiCad, Gerber, perçage, liste des composants, STEP'],['LTspice, ngspice','Non','Netliste SPICE']],B('electro','Ouvrir l’électronique'))}
${T('Intelligences artificielles','',[['ChatGPT, Claude, Le Chat, DeepSeek, Gemini et les autres','Plan écrit par l’IA, en 2D et en 3D','Projet complet, à faire modifier par l’IA']],B('ia','Créer avec une IA'))}
<h2>Ce qui a été vérifié</h2><p>L’import Packet Tracer a été essayé sur un vrai fichier. Les autres formats suivent leur documentation et passent nos essais automatiques, mais n’ont pas tous été ouverts dans le logiciel d’origine, surtout les logiciels payants. Ouvrez toujours l’export et contrôlez deux ou trois cotes avant de travailler dessus. Un fichier refusé ? Signalez-le depuis le contact en bas de page.</p></div>${pied()}`;return{refresh(){},destroy(){}}}

/* Fabrique js/topo/oui.js : début d'adresse MAC -> fabricant, pour les marques que l'on rencontre dans un réseau.
   node tools/oui.mjs <index.json du paquet npm oui-data> (source : registre public de l'IEEE, paquet sous licence BSD-2-Clause) */
import fs from 'node:fs';
/* nom affiché | logo (js/topo/logos.js) ou vide | équipement supposé (js/topo/catalogue.js) ou vide | motif dans le registre */
const V=`Apple|apple||^Apple, Inc
Samsung|samsung|tel_m|^Samsung Electronics Co
Huawei|huawei||^HUAWEI TECH|^Huawei Device
Cisco|cisco|swm|^Cisco Systems|^Cisco SPVTG
Cisco Meraki|cisco|ap|^Cisco Meraki
Linksys|linksys|rtsoho|Linksys
Intel|intel|pc|^Intel Corp
ZTE||rt|^zte corp
Espressif (ESP32)|espressif|capt|^Espressif
Tuya||act|^Tuya
Shelly|shelly|act|Allterco|Shelly
Xiaomi|xiaomi||Xiaomi
Juniper|junipernetworks|swl3|^Juniper
Sagemcom||box|^Sagemcom
Arcadyan||box|^Arcadyan
Freebox||box|^FREEBOX
Vantiva (Technicolor)||box|^Vantiva|Technicolor
Askey||box|^ASKEY
Amazon|amazonalexa|borne|^Amazon Tech
Oppo|oppo|tel_m|OPPO MOBILE
OnePlus||tel_m|OnePlus
Motorola|motorola|tel_m|^Motorola Mobility
Honor|honor|tel_m|^Honor Device
Dell|dell|pc|^Dell Inc
HPE||srvr|^Hewlett Packard Enterprise
Aruba||ap|^Aruba
HP|hp|pc|^HP Inc|^Hewlett Packard$
Lenovo|lenovo|pc|^LENOVO|LCFC
TP-Link|tplink|rtsoho|^TP-LINK|^TP-Link
Nokia|nokia||^Nokia
Eero||apm|^eero
Google|google|borne|^Google
Nest|google|thermo|^Nest Labs
Microsoft|windows|pc|^Microsoft Corp
Microsoft Hyper-V|windows|vm|^Microsoft Hyper
Extreme Networks||swm|^Extreme Networks
Ruckus||ap|^Ruckus
ASUS|asus|pc|^ASUSTek
Acer|acer|pc|^Acer
MSI|msi|pc|^Micro-Star
Gigabyte||pc|^GIGA-BYTE
ASRock||pc|^ASRock
Sony|sony|tv|^Sony Corp|^Sony Home
PlayStation|playstation|jeu|^Sony Interactive
Nintendo|nintendoswitch|jeu|^Nintendo
Hikvision||cam|Hikvision
Dahua||cam|Dahua
Reolink||cam|^Reolink
Axis||cam|^Axis Comm
Netgear|netgear|rtsoho|^NETGEAR
LG|lg|tv|^LG Electronics|^LG Innotek
Zyxel||rtsoho|^Zyxel
D-Link||rtsoho|^D-Link
Arista||swl3|^Arista
Ubiquiti|ubiquiti|ap|^Ubiquiti
MikroTik|mikrotik|rt|^Routerboard
Palo Alto Networks|paloaltonetworks|ngfw|^Palo Alto
Fortinet|fortinet|ngfw|^Fortinet
SonicWall|sonicwall|ngfw|^SonicWall
Sophos||ngfw|^Sophos
WatchGuard||fw|^WatchGuard
Check Point||ngfw|^Check Point
Stormshield||ngfw|^Stormshield|NETASQ
F5|f5|lb|^F5 
AVM Fritz!Box||box|^AVM 
Synology|synology|nas|^Synology
QNAP|qnap|nas|^QNAP
Western Digital||nas|^Western Digital
Asustor|asus|nas|^ASUSTOR
Buffalo||nas|^BUFFALO
Raspberry Pi|raspberrypi|rpi|^Raspberry
VMware|vmware|vm|^VMware
VirtualBox|virtualbox|vm|^PCS Systemtechnik
Proxmox|proxmox|vm|^Proxmox
XenServer||vm|^Xensource
Super Micro|supermicro|srvr|^Super Micro
IBM|ibm|srv|^IBM
NVIDIA|nvidia||^NVIDIA
Sonos|sonos|borne|^Sonos
Philips Hue|philipshue|lampe|^Signify|^Philips Lighting
Ring|ring|dome|^Ring LLC
Arlo|arlo|cam|^Arlo
Bose|bose|borne|^Bose
Denon|denon|borne|^D&M Holdings
Roku|roku|tv|^Roku
Panasonic|panasonic|tv|^Panasonic
Canon||impr|^CANON INC
Epson|epson|impr|^Seiko Epson
Brother||impr|^Brother Ind
Xerox||impr|^XEROX
Lexmark||impr|^Lexmark
Kyocera||copieur|^KYOCERA
Ricoh||copieur|^RICOH
Konica Minolta||copieur|^KONICA
Yealink||telip|^YEALINK|Yealink
Grandstream||telip|^Grandstream
Snom||telip|^snom
Polycom||visio|^Polycom
Mitel||telip|^Mitel
Avaya||telip|^Avaya
Gigaset||dectb|^Gigaset
APC||ups|^American Power|^Schneider Electric IT
Schneider Electric|schneiderelectric|plc|^Schneider Electric$|^TELEMECANIQUE
Siemens|siemens|plc|^Siemens
Legrand||gwiot|^Legrand|^BTicino
Netatmo||thermo|^Netatmo
Somfy||gwiot|^SOMFY|^Overkiz
Withings||capt|^Withings
Garmin|garmin|montre|^Garmin
iRobot|irobot|robot|^iRobot
Ecovacs|ecovacs|robot|^Ecovacs
Roborock||robot|Roborock
Dyson||thermo|^Dyson
Bosch|bosch|act|^Robert Bosch
Tesla|tesla|voit|^Tesla
DJI|dji|drone|^SZ DJI
Hisense||tv|Hisense
TCL||tv|^TCL
Vizio||tv|^VIZIO
Broadcom|broadcom||^Broadcom
Realtek|||^REALTEK
Silicon Labs|||^Silicon Lab
Texas Instruments|||^Texas Instruments
Murata|||^Murata
AzureWave|||^AzureWave
Hon Hai (Foxconn)|||^Hon Hai`.split('\n').map(l=>{const[n,lo,k]=l.split('|');return{n,lo,k,r:new RegExp(l.split('|').slice(3).join('|'),'i'),p:[]}});
const D=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));for(const[k,v]of Object.entries(D)){const n=v.split('\n')[0];const x=V.find(x=>x.r.test(n));if(x&&/^[0-9A-F]{6}$/i.test(k))x.p.push(k.toUpperCase())}
/* codes attribués à d'autres noms dans le registre, connus pour leurs machines virtuelles */
const plus={VMware:['000C29','005056','000569','001C14'],VirtualBox:['080027'],Proxmox:['BC2411'],'Microsoft Hyper-V':['00155D'],'Synology':['001132','9009D0']};for(const[n,L]of Object.entries(plus)){for(const x of V)x.p=x.p.filter(p=>!L.includes(p));V.find(x=>x.n===n).p.push(...L)}
/* suite triée, écrite en écarts pour tenir en peu de place */
const court=P=>{let a=0;return[...new Set(P)].map(p=>parseInt(p,16)).sort((a,b)=>a-b).map(v=>{const d=v-a;a=v;return d.toString(36)}).join(' ')};
const L=V.filter(x=>x.p.length);fs.writeFileSync('js/topo/oui.js',`/* Fabriqué par tools/oui.mjs, ne pas modifier à la main. Registre public de l'IEEE (paquet oui-data, BSD-2-Clause). */\n/* nom affiché, logo, équipement supposé, débuts d'adresse MAC (écarts en base 36) */\nconst T=${JSON.stringify(L.map(x=>[x.n,x.lo,x.k,court(x.p)])).replace(/\],\[/g,'],\n[')};\nlet M=null;const table=()=>{if(M)return M;M=new Map();for(const[n,logo,k,s]of T){let a=0;for(const d of s.split(' ')){a+=parseInt(d,36);M.set(a,{n,logo,k})}}return M};\nexport const fabricant=mac=>{const h=String(mac||'').replace(/[^0-9a-f]/gi,'');return h.length===12?table().get(parseInt(h.slice(0,6),16))||null:null};\n`);
console.log(L.length+' fabricants,',L.reduce((s,x)=>s+x.p.length,0)+' codes,',Math.round(fs.statSync('js/topo/oui.js').size/1000)+' ko ; sans code :',V.filter(x=>!x.p.length).map(x=>x.n).join(', '));

/* Contrôles des calculs de l'onglet Fluide, avec des cas dont la réponse est connue */
import test from 'node:test';import assert from 'node:assert/strict';import * as F from '../js/fluide.js';
const near=(a,b,p=.05)=>assert.ok(Math.abs(a-b)<=Math.abs(b)*p,`${a} au lieu de ${b}`);
test('vitesse : 0,2 l/s dans 12 mm intérieur = 1,77 m/s',()=>near(F.speed(.2,12),1.768,.01));
test('la perte de charge augmente avec le débit et baisse avec le diamètre',()=>{assert.ok(F.loss(.3,12,10)>F.loss(.2,12,10));assert.ok(F.loss(.2,16,10)<F.loss(.2,12,10))});
test('chauffer 200 litres de 15 à 60 °C avec 2 kW : environ 5,2 h',()=>near(F.heatTime(200,2,60,15),5.23,.01));
test('chauffe-eau instantané : 0,2 l/s de 10 à 38 °C = 23 kW',()=>near(F.instant(.2,38,10),23.4,.01));
test('ballon plus grand quand la famille grandit',()=>assert.ok(F.tank(F.need40({pers:6}))>F.tank(F.need40({pers:2}))));
test('VMC : T4 avec une salle de bains et un WC, valeurs de l’arrêté de 1982',()=>{const v=F.vmc(4);assert.deepEqual([v.cuis,v.sdb,v.wc,v.tot],[120,30,30,90])});
test('sol chauffant : 28 °C au plus dans une pièce à 20 °C correspond à environ 88 W/m²',()=>near(F.floorQ(28,20),88,.03));
test('évacuation d’un WC : 100 mm',()=>assert.equal(F.evac('wc',2).d,100));
test('gaine de 135 m³/h sous 3,2 m/s : Ø 125',()=>assert.equal(F.gaine(135,3.2),125));
test('un mur isolé a un meilleur R qu’un mur nu',()=>{const o={ti:20,te:-5,hi:50};assert.ok(F.wall([['lv',12],['parp',20]],o).R>F.wall([['parp',20]],o).R+3)});
test('pare-vapeur côté chaud : pas de condensation, sans lui : condensation',()=>{const o={ti:20,te:-5,hi:50};assert.equal(!!F.wall([['ba13',1.3],['pare',.02],['lv',12],['parp',20]],o).cond,false);assert.equal(!!F.wall([['ba13',1.3],['lv',12],['parp',20]],o).cond,true)});
test('pression de vapeur saturante à 20 °C : 2 340 Pa',()=>near(F.psat(20),2339,.02));
test('radiateur prévu pour ΔT 50 : moins puissant à ΔT 30',()=>near(F.radCorr(55,45,20),Math.pow(.6,1.3),.02));

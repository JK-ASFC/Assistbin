/* Essaie l'application installée sur un téléphone virtuel. Usage : node tests/android.cjs dossier-des-captures */
const {_android} = require('playwright'), {execSync} = require('child_process'), fs = require('fs');
const PKG = 'io.github.jkasfc.assistbin', dir = process.argv[2] || '.', /* limite de temps : une commande adb bloquée se nomme au lieu d'arrêter l'essai sans un mot */ sh = c => {const t = Date.now(); try {return execSync(c, {encoding:'utf8', maxBuffer:5e7, timeout:120000})} finally {if (Date.now() - t > 20000) console.log(`lent, ${Math.round((Date.now() - t) / 1000)} s : ${c}`)}}, dors = ms => new Promise(r => setTimeout(r, ms));
const verifie = (ok, t) => {console.log((ok ? 'ok   ' : 'RATÉ ') + t); if (!ok) process.exitCode = 1};
(async () => {
  fs.mkdirSync(dir, {recursive:true}); sh('adb logcat -c'); const photo = n => fs.writeFileSync(`${dir}/${n}.png`, execSync('adb exec-out screencap -p', {maxBuffer:5e7, timeout:120000}));
  sh('adb shell settings put global hide_error_dialogs 1'); /* l'émulateur est lent : les alertes de ses autres applications ne doivent pas cacher la nôtre */
  sh('adb shell svc wifi disable'); sh('adb shell svc data disable');
  const [tel] = await _android.devices(); tel.setDefaultTimeout(90000); sh(`adb shell am start -W -n ${PKG}/.MainActivity`);
  const wv = await tel.webView({pkg:PKG}), p = await wv.page(), E = []; p.on('pageerror', e => E.push(e.message)); await p.waitForSelector('[data-demo]', {timeout:90000}); photo('1-accueil'); verifie(true, 'l’application s’ouvre sans Internet');
  await p.evaluate(() => document.querySelector('[data-demo]').click()); await p.waitForFunction(() => location.hash === '#/parcours', null, {timeout:90000}); await dors(1500); photo('2-parcours');
  for (const h of ['plan', 'elec', 'fluide/outils/radiateurs', 'electro/montages', 'reso', 'reseau', 'budget']) {await p.evaluate(h => {location.hash = '#/' + h}, h); await dors(1500); const r = await p.evaluate(() => ({d: document.documentElement.scrollWidth - Math.min(innerWidth, screen.width), n: document.querySelector('#main').innerText.length})); verifie(r.d <= 1 && r.n > 60, 'page ' + h)} photo('3-budget');
  await p.evaluate(() => {location.hash = '#/plan'}); await dors(1500); photo('4-plan');
  /* la page ne passe ni sous l'heure ni sous la barre du bas */
  const [, hp] = sh('adb shell wm size').match(/(\d+x\d+)\s*$/)[1].split('x').map(Number), hv = await p.evaluate(() => innerHeight * devicePixelRatio); console.log(`écran ${hp} px, page ${Math.round(hv)} px`); verifie(hv < hp - 60 && hv > hp * .8, 'la page laisse la place aux barres du téléphone');
  /* projet reçu d'une autre application */
  await p.evaluate(async () => {const {S} = await import('./js/store.js'), o = JSON.parse(JSON.stringify(S.p)); o.name = 'Reçu'; await assistbinOuvre(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}); await dors(1500); verifie(await p.evaluate(async () => (await import('./js/store.js')).S.p.name) === 'Reçu', 'un projet reçu s’ouvre');
  /* un fichier créé par la page arrive dans Téléchargements */
  await p.evaluate(async () => {(await import('./js/util.js')).download('essai été.json', JSON.stringify({essai: 'é'.repeat(900000)}))}); await dors(6000); photo('5-fichier'); const l = sh('adb shell ls -l /sdcard/Download/ArchiTor/').trim(); console.log(l); verifie(/essai/.test(l) && /18000\d\d/.test(l), 'fichier enregistré en entier');
  /* l'application propose alors « Partager, Fermer, Ouvrir » : on touche Fermer, sinon le retour ne ferait que fermer cette fenêtre */
  const lire = c => {try {return sh(c)} catch (e) {return String(e.message)}}, ecran = () => lire('adb exec-out uiautomator dump /dev/tty'), textes = x => [...x.matchAll(/ text="([^"]+)"/g)].map(m => m[1]).slice(0, 25).join(' | ');
  const devant = () => (lire('adb shell dumpsys input').match(/FocusedWindows:\s*\n.*/) || [''])[0].includes(PKG);
  const fenetres = () => 'à l’écran : ' + textes(ecran()) + '\n' + (lire('adb shell dumpsys input').match(/FocusedApplications:[\s\S]{0,400}/) || [''])[0] + '\njournal : ' + lire('adb logcat -d -v time').split('\n').filter(x => /ANR in|ArchiTor *\(/.test(x)).slice(-15).join('\n');
  /* une autre application de l'émulateur qui ne répond plus (l'écran d'accueil, souvent) met sa fenêtre par-dessus la nôtre : on la ferme. Un blocage d'ArchiTor, lui, reste un échec. */
  const degage = async () => {for (let i = 0; i < 4; i++) {const e = ecran(), m = e.match(/text="([^"]*(?:isn.{1,6}t responding|keeps stopping|ne répond pas)[^"]*)"/i); if (!m) return e; if (/ArchiTor/i.test(m[1])) {verifie(false, 'ArchiTor ne répond plus'); return e} const q = e.match(/text="(?:close app|fermer l[^"]*application)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i); if (!q) return e; console.log('fenêtre étrangère fermée : ' + m[1]); sh(`adb shell input tap ${(+q[1] + +q[3]) >> 1} ${(+q[2] + +q[4]) >> 1}`); await dors(1500)} return ecran()};
  let x = '', b; for (let i = 0; i < 10 && !b; i++) {x = await degage(); b = x.match(/text="fermer"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i); if (!b) await dors(1000)}
  verifie(/Fichier enregistré/.test(x) && b, 'l’application propose d’ouvrir ou de partager le fichier'); if (b) sh(`adb shell input tap ${(+b[1] + +b[3]) >> 1} ${(+b[2] + +b[4]) >> 1}`); await dors(1500);
  const apres = await degage(), ferme = devant() && !/Fichier enregistré/.test(apres); if (!ferme) console.log(fenetres()); verifie(ferme, 'la fenêtre du fichier se ferme et l’application revient devant');
  /* retour : la page précédente, pas la sortie */
  /* on touche vraiment les onglets : Android ignore, au retour, les pages ouvertes sans aucun geste */
  const etat = () => p.evaluate(() => `${location.hash}, ${document.querySelectorAll('dialog[open]').length} fenêtre, historique ${history.length}`), va = async k => {await p.locator(`a[href="#/${k}"]:visible`).first().click(); await p.waitForFunction(k => location.hash === '#/' + k, k, {timeout:20000}); await dors(800)};
  console.log('avant : ' + await etat()); await va('elec'); await va('fluide'); console.log('après deux touches : ' + await etat()); await degage(); sh('adb shell input keyevent 4');
  await p.waitForFunction(() => location.hash === '#/elec', null, {timeout:15000}).catch(() => {}); const revenu = await p.evaluate(() => location.hash) === '#/elec'; console.log('après retour : ' + await etat());
  if (!revenu) {photo('6-retour'); console.log(fenetres())}
  verifie(revenu, 'le bouton retour revient à la page précédente');
  /* lien ou code QR du site */
  sh(`adb shell "am start -W -a android.intent.action.VIEW -d 'https://jk-asfc.github.io/ArchiTor/#/glossaire' ${PKG}"`); await dors(2000); verifie(/glossaire/.test(await p.evaluate(() => location.hash)), 'un lien du site s’ouvre dans l’application');
  verifie(await p.evaluate(() => !!AssistbinNatif.ble && isSecureContext && !!navigator.mediaDevices), 'caméra et Bluetooth accessibles à la page');
  /* un plantage n'est le nôtre que si Android nomme notre application juste après (« Process: … ») : l'outil de lecture d'écran de l'essai peut planter tout seul */
  const JL = sh('adb logcat -d -s ArchiTor:E AndroidRuntime:E ActivityManager:E').split('\n'), J = JL.filter((x, i) => /page :/.test(x) || (/FATAL/.test(x) && JL.slice(i, i + 4).some(y => y.includes(PKG))) || (/ANR in/.test(x) && x.includes(PKG))); for (const x of JL) if (/FATAL/.test(x) && !J.includes(x)) console.log('plantage étranger à ArchiTor : ' + x); verifie(!J.length && !E.length, 'aucune erreur ' + [...J, ...E].join('\n').slice(0, 1500)); await tel.close(); process.exit();
})().catch(e => {console.error(e); try {console.log(sh('adb logcat -d -t 200'))} catch {} process.exit(1)});

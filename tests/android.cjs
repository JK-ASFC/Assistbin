/* Essaie l'application installée sur un téléphone virtuel. Usage : node tests/android.cjs dossier-des-captures */
const {_android} = require('playwright'), {execSync} = require('child_process'), fs = require('fs');
const PKG = 'io.github.jkasfc.assistbin', dir = process.argv[2] || '.', sh = c => execSync(c, {encoding:'utf8', maxBuffer:5e7}), dors = ms => new Promise(r => setTimeout(r, ms));
const verifie = (ok, t) => {console.log((ok ? 'ok   ' : 'RATÉ ') + t); if (!ok) process.exitCode = 1};
(async () => {
  fs.mkdirSync(dir, {recursive:true}); sh('adb logcat -c'); const photo = n => fs.writeFileSync(`${dir}/${n}.png`, execSync('adb exec-out screencap -p', {maxBuffer:5e7}));
  sh('adb shell svc wifi disable'); sh('adb shell svc data disable');
  const [tel] = await _android.devices(); tel.setDefaultTimeout(90000); sh(`adb shell am start -W -n ${PKG}/.MainActivity`);
  const wv = await tel.webView({pkg:PKG}), p = await wv.page(), E = []; p.on('pageerror', e => E.push(e.message)); await p.waitForSelector('[data-demo]', {timeout:90000}); photo('1-accueil'); verifie(true, 'l’application s’ouvre sans Internet');
  await p.evaluate(() => document.querySelector('[data-demo]').click()); await p.waitForFunction(() => location.hash === '#/parcours', null, {timeout:90000}); await dors(1500); photo('2-parcours');
  for (const h of ['plan', 'elec', 'fluide/outils/radiateurs', 'electro/montages', 'rack', 'budget']) {await p.evaluate(h => {location.hash = '#/' + h}, h); await dors(1500); const r = await p.evaluate(() => ({d: document.documentElement.scrollWidth - innerWidth, n: document.querySelector('#main').innerText.length})); verifie(r.d <= 1 && r.n > 60, 'page ' + h)} photo('3-budget');
  await p.evaluate(() => {location.hash = '#/plan'}); await dors(1500); photo('4-plan');
  /* la page ne passe ni sous l'heure ni sous la barre du bas */
  const [, hp] = sh('adb shell wm size').match(/(\d+x\d+)\s*$/)[1].split('x').map(Number), hv = await p.evaluate(() => innerHeight * devicePixelRatio); console.log(`écran ${hp} px, page ${Math.round(hv)} px`); verifie(hv < hp - 60 && hv > hp * .8, 'la page laisse la place aux barres du téléphone');
  /* projet reçu d'une autre application */
  await p.evaluate(async () => {const {S} = await import('./js/store.js'), o = JSON.parse(JSON.stringify(S.p)); o.name = 'Reçu'; await assistbinOuvre(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}); await dors(1500); verifie(await p.evaluate(async () => (await import('./js/store.js')).S.p.name) === 'Reçu', 'un projet reçu s’ouvre');
  /* un fichier créé par la page arrive dans Téléchargements */
  await p.evaluate(async () => {(await import('./js/util.js')).download('essai été.json', JSON.stringify({essai: 'é'.repeat(900000)}))}); await dors(6000); photo('5-fichier'); const l = sh('adb shell ls -l /sdcard/Download/Assistbin/').trim(); console.log(l); verifie(/essai/.test(l) && /18000\d\d/.test(l), 'fichier enregistré en entier');
  /* si un lecteur de fichiers s'ouvre, on le ferme et on attend que l'application soit revenue devant */
  const devant = () => (sh('adb shell dumpsys window').match(/mCurrentFocus=.*/) || [''])[0].includes(PKG), calme = async () => {let n = 0; for (let i = 0; i < 60 && n < 8; i++) {if (devant()) n++; else {n = 0; sh('adb shell input keyevent 4')} await dors(500)} return n >= 8};
  const lire = c => {try {return sh(c)} catch (e) {return String(e.message)}}, fenetres = () => 'fenêtres : ' + [...lire('adb shell dumpsys window').matchAll(/mCurrentFocus=.*|mFocusedApp=.*/g)].map(x => x[0]).join(' | ')
    + '\nà l’écran : ' + [...lire('adb exec-out uiautomator dump /dev/tty').matchAll(/ text="([^"]+)"/g)].map(x => x[1]).slice(0, 25).join(' | ')
    + '\ntouches : ' + (lire('adb shell dumpsys input').match(/FocusedApplications:[\s\S]{0,900}/) || [''])[0] + '\n' + lire('adb shell dumpsys input').split('\n').filter(x => /KeyEvent|ANR|unresponsive/i.test(x)).slice(-10).join('\n')
    + '\njournal : ' + lire('adb logcat -d -v time').split('\n').filter(x => /ANR|not respond|ActivityTaskManager|Assistbin *\(/.test(x)).slice(-25).join('\n');
  for (let i = 0; i < 20 && devant(); i++) await dors(500); if (!devant()) console.log(fenetres()); verifie(await calme(), 'l’application revient devant après le fichier');
  /* retour : la page précédente, pas la sortie */
  /* on touche vraiment les onglets : Android ignore, au retour, les pages ouvertes sans aucun geste */
  const etat = () => p.evaluate(() => `${location.hash}, ${document.querySelectorAll('dialog[open]').length} fenêtre, historique ${history.length}`), va = async k => {await p.locator(`a[href="#/${k}"]:visible`).first().click(); await p.waitForFunction(k => location.hash === '#/' + k, k, {timeout:20000}); await dors(800)};
  console.log('avant : ' + await etat()); await va('elec'); await va('alarme'); console.log('après deux touches : ' + await etat()); sh('adb shell input keyevent 4');
  await p.waitForFunction(() => location.hash === '#/elec', null, {timeout:15000}).catch(() => {}); const revenu = await p.evaluate(() => location.hash) === '#/elec'; console.log('après retour : ' + await etat());
  if (!revenu) {photo('6-retour'); console.log(fenetres())}
  verifie(revenu, 'le bouton retour revient à la page précédente');
  /* lien ou code QR du site */
  sh(`adb shell "am start -W -a android.intent.action.VIEW -d 'https://jk-asfc.github.io/Assistbin/#/glossaire' ${PKG}"`); await dors(2000); verifie(/glossaire/.test(await p.evaluate(() => location.hash)), 'un lien du site s’ouvre dans l’application');
  verifie(await p.evaluate(() => !!AssistbinNatif.ble && isSecureContext && !!navigator.mediaDevices), 'caméra et Bluetooth accessibles à la page');
  const J = sh('adb logcat -d -s Assistbin:E AndroidRuntime:E').split('\n').filter(x => /page :|FATAL/.test(x)); verifie(!J.length && !E.length, 'aucune erreur ' + [...J, ...E].join('\n').slice(0, 1500)); await tel.close(); process.exit();
})().catch(e => {console.error(e); try {console.log(sh('adb logcat -d -t 200'))} catch {} process.exit(1)});
